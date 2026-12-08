import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { logout } from '@/store/slices/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import Logo from './Logo';
import Footer from './common/Footer';

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/explore', label: 'Explore' },
];

const memberLinks = [
  { to: '/plan', label: 'Plan a trip' },
  { to: '/trips', label: 'My trips' },
];

function Navbar() {
  const [open, setOpen] = useState(false);
  const user = useAppSelector((s) => s.auth.user);
  const dispatch = useAppDispatch();
  const visibleLinks = user ? [...links, ...memberLinks] : links;
  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${isActive ? 'bg-ink text-white' : 'text-ink-soft hover:text-ink'}`;

  return (
    <header className="sticky top-0 z-[1000] border-b border-line bg-mist/90 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between">
        <Link to="/" aria-label="Costigo home" onClick={() => setOpen(false)}><Logo /></Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {visibleLinks.map((l) => <NavLink key={l.to} to={l.to} className={linkCls}>{l.label}</NavLink>)}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="text-sm font-medium">{user.name}</span>
              <button className="btn btn-ghost !py-1.5" onClick={() => { dispatch(logout()); }}>Sign out</button>
            </>
          ) : (
            <Link to="/signin" className="btn btn-ghost !py-1.5">Sign in</Link>
          )}
        </div>
        <button className="rounded-lg p-2 md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <nav className="container-x flex flex-col gap-1 pb-4 md:hidden" aria-label="Mobile">
          {visibleLinks.map((l) => <NavLink key={l.to} to={l.to} className={linkCls} onClick={() => setOpen(false)}>{l.label}</NavLink>)}
          {user ? (
            <button className="rounded-full px-3.5 py-1.5 text-left text-sm font-medium text-ink-soft" onClick={() => { dispatch(logout()); setOpen(false); }}>Sign out ({user.name})</button>
          ) : (
            <NavLink to="/signin" className={linkCls} onClick={() => setOpen(false)}>Sign in</NavLink>
          )}
        </nav>
      )}
    </header>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1" key={pathname}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
