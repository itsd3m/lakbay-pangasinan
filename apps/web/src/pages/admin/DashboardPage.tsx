import type { ReactNode } from 'react';
import { ArrowRight, CheckCircle2, FileEdit, Inbox, MapPinned, Plus, Star } from 'lucide-react';
import { Link } from 'react-router';
import { formatDateTime } from '@ph/shared';
import { AdminHeader } from '../../components/layout/AdminLayout';
import { ButtonLink } from '../../components/ui/Button';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States';
import { useAuth } from '../../lib/auth';
import { useStats } from '../../lib/queries';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { StatusBadge } from './InquiriesPage';

function Stat({ label, value, icon, to, tone = 'brand' }: { label: string; value: number; icon: ReactNode; to: string; tone?: 'brand' | 'success' | 'warning' }) {
  const tones = { brand: 'bg-brand-soft text-brand', success: 'bg-success-soft text-success', warning: 'bg-warning-soft text-warning' };
  return (
    <Link to={to} className="group rounded-2xl border border-line bg-white p-5 shadow-card transition hover:shadow-card-hover">
      <div className="flex items-center justify-between">
        <span className={`grid size-10 place-items-center rounded-xl ${tones[tone]}`}>{icon}</span>
        <ArrowRight className="size-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden />
      </div>
      <p className="mt-4 text-3xl font-extrabold tracking-tight text-ink">{value}</p>
      <p className="text-sm font-semibold text-muted">{label}</p>
    </Link>
  );
}

export function DashboardPage() {
  useDocumentTitle('Dashboard');
  const { user } = useAuth();
  const { data, isPending, isError, error, refetch } = useStats();

  return (
    <>
      <AdminHeader
        title={`Hello, ${user?.name.split(' ')[0] ?? 'there'}`}
        description="Here's what's happening on Lakbay Pangasinan."
        actions={
          <ButtonLink to="/admin/sites/new" icon={<Plus className="size-4" aria-hidden />}>
            Add heritage site
          </ButtonLink>
        }
      />
      {isPending && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
      )}
      {isError && <ErrorState message={error.message} onRetry={() => refetch()} />}
      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="New inquiries" value={data.inquiries.new} icon={<Inbox className="size-5" />} to="/admin/inquiries?status=NEW" tone="warning" />
            <Stat label="Published sites" value={data.sites.published} icon={<MapPinned className="size-5" />} to="/admin/sites?status=published" />
            <Stat label="Drafts" value={data.sites.drafts} icon={<FileEdit className="size-5" />} to="/admin/sites?status=draft" />
            <Stat label="Resolved inquiries" value={data.inquiries.resolved} icon={<CheckCircle2 className="size-5" />} to="/admin/inquiries?status=RESOLVED" tone="success" />
          </div>

          <section className="mt-10" aria-labelledby="recent-title">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="recent-title" className="text-lg font-extrabold">
                Latest inquiries
              </h2>
              <Link to="/admin/inquiries" className="text-sm font-bold text-brand hover:underline">
                View all
              </Link>
            </div>
            {data.recentInquiries.length === 0 ? (
              <EmptyState icon={<Inbox className="size-6" />} title="No inquiries yet">
                Questions sent from the web or mobile app will appear here.
              </EmptyState>
            ) : (
              <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-card">
                {data.recentInquiries.map((inq) => (
                  <li key={inq.id}>
                    <Link to={`/admin/inquiries?open=${inq.id}`} className="flex flex-col gap-1 px-5 py-4 hover:bg-canvas sm:flex-row sm:items-center sm:gap-4">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold text-ink">{inq.name}</p>
                        <p className="truncate text-sm text-body">{inq.message}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-muted">{formatDateTime(inq.createdAt)}</span>
                        <StatusBadge status={inq.status} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <p className="mt-8 flex items-center gap-2 text-sm text-muted">
            <Star className="size-4 text-brand-bright" aria-hidden />
            {data.sites.featured} featured {data.sites.featured === 1 ? 'site appears' : 'sites appear'} on the home page.
          </p>
        </>
      )}
    </>
  );
}
