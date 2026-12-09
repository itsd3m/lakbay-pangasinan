'use client';

import { useId, type FormEvent } from 'react';
import { Button } from '@/components/atoms';
import { asset } from '@/lib/site';
import styles from './SearchForm.module.css';

export interface SearchFormProps {
  /** Visible label (or screen-reader-only when `hideLabel` is true). */
  label?: string;
  hideLabel?: boolean;
  placeholder?: string;
  /**
   * Live mode: called on every keystroke and the form never reloads the page.
   * Without it, the form is a normal GET form that opens `action` (default: /sites/?q=…), which also works with JavaScript off.
   */
  onQueryChange?: (query: string) => void;
  value?: string;
  defaultValue?: string;
  action?: string;
  size?: 'md' | 'lg';
}

/** Search box + submit button. Used on the home hero (navigates) and the Heritage Sites page (filters live). */
export function SearchForm({
  label = 'Search heritage sites',
  hideLabel = false,
  placeholder = 'Try “islands”, “church” or “Bolinao”',
  onQueryChange,
  value,
  defaultValue,
  action = '/sites/',
  size = 'md',
}: SearchFormProps) {
  const id = useId();
  const live = typeof onQueryChange === 'function';

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    if (!live) return; // let the browser submit the GET form
    e.preventDefault();
    onQueryChange?.(String(new FormData(e.currentTarget).get('q') ?? ''));
  };

  return (
    <form role="search" action={asset(action)} method="get" onSubmit={onSubmit} className={`${styles.form} ${styles[size]}`}>
      <label htmlFor={id} className={hideLabel ? 'visually-hidden' : styles.label}>
        {label}
      </label>
      <div className={styles.row}>
        <input
          id={id}
          name="q"
          type="search"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          placeholder={placeholder}
          className={styles.input}
          {...(live ? { value: value ?? '', onChange: (e) => onQueryChange?.(e.target.value) } : { defaultValue })}
        />
        <Button type="submit" iconLeft="search" size={size} className={styles.button}>
          Search
        </Button>
      </div>
    </form>
  );
}
