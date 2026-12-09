/** Site-wide settings. */
export const SITE = {
  name: 'Lakbay Pangasinan',
  title: 'Pangasinan Heritage Digital Showcase',
  description:
    'Discover Pangasinan’s heritage sites — the Hundred Islands, Cape Bolinao Lighthouse, Balungao and more — with travel tips that load fast on mobile data.',
  author: 'Denmark Ofiaza',
  /** Full public address, used for the sitemap, canonical links and social previews. */
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://itsd3m.github.io/lakbay-pangasinan').replace(/\/$/, ''),
  repo: 'https://github.com/itsd3m/lakbay-pangasinan',
};

/** "/lakbay-pangasinan" on GitHub Pages, "" locally. Next.js adds it to <Link>, but not to plain <img> paths. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

/** Prefixes a file in /public with the base path so it also works on GitHub Pages. */
export const asset = (path: string) => `${BASE_PATH}${path}`;
