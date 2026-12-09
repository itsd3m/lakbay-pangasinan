import { useDeferredValue, useState } from 'react';
import { MapPinned, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { CATEGORY_LABELS, formatDate, SITE_CATEGORIES, type Site, type SiteCategory } from '@ph/shared';
import { AdminHeader } from '../../components/layout/AdminLayout';
import { SearchField, SiteImage } from '../../components/site/SiteParts';
import { Button, ButtonLink } from '../../components/ui/Button';
import { Select } from '../../components/ui/Field';
import { Modal } from '../../components/ui/Modal';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States';
import { cn } from '../../lib/cn';
import { useAdminSites, useDeleteSite } from '../../lib/queries';
import { useToast } from '../../lib/toast';
import { useDocumentTitle } from '../../lib/useDocumentTitle';

export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  onConfirm,
  onClose,
  loading,
}: {
  open: boolean;
  title: string;
  children: React.ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
  loading?: boolean;
}) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="confirm-title" className="sm:max-w-md">
      <div className="p-6">
        <h2 id="confirm-title" className="text-xl font-extrabold">
          {title}
        </h2>
        <div className="mt-2 text-sm leading-relaxed text-body">{children}</div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose} data-autofocus>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function SitesListPage() {
  useDocumentTitle('Heritage sites');
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const deferredQ = useDeferredValue(q.trim());
  const status = (['published', 'draft'] as const).find((s) => s === params.get('status'));
  const category = SITE_CATEGORIES.find((c) => c === params.get('category'));
  const { data, isPending, isError, error, refetch } = useAdminSites({ q: deferredQ || undefined, status, category });
  const del = useDeleteSite();
  const toast = useToast();
  const [toDelete, setToDelete] = useState<Site | null>(null);

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  return (
    <>
      <AdminHeader
        title="Heritage sites"
        description="Everything here appears on the website and in the mobile app once published."
        actions={
          <ButtonLink to="/admin/sites/new" icon={<Plus className="size-4" aria-hidden />}>
            Add heritage site
          </ButtonLink>
        }
      />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <SearchField value={q} onChange={setQ} placeholder="Search by name or town…" className="sm:w-72" label="Search sites" />
        <Select aria-label="Filter by status" value={status ?? ''} onChange={(e) => setFilter('status', e.target.value)} className="sm:w-44">
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
        </Select>
        <Select aria-label="Filter by category" value={category ?? ''} onChange={(e) => setFilter('category', e.target.value)} className="sm:w-44">
          <option value="">All categories</option>
          {SITE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABELS[c as SiteCategory]}
            </option>
          ))}
        </Select>
      </div>

      {isPending && <Skeleton className="h-80 rounded-2xl" />}
      {isError && <ErrorState message={error.message} onRetry={() => refetch()} />}
      {data && data.length === 0 && (
        <EmptyState
          icon={<MapPinned className="size-6" />}
          title={deferredQ || status || category ? 'No sites match these filters' : 'No heritage sites yet'}
          action={<ButtonLink to="/admin/sites/new">Add the first site</ButtonLink>}
        />
      )}
      {data && data.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-line bg-canvas text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3">Site</th>
                  <th scope="col" className="px-3 py-3">Category</th>
                  <th scope="col" className="px-3 py-3">Status</th>
                  <th scope="col" className="px-3 py-3">Updated</th>
                  <th scope="col" className="px-5 py-3 text-right">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.map((site) => (
                  <tr key={site.id} className="hover:bg-canvas/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <SiteImage site={site} className="size-12 shrink-0 rounded-lg" />
                        <div className="min-w-0">
                          <Link to={`/admin/sites/${site.id}`} className="flex items-center gap-1.5 font-bold text-ink hover:text-brand">
                            {site.name}
                            {site.isFeatured && <Star className="size-3.5 fill-brand-bright text-brand-bright" aria-label="Featured" />}
                          </Link>
                          <p className="text-xs text-muted">{site.town}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-body">{CATEGORY_LABELS[site.category]}</td>
                    <td className="px-3 py-3">
                      <span
                        className={cn(
                          'inline-flex rounded-full px-2.5 py-1 text-xs font-bold',
                          site.isPublished ? 'bg-success-soft text-success' : 'bg-warning-soft text-warning',
                        )}
                      >
                        {site.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-body">{formatDate(site.updatedAt)}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <Link
                          to={`/admin/sites/${site.id}`}
                          className="grid size-9 place-items-center rounded-lg text-body hover:bg-brand-tint hover:text-brand"
                          aria-label={`Edit ${site.name}`}
                        >
                          <Pencil className="size-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setToDelete(site)}
                          className="grid size-9 place-items-center rounded-lg text-body hover:bg-danger-soft hover:text-danger"
                          aria-label={`Delete ${site.name}`}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title={`Delete ${toDelete?.name ?? 'site'}?`}
        confirmLabel="Delete site"
        loading={del.isPending}
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await del.mutateAsync(toDelete.id);
            toast(`${toDelete.name} was deleted.`);
            setToDelete(null);
          } catch (err) {
            toast((err as Error).message, 'error');
          }
        }}
      >
        It will disappear from the website and mobile app right away. Visitors who saved it will keep their own copy
        until they remove it. To hide it temporarily, set it to Draft instead.
      </ConfirmDialog>
    </>
  );
}
