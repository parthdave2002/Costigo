// Mirrors the frontend's src/types so the API returns exactly what the React app expects.
export const TRAVEL_STYLES = ['Adventure', 'Relaxation', 'Culture', 'Nature', 'Food', 'Nightlife'] as const;
export const PLACE_CATEGORIES = ['Beach', 'Heritage', 'Nature', 'Adventure', 'Food & Market', 'Wellness', 'Nightlife'] as const;
export const SLOTS = ['morning', 'afternoon', 'evening'] as const;
export const HOTEL_TIERS = ['budget', 'comfort', 'premium'] as const;
export const TRANSPORT_MODES = ['Train', 'Bus', 'Flight', 'Car'] as const;

export type TravelStyle = (typeof TRAVEL_STYLES)[number];
export type PlaceCategory = (typeof PLACE_CATEGORIES)[number];
export type Slot = (typeof SLOTS)[number];
export type HotelTier = (typeof HOTEL_TIERS)[number];
export type TransportMode = (typeof TRANSPORT_MODES)[number];
export type Verdict = 'within' | 'tight' | 'over';

export interface Place {
  id: string; name: string; category: PlaceCategory; lat: number; lng: number;
  costPerPerson: number; durationHrs: number; slot: Slot; styles: TravelStyle[]; description: string;
}
export interface Hotel {
  id: string; name: string; tier: HotelTier; pricePerNight: number; rating: number; area: string; lat: number; lng: number;
}
export interface Restaurant {
  id: string; name: string; cuisine: string; avgCostPerPerson: number; area: string; lat: number; lng: number;
}
export interface TripPreferences {
  origin: string; destination: string; days: number; budget: number; travelers: number;
  styles: TravelStyle[]; startDate: string;
}
export interface Activity {
  placeId: string; name: string; category: PlaceCategory; slot: Slot; lat: number; lng: number;
  costPerPerson: number; durationHrs: number; note: string;
}
export interface DayPlan { day: number; title: string; note?: string; activities: Activity[]; dinner: Restaurant }
export interface TransportOption {
  mode: TransportMode; costPerPerson: number; hours: number; note: string; recommended?: boolean;
}
export interface BudgetBreakdown {
  transport: number; stay: number; food: number; activities: number; local: number; misc: number; total: number; perPerson: number;
}
export interface TripMeta {
  aiProvider: string;
  placesVerified: boolean;
  droppedPlaces: string[];
  placeSuggestions: Place[];
}
export interface Trip {
  id: string;
  createdAt: string;
  preferences: TripPreferences;
  title: string;
  summary: string;
  days: DayPlan[];
  hotel: Hotel;
  /** Alternative stays the user can switch to (the frontend can read these instead of static data). */
  hotelOptions: Hotel[];
  transport: TransportOption[];
  selectedTransport: TransportMode;
  budget: BudgetBreakdown;
  verdict: Verdict;
  tips: string[];
  meta: TripMeta;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request { userId?: string }
  }
}
