import { fieldErrors } from '@ph/shared';
import type { z } from 'zod';
import { badRequest, notFound, validationError } from '../lib/errors';

/** Parses a request body; throws a 422 with per-field messages on failure. */
export function parseBody<T extends z.ZodType>(schema: T, body: unknown): z.output<T> {
  const result = schema.safeParse(body ?? {});
  if (!result.success) throw validationError(fieldErrors(result.error));
  return result.data;
}

/** Parses query-string parameters; bad filters are a 400, not a 422. */
export function parseQuery<T extends z.ZodType>(schema: T, query: unknown): z.output<T> {
  const result = schema.safeParse(query ?? {});
  if (!result.success) throw badRequest('Invalid query parameters.', fieldErrors(result.error));
  return result.data;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parseId(value: unknown, what = 'Resource'): string {
  // A malformed id can never match a row, so answer exactly like a missing one.
  if (typeof value !== 'string' || !UUID.test(value)) throw notFound(what);
  return value;
}
