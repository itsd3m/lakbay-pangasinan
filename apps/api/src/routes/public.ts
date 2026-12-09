import { Router } from 'express';
import { sql } from 'drizzle-orm';
import { inquiryInputSchema, siteQuerySchema, slugSchema } from '@ph/shared';
import { db } from '../db/client';
import { notFound } from '../lib/errors';
import { inquiryLimiter } from '../middleware/rate-limit';
import { parseBody, parseQuery } from '../middleware/validate';
import { createInquiry } from '../services/inquiries';
import { serializeSite } from '../services/serializers';
import { getSiteBySlug, listSites } from '../services/sites';

export const publicRouter = Router();

publicRouter.get('/health', async (_req, res) => {
  try {
    await db.execute(sql`select 1`);
    res.json({ status: 'ok', database: 'ok', time: new Date().toISOString() });
  } catch {
    res.status(503).json({ status: 'degraded', database: 'unreachable', time: new Date().toISOString() });
  }
});

/** Published sites. Filters: q (search), category, featured, slugs (comma list, used for favorites). */
publicRouter.get('/sites', async (req, res) => {
  const query = parseQuery(siteQuerySchema, req.query);
  const rows = await listSites({ ...query, publishedOnly: true });
  res.set('Cache-Control', 'public, max-age=60');
  res.json({ data: rows.map(serializeSite) });
});

publicRouter.get('/sites/:slug', async (req, res) => {
  const slug = slugSchema.safeParse(req.params.slug);
  if (!slug.success) throw notFound('Heritage site');
  const row = await getSiteBySlug(slug.data, true);
  res.set('Cache-Control', 'public, max-age=60');
  res.json({ data: serializeSite(row) });
});

/** Visitors send trip questions; staff read them in the dashboard. */
publicRouter.post('/inquiries', inquiryLimiter, async (req, res) => {
  const input = parseBody(inquiryInputSchema, req.body);
  const id = await createInquiry(input);
  res.status(201).json({ data: { id } });
});
