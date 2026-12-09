import { lazy, Suspense, useState } from 'react';
import { ArrowRight, Heart, Map as MapIcon, MapPinned, Send } from 'lucide-react';
import { Link } from 'react-router';
import { CATEGORY_LABELS, pad2, SITE_CATEGORIES, type Site } from '@ph/shared';
import { Eyebrow } from '../../components/brand/Brand';
import { SiteCard } from '../../components/site/SiteCard';
import { CategoryIcon, SiteImage } from '../../components/site/SiteParts';
import { StoryModal } from '../../components/site/StoryModal';
import { ButtonLink } from '../../components/ui/Button';
import { ErrorState, Skeleton } from '../../components/ui/States';
import { useSites } from '../../lib/queries';
import { useDocumentTitle } from '../../lib/useDocumentTitle';

// Leaflet is only downloaded when the preview scrolls into the page.
const MiniMap = lazy(() => import('../../components/site/MiniMap'));

const STEPS = [
  { icon: Heart, title: 'Tap the heart', text: 'Anything that catches your eye goes straight into your trip.' },
  { icon: MapPinned, title: 'Line up your stops', text: 'Put them in order and we hand the route to Google Maps.' },
  { icon: Send, title: 'Ask us anything', text: 'Fees, boats, schedules: send a message and we will reply.' },
];

