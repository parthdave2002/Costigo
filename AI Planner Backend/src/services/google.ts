import { env } from '../config/env';
import { PlaceCache } from '../models/PlaceCache';
import { findKnown } from '../data/known';
import { AppError, haversineKm } from '../utils';

export const googleEnabled = Boolean(env.GOOGLE_MAPS_API_KEY);

export interface Found { id: string; name: string; lat: number; lng: number; rating?: number }

interface PlacesResponse {
  places?: { id: string; displayName?: { text: string }; location?: { latitude: number; longitude: number }; rating?: number }[];
}

async function searchText(textQuery: string, bias?: [number, number]): Promise<Found | null> {
  const key = env.GOOGLE_MAPS_API_KEY!;
  const body: Record<string, unknown> = { textQuery, maxResultCount: 1 };
  if (bias) body.locationBias = { circle: { center: { latitude: bias[0], longitude: bias[1] }, radius: 50000 } };
  const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': key,
      // Field mask keeps the request in the cheapest billing tier.
      'X-Goog-FieldMask': 'places.id,places.displayName,places.location,places.rating',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new AppError(502, 'The places service is unavailable. Try again shortly.');
  const p = ((await res.json()) as PlacesResponse).places?.[0];
  if (!p?.location) return null;
  return { id: p.id, name: p.displayName?.text ?? textQuery, lat: p.location.latitude, lng: p.location.longitude, rating: p.rating };
}

async function cached(key: string, load: () => Promise<Found | null>): Promise<Found | null> {
  const hit = await PlaceCache.findOne({ key }).lean();
  if (hit) return (hit.value as Found | null) ?? null;
  const value = await load();
  await PlaceCache.updateOne({ key }, { $set: { value, createdAt: new Date() } }, { upsert: true });
  return value;
}

/** Returns the real place near the destination, or null if Google cannot find one within 80 km. */
export async function verifyPlace(name: string, destName: string, center: [number, number]): Promise<Found | null> {
  const key = `place:${destName.toLowerCase()}:${name.toLowerCase()}`;
  const found = await cached(key, () => searchText(`${name}, ${destName}`, center));
  if (!found) return null;
  return haversineKm(center, [found.lat, found.lng]) <= 80 ? found : null;
}

/** City coordinates: built-in table first, then Google, otherwise a clear error. */
export async function geocodeCity(query: string): Promise<{ name: string; lat: number; lng: number }> {
  const known = findKnown(query);
  if (known) return known;
  if (googleEnabled) {
    const f = await cached(`city:${query.toLowerCase()}`, () => searchText(`${query}, India`));
    if (f) return { name: query, lat: f.lat, lng: f.lng };
  }
  throw new AppError(422, `We could not find "${query}". Check the spelling or try a larger nearby city.`);
}

/** Driving distance in km via the Routes API, or null if unavailable (caller falls back to an estimate). */
export async function drivingKm(from: [number, number], to: [number, number]): Promise<number | null> {
  if (!googleEnabled) return null;
  try {
    const res = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': env.GOOGLE_MAPS_API_KEY!, 'X-Goog-FieldMask': 'routes.distanceMeters' },
      body: JSON.stringify({
        origin: { location: { latLng: { latitude: from[0], longitude: from[1] } } },
        destination: { location: { latLng: { latitude: to[0], longitude: to[1] } } },
        travelMode: 'DRIVE',
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const m = ((await res.json()) as { routes?: { distanceMeters?: number }[] }).routes?.[0]?.distanceMeters;
    return m ? m / 1000 : null;
  } catch {
    return null;
  }
}
