import { ArrowLeft, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import BudgetPanel from '@/components/BudgetPanel';
import DayCard from '@/components/DayCard';
import StayPanel from '@/components/StayPanel';
import TransportPanel from '@/components/TransportPanel';
import TripMap, { dayColor } from '@/components/TripMap';
import { removeTrip } from '@/store/slices/tripsSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { formatDate } from '@/utils/format';
import NotFound from './NotFound';
import { fetchDestinations } from '@/store/slices/destinationsSlice';

export default function TripDetail() {
  const { id } = useParams();
  const trip = useAppSelector((s) => s.trips.items.find((t) => t.id === id));
  const dest = useAppSelector((s) => {
    const destination = trip?.preferences.destination.trim().toLowerCase();
    if (!destination) return undefined;
    return s.destinations.items.find((item) =>
      item.id.toLowerCase() === destination ||
      item.name.toLowerCase() === destination);
  });
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  useEffect(() => {
    dispatch(fetchDestinations());
  }, [dispatch]);

  if (!trip) return <NotFound message="We could not find that trip. It may have been deleted." />;

  return (
    <div className="container-x py-8">
      <Link to="/trips" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"><ArrowLeft size={16} />My trips</Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold">{trip.title}</h1>
          <p className="mt-1 text-ink-soft">
            {trip.preferences.origin} to {dest?.name}. {trip.summary}
            {trip.preferences.startDate && ` Leaving ${formatDate(trip.preferences.startDate)}.`}
          </p>
        </div>
        <button className="btn btn-ghost" onClick={() => { if (window.confirm('Delete this trip? This cannot be undone.')) { dispatch(removeTrip(trip.id)); navigate('/trips'); } }}>
          <Trash2 size={16} /> Delete trip
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_420px]">
        <aside className="order-1 space-y-5 lg:order-2 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto">
          <div className="card overflow-hidden">
            <div className="flex flex-wrap gap-2 border-b border-line p-3" role="group" aria-label="Show on map">
              <button className={`chip ${selectedDay === null ? 'chip-on' : ''}`} aria-pressed={selectedDay === null} onClick={() => setSelectedDay(null)}>All days</button>
              {trip.days.map((d) => (
                <button key={d.day} className={`chip ${selectedDay === d.day ? 'chip-on' : ''}`} aria-pressed={selectedDay === d.day} onClick={() => setSelectedDay(d.day)}>
                  <span className="h-2 w-2 rounded-full" style={{ background: dayColor(d.day) }} />Day {d.day}
                </button>
              ))}
            </div>
            <div className="h-72 sm:h-80"><TripMap trip={trip} selectedDay={selectedDay} /></div>
          </div>
          <BudgetPanel trip={trip} />
        </aside>

        <div className="order-2 space-y-10 lg:order-1">
          <TransportPanel trip={trip} />
          <StayPanel trip={trip} />
          <section aria-labelledby="days-h">
            <h2 id="days-h" className="mb-3 font-display text-xl font-bold">Day by day</h2>
            <div className="space-y-4">
              {trip.days.map((d) => (
                <DayCard key={d.day} tripId={trip.id} day={d} active={selectedDay === d.day} onSelect={() => setSelectedDay(d.day)} suggestions={trip.meta?.placeSuggestions ?? dest?.places ?? []} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
