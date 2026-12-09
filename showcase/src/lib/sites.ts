import sitesData from '@/data/sites.json';
import type { HeritageSite } from './types';

export * from './types';
export * from './categories';
export { getSiteImage } from './images';
export { searchSites } from './search';

/**
 * Content layer. Pages read heritage sites only through these functions, so the data source
 * (a JSON file today) can later become a headless CMS without touching any component.
 * Server-side only: client components receive the fields they need as props.
 */
const sites = sitesData as HeritageSite[];

export const getAllSites = (): HeritageSite[] => sites;
export const getFeaturedSites = (): HeritageSite[] => sites.filter((s) => s.isFeatured);
export const getSite = (slug: string): HeritageSite | undefined => sites.find((s) => s.slug === slug);

/** Up to `limit` other sites, same category first. */
export function getRelatedSites(site: HeritageSite, limit = 3): HeritageSite[] {
  const others = sites.filter((s) => s.slug !== site.slug);
  return [...others.filter((s) => s.category === site.category), ...others.filter((s) => s.category !== site.category)].slice(
    0,
    limit,
  );
}

/** Strips a site down to what a HeritageCard shows. */
export const toCard = ({ slug, name, town, category, summary, imageAlt, tags }: HeritageSite) => ({
  slug,
  name,
  town,
  category,
  summary,
  imageAlt,
  tags,
});
