import { Schema, model } from 'mongoose';

export interface IOrigin {
  name: string;
  lat: number;
  lng: number;
}

const originSchema = new Schema<IOrigin>({
  name: { type: String, required: true, unique: true, trim: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
}, { timestamps: true });

export const Origin = model<IOrigin>('Origin', originSchema);
