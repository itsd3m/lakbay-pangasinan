'use client';

import { CATEGORIES } from '@/lib/categories';
import type { Category } from '@/lib/types';
import styles from './CategoryFilter.module.css';

export type CategoryValue = Category | 'ALL';

export interface CategoryFilterProps {
  value: CategoryValue;
  onChange: (value: CategoryValue) => void;
  /** Number of sites per category, shown in each chip. */
  counts?: Partial<Record<CategoryValue, number>>;
}

/** Category chips. Real radio buttons underneath, so arrow keys and screen readers work as expected. */
export function CategoryFilter({ value, onChange, counts }: CategoryFilterProps) {
  const options: { value: CategoryValue; label: string }[] = [{ value: 'ALL', label: 'All' }, ...CATEGORIES];
  return (
    <fieldset className={styles.group}>
      <legend className="visually-hidden">Filter by category</legend>
      <div className={styles.chips}>
        {options.map((o) => (
          <label key={o.value} className={styles.chip}>
            <input
              type="radio"
              name="category"
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className={styles.radio}
            />
            <span>
              {o.label}
              {counts?.[o.value] !== undefined && <span className={styles.count}> {counts[o.value]}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
