import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Quote,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import DestinationCard from '@/components/DestinationCard';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchDestinations } from '@/store/slices/destinationsSlice';
import { destinationImage } from '@/data/destinationImages';

const steps = [
  { icon: MapPin, t: 'Choose your destination', d: 'Tell us where you want to go and when you are travelling.' },
  { icon: CalendarDays, t: 'Set your trip details', d: 'Add the number of days, travellers and preferred travel style.' },
  { icon: Wallet, t: 'Choose your budget', d: 'Set a spending range so every recommendation stays realistic.' },
  { icon: Sparkles, t: 'Get your complete plan', d: 'Receive a day-by-day itinerary, map, stays, transport and budget.' },
];

const trustStats = [
  { value: '50K+', label: 'Trips planned', icon: Users },
  { value: '100+', label: 'Destinations', icon: MapPin },
  { value: '4.9/5', label: 'Traveler rating', icon: Star },
  { value: '24/7', label: 'Trip planning', icon: CalendarDays },
];

const testimonials = [
  {
    quote: 'Wayfare turned our scattered ideas into a trip that actually fit our budget. The day-by-day plan made everything feel easy.',
    name: 'Priya Shah',
    trip: 'Goa getaway',
    initials: 'PS',
    accent: 'bg-lagoon-tint text-lagoon-dark',
  },
  {
    quote: 'I loved seeing the map, stays and budget together. We changed one day and every cost updated instantly.',
    name: 'Arjun Mehta',
    trip: 'Jaipur weekend',
    initials: 'AM',
    accent: 'bg-coral-tint text-coral',
  },
  {
    quote: 'The route was realistic, with enough time to enjoy each place. It felt planned by someone who knows mountain travel.',
    name: 'Neha Kapoor',
    trip: 'Manali adventure',
    initials: 'NK',
    accent: 'bg-marigold-tint text-ink',
  },
  {
    quote: 'Planning family travel usually takes days. Wayfare gave us a sensible itinerary in minutes and kept the budget visible.',
    name: 'Rahul Verma',
    trip: 'Kerala family trip',
    initials: 'RV',
    accent: 'bg-lagoon-tint text-lagoon-dark',
  },
  {
    quote: 'The map and activity timings helped us avoid cramming too much into one day. Our itinerary felt relaxed and complete.',
    name: 'Ananya Rao',
    trip: 'Hampi heritage tour',
    initials: 'AR',
    accent: 'bg-coral-tint text-coral',
  },
  {
    quote: 'I changed hotels, transport and activities without losing track of the total. It made the trip much easier to plan.',
    name: 'Kabir Singh',
    trip: 'Rajasthan road trip',
    initials: 'KS',
    accent: 'bg-marigold-tint text-ink',
  },
];

