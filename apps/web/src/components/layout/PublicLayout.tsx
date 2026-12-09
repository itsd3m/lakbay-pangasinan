import { useEffect, useState } from 'react';
import { Heart, Menu, Plus, X } from 'lucide-react';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { cn } from '../../lib/cn';
import { useFavorites } from '../../lib/favorites';
import { Logo } from '../brand/Brand';
import { ButtonLink } from '../ui/Button';

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/sites', label: 'Destinations', end: false },
  { to: '/map', label: 'Map', end: false },
  { to: '/about', label: 'About', end: false },
];

function TripLink({ className }: { className?: string }) {
  const { list } = useFavorites();
  return (
    <Link
      to="/plan"
      className={cn('relative grid size-10 place-items-center rounded-full text-body hover:bg-brand-tint hover:text-brand', className)}
      aria-label={`My trip, ${list.length} saved ${list.length === 1 ? 'place' : 'places'}`}
      title="My trip"
    >
      <Heart className={cn('size-5', list.length > 0 && 'fill-brand-bright text-brand-bright')} aria-hidden />
      {list.length > 0 && (
        <span className="absolute -top-0.5 -right-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand px-1 text-[10px] font-extrabold text-white ring-2 ring-white">
          {list.length}
        </span>
      )}
    </Link>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-white/90 backdrop-blur-md">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-float"
      >
        Skip to content
      </a>
      <div className="container-page flex h-[68px] items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'relative rounded-md px-3 py-2 text-sm font-bold transition-colors',
                  isActive
                    ? 'text-brand after:absolute after:inset-x-3 after:-bottom-[15px] after:h-[2.5px] after:rounded-full after:bg-brand'
                    : 'text-ink/80 hover:text-brand',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
          <TripLink className="ml-2" />
          <ButtonLink to="/plan" size="sm" className="ml-2 h-10 px-4" icon={<Plus className="size-4" strokeWidth={2.75} />}>
            Plan a trip
          </ButtonLink>
        </nav>
        <div className="flex items-center gap-1 md:hidden">
          <TripLink />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="grid size-10 place-items-center rounded-full text-ink hover:bg-brand-tint"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Main" className="animate-fade-in border-t border-line bg-white px-4 pt-2 pb-4 md:hidden">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn('block rounded-lg px-3 py-3 text-[15px] font-bold', isActive ? 'bg-brand-tint text-brand' : 'text-ink')
              }
            >
              {item.label}
            </NavLink>
          ))}
          <ButtonLink to="/plan" className="mt-2 w-full" icon={<Plus className="size-4" strokeWidth={2.75} />}>
            Plan a trip
          </ButtonLink>
        </nav>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="container-page flex flex-col gap-3 py-8 text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} Lakbay Pangasinan</p>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link to="/plan?tab=inquiry" className="hover:text-brand">
            Contact us
          </Link>
          <Link to="/admin" className="hover:text-brand">
            Staff sign in
          </Link>
          <span>Made in Pangasinan, for travelers everywhere.</span>
        </nav>
      </div>
    </footer>
  );
}

export function PublicLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  );
}
