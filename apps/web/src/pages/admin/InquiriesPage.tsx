import { useDeferredValue, useEffect, useState } from 'react';
import { CalendarDays, Inbox, Mail, MapPin, Phone, Trash2, Users, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import {
  formatDate,
  formatDateTime,
  INQUIRY_STATUS_LABELS,
  INQUIRY_STATUSES,
  type Inquiry,
  type InquiryStatus,
} from '@ph/shared';
import { AdminHeader } from '../../components/layout/AdminLayout';
import { SearchField } from '../../components/site/SiteParts';
import { Button } from '../../components/ui/Button';
import { Field, Select, Textarea } from '../../components/ui/Field';
import { Modal } from '../../components/ui/Modal';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States';
import { useAuth } from '../../lib/auth';
import { cn } from '../../lib/cn';
import { useDeleteInquiry, useInquiries, useUpdateInquiry } from '../../lib/queries';
import { useToast } from '../../lib/toast';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { ConfirmDialog } from './SitesListPage';

const STATUS_STYLE: Record<InquiryStatus, string> = {
  NEW: 'bg-warning-soft text-warning',
  IN_PROGRESS: 'bg-brand-soft text-brand',
  RESOLVED: 'bg-success-soft text-success',
};

export function StatusBadge({ status }: { status: InquiryStatus }) {
  return (
    <span className={cn('inline-flex shrink-0 rounded-full px-2.5 py-1 text-xs font-bold', STATUS_STYLE[status])}>
      {INQUIRY_STATUS_LABELS[status]}
    </span>
  );
}

function InquiryDetail({ inquiry, onClose }: { inquiry: Inquiry; onClose: () => void }) {
  const { user } = useAuth();
  const update = useUpdateInquiry();
  const del = useDeleteInquiry();
  const toast = useToast();
  const [status, setStatus] = useState<InquiryStatus>(inquiry.status);
  const [notes, setNotes] = useState(inquiry.adminNotes ?? '');
  const [confirm, setConfirm] = useState(false);
  const changed = status !== inquiry.status || notes !== (inquiry.adminNotes ?? '');

  const replyHref = `mailto:${inquiry.email}?subject=${encodeURIComponent('Re: your Lakbay Pangasinan inquiry')}&body=${encodeURIComponent(
    `Hi ${inquiry.name.split(' ')[0]},\n\nThank you for your message.\n\n> ${inquiry.message.replace(/\n/g, '\n> ')}\n\n`,
  )}`;

  return (
    <>
      <div className="flex items-start justify-between gap-4 border-b border-line p-6">
        <div className="min-w-0">
          <h2 id="inquiry-title" className="truncate text-xl font-extrabold">
            {inquiry.name}
          </h2>
          <p className="text-xs text-muted">Received {formatDateTime(inquiry.createdAt)}</p>
        </div>
        <button type="button" onClick={onClose} className="grid size-9 place-items-center rounded-full hover:bg-brand-tint" aria-label="Close">
          <X className="size-5" />
        </button>
      </div>
      <div className="space-y-5 p-6">
        <dl className="grid gap-2.5 text-sm sm:grid-cols-2">
          <div className="flex items-center gap-2 text-body">
            <Mail className="size-4 text-brand" aria-hidden />
            <dt className="sr-only">Email</dt>
            <dd className="truncate">
              <a href={`mailto:${inquiry.email}`} className="font-semibold text-ink hover:text-brand">
                {inquiry.email}
              </a>
            </dd>
          </div>
          {inquiry.phone && (
            <div className="flex items-center gap-2 text-body">
              <Phone className="size-4 text-brand" aria-hidden />
              <dt className="sr-only">Phone</dt>
              <dd>
                <a href={`tel:${inquiry.phone.replace(/\s/g, '')}`} className="font-semibold text-ink hover:text-brand">
                  {inquiry.phone}
                </a>
              </dd>
            </div>
          )}
          <div className="flex items-center gap-2 text-body">
            <CalendarDays className="size-4 text-brand" aria-hidden />
            <dt className="sr-only">Visit date</dt>
            <dd>{inquiry.visitDate ? formatDate(inquiry.visitDate) : 'No date yet'}</dd>
          </div>
          <div className="flex items-center gap-2 text-body">
            <Users className="size-4 text-brand" aria-hidden />
            <dt className="sr-only">Group size</dt>
            <dd>
              {inquiry.groupSize} {inquiry.groupSize === 1 ? 'person' : 'people'}
            </dd>
          </div>
        </dl>
        {inquiry.sites.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {inquiry.sites.map((s) => (
              <Link
                key={s.id}
                to={`/sites/${s.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1 rounded-full bg-brand-tint px-3 py-1 text-xs font-bold text-brand hover:bg-brand-soft"
              >
                <MapPin className="size-3" aria-hidden /> {s.name}
              </Link>
            ))}
          </div>
        )}
        <p className="rounded-2xl bg-canvas p-4 text-[15px] leading-relaxed whitespace-pre-wrap text-ink">{inquiry.message}</p>
        <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
          <Field label="Status">
            {(p) => (
              <Select {...p} value={status} onChange={(e) => setStatus(e.target.value as InquiryStatus)}>
                {INQUIRY_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {INQUIRY_STATUS_LABELS[s]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Internal notes" optional hint="Only staff can see these.">
            {(p) => <Textarea {...p} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="min-h-20" />}
          </Field>
        </div>
        {inquiry.handledBy && <p className="text-xs text-muted">Last handled by {inquiry.handledBy.name}</p>}
      </div>
      <div className="flex flex-col-reverse gap-2 border-t border-line p-6 sm:flex-row sm:items-center sm:justify-between">
        {user?.role === 'ADMIN' ? (
          <Button variant="ghost" size="sm" className="text-danger hover:bg-danger-soft hover:text-danger" onClick={() => setConfirm(true)} icon={<Trash2 className="size-4" />}>
            Delete
          </Button>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <a href={replyHref} className="inline-flex h-11 items-center gap-2 rounded-[10px] border-[1.5px] border-brand px-4 text-sm font-bold text-brand hover:bg-brand-tint">
            <Mail className="size-4" aria-hidden /> Reply by email
          </a>
          <Button
            disabled={!changed}
            loading={update.isPending}
            onClick={async () => {
              try {
                await update.mutateAsync({ id: inquiry.id, status, adminNotes: notes });
                toast('Inquiry updated.');
              } catch (err) {
                toast((err as Error).message, 'error');
              }
            }}
          >
            Save
          </Button>
        </div>
      </div>
      <ConfirmDialog
        open={confirm}
        title="Delete this inquiry?"
        confirmLabel="Delete"
        loading={del.isPending}
        onClose={() => setConfirm(false)}
        onConfirm={async () => {
          try {
            await del.mutateAsync(inquiry.id);
            toast('Inquiry deleted.');
            onClose();
          } catch (err) {
            toast((err as Error).message, 'error');
          }
        }}
      >
        This permanently removes {inquiry.name}&rsquo;s message and contact details.
      </ConfirmDialog>
    </>
  );
}

export function InquiriesPage() {
  useDocumentTitle('Inquiries');
  const [params, setParams] = useSearchParams();
  const status = INQUIRY_STATUSES.find((s) => s === params.get('status'));
  const openId = params.get('open');
  const [q, setQ] = useState('');
  const deferredQ = useDeferredValue(q.trim());
  const { data, isPending, isError, error, refetch } = useInquiries({ status, q: deferredQ || undefined });
  const [selected, setSelected] = useState<Inquiry | null>(null);

  useEffect(() => {
    if (openId && data) setSelected(data.find((i) => i.id === openId) ?? null);
  }, [openId, data]);

  // Keep the open dialog in sync with refreshed data after saving.
  useEffect(() => {
    if (selected && data) {
      const fresh = data.find((i) => i.id === selected.id);
      if (fresh && fresh.updatedAt !== selected.updatedAt) setSelected(fresh);
    }
  }, [data, selected]);

  const setParam = (key: string, value?: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const tabs: Array<{ value?: InquiryStatus; label: string }> = [{ label: 'All' }, ...INQUIRY_STATUSES.map((s) => ({ value: s, label: INQUIRY_STATUS_LABELS[s] }))];

  return (
    <>
      <AdminHeader title="Inquiries" description="Questions visitors sent from the website and the mobile app." />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-xl border border-line bg-white p-1">
          {tabs.map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={() => setParam('status', t.value)}
              aria-pressed={status === t.value}
              className={cn(
                'h-9 shrink-0 rounded-lg px-3.5 text-[13px] font-bold transition',
                status === t.value ? 'bg-brand text-white' : 'text-body hover:bg-brand-tint hover:text-brand',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <SearchField value={q} onChange={setQ} placeholder="Search name, email or message…" className="sm:w-72" label="Search inquiries" />
      </div>

      {isPending && <Skeleton className="h-72 rounded-2xl" />}
      {isError && <ErrorState message={error.message} onRetry={() => refetch()} />}
      {data && data.length === 0 && (
        <EmptyState icon={<Inbox className="size-6" />} title={status || deferredQ ? 'Nothing here' : 'No inquiries yet'}>
          {status || deferredQ ? 'No inquiries match this filter.' : 'Questions sent from the web or mobile app will appear here.'}
        </EmptyState>
      )}
      {data && data.length > 0 && (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-card">
          {data.map((inq) => (
            <li key={inq.id}>
              <button
                type="button"
                onClick={() => {
                  setSelected(inq);
                  setParam('open', inq.id);
                }}
                className="flex w-full flex-col gap-2 px-5 py-4 text-left hover:bg-canvas sm:flex-row sm:items-center sm:gap-5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {inq.status === 'NEW' && <span className="size-2 shrink-0 rounded-full bg-warning" aria-label="Unread" />}
                    <p className="truncate font-bold text-ink">{inq.name}</p>
                    <span className="truncate text-xs text-muted">{inq.email}</span>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-sm text-body">{inq.message}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  {inq.sites.length > 0 && (
                    <span className="hidden text-xs font-semibold text-muted md:inline">
                      {inq.sites.length} {inq.sites.length === 1 ? 'place' : 'places'}
                    </span>
                  )}
                  <span className="text-xs text-muted">{formatDate(inq.createdAt)}</span>
                  <StatusBadge status={inq.status} />
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={!!selected}
        onClose={() => {
          setSelected(null);
          setParam('open');
        }}
        labelledBy="inquiry-title"
        className="sm:max-w-2xl"
      >
        {selected && (
          <InquiryDetail
            key={selected.id + selected.updatedAt}
            inquiry={selected}
            onClose={() => {
              setSelected(null);
              setParam('open');
            }}
          />
        )}
      </Modal>
    </>
  );
}
