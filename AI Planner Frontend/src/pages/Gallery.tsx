import { Camera, MapPin, X } from 'lucide-react';
import { useState } from 'react';

const categories = ['All', 'Beaches', 'Mountains', 'Heritage', 'Nature'];

const galleryItems = [
  { title: 'Goan sunsets', location: 'Goa', category: 'Beaches', image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=85' },
  { title: 'Pink city lanes', location: 'Jaipur', category: 'Heritage', image: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f628?auto=format&fit=crop&w=1000&q=85' },
  { title: 'Himalayan mornings', location: 'Manali', category: 'Mountains', image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1000&q=85' },
  { title: 'Forest escapes', location: 'Munnar', category: 'Nature', image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1000&q=85' },
  { title: 'Palace courtyards', location: 'Rajasthan', category: 'Heritage', image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1000&q=85' },
  { title: 'Quiet blue waters', location: 'Andaman', category: 'Beaches', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=85' },
  { title: 'Mountain roads', location: 'Ladakh', category: 'Mountains', image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=85' },
  { title: 'Tea country', location: 'Darjeeling', category: 'Nature', image: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1000&q=85' },
  { title: 'Historic riverside', location: 'Varanasi', category: 'Heritage', image: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1000&q=85' },
];

export default function Gallery() {
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState<(typeof galleryItems)[number] | null>(null);
  const visibleItems = category === 'All'
    ? galleryItems
    : galleryItems.filter((item) => item.category === category);

  return (
    <main>
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="absolute inset-y-0 right-0 w-1/3 bg-marigold/10" />
        <div className="container-x relative py-14 sm:py-20">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-marigold">Travel gallery</p>
          <h1 className="mt-3 max-w-2xl text-5xl font-extrabold leading-[1.05] sm:text-6xl">Scenes worth taking the long way for.</h1>
          <p className="mt-5 max-w-xl text-lg text-white/75">
            Coastlines, mountain roads, old cities and quiet corners across India.
          </p>
        </div>
      </section>

      <section className="container-x py-12 sm:py-16">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-lagoon-dark">
              <Camera size={16} aria-hidden="true" />
              {visibleItems.length} moments
            </p>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Gallery categories">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                className={`chip ${category === item ? 'chip-on' : ''}`}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3">
          {visibleItems.map((item, index) => (
            <button
              key={item.title}
              type="button"
              className="group mb-5 block w-full break-inside-avoid overflow-hidden rounded-[22px] text-left focus-visible:outline-offset-4"
              onClick={() => setSelected(item)}
              aria-label={`View ${item.title}`}
            >
              <div className="relative">
                <img
                  src={item.image}
                  alt={item.title}
                  className={`w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] ${index % 3 === 0 ? 'h-80' : index % 3 === 1 ? 'h-64' : 'h-72'}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">{item.category}</span>
                  <h2 className="mt-3 text-xl font-bold">{item.title}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-white/75">
                    <MapPin size={14} aria-hidden="true" />
                    {item.location}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {selected && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-ink/90 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={selected.title} onClick={() => setSelected(null)}>
          <button type="button" className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink" onClick={() => setSelected(null)} aria-label="Close gallery image">
            <X size={22} />
          </button>
          <div className="max-h-[85vh] max-w-5xl overflow-hidden rounded-[24px] bg-white shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <img src={selected.image} alt={selected.title} className="max-h-[70vh] w-full object-cover" />
            <div className="flex items-center justify-between gap-4 p-5">
              <div>
                <h2 className="text-xl font-bold">{selected.title}</h2>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft">
                  <MapPin size={14} aria-hidden="true" />
                  {selected.location}
                </p>
              </div>
              <span className="chip chip-on">{selected.category}</span>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}