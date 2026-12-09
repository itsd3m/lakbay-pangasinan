'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button, Text } from '@/components/atoms';
import { CategoryFilter, type CategoryValue } from '@/components/molecules/CategoryFilter';
import type { HeritageCardData } from '@/components/molecules/HeritageCard';
import { SearchForm } from '@/components/molecules/SearchForm';
import { CATEGORIES } from '@/lib/categories';
import { searchSites } from '@/lib/search';
import { HeritageGrid } from '../HeritageGrid';
import styles from './HeritageExplorer.module.css';

const isCategory = (v: string | null): v is CategoryValue => v === 'ALL' || CATEGORIES.some((c) => c.value === v);

/**
 * Search + category filter + results grid for the Heritage Sites page.
 * The page is static HTML; filtering happens in the browser, and the query is kept in the URL (?q=&category=)
 * so results can be shared and the home-page search lands here pre-filled.
 */
export function HeritageExplorer({ sites }: { sites: HeritageCardData[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryValue>('ALL');

  // Read ?q= and ?category= once in the browser (the static HTML can't know them).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQuery(params.get('q') ?? '');
    const c = params.get('category');
    if (isCategory(c)) setCategory(c);
  }, []);

  // Keep the URL in sync without adding history entries.
  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (category !== 'ALL') params.set('category', category);
    const qs = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
  }, [query, category]);

  const results = useMemo(() => searchSites(sites, query, category), [sites, query, category]);
  const counts = useMemo(() => {
    const byQuery = searchSites(sites, query);
    const c: Partial<Record<CategoryValue, number>> = { ALL: byQuery.length };
    for (const cat of CATEGORIES) c[cat.value] = byQuery.filter((s) => s.category === cat.value).length;
    return c;
  }, [sites, query]);

  const clear = () => {
    setQuery('');
    setCategory('ALL');
  };

  return (
    <div className={styles.explorer}>
      <div className={styles.controls}>
        <SearchForm label="Search by name, town or category" hideLabel value={query} onQueryChange={setQuery} />
        <CategoryFilter value={category} onChange={setCategory} counts={counts} />
      </div>

      <p className={styles.status} role="status" aria-live="polite">
        {results.length === sites.length
          ? `Showing all ${sites.length} heritage sites`
          : `${results.length} of ${sites.length} sites match`}
      </p>

      {results.length > 0 ? (
        <HeritageGrid sites={results} headingLevel={2} priorityCount={1} label="Heritage sites" />
      ) : (
        <div className={styles.empty}>
          <Text>No heritage site matches “{query}”. Try another word, or show all sites.</Text>
          <Button variant="secondary" onClick={clear}>
            Show all sites
          </Button>
        </div>
      )}
    </div>
  );
}
