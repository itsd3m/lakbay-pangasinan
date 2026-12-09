import { ArrowUpRight, MapPin } from 'lucide-react';
import { CATEGORY_LABELS, type Site } from '@ph/shared';
import { cn } from '../../lib/cn';
import { CategoryIcon, HeartButton, SiteImage } from './SiteParts';

type Variant = 'overlay' | 'feature' | 'classic';

/**
 * Three card styles for the magazine layouts:
 * - feature: large photo with the name, summary and a button on the photo (lead story)
 * - overlay: photo with the name on it, summary below
 * - classic: photo on top, everything else below on white
 * The whole card opens the story; the heart stays separately clickable.
 */
export function SiteCard({
  site,
  onOpenStory,
  index = 0,
  variant = 'overlay',
  className,
}: {
  site: Site;
  onOpenStory: (site: Site) => void;
  index?: number;
  variant?: Variant;
  className?: string;
}) {
  const open = (
    <button
      type="button"
      onClick={() => onOpenStory(site)}
      className="absolute inset-0 z-[1] rounded-[inherit] focus-visible:outline-offset-[-3px]"
      aria-label={`Read the story of ${site.name}`}
    />
  );
  const chip = (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-brand shadow-sm">
      <CategoryIcon category={site.category} className="size-3.5 text-gold-text" />
      {CATEGORY_LABELS[site.category]}
    </span>
  );
  const base =
    'group relative isolate overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-card-hover animate-rise';
  const style = { animationDelay: `${Math.min(index, 8) * 45}ms` };

  if (variant === 'feature') {
    return (
      <article className={cn(base, 'min-h-[420px]', className)} style={style}>
        <SiteImage site={site} className="absolute inset-0 -z-10 size-full transition-transform duration-700 group-hover:scale-105" sizes="(min-width: 1024px) 760px, 100vw" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#121c2e] via-[#121c2e]/40 to-transparent" aria-hidden />
        {open}
        <div className="relative flex h-full min-h-[420px] flex-col p-6 sm:p-8">
          <div className="flex items-start justify-between">
            {chip}
            <HeartButton site={site} className="relative z-[2]" size="lg" />
          </div>
          <div className="mt-auto max-w-lg">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-gold-light">Our pick · {site.town}</p>
            <h3 className="mt-2 text-3xl leading-[1.05] font-extrabold tracking-tight text-white sm:text-4xl">{site.name}</h3>
            <p className="mt-3 line-clamp-2 text-[15px] leading-relaxed text-white/80">{site.summary}</p>
            <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-bright px-4 py-2 text-sm font-extrabold text-ink">
              Read the story <ArrowUpRight className="size-4" aria-hidden />
            </span>
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'classic') {
    return (
      <article className={cn(base, 'flex flex-col', className)} style={style}>
        {open}
        <div className="relative m-2 mb-0 overflow-hidden rounded-[18px]">
          <SiteImage site={site} className="aspect-[16/11] w-full transition-transform duration-700 group-hover:scale-105" sizes="(min-width: 1024px) 360px, 100vw" />
          <div className="absolute top-3 left-3">{chip}</div>
          <HeartButton site={site} className="absolute top-3 right-3 z-[2]" />
        </div>
        <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
          <p className="flex items-center gap-1 text-xs font-bold text-gold-text">
            <MapPin className="size-3.5" aria-hidden /> {site.town}
          </p>
          <h3 className="mt-1 text-lg leading-snug font-extrabold tracking-tight">{site.name}</h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-body">{site.summary}</p>
          <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-extrabold text-brand">
            Read story <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
          </span>
        </div>
      </article>
    );
  }

  // overlay
  return (
    <article className={cn(base, 'flex flex-col', className)} style={style}>
      {open}
      <div className="relative aspect-[4/3] overflow-hidden">
        <SiteImage site={site} className="size-full transition-transform duration-700 group-hover:scale-105" sizes="(min-width: 1024px) 340px, (min-width: 640px) 50vw, 100vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#121c2e]/90 via-[#121c2e]/20 to-transparent" aria-hidden />
        <div className="absolute top-3 left-3">{chip}</div>
        <HeartButton site={site} className="absolute top-3 right-3 z-[2]" />
        <div className="absolute inset-x-0 bottom-0 p-5">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-gold-light">{site.town}</p>
          <h3 className="mt-1 text-xl leading-tight font-extrabold tracking-tight text-white">{site.name}</h3>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="line-clamp-3 text-sm leading-relaxed text-body">{site.summary}</p>
        <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-extrabold text-brand">
          Read story <ArrowUpRight className="size-4" aria-hidden />
        </span>
      </div>
    </article>
  );
}
