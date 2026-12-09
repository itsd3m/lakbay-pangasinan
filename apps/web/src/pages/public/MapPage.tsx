import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ArrowRight, LayoutGrid, MapPin, Route } from 'lucide-react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import { Link } from 'react-router';
import {
  CATEGORY_LABELS,
  CATEGORY_PIN_COLORS,
  MAP,
  mapsRouteUrl,
  SITE_CATEGORIES,
  type Site,
  type SiteCategory,
} from '@ph/shared';
import { CategoryIcon, HeartButton, SiteImage } from '../../components/site/SiteParts';
import { ErrorState, Skeleton } from '../../components/ui/States';
import { cn } from '../../lib/cn';
import { favoritesStore, useFavorites } from '../../lib/favorites';
import { useSites } from '../../lib/queries';
import { pinIcon } from '../../lib/mapPins';
import { useDocumentTitle } from '../../lib/useDocumentTitle';

type Located = Site & { latitude: number; longitude: number };
const hasCoords = (s: Site): s is Located => s.latitude != null && s.longitude != null;

/** Keeps the map framed on whatever is currently listed. */
function FitBounds({ points }: { points: Array<[number, number]> }) {
  const map = useMap();
  const key = points.map((p) => p.join(',')).join('|');
  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) map.flyTo(points[0]!, 13, { duration: 0.6 });
    else map.flyToBounds(L.latLngBounds(points), { padding: [48, 48], duration: 0.6, maxZoom: 12 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return null;
}

function FlyTo({ target }: { target: Located | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo([target.latitude, target.longitude], Math.max(map.getZoom(), 12), { duration: 0.6 });
  }, [target, map]);
  return null;
}

