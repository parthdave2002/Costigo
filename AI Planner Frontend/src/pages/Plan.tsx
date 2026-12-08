import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import GeneratingPanel from '@/components/GeneratingPanel';
import TripForm from '@/components/TripForm';
import { generateTrip, setPrefs } from '@/store/slices/plannerSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { inr, plural } from '@/utils/format';
import { fetchDestinations } from '@/store/slices/destinationsSlice';

export default function Plan() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { prefs, status, error } = useAppSelector((s) => s.planner);
  const destinations = useAppSelector((s) => s.destinations.items);

  useEffect(() => {
    const to = params.get('to');
    if (destinations.length === 0) dispatch(fetchDestinations());
    if (to && destinations.some((d) => d.id === to)) dispatch(setPrefs({ destination: to }));
  }, [params, dispatch, destinations]);

  const dest = destinations.find((d) => d.id === prefs.destination);
  const submit = () => {
    dispatch(generateTrip(prefs)).unwrap().then((trip) => navigate(`/trips/${trip.id}`)).catch(() => undefined);
  };

  return (
    <div className="container-x py-10">
      <h1 className="text-4xl font-extrabold">Plan a trip</h1>
      <p className="mt-2 max-w-xl text-ink-soft">Answer a few questions. You can change anything on the next screen.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <TripForm onSubmit={submit} disabled={status === 'loading'} />
          {status === 'failed' && error && (
            <p role="alert" className="mt-4 rounded-xl bg-coral-tint p-4 text-sm text-[#A8321F]">{error}</p>
          )}
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          {status === 'loading' ? (
            <GeneratingPanel />
          ) : (
            <div className="card p-6">
              <h2 className="font-display text-xl font-bold">Your trip so far</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between"><dt className="text-ink-soft">Route</dt><dd className="font-semibold">{prefs.origin} to {dest?.name}</dd></div>
                <div className="flex justify-between"><dt className="text-ink-soft">Length</dt><dd className="font-semibold">{plural(prefs.days, 'day')}, {plural(Math.max(prefs.days - 1, 0), 'night')}</dd></div>
                <div className="flex justify-between"><dt className="text-ink-soft">Travellers</dt><dd className="font-semibold">{prefs.travelers}</dd></div>
                <div className="flex justify-between"><dt className="text-ink-soft">Budget</dt><dd className="font-semibold">{inr(prefs.budget || 0)}</dd></div>
                <div className="flex justify-between"><dt className="text-ink-soft">Best season</dt><dd className="font-semibold">{dest?.bestSeason}</dd></div>
              </dl>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
