import { useEffect, useState } from 'react';
import { ExternalLink, Inbox, LayoutDashboard, LogOut, MapPinned, Menu, UserCog, Users, X } from 'lucide-react';
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { ROLE_LABELS } from '@ph/shared';
import { useAuth } from '../../lib/auth';
import { cn } from '../../lib/cn';
import { LogoMark } from '../brand/Brand';
import { PageLoader } from '../ui/Spinner';

/** Redirects to sign-in when there is no session. The API enforces permissions regardless. */
export function RequireAuth() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader label="Checking your session" />;
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname + location.search }} />;
  return <AdminLayout />;
}

function AdminLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [location.pathname]);

  const items = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/sites', label: 'Heritage sites', icon: MapPinned, end: false },
    { to: '/admin/inquiries', label: 'Inquiries', icon: Inbox, end: false },
    ...(user?.role === 'ADMIN' ? [{ to: '/admin/staff', label: 'Staff', icon: Users, end: false }] : []),
    { to: '/admin/account', label: 'My account', icon: UserCog, end: false },
  ];

  const nav = (
    <nav aria-label="Dashboard" className="flex flex-1 flex-col gap-1">
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition',
              isActive ? 'bg-brand text-white shadow-button' : 'text-body hover:bg-brand-tint hover:text-brand',
            )
          }
        >
          <Icon className="size-[18px]" aria-hidden />
          {label}
        </NavLink>
      ))}
      <a
        href="/"
        target="_blank"
        rel="noreferrer"
        className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-body hover:bg-brand-tint hover:text-brand"
      >
        <ExternalLink className="size-[18px]" aria-hidden />
        View public site
      </a>
    </nav>
  );

  const account = user && (
    <div className="mt-6 rounded-2xl border border-line bg-canvas p-3">
      <p className="truncate text-sm font-extrabold text-ink">{user.name}</p>
      <p className="truncate text-xs text-muted">
        {ROLE_LABELS[user.role]} · {user.email}
      </p>
      <button
        type="button"
        onClick={async () => {
          await signOut();
          navigate('/admin/login', { replace: true });
        }}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-line-strong bg-white py-2 text-[13px] font-bold text-body hover:border-brand hover:text-brand"
      >
        <LogOut className="size-4" aria-hidden /> Sign out
      </button>
    </div>
  );

  return (
    <div className="min-h-dvh bg-canvas lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-white p-5 lg:flex">
        <div className="mb-8 flex items-center gap-3">
          <LogoMark className="size-9" />
          <div className="leading-tight">
            <p className="text-[13px] font-extrabold text-ink">Lakbay Pangasinan</p>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand">Staff dashboard</p>
          </div>
        </div>
        {nav}
        {account}
      </aside>

      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white/95 px-4 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2.5">
          <LogoMark className="size-8" />
          <span className="text-sm font-extrabold">Staff dashboard</span>
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="grid size-10 place-items-center rounded-full hover:bg-brand-tint"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <div className="animate-fade-in border-b border-line bg-white p-4 lg:hidden">
          {nav}
          {account}
        </div>
      )}

      <main id="main" className="min-w-0 px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export function AdminHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[28px] font-extrabold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-body">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
