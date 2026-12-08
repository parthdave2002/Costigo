import type { BudgetBreakdown, DayPlan, Hotel, TransportOption, TransportMode, TripPreferences, Verdict } from '../types';
import { inr, roundTo } from '../utils';

// Keep these constants identical to the frontend's src/utils/budget.ts so both sides agree.
export const FOOD_ALLOWANCE = 250; // breakfast + lunch per person per day
export const LOCAL_PER_DAY = 450; // per room per day
export const MISC_RATE = 0.08;

export interface TripCore {
  preferences: TripPreferences;
  days: DayPlan[];
  hotel: Hotel;
  hotelOptions: Hotel[];
  transport: TransportOption[];
  selectedTransport: TransportMode;
}
export interface Totals { budget: BudgetBreakdown; verdict: Verdict; tips: string[] }

export const roomsFor = (travelers: number) => Math.ceil(travelers / 2);
export const nightsFor = (days: number) => Math.max(days - 1, 0);

/** All money maths happens here. The AI only suggests; it never calculates. */
export function computeTotals(t: TripCore): Totals {
  const { travelers, budget } = t.preferences;
  const rooms = roomsFor(travelers);
  const nights = nightsFor(t.days.length);
  const sel = t.transport.find((o) => o.mode === t.selectedTransport) ?? t.transport[0];

  const transport = sel.costPerPerson * travelers;
  const stay = t.hotel.pricePerNight * rooms * nights;
  const food = t.days.reduce((s, d) => s + (FOOD_ALLOWANCE + d.dinner.avgCostPerPerson) * travelers, 0);
  const activities = t.days.reduce((s, d) => s + d.activities.reduce((a, x) => a + x.costPerPerson, 0) * travelers, 0);
  const local = LOCAL_PER_DAY * rooms * t.days.length;
  const misc = roundTo((transport + stay + food + activities + local) * MISC_RATE, 10);
  const total = transport + stay + food + activities + local + misc;

  const breakdown: BudgetBreakdown = { transport, stay, food, activities, local, misc, total, perPerson: Math.round(total / travelers) };
  const verdict: Verdict = total <= budget ? 'within' : total <= budget * 1.1 ? 'tight' : 'over';
  return { budget: breakdown, verdict, tips: tips(t, breakdown, verdict, sel, rooms, nights) };
}

function tips(t: TripCore, b: BudgetBreakdown, verdict: Verdict, sel: TransportOption, rooms: number, nights: number): string[] {
  const out: string[] = [];
  const { travelers, budget } = t.preferences;
  if (verdict === 'within') {
    if (budget - b.total > budget * 0.15) out.push(`About ${inr(budget - b.total)} is left over. A nicer stay or one more paid activity would still fit.`);
    return out;
  }
  out.push(`This plan costs ${inr(b.total - budget)} more than your ${inr(budget)} budget.`);
  const cheapest = [...t.transport].sort((a, c) => a.costPerPerson - c.costPerPerson)[0];
  if (cheapest.mode !== sel.mode) out.push(`Going by ${cheapest.mode.toLowerCase()} instead of ${sel.mode.toLowerCase()} saves about ${inr((sel.costPerPerson - cheapest.costPerPerson) * travelers)}.`);
  const cheapHotel = [...t.hotelOptions].sort((a, c) => a.pricePerNight - c.pricePerNight)[0];
  if (cheapHotel && cheapHotel.pricePerNight < t.hotel.pricePerNight && nights > 0) {
    out.push(`Staying at ${cheapHotel.name} saves ${inr((t.hotel.pricePerNight - cheapHotel.pricePerNight) * rooms * nights)}.`);
  }
  const priciest = t.days.flatMap((d) => d.activities).sort((a, c) => c.costPerPerson - a.costPerPerson)[0];
  if (priciest && priciest.costPerPerson > 0) out.push(`Skipping ${priciest.name} saves ${inr(priciest.costPerPerson * travelers)}.`);
  return out;
}
