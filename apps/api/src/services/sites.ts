import { and, asc, eq, ilike, inArray, ne, or, type SQL } from 'drizzle-orm';
import { slugify, type SiteCategory, type SiteData } from '@ph/shared';
import { db } from '../db/client';
import { sites, type SiteRow } from '../db/schema';
import { conflict, notFound } from '../lib/errors';

export interface SiteFilters {
  q?: string;
  category?: SiteCategory;
  featured?: boolean;
  slugs?: string[];
  status?: 'published' | 'draft';
  publishedOnly: boolean;
  limit?: number;
}

const escapeLike = (v: string) => v.replace(/[\\%_]/g, (m) => `\\${m}`);

export async function listSites(filters: SiteFilters): Promise<SiteRow[]> {
  const where: SQL[] = [];
  if (filters.publishedOnly) where.push(eq(sites.isPublished, true));
  if (filters.status) where.push(eq(sites.isPublished, filters.status === 'published'));
  if (filters.category) where.push(eq(sites.category, filters.category));
  if (filters.featured !== undefined) where.push(eq(sites.isFeatured, filters.featured));
  if (filters.slugs) {
    if (filters.slugs.length === 0) return [];
    where.push(inArray(sites.slug, filters.slugs));
  }
  if (filters.q) {
    const term = `%${escapeLike(filters.q)}%`;
    where.push(or(ilike(sites.name, term), ilike(sites.town, term), ilike(sites.summary, term))!);
  }
  return db
    .select()
    .from(sites)
    .where(where.length ? and(...where) : undefined)
    .orderBy(asc(sites.sortOrder), asc(sites.name))
    .limit(filters.limit ?? 100);
}

export async function getSiteBySlug(slug: string, publishedOnly: boolean): Promise<SiteRow> {
  const [row] = await db
    .select()
    .from(sites)
    .where(publishedOnly ? and(eq(sites.slug, slug), eq(sites.isPublished, true)) : eq(sites.slug, slug))
    .limit(1);
  if (!row) throw notFound('Heritage site');
  return row;
}

export async function getSiteById(id: string): Promise<SiteRow> {
  const [row] = await db.select().from(sites).where(eq(sites.id, id)).limit(1);
  if (!row) throw notFound('Heritage site');
  return row;
}

async function ensureUniqueSlug(slug: string, exceptId?: string) {
  const [existing] = await db
    .select({ id: sites.id })
    .from(sites)
    .where(exceptId ? and(eq(sites.slug, slug), ne(sites.id, exceptId)) : eq(sites.slug, slug))
    .limit(1);
  if (existing) throw conflict('Another site already uses this web address.', { slug: 'This slug is already in use.' });
}

export async function createSite(data: SiteData): Promise<SiteRow> {
  const slug = data.slug || slugify(data.name);
  await ensureUniqueSlug(slug);
  const [row] = await db
    .insert(sites)
    .values({ ...data, slug })
    .returning();
  return row!;
}

export async function updateSite(id: string, data: Partial<SiteData>): Promise<SiteRow> {
  await getSiteById(id);
  if (data.slug) await ensureUniqueSlug(data.slug, id);
  const values = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));
  if (Object.keys(values).length === 0) return getSiteById(id);
  const [row] = await db.update(sites).set(values).where(eq(sites.id, id)).returning();
  return row!;
}

export async function deleteSite(id: string): Promise<void> {
  const deleted = await db.delete(sites).where(eq(sites.id, id)).returning({ id: sites.id });
  if (deleted.length === 0) throw notFound('Heritage site');
}
