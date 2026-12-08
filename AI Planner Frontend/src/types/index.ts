export type TravelStyle = 'Adventure' | 'Relaxation' | 'Culture' | 'Nature' | 'Food' | 'Nightlife';
export const TRAVEL_STYLES: TravelStyle[] = ['Adventure', 'Relaxation', 'Culture', 'Nature', 'Food', 'Nightlife'];

export type Slot = 'morning' | 'afternoon' | 'evening';
export type PlaceCategory = 'Beach' | 'Heritage' | 'Nature' | 'Adventure' | 'Food & Market' | 'Wellness' | 'Nightlife';
export type HotelTier = 'budget' | 'comfort' | 'premium';
export type TransportMode = 'Train' | 'Bus' | 'Flight' | 'Car';
export type Verdict = 'within' | 'tight' | 'over';
export type DestinationCategory = 'Beaches' | 'Mountains' | 'Heritage' | 'Nature';

export interface Place {
  id: string;
  name: string;
  category: PlaceCategory;
  lat: number;
  lng: number;
  costPerPerson: number;
  durationHrs: number;
  slot: Slot;
  styles: TravelStyle[];
  description: string;
}

export interface Hotel {
  id: string;
  name: string;
  tier: HotelTier;
  pricePerNight: number; // per room, INR
  rating: number;
  area: string;
  lat: number;
  lng: number;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  avgCostPerPerson: number;
  area: string;
  lat: number;
  lng: number;
}

export interface DestinationData {
  id: string;
  name: string;
  state: string;
  tagline: string;
  category: DestinationCategory;
  bestSeason: string;
  center: [number, number];
  palette: [string, string];
  places: Place[];
  hotels: Hotel[];
  restaurants: Restaurant[];
}

export interface Origin {
  name: string;
  lat: number;
  lng: number;
}

export interface TripPreferences {
  origin: string;
  destination: string; // destination id
  days: number;
  budget: number;
  travelers: number;
  styles: TravelStyle[];
  startDate: string; // ISO date or ''
}

export interface Activity {
  placeId: string;
  name: string;
  category: PlaceCategory;
  slot: Slot;
  lat: number;
  lng: number;
  costPerPerson: number;
  durationHrs: number;
  note: string;
}

export interface DayPlan {
  day: number;
  title: string;
  note?: string;
  activities: Activity[];
  dinner: Restaurant;
}

export interface TransportOption {
  mode: TransportMode;
  costPerPerson: number; // round trip
  hours: number; // one way
  note: string;
  recommended?: boolean;
}

export interface BudgetBreakdown {
  transport: number;
  stay: number;
  food: number;
  activities: number;
  local: number;
  misc: number;
  total: number;
  perPerson: number;
}

export interface TripMeta {
  aiProvider: string;
  placesVerified: boolean;
  droppedPlaces: string[];
  placeSuggestions?: Place[];
}

export interface Trip {
  id: string;
  createdAt: string;
  preferences: TripPreferences;
  title: string;
  summary: string;
  days: DayPlan[];
  hotel: Hotel;
  hotelOptions?: Hotel[];
  transport: TransportOption[];
  selectedTransport: TransportMode;
  budget: BudgetBreakdown;
  verdict: Verdict;
  tips: string[];
  meta?: TripMeta;
}

export interface User {
  id: string;
  name: string;
  email: string;
}
