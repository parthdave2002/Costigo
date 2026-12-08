import { Lightbulb } from 'lucide-react';
import type { Trip } from '@/types';
import { inr } from '@/utils/format';
import { verdictLabel, verdictStyle } from './Ticket';

const ROWS = [
  { key: 'transport', label: 'Getting there and back', color: '#12263F' },
  { key: 'stay', label: 'Stay', color: '#0F7C77' },
  { key: 'food', label: 'Food', color: '#F5B335' },
  { key: 'activities', label: 'Activities', color: '#E8604C' },
  { key: 'local', label: 'Local transport', color: '#5B6CFF' },
  { key: 'misc', label: 'Buffer (8%)', color: '#9AA9B8' },
] as const;

export default function BudgetPanel({ trip }: { trip: Trip }) {
  const b = trip.budget;
  return (
    <section className="card p-5" aria-labelledby="budget-h">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="budget-h" className="font-display text-lg font-bold">Budget</h2>
          <p className="font-display text-3xl font-extrabold">{inr(b.total)}</p>
          <p className="text-sm text-ink-soft">of your {inr(trip.preferences.budget)} budget, {inr(b.perPerson)} each</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${verdictStyle[trip.verdict]}`}>{verdictLabel[trip.verdict]}</span>
      </div>

      <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-mist" role="img" aria-label="Budget split by category">
        {ROWS.map((r) => <span key={r.key} style={{ width: `${(b[r.key] / b.total) * 100}%`, background: r.color }} />)}
      </div>

      <dl className="mt-4 space-y-2 text-sm">
        {ROWS.map((r) => (
          <div key={r.key} className="flex items-center justify-between">
            <dt className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: r.color }} />{r.label}</dt>
            <dd className="font-semibold">{inr(b[r.key])}</dd>
          </div>
        ))}
      </dl>

      {trip.tips.length > 0 && (
        <ul className="mt-5 space-y-2 rounded-xl bg-marigold-tint p-3.5 text-sm">
          {trip.tips.map((t) => (
            <li key={t} className="flex gap-2"><Lightbulb size={16} className="mt-0.5 shrink-0 text-marigold-dark" />{t}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