/** Split hero: words on the left, a staggered collage of three places on the right. */
function Hero({ sites, total }: { sites: Site[]; total: number | undefined }) {
  const [a, b, c] = sites;
  return (
    <section className="relative overflow-hidden bg-canvas">
      {/* Soft contour lines, a nod to the gulf and the hills */}
      <svg className="pointer-events-none absolute -top-24 -left-40 h-[640px] w-[900px] text-brand/[0.06]" viewBox="0 0 900 640" fill="none" aria-hidden>
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M0 ${120 + i * 48} C 220 ${40 + i * 52}, 420 ${220 + i * 40}, 900 ${100 + i * 50}`} stroke="currentColor" strokeWidth="2" />
        ))}
      </svg>

      <div className="container-page relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:py-24">
        <div className="animate-rise">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold-text/25 bg-gold-soft px-3.5 py-1.5 text-[12px] font-bold text-gold-text">
            <span className="size-1.5 rounded-full bg-brand-bright" aria-hidden /> Masantos ya agew! Welcome to Pangasinan
          </p>
          <h1 className="display mt-6 text-[42px] min-[400px]:text-[48px] sm:text-[60px] lg:text-[66px]">
            Come for the islands,
            <br />
            <span className="relative inline-block">
              stay for the stories.
              <svg className="absolute -bottom-2 left-0 h-3 w-full text-brand-bright" viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden>
                <path d="M2 9 C 80 2, 200 2, 298 7" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mt-7 max-w-lg text-[17px] leading-relaxed text-body">
            Lighthouses, centuries-old churches, quiet rivers and a hundred islands. We&rsquo;ll show you around
            Pangasinan the way a friend from here would.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/sites" size="lg">
              Start exploring <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink to="/map" size="lg" variant="outline" icon={<MapIcon className="size-4" aria-hidden />}>
              Open the map
            </ButtonLink>
          </div>
          <dl className="mt-10 flex gap-8 border-t border-line pt-6">
            {[
              { v: total != null ? pad2(total) : '··', l: 'destinations' },
              { v: pad2(SITE_CATEGORIES.length), l: 'kinds of trip' },
              { v: '01', l: 'warm province' },
            ].map((s) => (
              <div key={s.l}>
                <dd className="font-serif text-3xl font-semibold text-brand italic">{s.v}</dd>
                <dt className="text-xs font-semibold text-muted">{s.l}</dt>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative grid h-[420px] grid-cols-5 grid-rows-6 gap-3 sm:h-[520px]" aria-label="A few places to start">
          {[
            { site: a, cls: 'col-span-3 row-span-6' },
            { site: b, cls: 'col-span-2 row-span-3 mt-8' },
            { site: c, cls: 'col-span-2 row-span-3 mb-8' },
          ].map(({ site, cls }, i) =>
            site ? (
              <Link
                key={site.slug}
                to={`/sites/${site.slug}`}
                className={`group relative overflow-hidden rounded-[26px] shadow-float ring-1 ring-black/5 ${cls}`}
                style={{ animation: `rise 520ms ${120 + i * 90}ms both cubic-bezier(.2,.8,.2,1)` }}
              >
                <SiteImage site={site} className="size-full transition-transform duration-700 group-hover:scale-105" eager={i === 0} sizes="(min-width: 1024px) 360px, 60vw" />
                <span className="absolute top-3 left-3 inline-flex max-w-[90%] items-center gap-1.5 truncate rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-ink shadow-sm">
                  <CategoryIcon category={site.category} className="size-3.5 shrink-0 text-gold-text" />
                  <span className="truncate">{site.name}</span>
                </span>
              </Link>
            ) : (
              <Skeleton key={i} className={`rounded-[26px] ${cls}`} />
            ),
          )}
          <div className="absolute -bottom-5 -left-5 hidden rounded-2xl bg-brand px-4 py-3 text-white shadow-float sm:block">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-gold-light">Lakbay tip</p>
            <p className="mt-0.5 text-sm font-semibold">Go to the islands early: calmer water.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomePage() {
  useDocumentTitle();
  const all = useSites();
  const [story, setStory] = useState<Site | null>(null);
  const sites = all.data ?? [];
  const featured = sites.filter((s) => s.isFeatured);
  const picks = (featured.length >= 3 ? featured : sites).slice(0, 3);
  const [lead, ...rest] = picks;
  const counts = SITE_CATEGORIES.map((c) => ({ c, n: sites.filter((s) => s.category === c).length }));

  return (
    <>
      <Hero sites={picks} total={all.data?.length} />

      {/* Lead story + two smaller ones */}
      <section className="container-page py-20 sm:py-24" aria-labelledby="featured-title">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow>Where we&rsquo;d take you first</Eyebrow>
            <h2 id="featured-title" className="display mt-3 text-4xl sm:text-5xl">
              Start with these three.
            </h2>
          </div>
          <Link to="/sites" className="inline-flex items-center gap-1.5 self-start text-sm font-extrabold text-brand transition-[gap] hover:gap-2.5 sm:self-auto">
            All destinations <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        {all.isError && <ErrorState className="mt-10" message={all.error.message} onRetry={() => all.refetch()} />}
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          {all.isPending ? (
            <>
              <Skeleton className="min-h-[420px] rounded-3xl" />
              <div className="grid gap-6">
                <Skeleton className="h-52 rounded-3xl" />
                <Skeleton className="h-52 rounded-3xl" />
              </div>
            </>
          ) : (
            lead && (
              <>
                <SiteCard site={lead} variant="feature" onOpenStory={setStory} />
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
                  {rest.map((site, i) => (
                    <SiteCard key={site.id} site={site} variant="classic" index={i + 1} onOpenStory={setStory} />
                  ))}
                </div>
              </>
            )
          )}
        </div>
      </section>

      {/* Map teaser */}
      <section className="bg-brand" aria-labelledby="map-title">
        <div className="container-page grid items-center gap-10 py-16 sm:py-20 lg:grid-cols-[1fr_1.25fr]">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-gold-light">The whole province</p>
            <h2 id="map-title" className="mt-3 font-sans text-4xl leading-[1.05] font-extrabold tracking-[-0.03em] text-white sm:text-[44px]">
              From the gulf to the foothills.
            </h2>
            <p className="mt-4 max-w-md text-white/75">
              Pangasinan is bigger than it looks. See where everything is before you decide how to split your days.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {counts.map(({ c, n }) => (
                <li key={c}>
                  <Link
                    to={`/sites?category=${c}`}
                    className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-sm font-bold text-white hover:bg-white/20"
                  >
                    <CategoryIcon category={c} className="size-4 text-gold-light" />
                    {CATEGORY_LABELS[c]}
                    <span className="text-white/60">{n}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <ButtonLink to="/map" size="lg" variant="gold" className="mt-8" icon={<MapIcon className="size-4" aria-hidden />}>
              Open the full map
            </ButtonLink>
          </div>
          <Link
            to="/map"
            className="relative block h-[320px] overflow-hidden rounded-3xl ring-4 ring-white/10 sm:h-[400px]"
            aria-label="Open the full map"
          >
            <Suspense fallback={<Skeleton className="size-full rounded-none bg-white/10" />}>
              <MiniMap sites={sites} />
            </Suspense>
            <span className="pointer-events-none absolute inset-0 z-[500]" aria-hidden />
          </Link>
        </div>
      </section>

      {/* How planning works: a simple timeline */}
      <section className="container-page py-20 sm:py-24" aria-labelledby="plan-title">
        <div className="mx-auto max-w-3xl text-center">
          <Eyebrow>Planning a day trip?</Eyebrow>
          <h2 id="plan-title" className="display mt-3 text-4xl sm:text-[44px]">
            Make it your own route.
          </h2>
          <p className="mt-3 text-body">Pick a few places, line them up, and message us if anything is unclear. No sign-up needed.</p>
        </div>
        <ol className="relative mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
          <span className="absolute top-6 right-[16%] left-[16%] hidden h-0.5 bg-gradient-to-r from-brand-bright via-brand-bright/50 to-brand-bright md:block" aria-hidden />
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="relative text-center">
              <span className="relative mx-auto grid size-12 place-items-center rounded-full bg-brand text-gold-light ring-8 ring-white">
                <Icon className="size-5" aria-hidden />
              </span>
              <p className="mt-4 text-[11px] font-extrabold uppercase tracking-[0.16em] text-gold-text">Step {i + 1}</p>
              <h3 className="mt-1 text-lg font-extrabold">{title}</h3>
              <p className="mx-auto mt-1 max-w-xs text-sm leading-relaxed text-body">{text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12 text-center">
          <ButtonLink to="/plan">
            Plan my trip <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </div>
      </section>

      <StoryModal site={story} onClose={() => setStory(null)} />
    </>
  );
}
