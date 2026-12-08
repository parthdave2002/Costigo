
import { Compass, HeartHandshake, Map, Route } from 'lucide-react';

const storySections = [
  {
    eyebrow: 'Our story',
    title: 'Planning trips should feel exciting, not exhausting.',
    description:
      'Costigo brings destinations, travel time, stays, activities and everyday budgets into one clear plan. We help travelers spend less time comparing tabs and more time looking forward to the journey.',
    image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Traveler overlooking a scenic mountain landscape',
    accent: 'bg-marigold',
  },
  {
    eyebrow: 'Our approach',
    title: 'Every plan starts with the way you want to travel.',
    description:
      'Choose your pace, interests and budget. Costigo then creates a practical itinerary with logical routes, balanced days and transparent estimates you can adjust as your plans change.',
    image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Open road through a scenic destination',
    accent: 'bg-lagoon',
  },
  {
    eyebrow: 'What matters',
    title: 'Thoughtful details make a journey memorable.',
    description:
      'A place to stay nearby. Enough time for lunch. A sunset that does not feel rushed. We design around the moments between the landmarks, because those moments are often the ones travelers remember.',
    image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Friends enjoying a colorful travel experience',
    accent: 'bg-coral',
  },
];

const values = [
  { icon: Compass, title: 'Curiosity first', text: 'Discover places beyond the obvious route.' },
  { icon: Route, title: 'Plans that flow', text: 'Keep travel days realistic and well paced.' },
  { icon: HeartHandshake, title: 'Traveler friendly', text: 'Make choices simple, clear and flexible.' },
  { icon: Map, title: 'Built locally', text: 'Celebrate the character of every destination.' },
];

export default function About() {
  return (
    <main>
      <section className="relative min-h-[520px] overflow-hidden bg-ink">
        <img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=85"
          alt="Sunlit tropical coastline"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/65 to-ink/20" />
        <div className="container-x relative flex min-h-[520px] items-end py-14 sm:py-20">
          <div className="max-w-2xl text-white">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-marigold">About Costigo</p>
            <h1 className="mt-4 text-5xl font-extrabold leading-[1.05] sm:text-6xl">Plan less. Experience more.</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-white/80">
              We create thoughtful travel plans that feel personal, practical and ready to follow.
            </p>
          </div>
        </div>
      </section>

      <section className="container-x py-16 sm:py-20">
        <div className="space-y-16 sm:space-y-20">
          {storySections.map((section, index) => (
            <div key={section.title} className={`grid items-center gap-8 lg:grid-cols-2 lg:gap-16 ${index % 2 === 1 ? 'lg:[&>*:first-child]:order-2' : ''}`}>
              <div className="relative">
                <div className={`absolute -bottom-5 h-24 w-24 rounded-[24px] ${section.accent} ${index % 2 === 0 ? '-left-5' : '-right-5'} opacity-90`} />
                <div className="relative overflow-hidden rounded-[28px] border-8 border-white shadow-xl">
                  <img src={section.image} alt={section.imageAlt} className="h-[360px] w-full object-cover transition-transform duration-700 hover:scale-[1.03] sm:h-[420px]" />
                </div>
              </div>
              <div className={index % 2 === 1 ? 'lg:pr-6' : 'lg:pl-6'}>
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-lagoon-dark">{section.eyebrow}</p>
                <h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">{section.title}</h2>
                <p className="mt-5 max-w-lg text-lg leading-8 text-ink-soft">{section.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="container-x">
          <div className="max-w-xl">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-lagoon-dark">What guides us</p>
            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">Travel planning with purpose</h2>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, text }) => (
              <article key={title} className="card p-6 transition-transform hover:-translate-y-1">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-lagoon-tint text-lagoon-dark">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-xl font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink-soft">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}