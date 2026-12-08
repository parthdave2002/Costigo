import type { BudgetBreakdown, DayPlan, Hotel, TransportOption, TransportMode, TripPreferences, Verdict } from '@/types';
import { inr, roundTo } from './format';

/** Breakfast + lunch allowance per person per day. Dinner comes from the chosen restaurant. */
export const FOOD_ALLOWANCE = 250;
/** Autos, taxis and scooter rental per room per day. */
export const LOCAL_PER_DAY = 450;
export const MISC_RATE = 0.08;

export interface TripCore {
  preferences: TripPreferences;
  days: DayPlan[];
  hotel: Hotel;
  transport: TransportOption[];
  selectedTransport: TransportMode;
  hotelOptions?: Hotel[];
}

export interface Totals {
  budget: BudgetBreakdown;
  verdict: Verdict;
  tips: string[];
}

export const roomsFor = (travelers: number) => Math.ceil(travelers / 2);
export const nightsFor = (days: number) => Math.max(days - 1, 0);

/** All money maths lives here, in code, never in the AI prompt. */
export function computeTotals(t: TripCore): Totals {
  const { travelers, budget } = t.preferences;
  const rooms = roomsFor(travelers);
  const nights = nightsFor(t.days.length);
  const sel = t.transport.find((o) => o.mode === t.selectedTransport) ?? t.transport[0];

  const transport = sel.costPerPerson * travelers;
  const stay = t.hotel.pricePerNight * rooms * nights;
  const food = t.days.reduce((s, d) => s + (FOOD_ALLOWANCE + d.dinner.avgCostPerPerson) * travelers, 0);
  const activities = t.days.reduce(
    (s, d) => s + d.activities.reduce((a, x) => a + x.costPerPerson, 0) * travelers,
    0,
  );
  const local = LOCAL_PER_DAY * rooms * t.days.length;
  const misc = roundTo((transport + stay + food + activities + local) * MISC_RATE, 10);
  const total = transport + stay + food + activities + local + misc;

  const breakdown: BudgetBreakdown = {
    transport, stay, food, activities, local, misc, total,
    perPerson: Math.round(total / travelers),
  };

  const verdict: Verdict = total <= budget ? 'within' : total <= budget * 1.1 ? 'tight' : 'over';
  return { budget: breakdown, verdict, tips: buildTips(t, breakdown, verdict, sel, rooms, nights) };
}

function buildTips(
  t: TripCore, b: BudgetBreakdown, verdict: Verdict, sel: TransportOption, rooms: number, nights: number,
): string[] {
  const tips: string[] = [];
  const { travelers, budget } = t.preferences;

  if (verdict === 'within') {
    if (budget - b.total > budget * 0.15) {
      tips.push(`About ${inr(budget - b.total)} is left over. A nicer stay or one more paid activity would still fit.`);
    }
    return tips;
  }

  tips.push(`This plan costs ${inr(b.total - budget)} more than your ${inr(budget)} budget.`);

  const cheapest = [...t.transport].sort((a, c) => a.costPerPerson - c.costPerPerson)[0];
  if (cheapest.mode !== sel.mode) {
    tips.push(`Going by ${cheapest.mode.toLowerCase()} instead of ${sel.mode.toLowerCase()} saves about ${inr((sel.costPerPerson - cheapest.costPerPerson) * travelers)}.`);
  }

  const cheapHotel = t.hotelOptions?.reduce((m, h) => (h.pricePerNight < m.pricePerNight ? h : m));
  if (cheapHotel && cheapHotel.pricePerNight < t.hotel.pricePerNight && nights > 0) {
    tips.push(`Staying at ${cheapHotel.name} saves ${inr((t.hotel.pricePerNight - cheapHotel.pricePerNight) * rooms * nights)}.`);
  }

  const priciest = t.days.flatMap((d) => d.activities).sort((a, c) => c.costPerPerson - a.costPerPerson)[0];
  if (priciest && priciest.costPerPerson > 0) {
    tips.push(`Skipping ${priciest.name} saves ${inr(priciest.costPerPerson * travelers)}.`);
  }
  return tips;
}
