import type { SeedImage } from './data';

export interface ResolvedImage {
  url: string;
  credit: string;
  creditUrl: string;
}

const UA = `PangasinanHeritageGuide/1.0 (student project; ${process.env.WIKIMEDIA_CONTACT || 'no contact set'})`;

interface ImageInfo {
  thumburl?: string;
  url: string;
  descriptionurl: string;
  mime?: string;
  extmetadata?: Record<string, { value?: string } | undefined>;
}
interface CommonsPage {
  title: string;
  index?: number;
  missing?: boolean;
  imageinfo?: ImageInfo[];
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${new URL(url).host}`);
  return (await res.json()) as T;
}

const stripHtml = (v: string) =>
  v
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

/** Only freely licensed files: Commons hosts no non-free media, and we still double-check the metadata. */
export function toResolved(page: CommonsPage): ResolvedImage | null {
  const info = page.imageinfo?.[0];
  if (!info || page.missing) return null;
  if (info.mime && !/^image\/(jpeg|png|webp)$/.test(info.mime)) return null;
  const meta = info.extmetadata ?? {};
  if (meta.NonFree?.value === 'true') return null;
  const license = stripHtml(meta.LicenseShortName?.value ?? '');
  if (!license) return null;
  const artist = stripHtml(meta.Artist?.value ?? '') || 'Unknown author';
  return {
    url: info.thumburl ?? info.url,
    credit: `Photo: ${artist.slice(0, 120)} / Wikimedia Commons / ${license}`,
    creditUrl: info.descriptionurl,
  };
}

const COMMONS = 'https://commons.wikimedia.org/w/api.php';
const commonImageParams = 'prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=1280&format=json&formatversion=2';

async function fromCommonsSearch(query: string, mustInclude?: string): Promise<ResolvedImage | null> {
  const url = `${COMMONS}?action=query&generator=search&gsrnamespace=6&gsrlimit=10&gsrsearch=${encodeURIComponent(query)}&${commonImageParams}`;
  const json = await getJson<{ query?: { pages?: CommonsPage[] } }>(url);
  const pages = (json.query?.pages ?? []).sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
  for (const page of pages) {
    if (mustInclude && !page.title.toLowerCase().includes(mustInclude.toLowerCase())) continue;
    const resolved = toResolved(page);
    if (resolved) return resolved;
  }
  return null;
}

async function fromWikipediaLead(title: string): Promise<ResolvedImage | null> {
  const wp = await getJson<{ query?: { pages?: { pageimage?: string }[] } }>(
    `https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=name&redirects=1&format=json&formatversion=2&titles=${encodeURIComponent(title)}`,
  );
  const file = wp.query?.pages?.[0]?.pageimage;
  if (!file) return null;
  // Look the file up on Commons; local (possibly non-free) Wikipedia files are skipped.
  const json = await getJson<{ query?: { pages?: CommonsPage[] } }>(
    `${COMMONS}?action=query&titles=${encodeURIComponent(`File:${file}`)}&${commonImageParams}`,
  );
  const page = json.query?.pages?.[0];
  return page ? toResolved(page) : null;
}

/** Finds a freely licensed photo with its author and license. Returns null when offline or nothing suitable exists. */
export async function resolveImage(image: SeedImage): Promise<ResolvedImage | null> {
  try {
    if (image.commonsSearch) {
      const found = await fromCommonsSearch(image.commonsSearch, image.mustInclude);
      if (found) return found;
    }
    if (image.wikiTitle) return await fromWikipediaLead(image.wikiTitle);
    return null;
  } catch (err) {
    console.warn(`  Could not look up a photo (${(err as Error).message}). The site will show a placeholder.`);
    return null;
  }
}
