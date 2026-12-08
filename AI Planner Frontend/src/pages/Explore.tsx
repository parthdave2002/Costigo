import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import DestinationCard from '@/components/DestinationCard';
import type { DestinationCategory } from '@/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchDestinations } from '@/store/slices/destinationsSlice';

const CATEGORIES: ('All' | DestinationCategory)[] = ['All', 'Beaches', 'Mountains', 'Heritage', 'Nature'];

export default function Explore() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<'All' | DestinationCategory>('All');
  const dispatch = useAppDispatch();
  const { items, status, error } = useAppSelector((state) => state.destinations);

  useEffect(() => {
    dispatch(fetchDestinations());
  }, [dispatch]);

  const list = items.filter((d) =>
    (cat === 'All' || d.category === cat) &&
    `${d.name} ${d.state} ${d.places.map((p) => p.name).join(' ')}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="container-x py-10">
      <h1 className="text-4xl font-extrabold">Explore destinations</h1>
      <p className="mt-2 max-w-xl text-ink-soft">Browse beaches, mountains, heritage towns and green escapes, then plan a trip in one click.</p>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative sm:w-80">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
          <input className="field !pl-10" type="search" placeholder="Search places or states" aria-label="Search destinations" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Category">
          {CATEGORIES.map((c) => <button key={c} aria-pressed={cat === c} className={`chip ${cat === c ? 'chip-on' : ''}`} onClick={() => setCat(c)}>{c}</button>)}
        </div>
      </div>

      {status === 'loading' && (
        <p className="mt-10 text-ink-soft">Loading destinations...</p>
      )}
      {status === 'failed' && (
        <p role="alert" className="mt-10 rounded-xl bg-coral-tint p-4 text-sm text-[#A8321F]">{error}</p>
      )}
      {status === 'succeeded' && list.length === 0 ? (
        <p className="mt-10 text-ink-soft">Nothing matches “{q}”. Try a state name, or clear the category filter.</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((d) => <DestinationCard key={d.id} d={d} />)}
        </div>
      )}
    </div>
  );
}