export function MapPage() {
  useDocumentTitle('Map');
  const { data, isPending, isError, error, refetch } = useSites();
  const { list: trip } = useFavorites();
  const [category, setCategory] = useState<SiteCategory>();
  const [showRoute, setShowRoute] = useState(false);
  const [selected, setSelected] = useState<Located | null>(null);
  const markers = useRef<Record<string, L.Marker | null>>({});

  useEffect(() => {
    if (data) favoritesStore.sync(data);
  }, [data]);

  const all = data ?? [];
  const visible = all.filter((s) => !category || s.category === category);
  const located = visible.filter(hasCoords);
  const unlocated = visible.filter((s) => !hasCoords(s));

  const tripStops = useMemo(
    () =>
      trip
        .map((t) => all.find((s) => s.slug === t.slug))
        .filter((s): s is Located => !!s && hasCoords(s)),
    [trip, all],
  );
  const tripIndex = (slug: string) => tripStops.findIndex((s) => s.slug === slug);
  const routeUrl = mapsRouteUrl(tripStops);

  const framePoints: Array<[number, number]> =
    showRoute && tripStops.length ? tripStops.map((s) => [s.latitude, s.longitude]) : located.map((s) => [s.latitude, s.longitude]);

  const focus = (site: Located) => {
    setSelected(site);
    // Open the popup after the fly animation starts.
    setTimeout(() => markers.current[site.slug]?.openPopup(), 350);
  };

  const filters: Array<{ value?: SiteCategory; label: string }> = [
    { label: 'Everything' },
    ...SITE_CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABELS[c] })),
  ];

  return (
    <div className="flex flex-col lg:h-[calc(100dvh-68px)] lg:flex-row">
      {/* Side panel */}
      <aside className="order-2 flex flex-col border-line bg-white lg:order-1 lg:w-[380px] lg:shrink-0 lg:border-r">
        <div className="border-b border-line p-5">
          <p className="eyebrow">Map</p>
          <h1 className="display mt-2 text-3xl">See it all at a glance.</h1>
          <p className="mt-2 text-sm text-body">Tap a place to find it on the map, or show your trip as a route.</p>

          <div role="radiogroup" aria-label="Filter the map" className="mt-4 flex flex-wrap gap-1.5">
            {filters.map((f) => {
              const active = f.value === category;
              return (
                <button
                  key={f.label}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setCategory(f.value);
                    setShowRoute(false);
                  }}
                  className={cn(
                    'inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[13px] font-bold transition',
                    active ? 'border-brand bg-brand text-white' : 'border-line-strong text-body hover:border-brand hover:text-brand',
                  )}
                >
                  {f.value ? (
                    <span className="size-2.5 rounded-full" style={{ background: CATEGORY_PIN_COLORS[f.value] }} aria-hidden />
                  ) : (
                    <LayoutGrid className="size-3.5" aria-hidden />
                  )}
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="mt-4 rounded-2xl bg-canvas p-3">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm font-bold text-ink">
                <Route className="size-4 text-gold-text" aria-hidden />
                Show my trip ({tripStops.length} {tripStops.length === 1 ? 'stop' : 'stops'})
              </span>
              <input
                type="checkbox"
                className="size-[18px] accent-brand"
                checked={showRoute}
                disabled={tripStops.length === 0}
                onChange={(e) => setShowRoute(e.target.checked)}
              />
            </label>
            {tripStops.length === 0 ? (
              <p className="mt-1.5 text-xs text-muted">Heart a few places to see them as a route.</p>
            ) : (
              showRoute &&
              routeUrl && (
                <a href={routeUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-brand hover:underline">
                  Open driving directions in Google Maps <ArrowRight className="size-3.5" aria-hidden />
                </a>
              )
            )}
          </div>
        </div>

        <ul className="flex-1 divide-y divide-line overflow-y-auto" aria-label="Places on the map">
          {isPending &&
            Array.from({ length: 5 }, (_, i) => (
              <li key={i} className="flex gap-3 p-4">
                <Skeleton className="size-14 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </li>
            ))}
          {located.map((site) => {
            const n = tripIndex(site.slug);
            return (
              <li key={site.id}>
                <button
                  type="button"
                  onClick={() => focus(site)}
                  className={cn('flex w-full items-center gap-3 p-4 text-left transition hover:bg-canvas', selected?.slug === site.slug && 'bg-brand-tint')}
                >
                  <SiteImage site={site} className="size-14 shrink-0 rounded-xl" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-extrabold text-ink">{site.name}</span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                      <span className="size-2 rounded-full" style={{ background: CATEGORY_PIN_COLORS[site.category] }} aria-hidden />
                      {CATEGORY_LABELS[site.category]} · {site.town}
                    </span>
                  </span>
                  {n >= 0 && (
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-bright text-[11px] font-extrabold text-ink" title="Stop in your trip">
                      {n + 1}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
          {unlocated.length > 0 && (
            <li className="p-4">
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-muted">Not on the map yet</p>
              <ul className="mt-2 space-y-1">
                {unlocated.map((s) => (
                  <li key={s.id}>
                    <Link to={`/sites/${s.slug}`} className="text-sm font-semibold text-brand hover:underline">
                      {s.name}
                    </Link>
                    <span className="text-xs text-muted"> · {s.town}</span>
                  </li>
                ))}
              </ul>
            </li>
          )}
        </ul>
      </aside>

      {/* Map */}
      <section className="relative order-1 h-[60vh] min-h-[360px] lg:order-2 lg:h-auto lg:flex-1" aria-label="Map of Pangasinan destinations">
        {isError ? (
          <div className="grid h-full place-items-center p-6">
            <ErrorState message={error.message} onRetry={() => refetch()} />
          </div>
        ) : (
          <MapContainer center={MAP.center} zoom={MAP.zoom} scrollWheelZoom className="size-full" attributionControl>
            <TileLayer url={MAP.tileUrl} attribution={MAP.attribution} subdomains="abcd" maxZoom={19} />
            <FitBounds points={framePoints} />
            <FlyTo target={selected} />
            {showRoute && tripStops.length > 1 && (
              <Polyline
                positions={tripStops.map((s) => [s.latitude, s.longitude])}
                pathOptions={{ color: '#C8962E', weight: 4, dashArray: '8 8', opacity: 0.9 }}
              />
            )}
            {(showRoute ? tripStops : located).map((site) => {
              const n = tripIndex(site.slug);
              return (
                <Marker
                  key={site.slug}
                  position={[site.latitude, site.longitude]}
                  icon={pinIcon(site.category, selected?.slug === site.slug, showRoute && n >= 0 ? String(n + 1) : undefined)}
                  ref={(m) => {
                    markers.current[site.slug] = m;
                  }}
                  eventHandlers={{ click: () => setSelected(site) }}
                  title={site.name}
                  alt={site.name}
                >
                  <Popup minWidth={240} maxWidth={260}>
                    <div className="font-sans">
                      <SiteImage site={site} className="-mx-px h-28 w-full rounded-t-[11px]" />
                      <div className="p-3">
                        <p className="flex items-center gap-1 text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-gold-text">
                          <CategoryIcon category={site.category} className="size-3" /> {CATEGORY_LABELS[site.category]}
                        </p>
                        <p className="mt-1 text-[15px] leading-tight font-extrabold text-ink">{site.name}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                          <MapPin className="size-3" aria-hidden /> {site.town}
                        </p>
                        <div className="mt-3 flex items-center justify-between">
                          <Link to={`/sites/${site.slug}`} className="inline-flex items-center gap-1 text-[13px] font-extrabold !text-brand">
                            Visitor guide <ArrowRight className="size-3.5" aria-hidden />
                          </Link>
                          <HeartButton site={site} />
                        </div>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        )}
        {showRoute && tripStops.length > 1 && (
          <p className="pointer-events-none absolute bottom-7 left-3 z-[500] rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-muted shadow-sm">
            Dashed line shows the order of stops, not the road
          </p>
        )}
      </section>
    </div>
  );
}
