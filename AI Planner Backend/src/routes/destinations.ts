import { Router } from 'express';
import { Destination } from '../models/Destination';
import { Origin } from '../models/Origin';
import { asyncHandler } from '../middleware/error';

const router = Router();

router.get('/', asyncHandler(async (_req, res) => {
  res.json(await Destination.find().sort({ name: 1 }));
}));

router.get('/origins', asyncHandler(async (_req, res) => {
  res.json(await Origin.find().sort({ name: 1 }));
}));

export default router;
