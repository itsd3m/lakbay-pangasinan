import { useDeferredValue, useEffect, useMemo } from 'react';
import { ArrowDownAZ, LayoutGrid, Map as MapIcon, SearchX, Sparkles } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { CATEGORY_LABELS, SITE_CATEGORIES, type Site, type SiteCategory } from '@ph/shared';
import { Eyebrow } from '../../components/brand/Brand';
import { SiteCard } from '../../components/site/SiteCard';
import { CategoryIcon, SearchField } from '../../components/site/SiteParts';
import { StoryModal } from '../../components/site/StoryModal';
import { Button } from '../../components/ui/Button';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States';
import { cn } from '../../lib/cn';
import { favoritesStore } from '../../lib/favorites';
import { useSites } from '../../lib/queries';
import { useDocumentTitle } from '../../lib/useDocumentTitle';

type Sort = 'picks' | 'az' | 'town';
const SORTS: Array<{ value: Sort; label: string }> = [
  { value: 'picks', label: 'Our picks first' },
  { value: 'az', label: 'Name A–Z' },
  { value: 'town', label: 'By town' },
];

function sortSites(list: Site[], sort: Sort): Site[] {
  const copy = [...list];
  if (sort === 'az') return copy.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === 'town') return copy.sort((a, b) => a.town.localeCompare(b.town) || a.name.localeCompare(b.name));
  return copy.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.sortOrder - b.sortOrder);
}

/**
 * Magazine-style directory: light header, a filter bar that sticks under the site header,
 * and a mixed grid where the first result gets a large lead card.
 */
export function SitesPage() {
  useDocumentTitle('Destinations');
  // Search, filter, sort and the open story live in the URL (shareable, back-button friendly).
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const rawCategory = params.get('category');
  const category = SITE_CATEGORIES.includes(rawCategory as SiteCategory) ? (rawCategory as SiteCategory) : undefined;
  const sort = (SORTS.find((s) => s.value === params.get('sort'))?.value ?? 'picks') as Sort;
  const storySlug = params.get('story');

  const deferredQ = useDeferredValue(q.trim());
  const query = useSites({ q: deferredQ || undefined, category });
  const all = useSites();
  const sites = useMemo(() => sortSites(query.data ?? [], sort), [query.data, sort]);
  const story = useMemo(
    () => (query.data ?? all.data ?? []).find((s) => s.slug === storySlug) ?? null,
    [query.data, all.data, storySlug],
  );

  const counts = useMemo(() => {
    const c: Record<string, number> = { ALL: all.data?.length ?? 0 };
    for (const s of all.data ?? []) c[s.category] = (c[s.category] ?? 0) + 1;
    return c;
  }, [all.data]);

  useEffect(() => {
    if (all.data) favoritesStore.sync(all.data);
  }, [all.data]);

  const update = (patch: Record<string, string | undefined>, replace = true) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next, { replace, preventScrollReset: true });
  };

  const filtered = Boolean(deferredQ || category);
  const [lead, ...others] = sites;
  const showLead = !filtered && sort === 'picks' && lead;
  const tabs: Array<{ value?: SiteCategory; label: string; count: number }> = [
    { label: 'Everything', count: counts.ALL ?? 0 },
    ...SITE_CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABELS[c], count: counts[c] ?? 0 })),
  ];
  const openStory = (s: Site) => update({ story: s.slug }, false);

  return (
    <div className="bg-white pb-24">
      {/* Light header: title left, search right */}
      <header className="border-b border-line bg-canvas">
        <div className="container-page grid gap-8 py-12 sm:py-16 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <Eyebrow>Destinations</Eyebrow>
            <h1 className="display mt-3 text-[42px] sm:text-[56px]">
              Every stop, <span className="text-brand">one guide.</span>
            </h1>
            <p className="mt-4 max-w-xl text-body">
              From the lighthouse in the west to the hot springs in the east. Type a town you know, or browse by what
              you&rsquo;re in the mood for.
            </p>
          </div>
          <div className="lg:pb-1">
            <SearchField
              value={q}
              onChange={(v) => update({ q: v || undefined })}
              placeholder="Try Bolinao, Manaoag or “islands”"
              className="[&_input]:h-14 [&_input]:rounded-2xl [&_input]:text-base [&_input]:shadow-card"
            />
            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
              Prefer to look at a map?{' '}
              <Link to="/map" className="inline-flex items-center gap-1 font-bold text-brand hover:underline">
                <MapIcon className="size-3.5" aria-hidden /> Open the map
              </Link>
            </p>
          </div>
        </div>
      </header>

      {/* Sticky filter bar */}
      <div className="sticky top-[68px] z-30 border-b border-line bg-white/90 backdrop-blur-md">
        <div className="container-page flex flex-col gap-2 py-3 md:flex-row md:items-center md:justify-between">
          <div role="radiogroup" aria-label="Filter by category" className="-mx-1 flex gap-1 overflow-x-auto px-1">
            {tabs.map((t) => {
              const active = t.value === category;
              return (
                <button
                  key={t.label}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => update({ category: t.value })}
                  className={cn(
                    'flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-bold transition',
                    active ? 'border-brand bg-brand text-white' : 'border-transparent text-body hover:border-line-strong hover:text-ink',
                  )}
                >
                  {t.value ? <CategoryIcon category={t.value} className="size-4" /> : <LayoutGrid className="size-4" aria-hidden />}
                  {t.label}
                  <span className={cn('text-xs', active ? 'text-white/70' : 'text-muted')}>{all.isSuccess ? t.count : ''}</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-3">
            <p className="text-[13px] font-semibold text-muted" aria-live="polite">
              {query.isSuccess && `${sites.length} ${sites.length === 1 ? 'place' : 'places'}`}
            </p>
            <label className="flex items-center gap-2 text-sm font-bold text-ink">
              {sort === 'picks' ? <Sparkles className="size-4 text-gold-text" aria-hidden /> : <ArrowDownAZ className="size-4 text-gold-text" aria-hidden />}
              <span className="sr-only">Sort</span>
              <select
                value={sort}
                onChange={(e) => update({ sort: e.target.value === 'picks' ? undefined : e.target.value })}
                className="h-10 cursor-pointer rounded-full border border-line-strong bg-white pr-3 pl-3 text-sm font-bold text-ink focus:border-brand focus:outline-none"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      <div className="container-page mt-10">
        {query.isPending && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="min-h-[420px] rounded-3xl sm:col-span-2 lg:row-span-2" />
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-80 rounded-3xl" />
            ))}
          </div>
        )}
        {query.isError && <ErrorState message={query.error.message} onRetry={() => query.refetch()} />}

        {query.isSuccess && sites.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {showLead && <SiteCard site={lead} variant="feature" onOpenStory={openStory} className="sm:col-span-2 lg:row-span-2" />}
            {(showLead ? others : sites).map((site, i) => (
              <SiteCard key={site.id} site={site} variant="classic" index={i + 1} onOpenStory={openStory} />
            ))}
          </div>
        )}

        {query.isSuccess && sites.length === 0 && (
          <EmptyState
            icon={<SearchX className="size-6" />}
            title={filtered ? 'Nothing matches that' : 'No destinations yet'}
            action={
              filtered && (
                <Button variant="outline" size="sm" onClick={() => update({ q: undefined, category: undefined })}>
                  Clear search and filters
                </Button>
              )
            }
          >
            {filtered ? 'Try another town or place, or show everything.' : 'Our team is preparing the first destinations. Please check back soon.'}
          </EmptyState>
        )}
      </div>
      <StoryModal site={story} onClose={() => update({ story: undefined })} />
    </div>
  );
}
