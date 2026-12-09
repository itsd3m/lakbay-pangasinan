import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Clock,
  Heart,
  Map,
  MessageCircleQuestion,
  Route,
  Ticket,
  Trash2,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { inquiryInputSchema, mapsPlaceUrl, mapsRouteUrl, type Site } from '@ph/shared';
import { PageHero } from '../../components/brand/PageHero';
import { Location, SiteImage } from '../../components/site/SiteParts';
import { Button, buttonClass, ButtonLink } from '../../components/ui/Button';
import { Field, Input, Textarea } from '../../components/ui/Field';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States';
import { ApiError } from '../../lib/api';
import { cn } from '../../lib/cn';
import { favoritesStore, useFavorites } from '../../lib/favorites';
import { useSendInquiry, useSites } from '../../lib/queries';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { useZodForm } from '../../lib/useZodForm';

type Tab = 'trip' | 'guide' | 'inquiry';
const TABS: Array<{ id: Tab; label: string; icon: typeof Heart }> = [
  { id: 'trip', label: 'My trip', icon: Heart },
  { id: 'guide', label: 'Getting there', icon: Route },
  { id: 'inquiry', label: 'Send an inquiry', icon: MessageCircleQuestion },
];

// ---------------- My trip ----------------
function TripPlanner({ onAsk }: { onAsk: (slugs: string[]) => void }) {
  const { list, remove, move, clear } = useFavorites();
  const routeUrl = mapsRouteUrl(list);

  if (list.length === 0) {
    return (
      <EmptyState
        icon={<Heart className="size-6" />}
        title="Your trip is empty"
        action={<ButtonLink to="/sites">See destinations</ButtonLink>}
      >
        Tap the heart on any place you like and it lands here. Your list stays on this device.
      </EmptyState>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
      <ol className="space-y-3" aria-label="Stops in your trip, in order">
        {list.map((site, i) => (
          <li key={site.slug} className="flex animate-rise items-center gap-4 rounded-2xl border border-line bg-white p-3 pr-4 shadow-card">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-sm font-extrabold text-white">{i + 1}</span>
            <SiteImage site={site} className="size-16 shrink-0 rounded-xl sm:size-20" />
            <div className="min-w-0 flex-1">
              <Link to={`/sites/${site.slug}`} className="block truncate font-extrabold text-ink hover:text-brand">
                {site.name}
              </Link>
              <Location className="mt-0.5">{site.town}</Location>
              <a href={mapsPlaceUrl(site)} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs font-bold text-body hover:text-brand">
                View on map
              </a>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => move(site.slug, -1)}
                disabled={i === 0}
                className="grid size-9 place-items-center rounded-lg text-body hover:bg-brand-tint hover:text-brand disabled:opacity-30"
                aria-label={`Move ${site.name} earlier`}
              >
                <ArrowUp className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => move(site.slug, 1)}
                disabled={i === list.length - 1}
                className="grid size-9 place-items-center rounded-lg text-body hover:bg-brand-tint hover:text-brand disabled:opacity-30"
                aria-label={`Move ${site.name} later`}
              >
                <ArrowDown className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => remove(site.slug)}
                className="grid size-9 place-items-center rounded-lg text-body hover:bg-danger-soft hover:text-danger"
                aria-label={`Remove ${site.name} from trip`}
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </li>
        ))}
      </ol>

      <aside className="h-fit rounded-3xl border border-line bg-canvas/70 p-6 lg:sticky lg:top-24">
        <h3 className="text-lg font-extrabold">
          {list.length} {list.length === 1 ? 'stop' : 'stops'} planned
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-body">
          Google Maps opens a driving route through your stops in this order, starting from where you are.
          {list.length > 10 && ' Maps shows the first 10 stops.'}
        </p>
        <div className="mt-5 grid gap-2.5">
          {routeUrl && (
            <a href={routeUrl} target="_blank" rel="noreferrer" className={buttonClass('primary', 'md', 'w-full')}>
              <Map className="size-4" aria-hidden /> Open route in Google Maps
            </a>
          )}
          <Button variant="outline" className="w-full" onClick={() => onAsk(list.map((s) => s.slug))}>
            <MessageCircleQuestion className="size-4" aria-hidden /> Ask about these places
          </Button>
          <Button variant="ghost" size="sm" className="w-full" onClick={() => clear()}>
            Clear my trip
          </Button>
        </div>
      </aside>
    </div>
  );
}

