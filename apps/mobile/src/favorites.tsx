import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { toSnapshot, type Site, type SiteSnapshot } from '@ph/shared';

/**
 * Favorites double as the trip plan: an ordered list of site snapshots on the device,
 * so the Favorites tab and route planner keep working offline. Same model as the website.
 */
const KEY = 'ph.trip.v1';

interface FavoritesState {
  list: SiteSnapshot[];
  ready: boolean;
  isFavorite: (slug: string) => boolean;
  toggle: (site: Site | SiteSnapshot) => void;
  remove: (slug: string) => void;
  move: (slug: string, delta: -1 | 1) => void;
  sync: (sites: Site[]) => void;
}

const FavoritesContext = createContext<FavoritesState | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<SiteSnapshot[]>([]);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const parsed = raw ? (JSON.parse(raw) as unknown) : [];
        if (Array.isArray(parsed)) setList(parsed.filter((s) => s && typeof s.slug === 'string'));
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(list)).catch(() => {});
  }, [list]);

  const toggle = useCallback((site: Site | SiteSnapshot) => {
    setList((l) => (l.some((s) => s.slug === site.slug) ? l.filter((s) => s.slug !== site.slug) : [...l, toSnapshot(site)]));
  }, []);
  const remove = useCallback((slug: string) => setList((l) => l.filter((s) => s.slug !== slug)), []);
  const move = useCallback((slug: string, delta: -1 | 1) => {
    setList((l) => {
      const i = l.findIndex((s) => s.slug === slug);
      const j = i + delta;
      if (i < 0 || j < 0 || j >= l.length) return l;
      const next = [...l];
      [next[i], next[j]] = [next[j]!, next[i]!];
      return next;
    });
  }, []);
  const sync = useCallback((sites: Site[]) => {
    setList((l) => {
      let changed = false;
      const next = l.map((snap) => {
        const fresh = sites.find((s) => s.slug === snap.slug);
        if (!fresh) return snap;
        const updated = toSnapshot(fresh);
        if (JSON.stringify(updated) !== JSON.stringify(snap)) changed = true;
        return updated;
      });
      return changed ? next : l;
    });
  }, []);

  const value = useMemo<FavoritesState>(
    () => ({ list, ready, isFavorite: (slug) => list.some((s) => s.slug === slug), toggle, remove, move, sync }),
    [list, ready, toggle, remove, move, sync],
  );
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used inside <FavoritesProvider>');
  return ctx;
}
