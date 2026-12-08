import { Schema, model } from 'mongoose';

/** Caches Google Places lookups for 30 days to cut cost and latency. `value: null` means "looked up, not found". */
const schema = new Schema({
  key: { type: String, required: true, unique: true },
  value: { type: Schema.Types.Mixed, default: null },
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 30 },
});

export const PlaceCache = model('PlaceCache', schema);
