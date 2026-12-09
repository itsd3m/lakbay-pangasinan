import { Router } from 'express';
import { count } from 'drizzle-orm';
import {
  adminSiteQuerySchema,
  inquiryQuerySchema,
  inquiryUpdateSchema,
  siteInputSchema,
  siteUpdateSchema,
  staffCreateSchema,
  staffUpdateSchema,
} from '@ph/shared';
import { db } from '../db/client';
import { sites } from '../db/schema';
import { requireAuth, requireRole } from '../middleware/auth';
import { parseBody, parseId, parseQuery } from '../middleware/validate';
import {
  deleteInquiry,
  getInquiry,
  inquiryCounts,
  listInquiries,
  recentInquiries,
  updateInquiry,
} from '../services/inquiries';
import { serializeSite, serializeUser } from '../services/serializers';
import { createSite, deleteSite, getSiteById, listSites, updateSite } from '../services/sites';
import { createUser, listUsers, updateUser } from '../services/users';
import { uploadsRouter } from './uploads';

/** Everything under /api/admin requires a signed-in, active staff account. */
export const adminRouter = Router();
adminRouter.use(requireAuth);

adminRouter.get('/stats', async (_req, res) => {
  const siteRows = await db
    .select({ isPublished: sites.isPublished, isFeatured: sites.isFeatured, n: count() })
    .from(sites)
    .groupBy(sites.isPublished, sites.isFeatured);
  const siteStats = { published: 0, drafts: 0, featured: 0 };
  for (const r of siteRows) {
    const n = Number(r.n);
    if (r.isPublished) siteStats.published += n;
    else siteStats.drafts += n;
    if (r.isFeatured && r.isPublished) siteStats.featured += n;
  }
  res.json({
    data: { sites: siteStats, inquiries: await inquiryCounts(), recentInquiries: await recentInquiries(5) },
  });
});

// ---- Heritage sites (ADMIN + EDITOR) ----
adminRouter.get('/sites', async (req, res) => {
  const query = parseQuery(adminSiteQuerySchema, req.query);
  const rows = await listSites({ ...query, publishedOnly: false, limit: 500 });
  res.json({ data: rows.map(serializeSite) });
});

adminRouter.get('/sites/:id', async (req, res) => {
  res.json({ data: serializeSite(await getSiteById(parseId(req.params.id, 'Heritage site'))) });
});

adminRouter.post('/sites', async (req, res) => {
  const data = parseBody(siteInputSchema, req.body);
  res.status(201).json({ data: serializeSite(await createSite(data)) });
});

adminRouter.patch('/sites/:id', async (req, res) => {
  const id = parseId(req.params.id, 'Heritage site');
  const data = parseBody(siteUpdateSchema, req.body);
  res.json({ data: serializeSite(await updateSite(id, data)) });
});

adminRouter.delete('/sites/:id', async (req, res) => {
  await deleteSite(parseId(req.params.id, 'Heritage site'));
  res.status(204).end();
});

adminRouter.use('/uploads', uploadsRouter);

// ---- Inquiries (ADMIN + EDITOR; delete is ADMIN only) ----
adminRouter.get('/inquiries', async (req, res) => {
  const query = parseQuery(inquiryQuerySchema, req.query);
  res.json({ data: await listInquiries(query) });
});

adminRouter.get('/inquiries/:id', async (req, res) => {
  res.json({ data: await getInquiry(parseId(req.params.id, 'Inquiry')) });
});

adminRouter.patch('/inquiries/:id', async (req, res) => {
  const id = parseId(req.params.id, 'Inquiry');
  const data = parseBody(inquiryUpdateSchema, req.body);
  res.json({ data: await updateInquiry(id, data, req.user!.id) });
});

adminRouter.delete('/inquiries/:id', requireRole('ADMIN'), async (req, res) => {
  await deleteInquiry(parseId(req.params.id, 'Inquiry'));
  res.status(204).end();
});

// ---- Staff accounts (ADMIN only) ----
adminRouter.get('/staff', requireRole('ADMIN'), async (_req, res) => {
  res.json({ data: (await listUsers()).map(serializeUser) });
});

adminRouter.post('/staff', requireRole('ADMIN'), async (req, res) => {
  const input = parseBody(staffCreateSchema, req.body);
  res.status(201).json({ data: serializeUser(await createUser(input)) });
});

adminRouter.patch('/staff/:id', requireRole('ADMIN'), async (req, res) => {
  const id = parseId(req.params.id, 'Staff account');
  const input = parseBody(staffUpdateSchema, req.body);
  res.json({ data: serializeUser(await updateUser(req.user!, id, input)) });
});
