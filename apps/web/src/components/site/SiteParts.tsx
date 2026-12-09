import { useState, type ReactNode } from 'react';
import { Church, Heart, Landmark, MapPin, Search, Trees, X } from 'lucide-react';
import { CATEGORY_LABELS, SITE_CATEGORIES, type Site, type SiteCategory, type SiteSnapshot } from '@ph/shared';
import { imageSrc } from '../../lib/api';
import { cn } from '../../lib/cn';
import { useFavorites } from '../../lib/favorites';

export const CATEGORY_ICONS: Record<SiteCategory, typeof Landmark> = {
  HISTORICAL: Landmark,
  RELIGIOUS: Church,
  NATURAL: Trees,
};

export function CategoryIcon({ category, className }: { category: SiteCategory; className?: string }) {
  const Icon = CATEGORY_ICONS[category];
  return <Icon className={className} aria-hidden />;
}

/** "NATURE • HERITAGE" from tags, falling back to the category name. */
export function tagLine(site: Pick<Site, 'tags' | 'category'>) {
  return (site.tags.length ? site.tags : [CATEGORY_LABELS[site.category]]).join(' • ');
}

/** Photo with a branded placeholder when there is no image or it fails to load. */
export function SiteImage({
  site,
  className,
  sizes,
  eager,
}: {
  site: Pick<Site, 'imageUrl' | 'imageAlt' | 'name' | 'category'> | SiteSnapshot;
  className?: string;
  sizes?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const src = imageSrc(site.imageUrl);
  if (!src || failed) {
    return (
      <div
        className={cn('relative grid place-items-center overflow-hidden bg-gradient-to-br from-brand-soft via-brand-tint to-white', className)}
        role="img"
        aria-label={`${site.name} (photo coming soon)`}
      >
        <svg className="absolute inset-0 size-full opacity-[0.35]" aria-hidden>
          <defs>
            <pattern id="ph-dots" width="18" height="18" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="#E6C6D6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#ph-dots)" />
        </svg>
        <span className="relative grid size-14 place-items-center rounded-2xl bg-white/85 text-brand-bright shadow-card">
          <CategoryIcon category={site.category} className="size-7" />
        </span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={'imageAlt' in site && site.imageAlt ? site.imageAlt : site.name}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      sizes={sizes}
      onError={() => setFailed(true)}
      className={cn('object-cover', className)}
    />
  );
}

/**
 * White pill over a photo, with a pink accent strip on the photo's left edge (as in the reference cards).
 * Position it with `className` (e.g. "absolute bottom-3 left-0").
 */
export function PhotoBadge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('flex items-center gap-2', className)}>
      <span className="h-6 w-1 rounded-r-full bg-brand-bright" aria-hidden />
      <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink shadow-sm backdrop-blur">
        {children}
      </span>
    </span>
  );
}

export function Location({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('flex items-center gap-1 text-[13px] font-semibold text-brand', className)}>
      <MapPin className="size-3.5 shrink-0" aria-hidden />
      <span className="truncate">{children}</span>
    </p>
  );
}

export function HeartButton({ site, className, size = 'md' }: { site: Site | SiteSnapshot; className?: string; size?: 'md' | 'lg' }) {
  const { isFavorite, toggle } = useFavorites();
  const active = isFavorite(site.slug);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(site);
      }}
      aria-pressed={active}
      aria-label={active ? `Remove ${site.name} from my trip` : `Save ${site.name} to my trip`}
      title={active ? 'Saved to My trip' : 'Save to My trip'}
      className={cn(
        'grid shrink-0 place-items-center rounded-full bg-white/95 text-brand shadow-sm ring-1 ring-line transition hover:scale-105 hover:ring-brand/40',
        size === 'md' ? 'size-9' : 'size-11',
        className,
      )}
    >
      <Heart className={cn(size === 'md' ? 'size-[18px]' : 'size-5', active && 'fill-brand-bright text-brand-bright')} aria-hidden />
    </button>
  );
}

export function CategoryChips({
  value,
  onChange,
  className,
}: {
  value: SiteCategory | undefined;
  onChange: (value: SiteCategory | undefined) => void;
  className?: string;
}) {
  const options: Array<{ value: SiteCategory | undefined; label: string }> = [
    { value: undefined, label: 'All' },
    ...SITE_CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABELS[c] })),
  ];
  return (
    <div role="radiogroup" aria-label="Filter by category" className={cn('flex flex-wrap gap-2', className)}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.label}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'h-9 rounded-full border-[1.5px] px-4 text-[13px] font-bold transition',
              active
                ? 'border-brand bg-brand text-white shadow-button'
                : 'border-line-strong bg-white text-body hover:border-brand/60 hover:text-brand',
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder = 'Search a site or town…',
  className,
  label = 'Search destinations',
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  label?: string;
}) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-muted" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="h-11 w-full rounded-xl border border-line-strong/80 bg-white pr-10 pl-10 text-[15px] text-ink shadow-sm placeholder:text-muted/80 focus:border-brand focus:ring-4 focus:ring-brand/12 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-brand-tint hover:text-ink"
          aria-label="Clear search"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
