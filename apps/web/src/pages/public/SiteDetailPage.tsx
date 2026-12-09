import type { ReactNode } from 'react';
import { ArrowLeft, CalendarDays, Clock, Compass, Lightbulb, Map, MapPin, MessageCircleQuestion, Ticket } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { CATEGORY_LABELS, mapsPlaceUrl } from '@ph/shared';
import { CategoryIcon, HeartButton, SiteImage } from '../../components/site/SiteParts';
import { buttonClass, ButtonLink } from '../../components/ui/Button';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States';
import { ApiError } from '../../lib/api';
import { useSite } from '../../lib/queries';
import { useDocumentTitle } from '../../lib/useDocumentTitle';

function Fact({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3.5 rounded-2xl border border-line bg-white p-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">{icon}</span>
      <div>
        <dt className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">{label}</dt>
        <dd className="mt-0.5 text-sm leading-relaxed text-ink">{children}</dd>
      </div>
    </div>
  );
}

export function SiteDetailPage() {
  const { slug } = useParams();
  const { data: site, isPending, isError, error, refetch } = useSite(slug);
  useDocumentTitle(site?.name ?? 'Heritage site');

  if (isPending) {
    return (
      <div className="container-narrow py-12" aria-busy>
        <Skeleton className="aspect-[21/9] w-full rounded-3xl" />
        <Skeleton className="mt-8 h-10 w-2/3" />
        <Skeleton className="mt-4 h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-5/6" />
      </div>
    );
  }
  if (isError) {
    return (
      <div className="container-narrow py-16">
        {error instanceof ApiError && error.status === 404 ? (
          <EmptyState
            icon={<Compass className="size-6" />}
            title="We couldn't find that place"
            action={<ButtonLink to="/sites">See destinations</ButtonLink>}
          >
            It may have been renamed or is no longer listed.
          </EmptyState>
        ) : (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        )}
      </div>
    );
  }

  const hasGuide = site.gettingThere || site.openingHours || site.entranceFee || site.bestTimeToVisit;

  return (
    <article className="bg-canvas pb-20">
      <header className="relative isolate overflow-hidden bg-ink">
        <SiteImage site={site} className="absolute inset-0 -z-10 size-full" eager sizes="100vw" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#121c2e] via-[#121c2e]/55 to-[#121c2e]/25" aria-hidden />
        <div className="container-narrow flex min-h-[380px] flex-col pt-6 pb-10 sm:min-h-[460px]">
          <Link to="/sites" className="inline-flex items-center gap-1.5 self-start rounded-full bg-white/10 px-3 py-1.5 text-sm font-bold text-white backdrop-blur-md hover:bg-white/20">
            <ArrowLeft className="size-4" aria-hidden /> All destinations
          </Link>
          <div className="mt-auto pt-16">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-bright px-3 py-1 text-[11px] font-extrabold text-ink">
              <CategoryIcon category={site.category} className="size-3.5" />
              {CATEGORY_LABELS[site.category]}
              {site.tags.length > 0 && <span className="font-bold opacity-75">· {site.tags.join(' · ')}</span>}
            </span>
            <div className="mt-4 flex items-end justify-between gap-4">
              <div>
                <h1 className="font-sans text-4xl leading-[1.05] font-extrabold tracking-[-0.03em] text-white sm:text-6xl">{site.name}</h1>
                <p className="mt-3 flex items-center gap-1.5 text-[15px] font-semibold text-gold-light">
                  <MapPin className="size-4" aria-hidden /> {site.address ?? `${site.town}, Pangasinan`}
                </p>
              </div>
              <HeartButton site={site} size="lg" className="mb-1" />
            </div>
            {site.imageCredit && (
              <p className="mt-5 text-[11px] text-white/60">
                {site.imageCreditUrl ? (
                  <a href={site.imageCreditUrl} target="_blank" rel="noreferrer" className="hover:underline">
                    {site.imageCredit}
                  </a>
                ) : (
                  site.imageCredit
                )}
              </p>
            )}
          </div>
        </div>
      </header>

      <div className="container-narrow pt-10">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <h2 className="text-xl font-extrabold">The story</h2>
            <div className="mt-4 space-y-4 text-[16px] leading-[1.75] text-body">
              {site.story.split(/\n{2,}/).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {site.tips.length > 0 && (
              <section className="mt-10" aria-labelledby="tips-title">
                <h2 id="tips-title" className="flex items-center gap-2 text-lg font-extrabold">
                  <Lightbulb className="size-5 text-brand" aria-hidden /> Visitor tips
                </h2>
                <ul className="mt-3 space-y-2">
                  {site.tips.map((tip) => (
                    <li key={tip} className="flex gap-3 text-[15px] leading-relaxed text-body">
                      <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand-bright" aria-hidden />
                      {tip}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside aria-labelledby="guide-title" className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-3xl border border-line bg-canvas/70 p-5 sm:p-6">
              <h2 id="guide-title" className="text-lg font-extrabold">
                Getting there
              </h2>
              {hasGuide ? (
                <dl className="mt-4 space-y-3">
                  {site.gettingThere && (
                    <Fact icon={<Map className="size-5" aria-hidden />} label="Directions">
                      {site.gettingThere}
                    </Fact>
                  )}
                  {site.openingHours && (
                    <Fact icon={<Clock className="size-5" aria-hidden />} label="Hours">
                      {site.openingHours}
                    </Fact>
                  )}
                  {site.entranceFee && (
                    <Fact icon={<Ticket className="size-5" aria-hidden />} label="Fees">
                      {site.entranceFee}
                    </Fact>
                  )}
                  {site.bestTimeToVisit && (
                    <Fact icon={<CalendarDays className="size-5" aria-hidden />} label="Best time to visit">
                      {site.bestTimeToVisit}
                    </Fact>
                  )}
                </dl>
              ) : (
                <p className="mt-3 text-sm text-body">Visitor details are being prepared. Send us a question in the meantime.</p>
              )}
              <div className="mt-5 grid gap-2.5">
                <a href={mapsPlaceUrl(site)} target="_blank" rel="noreferrer" className={buttonClass('primary', 'md', 'w-full')}>
                  <Map className="size-4" aria-hidden /> Open in Google Maps
                </a>
                <ButtonLink
                  to={`/plan?tab=inquiry&site=${site.slug}`}
                  variant="outline"
                  className="w-full"
                  icon={<MessageCircleQuestion className="size-4" aria-hidden />}
                >
                  Ask about this place
                </ButtonLink>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-muted">
                Fees and schedules can change. Please confirm with local offices before you travel.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
