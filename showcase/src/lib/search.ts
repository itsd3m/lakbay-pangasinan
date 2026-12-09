import { categoryLabel } from './categories';
import type { Category, HeritageSite } from './types';

type Searchable = Pick<HeritageSite, 'name' | 'town' | 'category' | 'summary'> & { tags?: string[] };

/** Case-insensitive search across name, town, category, tags and summary. Every word must match. */
export function searchSites<T extends Searchable>(list: T[], query: string, category: Category | 'ALL' = 'ALL'): T[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return list.filter((s) => {
    if (category !== 'ALL' && s.category !== category) return false;
    if (words.length === 0) return true;
    const haystack = [s.name, s.town, categoryLabel(s.category), ...(s.tags ?? []), s.summary].join(' ').toLowerCase();
    return words.every((w) => haystack.includes(w));
  });
}
