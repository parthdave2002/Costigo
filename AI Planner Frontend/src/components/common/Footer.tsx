import { Facebook, Instagram, Mail, MapPin, Twitter } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks';
import Logo from '../Logo';

const exploreLinks = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore destinations' },
  { to: '/plan', label: 'Plan a trip' },
  { to: '/trips', label: 'My trips' },
];

export default function Footer() {
  const user = useAppSelector((state) => state.auth.user);
  const visibleExploreLinks = user
    ? exploreLinks
    : exploreLinks.filter((link) => link.to !== '/plan' && link.to !== '/trips');

  return (
    <footer className="bg-ink text-white">
      <div className="container-x py-12 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_0.7fr_0.9fr]">
          <div>
            <Link to="/" aria-label="Costigo home">
              <Logo light />
            </Link>
            <p className="mt-5 max-w-md text-sm leading-6 text-white/70">
              Thoughtful day-by-day trip plans, with the route, stays, activities and budget together in one place.
            </p>
            <div className="mt-6 flex items-center gap-2 text-sm text-white/70">
              <MapPin size={16} className="text-marigold" aria-hidden="true" />
              Planning beautiful journeys across India
            </div>
          </div>

          <nav aria-label="Footer navigation">
            <h2 className="font-display text-base font-bold text-white">Explore</h2>
            <ul className="mt-4 space-y-3">
              {visibleExploreLinks.map((link) => (
                <li key={link.to}>
                  <Link className="text-sm text-white/70 transition-colors hover:text-marigold" to={link.to}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="font-display text-base font-bold text-white">Stay connected</h2>
            <a
              href="mailto:hello@wayfare.app"
              className="mt-4 flex items-center gap-2 text-sm text-white/70 transition-colors hover:text-marigold"
            >
              <Mail size={16} aria-hidden="true" />
              hello@wayfare.app
            </a>
            <div className="mt-5 flex gap-2">
              <a href="#" aria-label="Instagram" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/75 transition-colors hover:border-marigold hover:text-marigold">
                <Instagram size={18} />
              </a>
              <a href="#" aria-label="Facebook" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/75 transition-colors hover:border-marigold hover:text-marigold">
                <Facebook size={18} />
              </a>
              <a href="#" aria-label="Twitter" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/75 transition-colors hover:border-marigold hover:text-marigold">
                <Twitter size={18} />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Costigo. All rights reserved.</p>
          <p className="max-w-xl sm:text-right">
            Estimates are planning guides, not quotes. Check prices and opening times before you book.
          </p>
        </div>
      </div>
    </footer>
  );
}