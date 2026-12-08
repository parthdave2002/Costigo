import { CalendarDays, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks';
import type { DestinationData } from '@/types';
import { destinationImage } from '@/data/destinationImages';

export default function DestinationCard({ d }: { d: DestinationData }) {
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.auth.user);
  const image = destinationImage(d.id, d.name);

  const planTrip = () => {
    const destination = `/plan?to=${d.id}`;
    if (user) {
      navigate(destination);
    } else {
      navigate('/signin', { state: { from: destination } });
    }
  };

  return (
    <article className="card flex flex-col overflow-hidden">
      <div className="relative flex h-40 items-end overflow-hidden p-5"
        style={{ background: `linear-gradient(135deg, ${d.palette[0]}, ${d.palette[1]})` }}>
        {image && (
          <img src={image} alt={`${d.name} destination`}
            className="absolute inset-0 h-full w-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="relative z-10">
          <h3 className="font-display text-3xl font-extrabold text-white">{d.name}</h3>
          <p className="text-sm text-white/85">{d.state}</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm">{d.tagline}</p>
        <dl className="mt-4 space-y-1.5 text-sm text-ink-soft">
          <div className="flex items-center gap-2"><CalendarDays size={15} /><dt className="sr-only">Best season</dt><dd>{d.bestSeason}</dd></div>
          <div className="flex items-center gap-2"><MapPin size={15} /><dt className="sr-only">Places</dt><dd>{d.places.length} places to visit</dd></div>
        </dl>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {d.places.slice(0, 3).map((p) => <li key={p.id} className="rounded-full bg-mist px-2.5 py-1 text-xs">{p.name}</li>)}
        </ul>
        <button type="button" onClick={planTrip} className="btn btn-dark mt-5 self-start">Plan a trip to {d.name}</button>
      </div>
    </article>
  );
}