export default function Home() {
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const testimonialTrackRef = useRef<HTMLDivElement>(null);
  const dispatch = useAppDispatch();
  const destinations = useAppSelector((state) => state.destinations.items);

  useEffect(() => {
    if (destinations.length === 0) dispatch(fetchDestinations());
  }, [dispatch, destinations.length]);

  const scrollToTestimonial = (index: number) => {
    const track = testimonialTrackRef.current;
    const card = track?.children[index] as HTMLElement | undefined;
    if (!track || !card) return;

    track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: 'smooth' });
    setTestimonialIndex(index);
  };

  const showPreviousTestimonial = () => {
    scrollToTestimonial((testimonialIndex - 1 + testimonials.length) % testimonials.length);
  };

  const showNextTestimonial = () => {
    scrollToTestimonial((testimonialIndex + 1) % testimonials.length);
  };

  useEffect(() => {
    const timer = window.setInterval(showNextTestimonial, 5000);
    return () => window.clearInterval(timer);
  }, [testimonialIndex]);

  return (
    <>
      <section className="container-x grid items-center gap-12 py-12 lg:grid-cols-[1.1fr_1fr] lg:py-20">
        <div>
          <h1 className="text-balance text-5xl font-extrabold leading-[1.05] sm:text-6xl">
            Your whole trip, planned in under a minute.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-ink-soft">
            Enter where you are starting, where you are headed and what you can spend. You get a day-by-day plan, a map, a place to stay and a budget that adds up.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/plan" className="btn btn-primary !px-7 !py-3.5 text-base">Plan my trip</Link>
            <Link to="/explore" className="btn btn-ghost !px-7 !py-3.5 text-base">Explore destinations</Link>
          </div>
        </div>
        <div className="card relative overflow-hidden p-6 sm:p-8">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-lagoon-dark">Live trip planning</p>
          <h2 className="mt-3 font-display text-3xl font-extrabold">Build a complete itinerary</h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-ink-soft">Destinations, places, stays and prices are loaded from the backend and generated through your travel API.</p>
          <Link to="/plan" className="btn btn-primary mt-6">Start planning</Link>
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="container-x">
          <dl className="grid grid-cols-2 divide-x divide-line py-7 md:grid-cols-4">
            {trustStats.map(({ value, label, icon: Icon }) => (
              <div key={label} className="flex items-center justify-center gap-3 px-3 text-center even:border-r-0 md:border-r md:last:border-r-0">
                <Icon size={20} className="hidden text-lagoon sm:block" aria-hidden="true" />
                <div>
                  <dt className="font-display text-2xl font-extrabold text-ink sm:text-3xl">{value}</dt>
                  <dd className="mt-1 text-xs font-semibold text-ink-soft sm:text-sm">{label}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-coral">
              <TrendingUp size={17} aria-hidden="true" />
              Travelers' favorites
            </p>
            <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">Trending trips</h2>
          </div>
          <Link to="/explore" className="text-sm font-semibold text-lagoon-dark underline underline-offset-4">Explore all</Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {destinations.slice(0, 4).map((destination, index) => {
            const lowestStay = destination.hotels.length
              ? Math.min(...destination.hotels.map((hotel) => hotel.pricePerNight))
              : null;
            const image = destinationImage(destination.id, destination.name);
            return (
              <article key={destination.id} className="group card overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:shadow-xl">
                <div
                  className="relative flex h-44 items-end overflow-hidden p-5"
                  style={{ background: `linear-gradient(135deg, ${destination.palette[0]}, ${destination.palette[1]})` }}
                >
                  {image && (
                    <img src={image} alt={`${destination.name} destination`}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <span className="absolute right-4 top-4 z-10 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-ink shadow-sm">
                    #{index + 1} Trending
                  </span>
                  <div className="relative z-10">
                    <p className="text-sm font-semibold text-white/75">{destination.state}</p>
                    <h3 className="mt-1 font-display text-3xl font-extrabold text-white">{destination.name}</h3>
                  </div>
                </div>
                <div className="p-5">
                  <p className="text-sm leading-6 text-ink-soft">{destination.tagline}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
                    <div>
                      <p className="text-xs text-ink-soft">Stay from</p>
                      <p className="mt-0.5 font-bold text-ink">{lowestStay ? `₹${lowestStay.toLocaleString('en-IN')} / night` : 'Generated for your trip'}</p>
                    </div>
                    <Link
                      to={`/plan?to=${destination.id}`}
                      className="rounded-full bg-ink px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-lagoon-dark"
                    >
                      Plan trip
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="overflow-hidden bg-white py-16">
        <div className="container-x">
          <div className="mx-auto max-w-xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-lagoon-dark">How Wayfare works</p>
            <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">A complete trip in four simple steps</h2>
          </div>
          <ol className="relative mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div className="absolute left-[12%] right-[12%] top-10 hidden border-t-2 border-dashed border-lagoon/30 lg:block" aria-hidden="true" />
            {steps.map(({ icon: Icon, t, d }, index) => (
              <li key={t} className="group relative text-center">
                <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-lagoon-tint text-lagoon-dark shadow-lg transition-all duration-500 group-hover:-translate-y-2 group-hover:bg-lagoon group-hover:text-white">
                  <Icon size={30} className="transition-transform duration-500 group-hover:scale-110" aria-hidden="true" />
                  <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-marigold text-xs font-extrabold text-ink">
                    {index + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-bold">{t}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-ink-soft">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-3xl font-extrabold sm:text-4xl">Popular destinations</h2>
          <Link to="/explore" className="text-sm font-semibold text-lagoon-dark underline underline-offset-4">See all</Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.slice(0, 3).map((d) => <DestinationCard key={d.id} d={d} />)}
        </div>
      </section>

      <section className="container-x pb-20">
        <div className="rounded-[28px] bg-ink p-8 text-white sm:p-12">
          <h2 className="max-w-xl text-3xl font-extrabold sm:text-4xl">We tell you when the budget does not work</h2>
          <p className="mt-4 max-w-xl text-white/80">
            Costs are added up in code from fares, room rates and entry fees. If your plan runs over, you see by how much and which change saves the most.
          </p>
          <Link to="/plan" className="btn btn-primary mt-7">Try it with your budget</Link>
        </div>
      </section>


      <section className="bg-white py-16">
        <div className="container-x">
          <div className="flex items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-lagoon-dark">Traveler stories</p>
              <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">What travelers say</h2>
            </div>
            <div className="hidden gap-2 sm:flex">
              <button type="button" className="btn btn-ghost !rounded-full !p-2.5" onClick={showPreviousTestimonial} aria-label="Previous testimonial">
                <ChevronLeft size={20} />
              </button>
              <button type="button" className="btn btn-ghost !rounded-full !p-2.5" onClick={showNextTestimonial} aria-label="Next testimonial">
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
          <div className="mt-8 overflow-hidden" aria-live="polite">
            <div
              ref={testimonialTrackRef}
              className="flex gap-6 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {testimonials.map((testimonial) => (
                <article key={testimonial.name} className="card flex min-w-full flex-col p-6 sm:min-w-[calc((100%-1.5rem)/2)] sm:p-7 lg:min-w-[calc((100%-3rem)/3)]">
                <div className="flex items-center justify-between">
                  <Quote size={28} className="text-lagoon" aria-hidden="true" />
                  <div className="flex gap-0.5 text-marigold" aria-label="5 out of 5 stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} size={16} fill="currentColor" aria-hidden="true" />
                    ))}
                  </div>
                </div>
                <blockquote className="mt-5 flex-1 text-lg leading-7 text-ink-soft">
                  “{testimonial.quote}”
                </blockquote>
                <div className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-full font-bold ${testimonial.accent}`}>
                    {testimonial.initials}
                  </span>
                  <div>
                    <p className="font-bold">{testimonial.name}</p>
                    <p className="text-sm text-ink-soft">{testimonial.trip}</p>
                  </div>
                </div>
                </article>
              ))}
            </div>
          </div>
          <div className="mt-5 flex items-center justify-center gap-2">
            {testimonials.map((testimonial, index) => (
              <button
                key={testimonial.name}
                type="button"
                className={`h-2.5 rounded-full transition-all ${testimonialIndex === index ? 'w-8 bg-lagoon' : 'w-2.5 bg-line hover:bg-lagoon/40'}`}
                onClick={() => setTestimonialIndex(index)}
                aria-label={`Show testimonial from ${testimonial.name}`}
                aria-current={testimonialIndex === index ? 'true' : undefined}
              />
            ))}
          </div>
          <div className="mt-4 flex justify-center gap-2 sm:hidden">
            <button type="button" className="btn btn-ghost !rounded-full !p-2.5" onClick={showPreviousTestimonial} aria-label="Previous testimonial">
              <ChevronLeft size={20} />
            </button>
            <button type="button" className="btn btn-ghost !rounded-full !p-2.5" onClick={showNextTestimonial} aria-label="Next testimonial">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
