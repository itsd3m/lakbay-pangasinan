import { useCallback, useState } from 'react';
import { fieldErrors } from '@ph/shared';
import type { z } from 'zod';
import { ApiError } from './api';

/**
 * Small form helper around a shared zod schema, so the browser validates with exactly
 * the same rules as the API. Server field errors (422/409) are merged into the same map.
 */
export function useZodForm<S extends z.ZodType, V extends Record<string, unknown>>(schema: S, initial: V) {
  const [values, setValues] = useState<V>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = useCallback(<K extends keyof V>(key: K, value: V[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => {
      if (!e[key as string]) return e;
      const { [key as string]: _removed, ...rest } = e;
      return rest;
    });
  }, []);

  /** Returns parsed data, or null after showing errors. */
  const validate = useCallback(
    (override?: Partial<V>): z.output<S> | null => {
      const result = schema.safeParse({ ...values, ...override });
      if (result.success) {
        setErrors({});
        return result.data;
      }
      const errs = fieldErrors(result.error);
      setErrors(errs);
      focusFirstError(errs);
      return null;
    },
    [schema, values],
  );

  const applyServerError = useCallback((err: unknown) => {
    if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
  }, []);

  return { values, setValues, set, errors, setErrors, validate, applyServerError };
}

/** Moves keyboard focus to the first invalid field after a failed submit. */
export function focusFirstError(errors: Record<string, string>) {
  const first = Object.keys(errors)[0];
  if (!first) return;
  requestAnimationFrame(() => {
    const el = document.querySelector<HTMLElement>(`[name="${CSS.escape(first)}"]`);
    el?.focus();
  });
}
