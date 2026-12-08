import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { isValidObjectId } from 'mongoose';
import { optionalAuth, requireAuth } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import { TripModel } from '../models/Trip';
import { patchTripSchema, prefsSchema } from '../schemas';
import { computeTotals, type TripCore } from '../services/budget';
import { generateTrip } from '../services/planner';
import { AppError } from '../utils';

const router = Router();

// AI and Maps calls cost money: cap generation per user (or IP when anonymous).
const generateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  keyGenerator: (req) => req.userId ?? req.ip ?? 'anon',
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'You have reached the hourly limit for new trips. Try again later.' },
});

/**
 * POST /api/trips/generate
 * Send `Accept: text/event-stream` to receive progress events (progress, done, error); otherwise returns JSON.
 * Signed-in users get the trip saved; anonymous users get it back unsaved (the frontend keeps it locally).
 */
router.post('/generate', optionalAuth, generateLimiter, asyncHandler(async (req, res) => {
  const prefs = prefsSchema.parse(req.body);
  const stream = Boolean(req.headers.accept?.includes('text/event-stream'));
  const send = (event: string, data: unknown) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);

  if (stream) res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });

  try {
    const trip = await generateTrip(prefs, (step) => { if (stream) send('progress', { step }); });
    let out: unknown;
    if (req.userId) {
      const doc = await TripModel.create({ ...trip, user: req.userId });
      out = doc.toJSON();
    } else {
      out = { ...trip, id: `trip_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` };
    }
    if (stream) { send('done', out); res.end(); } else res.status(201).json(out);
  } catch (e) {
    if (!stream) throw e;
    send('error', { message: e instanceof AppError ? e.message : 'Something went wrong on our side. Try again in a moment.' });
    res.end();
  }
}));

const ownTrip = async (id: string, userId?: string) => {
  if (!isValidObjectId(id)) throw new AppError(404, 'Trip not found.');
  const trip = await TripModel.findOne({ _id: id, user: userId });
  if (!trip) throw new AppError(404, 'Trip not found.');
  return trip;
};

router.get('/', requireAuth, asyncHandler(async (req, res) => {
  res.json(await TripModel.find({ user: req.userId }).sort({ createdAt: -1 }).limit(100));
}));

router.get('/:id', requireAuth, asyncHandler(async (req, res) => {
  res.json(await ownTrip(String(req.params.id), req.userId));
}));

/** Edit a trip. The server recalculates the budget so clients cannot send wrong totals. */
router.patch('/:id', requireAuth, asyncHandler(async (req, res) => {
  const patch = patchTripSchema.parse(req.body);
  const trip = await ownTrip(String(req.params.id), req.userId);

  if (patch.selectedTransport) {
    if (!(trip.transport as { mode: string }[]).some((t) => t.mode === patch.selectedTransport)) throw new AppError(400, `${patch.selectedTransport} is not available for this route.`);
    trip.selectedTransport = patch.selectedTransport;
  }
  if (patch.hotelId) {
    const hotel = (trip.hotelOptions as { id: string }[]).find((h) => h.id === patch.hotelId);
    if (!hotel) throw new AppError(400, 'That hotel is not one of this trip’s options.');
    trip.hotel = hotel;
  }
  for (const a of patch.addActivities ?? []) {
    const day = (trip.days as { day: number; activities: typeof a.activity[] }[]).find((d) => d.day === a.day);
    if (day && !day.activities.some((item) => item.placeId === a.activity.placeId)) {
      day.activities.push(a.activity);
    }
  }
  for (const r of patch.removeActivities ?? []) {
    const day = (trip.days as { day: number; activities: { placeId: string }[] }[]).find((d) => d.day === r.day);
    if (day) day.activities = day.activities.filter((a) => a.placeId !== r.placeId);
  }

  const totals = computeTotals(trip.toObject() as unknown as TripCore);
  trip.budget = totals.budget; trip.verdict = totals.verdict; trip.tips = totals.tips;
  trip.markModified('days'); trip.markModified('hotel'); trip.markModified('budget');
  await trip.save();
  res.json(trip);
}));

router.delete('/:id', requireAuth, asyncHandler(async (req, res) => {
  await ownTrip(String(req.params.id), req.userId);
  await TripModel.deleteOne({ _id: req.params.id, user: req.userId });
  res.status(204).end();
}));

export default router;
