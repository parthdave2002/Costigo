import { CalendarDays, Trash2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { removeTrip } from '@/store/slices/tripsSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import type { Trip } from '@/types';
import { formatDate, inr, plural } from '@/utils/format';
import { verdictLabel, verdictStyle } from './Ticket';

export default function TripCard({ trip }: { trip: Trip }) {
  const dispatch = useAppDispatch();
  const dest = useAppSelector((state) => state.destinations.items.find((item) => item.id === trip.preferences.destination));
  const p = trip.preferences;
  return (
    <article className="card flex flex-col overflow-hidden">
      <div className="h-3" style={{ background: `linear-gradient(90deg, ${dest?.palette[0]}, ${dest?.palette[1]})` }} />
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl font-bold">{trip.title}</h3>
        <p className="text-sm text-ink-soft">{p.origin} to {dest?.name}</p>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <span className="inline-flex items-center gap-1.5"><CalendarDays size={14} />{p.startDate ? formatDate(p.startDate) : `Planned ${formatDate(trip.createdAt)}`}</span>
          <span className="inline-flex items-center gap-1.5"><Users size={14} />{plural(p.travelers, 'traveller')}</span>
        </p>
        <div className="mt-4 flex items-center justify-between">
          <span className="font-display text-xl font-extrabold">{inr(trip.budget.total)}</span>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${verdictStyle[trip.verdict]}`}>{verdictLabel[trip.verdict]}</span>
        </div>
        <div className="mt-5 flex items-center gap-2">
          <Link to={`/trips/${trip.id}`} className="btn btn-dark">Open trip</Link>
          <button className="rounded-full p-2.5 text-ink-soft hover:bg-coral-tint hover:text-coral" aria-label={`Delete ${trip.title}`}
            onClick={() => { if (window.confirm(`Delete "${trip.title}"? This cannot be undone.`)) dispatch(removeTrip(trip.id)); }}>
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}
