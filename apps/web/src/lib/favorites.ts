import { useCallback, useSyncExternalStore } from 'react';
import { toSnapshot, type Site, type SiteSnapshot } from '@ph/shared';

/**
 * Favorites double as the trip plan: an ordered list of site snapshots kept on this device.
 * Snapshots (not just slugs) let the planner work offline and survive a site being renamed.
 */
const KEY = 'ph.trip.v1';
const listeners = new Set<() => void>();
let cache: SiteSnapshot[] | null = null;

function read(): SiteSnapshot[] {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    cache = Array.isArray(parsed) ? (parsed.filter((s) => s && typeof s.slug === 'string') as SiteSnapshot[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(next: SiteSnapshot[]) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked (private mode): keep the in-memory list for this visit */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

const EMPTY: SiteSnapshot[] = [];

export const favoritesStore = {
  get: read,
  toggle(site: Site | SiteSnapshot) {
    const list = read();
    write(list.some((s) => s.slug === site.slug) ? list.filter((s) => s.slug !== site.slug) : [...list, toSnapshot(site)]);
  },
  remove(slug: string) {
    write(read().filter((s) => s.slug !== slug));
  },
  move(slug: string, delta: -1 | 1) {
    const list = [...read()];
    const i = list.findIndex((s) => s.slug === slug);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j]!, list[i]!];
    write(list);
  },
  clear() {
    write([]);
  },
  /** Refreshes stored snapshots with the latest data from the API. */
  sync(sites: Site[]) {
    const list = read();
    if (!list.length) return;
    let changed = false;
    const next = list.map((snap) => {
      const fresh = sites.find((s) => s.slug === snap.slug);
      if (!fresh) return snap;
      const updated = toSnapshot(fresh);
      if (JSON.stringify(updated) !== JSON.stringify(snap)) changed = true;
      return updated;
    });
    if (changed) write(next);
  },
};

export function useFavorites() {
  const list = useSyncExternalStore(subscribe, read, () => EMPTY);
  const isFavorite = useCallback((slug: string) => list.some((s) => s.slug === slug), [list]);
  return { list, isFavorite, ...favoritesStore };
}

/** Test helper: forget the cached list so the next read hits localStorage. */
export function __resetFavoritesCache() {
  cache = null;
}