// ---------------- Getting there ----------------
function GettingThere({ sites, loading, error, retry }: { sites: Site[]; loading: boolean; error: Error | null; retry: () => void }) {
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-52 rounded-2xl" />
        ))}
      </div>
    );
  }
  if (error) return <ErrorState message={error.message} onRetry={retry} />;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {sites.map((site) => (
        <article key={site.id} className="flex flex-col rounded-2xl border border-line bg-white p-5 shadow-card">
          <div className="flex items-center gap-4">
            <SiteImage site={site} className="size-14 shrink-0 rounded-xl" />
            <div className="min-w-0">
              <h3 className="truncate font-extrabold">{site.name}</h3>
              <Location>{site.town}</Location>
            </div>
          </div>
          <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-body">
            {site.gettingThere ?? 'Directions coming soon — send us a question for help planning your route.'}
          </p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
            {site.openingHours && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5" aria-hidden /> {site.openingHours}
              </span>
            )}
            {site.entranceFee && (
              <span className="inline-flex items-center gap-1.5">
                <Ticket className="size-3.5" aria-hidden /> {site.entranceFee}
              </span>
            )}
          </div>
          <div className="mt-auto flex items-center gap-4 pt-4">
            <Link to={`/sites/${site.slug}`} className="inline-flex items-center gap-1.5 text-sm font-extrabold text-brand">
              Full guide <ArrowRight className="size-4" aria-hidden />
            </Link>
            <a href={mapsPlaceUrl(site)} target="_blank" rel="noreferrer" className="text-sm font-bold text-body hover:text-brand">
              Map
            </a>
          </div>
        </article>
      ))}
    </div>
  );
}

// ---------------- Inquiry form ----------------
const today = () => new Date().toISOString().slice(0, 10);

function InquiryForm({ sites, preselected }: { sites: Site[]; preselected: string[] }) {
  const send = useSendInquiry();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const placesId = useId();
  const form = useZodForm(inquiryInputSchema, {
    name: '',
    email: '',
    phone: '',
    visitDate: '',
    groupSize: '2' as string | number,
    siteSlugs: preselected,
    message: '',
    website: '',
  });
  const { values, set, errors } = form;

  // Keep preselection in sync when arriving from "Ask about these places".
  const preKey = preselected.join(',');
  useEffect(() => {
    if (preKey) form.set('siteSlugs', preKey.split(','));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preKey]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const data = form.validate();
    if (!data) return;
    try {
      await send.mutateAsync(data);
      setSentTo(data.email);
    } catch (err) {
      form.applyServerError(err);
    }
  };

  if (sentTo) {
    return (
      <div className="mx-auto max-w-xl animate-pop-in rounded-3xl border border-success/20 bg-white p-8 text-center shadow-card" role="status">
        <CheckCircle2 className="mx-auto size-12 text-success" aria-hidden />
        <h3 className="mt-4 text-2xl font-extrabold">Message sent — salamat!</h3>
        <p className="mt-2 text-body">
          Our team will reply to <strong className="text-ink">{sentTo}</strong>. Replies usually take one to two working days.
        </p>
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => {
            setSentTo(null);
            form.setValues((v) => ({ ...v, message: '' }));
          }}
        >
          Send another question
        </Button>
      </div>
    );
  }

  const toggleSite = (slug: string) =>
    set('siteSlugs', values.siteSlugs.includes(slug) ? values.siteSlugs.filter((s) => s !== slug) : [...values.siteSlugs, slug]);

  return (
    <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
      <div className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Your name" error={errors.name}>
            {(p) => <Input {...p} name="name" autoComplete="name" value={values.name} onChange={(e) => set('name', e.target.value)} />}
          </Field>
          <Field label="Email" error={errors.email}>
            {(p) => (
              <Input {...p} name="email" type="email" autoComplete="email" value={values.email} onChange={(e) => set('email', e.target.value)} />
            )}
          </Field>
          <Field label="Phone" optional error={errors.phone}>
            {(p) => (
              <Input
                {...p}
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="0917 123 4567"
                value={values.phone}
                onChange={(e) => set('phone', e.target.value)}
              />
            )}
          </Field>
          <div className="grid grid-cols-[1.4fr_1fr] gap-4">
            <Field label="Visit date" optional error={errors.visitDate}>
              {(p) => (
                <Input {...p} name="visitDate" type="date" min={today()} value={values.visitDate} onChange={(e) => set('visitDate', e.target.value)} />
              )}
            </Field>
            <Field label="Group size" error={errors.groupSize}>
              {(p) => (
                <Input
                  {...p}
                  name="groupSize"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={500}
                  value={values.groupSize}
                  onChange={(e) => set('groupSize', e.target.value)}
                />
              )}
            </Field>
          </div>
          <Field label="Your question" error={errors.message} className="sm:col-span-2" hint="Tell us what you'd like to know — routes, schedules, fees, accessibility or group visits.">
            {(p) => <Textarea {...p} name="message" rows={5} value={values.message} onChange={(e) => set('message', e.target.value)} />}
          </Field>
        </div>
        {/* Honeypot for spam bots: hidden from people and assistive technology. */}
        <div className="absolute -left-[9999px]" aria-hidden>
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" name="website" value={values.website} onChange={(e) => set('website', e.target.value)} />
          </label>
        </div>
        {send.isError && !(send.error instanceof ApiError && Object.keys(send.error.fields).length) && (
          <p role="alert" className="mt-5 rounded-xl bg-danger-soft px-4 py-3 text-sm font-semibold text-danger">
            {send.error.message}
          </p>
        )}
        <Button type="submit" size="lg" loading={send.isPending} className="mt-6 w-full sm:w-auto">
          Send inquiry
        </Button>
        <p className="mt-3 text-xs text-muted">We only use your details to answer this question.</p>
      </div>

      <fieldset className="h-fit rounded-3xl border border-line bg-canvas/70 p-6" aria-describedby={`${placesId}-hint`}>
        <legend className="sr-only">Places you are asking about</legend>
        <h3 className="text-[15px] font-extrabold" aria-hidden>
          Places you&rsquo;re asking about
        </h3>
        <p id={`${placesId}-hint`} className="mt-1 text-xs text-muted">
          Optional — choose any that apply.
        </p>
        <div className="mt-4 space-y-2">
          {sites.map((site) => {
            const checked = values.siteSlugs.includes(site.slug);
            return (
              <label
                key={site.slug}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-xl border bg-white px-3 py-2.5 transition',
                  checked ? 'border-brand/50 ring-2 ring-brand/10' : 'border-line hover:border-line-strong',
                )}
              >
                <input type="checkbox" className="size-[18px] accent-brand" checked={checked} onChange={() => toggleSite(site.slug)} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-ink">{site.name}</span>
                  <span className="block text-xs text-muted">{site.town}</span>
                </span>
              </label>
            );
          })}
        </div>
        {errors.siteSlugs && <p className="mt-2 text-xs font-semibold text-danger">{errors.siteSlugs}</p>}
      </fieldset>
    </form>
  );
}

