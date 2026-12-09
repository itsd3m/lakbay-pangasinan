import type { Category } from './types';

export const CATEGORIES: { value: Category; label: string; description: string }[] = [
  { value: 'NATURAL', label: 'Natural', description: 'Islands, springs, rivers and caves' },
  { value: 'HISTORICAL', label: 'Historical', description: 'Landmarks that tell the province’s story' },
  { value: 'RELIGIOUS', label: 'Religious', description: 'Centuries-old churches and pilgrim sites' },
];

export const categoryLabel = (c: Category) => CATEGORIES.find((x) => x.value === c)?.label ?? c;
