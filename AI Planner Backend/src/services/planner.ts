import { Destination } from '../models/Destination';
import type {
  Activity, DayPlan, Hotel, Place, PlaceCategory, Restaurant, Slot, TransportOption, Trip, TripPreferences,
} from '../types';
import { AppError, haversineKm, plural, slug } from '../utils';
import { generatePlan } from './ai';
import { computeTotals, nightsFor, roomsFor, type TripCore } from './budget';
import { drivingKm, geocodeCity, googleEnabled, verifyPlace } from './google';
import { buildTransport, chooseTransport } from './transport';
import { env } from '../config/env';
import type { AiPlan } from '../schemas';

export const STEPS = 5;
/** Used when Google gives no rating, so higher tiers still win when the budget allows. */
const TIER_RATING = { budget: 3.9, comfort: 4.2, premium: 4.6 } as const;
const SLOT_ORDER: Record<Slot, number> = { morning: 0, afternoon: 1, evening: 2 };
const THEMES: Record<PlaceCategory, string> = {
  Beach: 'Beach day', Heritage: 'Heritage trail', Nature: 'Into the outdoors', Adventure: 'Adrenaline day',
  'Food & Market': 'Markets and flavours', Wellness: 'A slower day', Nightlife: 'Out after dark',
};

/**
 * The pipeline: geocode, ask the AI for candidates, verify them with Google,
 * schedule days in code, price everything in code, then fit to the budget.
 */
export async function generateTrip(prefs: TripPreferences, onProgress: (step: number) => void = () => undefined): Promise<Omit<Trip, 'id'>> {
  // 0. Understand the request
  onProgress(0);
  const destinationRecord = await Destination.findOne({
    $or: [{ destinationId: prefs.destination }, { name: new RegExp(`^${prefs.destination}$`, 'i') }],
  });
  const destName = destinationRecord?.name ?? prefs.destination;
  const [origin, dest] = await Promise.all([geocodeCity(prefs.origin), geocodeCity(destName)]);
  if (origin.name.toLowerCase() === dest.name.toLowerCase()) throw new AppError(422, 'Your starting city and destination are the same.');
  const center: [number, number] = [dest.lat, dest.lng];

  // 1. AI proposes candidates (structured JSON, validated)
  onProgress(1);
  const total = totalSlots(prefs.days);
  const ai = await generatePlan({ destinationName: dest.name, prefs, placeCount: Math.min(total + 4, 24) });

  // 2. Verify with Google Places (drops places that do not exist)
  onProgress(2);
  const { pool, hotels, restaurants, dropped } = await verifyAll(ai, dest.name, center);
  if (pool.length < Math.min(3, prefs.days)) throw new AppError(502, 'We could not verify enough places for this destination. Try another destination or fewer days.');

  // 3. Real distances for transport
  onProgress(3);
  const straight = haversineKm([origin.lat, origin.lng], center);
  const road = (await drivingKm([origin.lat, origin.lng], center)) ?? straight * 1.3;
  const transport = buildTransport(straight, road, prefs.travelers);

  // 4. Schedule, price, and fit to budget
  onProgress(4);
  const score = (p: Place) => p.styles.filter((s) => prefs.styles.includes(s)).length * 3 + (p.costPerPerson === 0 ? 0.5 : 0);
  pool.sort((a, b) => score(b) - score(a));
  const n = Math.min(total, pool.length);
  let picked = pool.slice(0, n);
  let result = assemble(prefs, picked, picked.length === total, hotels, restaurants, transport);

  for (let i = 0; i < 12 && result.verdict === 'over'; i++) {
    const priciest = [...picked].sort((a, b) => b.costPerPerson - a.costPerPerson)[0];
    if (!priciest || priciest.costPerPerson === 0) break;
    const swap = pool.filter((x) => !picked.includes(x) && x.costPerPerson < priciest.costPerPerson).sort((a, b) => a.costPerPerson - b.costPerPerson)[0];
    if (swap) picked = picked.map((x) => (x === priciest ? swap : x));
    else if (picked.length > prefs.days) picked = picked.filter((x) => x !== priciest);
    else break;
    result = assemble(prefs, picked, picked.length === total, hotels, restaurants, transport);
  }

  const style = prefs.styles.length ? ` tuned for ${prefs.styles.join(' and ').toLowerCase()}` : '';
  return {
    createdAt: new Date().toISOString(),
    preferences: prefs,
    title: `${plural(prefs.days, 'day')} in ${dest.name}`,
    summary: `From ${origin.name} for ${plural(prefs.travelers, 'traveller')}${style}.`,
    ...result,
    meta: {
      aiProvider: env.AI_PROVIDER,
      placesVerified: googleEnabled,
      droppedPlaces: dropped,
      placeSuggestions: pool,
    },
  };
}

const totalSlots = (d: number) => (d === 1 ? 3 : d === 2 ? 5 : 2 + (d - 2) * 3 + 2);