// ---------------- Page ----------------
export function PlanPage() {
  useDocumentTitle('Plan a Visit');
  const [params, setParams] = useSearchParams();
  const rawTab = params.get('tab');
  const tab: Tab = rawTab === 'guide' || rawTab === 'inquiry' ? rawTab : 'trip';
  const { list } = useFavorites();
  const sitesQuery = useSites();
  const sites = sitesQuery.data ?? [];
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sitesQuery.data) favoritesStore.sync(sitesQuery.data);
  }, [sitesQuery.data]);

  const [askSlugs, setAskSlugs] = useState<string[]>([]);
  const preselected = useMemo(() => {
    const fromUrl = params.get('site');
    if (fromUrl) return [fromUrl];
    return askSlugs;
  }, [params, askSlugs]);

  const go = (next: Tab, extra?: Record<string, string>) => {
    const sp = new URLSearchParams({ tab: next, ...extra });
    if (next === 'trip') sp.delete('tab');
    setParams(sp, { preventScrollReset: true });
  };

  const onTabKey = (e: React.KeyboardEvent, index: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const next = (index + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length;
    go(TABS[next]!.id);
    tabsRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <div className="bg-canvas">
      <PageHero
        eyebrow="Your trip"
        lead="Map out"
        accent="your day."
        description="Your saved places, how to reach each one, and a direct line to us. Everything stays on your device until you send a message."
      />
      <div className="container-narrow relative z-10 -mt-9 pb-24">
        <div ref={tabsRef} role="tablist" aria-label="Plan a visit" className="flex gap-1 overflow-x-auto rounded-2xl bg-white p-2 shadow-float ring-1 ring-line sm:inline-flex">
          {TABS.map(({ id, label, icon: Icon }, i) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`panel-${id}`}
              tabIndex={tab === id ? 0 : -1}
              onClick={() => go(id)}
              onKeyDown={(e) => onTabKey(e, i)}
              className={cn(
                'flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-bold whitespace-nowrap transition',
                tab === id ? 'bg-brand text-white shadow-button' : 'text-body hover:bg-brand-tint hover:text-brand',
              )}
            >
              <Icon className="size-4" aria-hidden />
              {label}
              {id === 'trip' && list.length > 0 && (
                <span className={cn('rounded-full px-1.5 text-[11px]', tab === id ? 'bg-white/25' : 'bg-brand-soft text-brand')}>
                  {list.length}
                </span>
              )}
            </button>
          ))}
        </div>

        <section id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-8" tabIndex={-1}>
          {tab === 'trip' && (
            <TripPlanner
              onAsk={(slugs) => {
                setAskSlugs(slugs);
                go('inquiry');
              }}
            />
          )}
          {tab === 'guide' && (
            <GettingThere sites={sites} loading={sitesQuery.isPending} error={sitesQuery.error} retry={() => sitesQuery.refetch()} />
          )}
          {tab === 'inquiry' && <InquiryForm sites={sites} preselected={preselected} />}
        </section>
      </div>
    </div>
  );
}
