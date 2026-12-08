import { Star } from 'lucide-react';
import { changeHotel } from '@/store/slices/tripsSlice';
import { useAppDispatch } from '@/store/hooks';
import type { Trip } from '@/types';
import { inr } from '@/utils/format';

export default function StayPanel({ trip }: { trip: Trip }) {
  const dispatch = useAppDispatch();
  const hotels = trip.hotelOptions ?? [trip.hotel].filter(Boolean);
  return (
    <section aria-labelledby="stay-h">
      <h2 id="stay-h" className="font-display text-xl font-bold">Where to stay</h2>
      <p className="mb-3 text-sm text-ink-soft">Prices are per room per night. Sample listings; confirm rates before booking.</p>
      <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-labelledby="stay-h">
        {hotels.map((h) => {
          const on = h.id === trip.hotel.id;
          return (
            <button key={h.id} role="radio" aria-checked={on} onClick={() => dispatch(changeHotel({ id: trip.id, hotelId: h.id }))}
              className={`rounded-2xl border p-4 text-left transition-colors ${on ? 'border-lagoon bg-lagoon-tint' : 'border-line bg-white hover:border-lagoon'}`}>
              <p className="font-semibold">{h.name}</p>
              <p className="text-sm text-ink-soft">{h.area}, {h.tier}</p>
              <div className="mt-2 flex items-center justify-between">
                <span className="font-display text-lg font-bold">{inr(h.pricePerNight)}</span>
                <span className="flex items-center gap-1 text-sm"><Star size={14} className="fill-marigold text-marigold" />{h.rating.toFixed(1)}</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
