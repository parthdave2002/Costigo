import { Schema, model } from 'mongoose';

export interface IDestination {
  destinationId: string;
  name: string;
  state: string;
  category: 'Beaches' | 'Mountains' | 'Heritage' | 'Nature';
  tagline: string;
  bestSeason: string;
  center: [number, number];
  palette: [string, string];
  places: unknown[];
  hotels: unknown[];
  restaurants: unknown[];
}

const destinationSchema = new Schema<IDestination>({
  destinationId: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true, trim: true },
  state: { type: String, default: '', trim: true },
  category: { type: String, enum: ['Beaches', 'Mountains', 'Heritage', 'Nature'], required: true },
  tagline: { type: String, default: '' },
  bestSeason: { type: String, default: '' },
  center: { type: [Number], required: true },
  palette: { type: [String], default: ['#2563EB', '#5BA8C7'] },
  places: { type: [Schema.Types.Mixed], default: [] },
  hotels: { type: [Schema.Types.Mixed], default: [] },
  restaurants: { type: [Schema.Types.Mixed], default: [] },
}, { timestamps: true });

destinationSchema.set('toJSON', {
  transform: (_doc, ret) => {
    const output = ret as IDestination & {
      id?: string;
      _id?: unknown;
      __v?: unknown;
      createdAt?: unknown;
      updatedAt?: unknown;
    };
    return {
      id: output.destinationId,
      name: output.name,
      state: output.state,
      category: output.category,
      tagline: output.tagline,
      bestSeason: output.bestSeason,
      center: output.center,
      palette: output.palette,
      places: output.places,
      hotels: output.hotels,
      restaurants: output.restaurants,
    };
  },
});

export const Destination = model<IDestination>('Destination', destinationSchema);
