import { Bus, CarFront, Plane, TrainFront } from 'lucide-react';
import { setTransport } from '@/store/slices/tripsSlice';
import { useAppDispatch } from '@/store/hooks';
import type { Trip, TransportMode } from '@/types';
import { inr } from '@/utils/format';

const ICONS: Record<TransportMode, typeof Bus> = { Train: TrainFront, Bus, Flight: Plane, Car: CarFront };

export default function TransportPanel({ trip }: { trip: Trip }) {
  const dispatch = useAppDispatch();
  return (
    <section aria-labelledby="transport-h">
      <h2 id="transport-h" className="font-display text-xl font-bold">How to get there</h2>
      <p className="mb-3 text-sm text-ink-soft">Round-trip estimates from {trip.preferences.origin}. Pick one and the budget updates.</p>
      <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-labelledby="transport-h">
        {trip.transport.map((o) => {
          const Icon = ICONS[o.mode];
          const on = o.mode === trip.selectedTransport;
          return (
            <button key={o.mode} role="radio" aria-checked={on} onClick={() => dispatch(setTransport({ id: trip.id, mode: o.mode }))}
              className={`rounded-2xl border p-4 text-left transition-colors ${on ? 'border-lagoon bg-lagoon-tint' : 'border-line bg-white hover:border-lagoon'}`}>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-semibold"><Icon size={18} />{o.mode}</span>
                {o.recommended && <span className="rounded-full bg-marigold px-2 py-0.5 text-xs font-semibold">Suggested</span>}
              </div>
              <p className="mt-2 font-display text-xl font-bold">{inr(o.costPerPerson)} <span className="text-sm font-medium text-ink-soft">per person</span></p>
              <p className="text-sm text-ink-soft">About {o.hours} hours each way</p>
              <p className="mt-1 text-sm text-ink-soft">{o.note}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
