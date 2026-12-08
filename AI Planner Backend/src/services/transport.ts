import type { TransportMode, TransportOption } from '../types';
import { roundTo } from '../utils';

/**
 * Estimates only. There is no public IRCTC API, so rail and bus fares are per-km rules of thumb.
 * Swap `flight` for Amadeus or a partner API when you have one.
 */
export function buildTransport(straightKm: number, roadKm: number, travelers: number): TransportOption[] {
  const opts: TransportOption[] = [];
  if (roadKm <= 2500) {
    opts.push({ mode: 'Train', costPerPerson: roundTo(roadKm * 1.05 * 2, 50), hours: Math.round(roadKm / 50), note: 'Sleeper or 3AC fares. Book early; IRCTC seats fill fast.' });
    opts.push({ mode: 'Bus', costPerPerson: roundTo(roadKm * 0.95 * 2, 50), hours: Math.round(roadKm / 42), note: 'Overnight sleeper coaches run on most routes.' });
  }
  if (straightKm > 450) {
    opts.push({ mode: 'Flight', costPerPerson: roundTo((2200 + straightKm * 1.4) * 2, 50), hours: Math.round(straightKm / 700 + 3), note: 'Includes airport time. Fares vary a lot by date.' });
  }
  if (roadKm <= 1500) {
    opts.push({ mode: 'Car', costPerPerson: roundTo((roadKm * 2 * 8) / Math.min(travelers, 4), 50), hours: Math.round(roadKm / 55), note: 'Fuel and tolls split between up to four people.' });
  }
  return opts.length ? opts : [{ mode: 'Car', costPerPerson: 500, hours: 2, note: 'A short local transfer.' }];
}

export function chooseTransport(options: TransportOption[], budget: number, travelers: number, days: number): TransportMode {
  const flight = options.find((o) => o.mode === 'Flight');
  if (flight && budget / travelers >= 12000 + 2000 * days) return 'Flight';
  const ground = options.filter((o) => o.mode === 'Train' || o.mode === 'Bus');
  const pool = ground.length ? ground : options;
  return pool.reduce((best, o) => (o.costPerPerson + o.hours * 100 < best.costPerPerson + best.hours * 100 ? o : best)).mode;
}
