import type { Site, SiteSnapshot } from './types';

/** "Our Lady of Manaoag!" -> "our-lady-of-manaoag" */
export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
}

export function toSnapshot(site: Site | SiteSnapshot): SiteSnapshot {
  return {
    slug: site.slug,
    name: site.name,
    town: site.town,
    category: site.category,
    imageUrl: site.imageUrl,
    latitude: site.latitude,
    longitude: site.longitude,
  };
}

/**
 * Uploaded photos are stored as paths (/uploads/x.jpg) so they work no matter which
 * host the client reaches the API on (localhost, LAN IP, production domain).
 */
export function resolveImageUrl(url: string | null | undefined, apiBaseUrl: string): string | null {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  return `${apiBaseUrl.replace(/\/+$/, '')}${url.startsWith('/') ? '' : '/'}${url}`;
}

type Located = Pick<SiteSnapshot, 'name' | 'town' | 'latitude' | 'longitude'>;

function placeQuery(site: Located): string {
  if (site.latitude != null && site.longitude != null) return `${site.latitude},${site.longitude}`;
  return `${site.name}, ${site.town}, Pangasinan`;
}

/** Google Maps link for a single place. */
export function mapsPlaceUrl(site: Located): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(placeQuery(site))}`;
}

/**
 * Google Maps directions through every stop in order. Origin is left out so Maps
 * starts from the traveler's current location. Maps allows up to 9 waypoints.
 */
export function mapsRouteUrl(stops: Located[]): string | null {
  if (stops.length === 0) return null;
  const destination = stops[stops.length - 1]!;
  const waypoints = stops.slice(0, -1).slice(0, 9).map(placeQuery);
  const params = new URLSearchParams({ api: '1', destination: placeQuery(destination), travelmode: 'driving' });
  if (waypoints.length) params.set('waypoints', waypoints.join('|'));
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

/** "2026-12-24" -> "Dec 24, 2026" without timezone drift. */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** Two-digit display used by the About page stats ("03"). */
export function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}
