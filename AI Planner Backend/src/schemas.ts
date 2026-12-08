import { z } from 'zod';
import { HOTEL_TIERS, PLACE_CATEGORIES, SLOTS, TRANSPORT_MODES, TRAVEL_STYLES } from './types';

export const prefsSchema = z.object({
  origin: z.string().trim().min(2).max(80),
  destination: z.string().trim().min(2).max(80), // a known id ("goa") or any city name
  days: z.number().int().min(1).max(10),
  budget: z.number().min(1000).max(5_000_000),
  travelers: z.number().int().min(1).max(8),
  styles: z.array(z.enum(TRAVEL_STYLES)).max(6).default([]),
  startDate: z.union([z.literal(''), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).default(''),
});

/** What the AI model must return. Validated again here even though the model is asked for strict JSON. */
const coords = { lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) };

export const aiPlanSchema = z.object({
  places: z.array(z.object({
    name: z.string().min(2).max(120),
    category: z.enum(PLACE_CATEGORIES),
    slot: z.enum(SLOTS),
    styles: z.array(z.enum(TRAVEL_STYLES)).min(1),
    costPerPerson: z.number().min(0).max(30000),
    durationHrs: z.number().min(0.5).max(12),
    description: z.string().min(5).max(240),
    ...coords,
  })).min(3),
  hotels: z.array(z.object({
    name: z.string().min(2).max(120),
    tier: z.enum(HOTEL_TIERS),
    pricePerNight: z.number().min(300).max(100000),
    area: z.string().min(2).max(80),
    ...coords,
  })).min(2),
  restaurants: z.array(z.object({
    name: z.string().min(2).max(120),
    cuisine: z.string().min(2).max(80),
    avgCostPerPerson: z.number().min(50).max(10000),
    area: z.string().min(2).max(80),
    ...coords,
  })).min(2),
});
export type AiPlan = z.infer<typeof aiPlanSchema>;

export const registerSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(128),
});
export const loginSchema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) });
export const refreshSchema = z.object({ refreshToken: z.string().min(10) });

export const patchTripSchema = z.object({
  selectedTransport: z.enum(TRANSPORT_MODES).optional(),
  hotelId: z.string().optional(),
  removeActivities: z.array(z.object({ day: z.number().int().min(1), placeId: z.string() })).optional(),
  addActivities: z.array(z.object({
    day: z.number().int().min(1),
    activity: z.object({
      placeId: z.string().min(1),
      name: z.string().min(1),
      category: z.enum(PLACE_CATEGORIES),
      slot: z.enum(SLOTS),
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
      costPerPerson: z.number().min(0),
      durationHrs: z.number().min(0.5),
      note: z.string(),
    }),
  })).optional(),
});
