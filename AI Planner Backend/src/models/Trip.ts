import { Schema, model, type Types } from 'mongoose';

const M = Schema.Types.Mixed;

export interface ITrip {
  user: Types.ObjectId;
  preferences: unknown; title: string; summary: string; days: unknown[]; hotel: unknown; hotelOptions: unknown[];
  transport: unknown[]; selectedTransport: string; budget: unknown; verdict: string; tips: string[]; meta: unknown;
  createdAt: Date;
}

const tripSchema = new Schema<ITrip>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    preferences: { type: M, required: true },
    title: String,
    summary: String,
    days: { type: [M], default: [] },
    hotel: M,
    hotelOptions: { type: [M], default: [] },
    transport: { type: [M], default: [] },
    selectedTransport: String,
    budget: M,
    verdict: String,
    tips: { type: [String], default: [] },
    meta: M,
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
    toJSON: {
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = String(ret._id);
        delete ret._id; delete ret.__v; delete ret.user; delete ret.updatedAt;
        return ret;
      },
    },
  },
);

export const TripModel = model<ITrip>('Trip', tripSchema);
