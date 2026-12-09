import { ArrowRight, CalendarDays, MapPin, Ticket, X } from 'lucide-react';
import { Link } from 'react-router';
import { CATEGORY_LABELS, type Site } from '@ph/shared';
import { Modal } from '../ui/Modal';
import { CategoryIcon, HeartButton, SiteImage } from './SiteParts';

/** Story dialog: photo panel beside the story on wide screens, stacked on phones. */
export function StoryModal({ site, onClose }: { site: Site | null; onClose: () => void }) {
  return (
    <Modal open={!!site} onClose={onClose} labelledBy="story-title" className="sm:max-w-4xl">
      {site && (
        <div className="grid md:grid-cols-[0.95fr_1.05fr]">
          <div className="relative min-h-56 md:min-h-[520px]">
            <SiteImage site={site} className="absolute inset-0 size-full" eager />
            <div className="absolute inset-0 bg-gradient-to-t from-[#121c2e]/80 via-transparent to-transparent" aria-hidden />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-bright px-3 py-1 text-[11px] font-extrabold text-ink">
                <CategoryIcon category={site.category} className="size-3.5" />
                {CATEGORY_LABELS[site.category]}
              </span>
              {site.imageCredit && (
                <p className="mt-2 text-[10.5px] text-white/70">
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

          <div className="flex flex-col p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-gold-text">
                <MapPin className="size-3.5" aria-hidden /> {site.town}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="-mt-2 -mr-2 grid size-9 shrink-0 place-items-center rounded-full text-body hover:bg-brand-tint hover:text-ink"
                aria-label="Close story"
              >
                <X className="size-5" />
              </button>
            </div>
            <h2 id="story-title" className="mt-2 text-[28px] leading-tight font-extrabold tracking-tight">
              {site.name}
            </h2>
            {site.tags.length > 0 && <p className="mt-1 text-sm font-semibold text-muted">{site.tags.join(' · ')}</p>}

            <div className="mt-5 space-y-3 text-[15px] leading-relaxed text-body">
              {site.story.split(/\n{2,}/).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            {(site.bestTimeToVisit || site.entranceFee) && (
              <dl className="mt-6 grid gap-3 rounded-2xl bg-canvas p-4 text-sm sm:grid-cols-2">
                {site.bestTimeToVisit && (
                  <div className="flex gap-2.5">
                    <CalendarDays className="mt-0.5 size-4 shrink-0 text-gold-text" aria-hidden />
                    <div>
                      <dt className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">Best time</dt>
                      <dd className="text-ink">{site.bestTimeToVisit}</dd>
                    </div>
                  </div>
                )}
                {site.entranceFee && (
                  <div className="flex gap-2.5">
                    <Ticket className="mt-0.5 size-4 shrink-0 text-gold-text" aria-hidden />
                    <div>
                      <dt className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">Fees</dt>
                      <dd className="line-clamp-2 text-ink">{site.entranceFee}</dd>
                    </div>
                  </div>
                )}
              </dl>
            )}

            <div className="mt-auto flex flex-wrap items-center gap-3 pt-7">
              <Link
                to={`/sites/${site.slug}`}
                onClick={onClose}
                data-autofocus
                className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-brand px-5 text-sm font-bold text-white shadow-button hover:bg-brand-hover"
              >
                Visitor guide <ArrowRight className="size-4" aria-hidden />
              </Link>
              <HeartButton site={site} size="lg" />
              <span className="text-xs text-muted">Save to My trip</span>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
