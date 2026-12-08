import { Minus, Plus, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { setPrefs } from '@/store/slices/plannerSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { TRAVEL_STYLES, type TravelStyle } from '@/types';
import { inr } from '@/utils/format';
import { fetchDestinations } from '@/store/slices/destinationsSlice';

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <div>
      <span className="label" id={`l-${label}`}>{label}</span>
      <div className="flex items-center gap-3" role="group" aria-labelledby={`l-${label}`}>
        <button type="button" className="rounded-full border border-line bg-white p-2.5 hover:border-lagoon disabled:opacity-40" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)}><Minus size={16} /></button>
        <span className="w-8 text-center font-display text-xl font-bold" aria-live="polite">{value}</span>
        <button type="button" className="rounded-full border border-line bg-white p-2.5 hover:border-lagoon disabled:opacity-40" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)}><Plus size={16} /></button>
      </div>
    </div>
  );
}

export default function TripForm({ onSubmit, disabled }: { onSubmit: () => void; disabled: boolean }) {
  const dispatch = useAppDispatch();
  const prefs = useAppSelector((s) => s.planner.prefs);
  const destinations = useAppSelector((s) => s.destinations.items);
  const origins = useAppSelector((s) => s.destinations.origins);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (destinations.length === 0) dispatch(fetchDestinations());
  }, [dispatch, destinations.length]);

  const destName = destinations.find((d) => d.id === prefs.destination)?.name;
  const sameCity = destName === prefs.origin;
  const perDay = prefs.budget / prefs.travelers / prefs.days;

  const toggleStyle = (s: TravelStyle) =>
    dispatch(setPrefs({ styles: prefs.styles.includes(s) ? prefs.styles.filter((x) => x !== s) : [...prefs.styles, s] }));

  return (
    <form
      className="card space-y-6 p-5 sm:p-7"
      onSubmit={(e) => { e.preventDefault(); setTouched(true); if (!sameCity && prefs.budget >= 1000) onSubmit(); }}
      noValidate
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="origin">Starting from</label>
          <select id="origin" className="field" value={prefs.origin} onChange={(e) => dispatch(setPrefs({ origin: e.target.value }))}>
            {origins.map((origin) => <option key={origin.name} value={origin.name}>{origin.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="dest">Going to</label>
          <select id="dest" className="field" value={prefs.destination} onChange={(e) => dispatch(setPrefs({ destination: e.target.value }))}>
            {destinations.map((d) => <option key={d.id} value={d.id}>{d.name}{d.state ? `, ${d.state}` : ''}</option>)}
          </select>
        </div>
      </div>
      {sameCity && <p role="alert" className="-mt-3 text-sm text-coral">Your starting city and destination are the same. Pick a different destination.</p>}

      <div className="grid gap-5 sm:grid-cols-3">
        <Stepper label="Days" value={prefs.days} min={1} max={10} onChange={(n) => dispatch(setPrefs({ days: n }))} />
        <Stepper label="Travellers" value={prefs.travelers} min={1} max={8} onChange={(n) => dispatch(setPrefs({ travelers: n }))} />
        <div>
          <label className="label" htmlFor="start">Start date (optional)</label>
          <input id="start" type="date" className="field" value={prefs.startDate} onChange={(e) => dispatch(setPrefs({ startDate: e.target.value }))} />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="budget">Total budget</label>
        <div className="flex items-center gap-4">
          <div className="relative w-40 shrink-0">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft">₹</span>
            <input id="budget" type="number" min={1000} step={500} className="field !pl-8" value={prefs.budget || ''} onChange={(e) => dispatch(setPrefs({ budget: Number(e.target.value) }))} />
          </div>
          <input type="range" min={5000} max={200000} step={1000} className="w-full accent-lagoon" aria-label="Budget slider" value={Math.min(Math.max(prefs.budget, 5000), 200000)} onChange={(e) => dispatch(setPrefs({ budget: Number(e.target.value) }))} />
        </div>
        <p className="mt-2 text-sm text-ink-soft">
          {prefs.budget >= 1000 ? `That is about ${inr(perDay)} per person per day, travel included.` : touched ? <span className="text-coral">Enter a budget of at least ₹1,000.</span> : 'Include travel, stay, food and activities.'}
        </p>
      </div>

      <fieldset>
        <legend className="label">What kind of trip?</legend>
        <div className="flex flex-wrap gap-2">
          {TRAVEL_STYLES.map((s) => {
            const on = prefs.styles.includes(s);
            return <button key={s} type="button" aria-pressed={on} className={`chip ${on ? 'chip-on' : ''}`} onClick={() => toggleStyle(s)}>{s}</button>;
          })}
        </div>
      </fieldset>

      <button type="submit" className="btn btn-primary w-full !py-3.5 text-base sm:w-auto" disabled={disabled}>
        <Sparkles size={18} /> Plan my trip
      </button>
    </form>
  );
}
