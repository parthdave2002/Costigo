import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import TripCard from '@/components/TripCard';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchTrips } from '@/store/slices/tripsSlice';
import { fetchDestinations } from '@/store/slices/destinationsSlice';

type Filter = 'all' | 'upcoming' | 'past';

export default function MyTrips() {
  const trips = useAppSelector((s) => s.trips.items);
  const user = useAppSelector((s) => s.auth.user);
  const dispatch = useAppDispatch();
  const [filter, setFilter] = useState<Filter>('all');
  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    if (user) dispatch(fetchTrips());
  }, [dispatch, user]);
  useEffect(() => {
    dispatch(fetchDestinations());
  }, [dispatch]);

  const shown = trips.filter((t) => {
    const d = t.preferences.startDate;
    if (filter === 'upcoming') return !d || d >= today;
    if (filter === 'past') return !!d && d < today;
    return true;
  });

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold">My trips</h1>
          <p className="mt-2 text-ink-soft">Trips are synced with your account and available in Redux. Trips without a date count as upcoming.</p>
        </div>
        <Link to="/plan" className="btn btn-primary">Plan a new trip</Link>
      </div>

      <div className="mt-6 flex gap-2" role="group" aria-label="Filter trips">
        {(['all', 'upcoming', 'past'] as Filter[]).map((f) => (
          <button key={f} aria-pressed={filter === f} className={`chip capitalize ${filter === f ? 'chip-on' : ''}`} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <h2 className="font-display text-xl font-bold">{trips.length === 0 ? 'No trips yet' : `No ${filter} trips`}</h2>
          <p className="mx-auto mt-2 max-w-sm text-ink-soft">Tell us where you want to go and your first plan will show up here.</p>
          <Link to="/plan" className="btn btn-dark mt-5">Plan a trip</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((t) => <TripCard key={t.id} trip={t} />)}
        </div>
      )}
    </div>
  );
}
