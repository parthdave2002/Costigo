import { CalendarDays, Users } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import type { Trip, Verdict } from '@/types';
import { inr, plural } from '@/utils/format';

export const verdictLabel: Record<Verdict, string> = {
  within: 'Within budget',
  tight: 'Slightly over',
  over: 'Over budget',
};
export const verdictStyle: Record<Verdict, string> = {
  within: 'bg-lagoon-tint text-lagoon-dark',
  tight: 'bg-marigold-tint text-[#8A5A00]',
  over: 'bg-coral-tint text-[#A8321F]',
};

/** The hero ticket: a real generated trip, shown as a boarding pass. */
export default function Ticket({ trip }: { trip: Trip }) {
  const dest = useAppSelector((state) => state.destinations.items.find((item) => item.id === trip.preferences.destination));
  const shown = trip.days.slice(0, 3);
  return (
    <figure className="relative mx-auto w-full max-w-md rotate-0 drop-shadow-[0_24px_40px_rgba(18,38,63,0.18)] md:rotate-[-2deg]" aria-label="Sample itinerary ticket">
      <div className="rounded-t-[28px] bg-white px-6 pb-6 pt-7">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm text-ink-soft">From</p>
            <p className="font-display text-3xl font-extrabold">{trip.preferences.origin}</p>
          </div>
          <svg viewBox="0 0 120 24" className="mb-2 h-6 flex-1" aria-hidden="true">
            <path d="M2 18 C 30 2, 70 2, 110 14" fill="none" stroke="#0F7C77" strokeWidth="2" strokeDasharray="4 5" strokeLinecap="round" />
            <circle cx="112" cy="14" r="4" fill="#F5B335" />
          </svg>
          <div className="text-right">
            <p className="text-sm text-ink-soft">To</p>
            <p className="font-display text-3xl font-extrabold">{dest?.name}</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2 text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-mist px-3 py-1"><CalendarDays size={14} />{plural(trip.preferences.days, 'day')}</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-mist px-3 py-1"><Users size={14} />{plural(trip.preferences.travelers, 'traveller')}</span>
          <span className="rounded-full bg-mist px-3 py-1">Budget {inr(trip.preferences.budget)}</span>
        </div>
      </div>

      <div className="relative bg-white" aria-hidden="true">
        <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-mist" />
        <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-mist" />
        <div className="mx-5 border-t-2 border-dashed border-line" />
      </div>

      <div className="rounded-b-[28px] bg-white px-6 pb-6 pt-5">
        <ul className="space-y-2.5">
          {shown.map((d) => (
            <li key={d.day} className="flex gap-3 text-sm">
              <span className="w-12 shrink-0 font-semibold text-lagoon">Day {d.day}</span>
              <span>{d.title}</span>
            </li>
          ))}
          {trip.days.length > shown.length && (
            <li className="text-sm text-ink-soft">and {plural(trip.days.length - shown.length, 'more day')}</li>
          )}
        </ul>
        <div className="mt-5 flex items-center justify-between rounded-2xl bg-mist px-4 py-3">
          <div>
            <p className="text-xs text-ink-soft">Estimated total</p>
            <p className="font-display text-2xl font-extrabold">{inr(trip.budget.total)}</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${verdictStyle[trip.verdict]}`}>{verdictLabel[trip.verdict]}</span>
        </div>
      </div>
    </figure>
  );
}
