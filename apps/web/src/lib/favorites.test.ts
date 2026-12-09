import { beforeEach, describe, expect, it } from 'vitest';
import type { Site } from '@ph/shared';
import { __resetFavoritesCache, favoritesStore } from './favorites';

const site = (slug: string, extra: Partial<Site> = {}) =>
  ({
    slug,
    name: slug.toUpperCase(),
    town: 'Town',
    category: 'NATURAL',
    imageUrl: null,
    latitude: null,
    longitude: null,
    ...extra,
  }) as Site;

beforeEach(() => {
  localStorage.clear();
  __resetFavoritesCache();
});

describe('favorites / trip store', () => {
  it('toggles, orders and persists sites', () => {
    favoritesStore.toggle(site('a'));
    favoritesStore.toggle(site('b'));
    favoritesStore.toggle(site('c'));
    favoritesStore.move('c', -1);
    expect(favoritesStore.get().map((s) => s.slug)).toEqual(['a', 'c', 'b']);

    favoritesStore.toggle(site('a'));
    expect(favoritesStore.get().map((s) => s.slug)).toEqual(['c', 'b']);

    __resetFavoritesCache();
    expect(favoritesStore.get().map((s) => s.slug)).toEqual(['c', 'b']);
  });

  it('ignores moves past either end', () => {
    favoritesStore.toggle(site('a'));
    favoritesStore.toggle(site('b'));
    favoritesStore.move('a', -1);
    favoritesStore.move('b', 1);
    expect(favoritesStore.get().map((s) => s.slug)).toEqual(['a', 'b']);
  });

  it('refreshes stored snapshots from the API', () => {
    favoritesStore.toggle(site('a'));
    favoritesStore.sync([site('a', { name: 'Renamed', imageUrl: '/uploads/x.jpg' })]);
    expect(favoritesStore.get()[0]).toMatchObject({ name: 'Renamed', imageUrl: '/uploads/x.jpg' });
  });

  it('survives corrupted storage', () => {
    localStorage.setItem('ph.trip.v1', '{not json');
    __resetFavoritesCache();
    expect(favoritesStore.get()).toEqual([]);
  });
});
