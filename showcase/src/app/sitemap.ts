import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';
import { getAllSites } from '@/lib/sites';

export const dynamic = 'force-static';

/** Generated at build time as /sitemap.xml so search engines find every page. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['/', '/sites/', '/about/'].map((p) => ({ url: `${SITE.url}${p}`, priority: p === '/' ? 1 : 0.8 }));
  const sites = getAllSites().map((s) => ({ url: `${SITE.url}/sites/${s.slug}/`, priority: 0.7 }));
  return [...pages, ...sites];
}
