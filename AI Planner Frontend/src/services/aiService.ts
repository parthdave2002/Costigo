import type { Trip, TripPreferences } from '@/types';

export const GENERATION_STEPS = [
  'Reading your preferences',
  'Picking places that match your style',
  'Checking distances and routes',
  'Choosing where to stay and eat',
  'Adding up the budget',
];

export async function generateTrip(
  prefs: TripPreferences,
  onProgress: (step: number) => void,
): Promise<Trip> {
  const api = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '');
  if (!api) throw new Error('VITE_API_URL is required to generate trips from the backend.');

  let accessToken: string | undefined;
  try {
    const saved = localStorage.getItem('wayfare:v1');
    accessToken = saved
      ? (JSON.parse(saved) as { auth?: { accessToken?: string } }).auth?.accessToken
      : undefined;
  } catch {
    accessToken = undefined;
  }

  for (let step = 0; step < 2; step++) onProgress(step);

  const response = await fetch(`${api}/trips/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: JSON.stringify(prefs),
  });

  if (!response.ok) {
    let message = 'The server could not generate this trip.';
    try {
      const body = await response.json() as { message?: string };
      if (body.message) message = body.message;
    } catch {
      // Keep the generic server error.
    }
    throw new Error(message);
  }

  return await response.json() as Trip;
}
