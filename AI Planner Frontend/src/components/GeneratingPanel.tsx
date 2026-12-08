import { Check, Loader2 } from 'lucide-react';
import { GENERATION_STEPS } from '@/services/aiService';
import { useAppSelector } from '@/store/hooks';

export default function GeneratingPanel() {
  const step = useAppSelector((s) => s.planner.step);
  return (
    <div className="card p-6" role="status" aria-live="polite">
      <h2 className="font-display text-xl font-bold">Planning your trip</h2>
      <ul className="mt-5 space-y-3">
        {GENERATION_STEPS.map((label, i) => (
          <li key={label} className={`flex items-center gap-3 text-sm ${i > step ? 'text-ink-soft/60' : ''}`}>
            {i < step ? <Check size={18} className="text-lagoon" /> : i === step ? <Loader2 size={18} className="animate-spin text-marigold-dark" /> : <span className="h-[18px] w-[18px] rounded-full border border-line" />}
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