async function verifyAll(ai: AiPlan, destName: string, center: [number, number]) {
  const dropped: string[] = [];
  const toPlace = (p: AiPlan['places'][number], id: string, lat: number, lng: number, name: string): Place => ({
    id, name, category: p.category, lat, lng, costPerPerson: Math.round(p.costPerPerson), durationHrs: p.durationHrs, slot: p.slot, styles: p.styles, description: p.description,
  });

  let pool: Place[];
  let hotels: Hotel[];
  let restaurants: Restaurant[];

  if (googleEnabled) {
    const places = await Promise.all(ai.places.map(async (p) => {
      const f = await verifyPlace(p.name, destName, center);
      if (!f) { dropped.push(p.name); return null; }
      return toPlace(p, f.id, f.lat, f.lng, p.name);
    }));
    pool = dedupe(places.filter((x): x is Place => x !== null));

    const hs = await Promise.all(ai.hotels.map(async (h) => {
      const f = await verifyPlace(h.name, destName, center);
      return f ? ({ id: f.id, name: h.name, tier: h.tier, pricePerNight: Math.round(h.pricePerNight), rating: f.rating ?? TIER_RATING[h.tier], area: h.area, lat: f.lat, lng: f.lng } as Hotel) : null;
    }));
    const rs = await Promise.all(ai.restaurants.map(async (r) => {
      const f = await verifyPlace(r.name, destName, center);
      return f ? ({ id: f.id, name: r.name, cuisine: r.cuisine, avgCostPerPerson: Math.round(r.avgCostPerPerson), area: r.area, lat: f.lat, lng: f.lng } as Restaurant) : null;
    }));
    hotels = hs.filter((x): x is Hotel => x !== null);
    restaurants = rs.filter((x): x is Restaurant => x !== null);
  } else {
    // No Google key: use the AI's own coordinates. Flagged via meta.placesVerified = false.
    pool = dedupe(ai.places.map((p) => toPlace(p, slug(p.name), p.lat, p.lng, p.name)));
    hotels = [];
    restaurants = [];
  }

  // Fall back to the AI's unverified hotels/restaurants rather than failing the whole trip.
  if (hotels.length < 2) hotels = ai.hotels.map((h) => ({ id: slug(h.name), name: h.name, tier: h.tier, pricePerNight: Math.round(h.pricePerNight), rating: TIER_RATING[h.tier], area: h.area, lat: h.lat, lng: h.lng }));
  if (restaurants.length < 2) restaurants = ai.restaurants.map((r) => ({ id: slug(r.name), name: r.name, cuisine: r.cuisine, avgCostPerPerson: Math.round(r.avgCostPerPerson), area: r.area, lat: r.lat, lng: r.lng }));
  return { pool, hotels, restaurants, dropped };
}

const dedupe = (places: Place[]) => places.filter((p, i, all) => all.findIndex((q) => q.id === p.id) === i);

function assemble(prefs: TripPreferences, picked: Place[], full: boolean, hotels: Hotel[], restaurants: Restaurant[], transport: TransportOption[]) {
  const days = buildDays(prefs.days, picked, full, restaurants);
  const selectedTransport = chooseTransport(transport, prefs.budget, prefs.travelers, prefs.days);
  const options = transport.map((t) => ({ ...t, recommended: t.mode === selectedTransport }));

  const base: TripCore = { preferences: prefs, days, hotel: hotels[0], hotelOptions: hotels, transport: options, selectedTransport };
  const hotel = chooseHotel(base);
  const totals = computeTotals({ ...base, hotel });
  return { days, hotel, hotelOptions: hotels, transport: options, selectedTransport, ...totals };
}

function buildDays(d: number, picked: Place[], full: boolean, restaurants: Restaurant[]): DayPlan[] {
  let sizes: number[];
  if (full) {
    sizes = Array.from({ length: d }, (_, i) => (d === 1 ? 3 : d === 2 ? (i === 0 ? 2 : 3) : i === 0 || i === d - 1 ? 2 : 3));
  } else {
    const base = Math.floor(picked.length / d);
    sizes = Array(d).fill(base);
    for (let k = 0; k < picked.length - base * d; k++) sizes[(k + 1) % d] += 1;
  }
  const ordered = [...picked].sort((a, b) => b.lat - a.lat); // group by area: north to south
  let cursor = 0;
  return sizes.map((size, i) => {
    const chunk = ordered.slice(cursor, cursor + size).sort((a, b) => SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot]);
    cursor += size;
    const activities: Activity[] = chunk.map((p) => ({
      placeId: p.id, name: p.name, category: p.category, slot: p.slot, lat: p.lat, lng: p.lng,
      costPerPerson: p.costPerPerson, durationHrs: p.durationHrs, note: p.description,
    }));
    const title = chunk.length ? `${THEMES[chunk[0].category]}: ${chunk[0].name}` : 'A free day to relax';
    const note = i === 0 && d > 1 ? 'Arrival day. Check in, then keep it easy.' : i === d - 1 && d > 1 ? 'Last day. Check out, then travel home.' : undefined;
    return { day: i + 1, title, note, activities, dinner: restaurants[i % restaurants.length] };
  });
}

function chooseHotel(base: TripCore): Hotel {
  const byPrice = [...base.hotelOptions].sort((a, b) => a.pricePerNight - b.pricePerNight);
  const cheapest = byPrice[0];
  const nights = nightsFor(base.days.length);
  if (nights === 0) return cheapest;
  const spare = base.preferences.budget - computeTotals({ ...base, hotel: cheapest }).budget.total;
  if (spare <= 0) return cheapest;
  const perNight = spare / 1.08 / (roomsFor(base.preferences.travelers) * nights);
  return byPrice.filter((h) => h.pricePerNight <= cheapest.pricePerNight + perNight).reduce((best, h) => (h.rating > best.rating ? h : best));
}
