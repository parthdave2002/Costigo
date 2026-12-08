import { Clock, Plus, Trash2, UtensilsCrossed } from 'lucide-react';
import { useState } from 'react';
import { addActivity, removeActivity } from '@/store/slices/tripsSlice';
import { useAppDispatch } from '@/store/hooks';
import type { DayPlan, Place } from '@/types';
import { inr } from '@/utils/format';
import { dayColor } from './TripMap';

export default function DayCard({ tripId, day, active, onSelect, suggestions = [] }: { tripId: string; day: DayPlan; active: boolean; onSelect: () => void; suggestions?: Place[] }) {
  console.log("suggestions >>>>>>>>>", suggestions)
  const dispatch = useAppDispatch();
  const [showAllSuggestions, setShowAllSuggestions] = useState(false);
  const plannedIds = new Set(day.activities.map((activity) => activity.placeId));
  const availableSuggestions = suggestions.filter((place) => !plannedIds.has(place.id));
  const visibleSuggestions = showAllSuggestions ? availableSuggestions : availableSuggestions.slice(0, 4);

  return (
    <article className={`card overflow-hidden ${active ? 'border-lagoon' : ''}`} onClick={onSelect}>
      <header className="flex items-center gap-3 border-b border-line px-5 py-4" style={{ borderLeft: `6px solid ${dayColor(day.day)}` }}>
        <div>
          <h3 className="font-display text-lg font-bold">Day {day.day}: {day.title}</h3>
          {day.note && <p className="text-sm text-ink-soft">{day.note}</p>}
        </div>
      </header>

      {day.activities.length === 0 ? (
        <p className="px-5 py-4 text-sm text-ink-soft">Nothing planned. Rest, wander, or add something from Explore.</p>
      ) : (
        <ul className="divide-y divide-line">
          {day.activities.map((a) => (
            <li key={a.placeId} className="flex items-start gap-3 px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{a.name}</p>
                <p className="text-sm text-ink-soft">{a.note}</p>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                  <span className="inline-flex items-center gap-1 capitalize text-ink-soft"><Clock size={14} />{a.slot}, about {a.durationHrs} h</span>
                  <span className="font-medium">{a.costPerPerson ? `${inr(a.costPerPerson)} per person` : 'Free'}</span>
                </p>
              </div>
              <button className="rounded-full p-2 text-ink-soft hover:bg-coral-tint hover:text-coral" aria-label={`Remove ${a.name} from day ${day.day}`}
                onClick={(e) => { e.stopPropagation(); dispatch(removeActivity({ id: tripId, day: day.day, placeId: a.placeId })); }}>
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <footer className="flex items-center gap-3 bg-mist px-5 py-3 text-sm">
        <UtensilsCrossed size={16} className="shrink-0 text-lagoon" />
        <span><strong>Dinner:</strong> {day.dinner.name}, {day.dinner.cuisine} in {day.dinner.area}. About {inr(day.dinner.avgCostPerPerson)} per person.</span>
      </footer>

      {availableSuggestions.length > 0 && (
        <div className="border-t border-line px-5 py-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h4 className="font-display font-bold">More places for Day {day.day}</h4>
            {availableSuggestions.length > 4 && (
              <button type="button" className="text-sm font-semibold text-lagoon hover:underline" onClick={() => setShowAllSuggestions((value) => !value)}>
                {showAllSuggestions ? 'Show less' : `Show all ${availableSuggestions.length}`}
              </button>
            )}
          </div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {visibleSuggestions.map((place) => (
              <li key={place.id} className="flex items-center gap-3 rounded-xl border border-line bg-white p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{place.name}</p>
                  <p className="mt-0.5 text-xs text-ink-soft">{place.category} · {place.durationHrs}h · {place.costPerPerson ? `${inr(place.costPerPerson)} per person` : 'Free'}</p>
                </div>
                <button type="button" className="rounded-full bg-lagoon-tint p-2 text-lagoon hover:bg-lagoon hover:text-white" aria-label={`Add ${place.name} to day ${day.day}`}
                  onClick={() => dispatch(addActivity({
                    id: tripId,
                    day: day.day,
                    activity: {
                      placeId: place.id,
                      name: place.name,
                      category: place.category,
                      slot: place.slot,
                      lat: place.lat,
                      lng: place.lng,
                      costPerPerson: place.costPerPerson,
                      durationHrs: place.durationHrs,
                      note: place.description,
                    },
                  }))}>
                  <Plus size={16} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
