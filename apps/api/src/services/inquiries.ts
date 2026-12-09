import { and, count, desc, eq, ilike, inArray, or, type SQL } from 'drizzle-orm';
import type { InquiryStatus } from '@ph/shared';
import { db } from '../db/client';
import { inquiries, inquirySites, sites } from '../db/schema';
import { notFound } from '../lib/errors';
import { serializeInquiry } from './serializers';

const withRelations = {
  handledBy: { columns: { id: true, name: true } },
  inquirySites: { with: { site: { columns: { id: true, slug: true, name: true } } } },
} as const;

export async function createInquiry(input: {
  name: string;
  email: string;
  phone: string | null;
  visitDate: string | null;
  groupSize: number;
  message: string;
  siteSlugs: string[];
}) {
  return db.transaction(async (tx) => {
    const [row] = await tx
      .insert(inquiries)
      .values({
        name: input.name,
        email: input.email,
        phone: input.phone,
        visitDate: input.visitDate,
        groupSize: input.groupSize,
        message: input.message,
      })
      .returning({ id: inquiries.id });
    const slugs = [...new Set(input.siteSlugs)];
    if (slugs.length) {
      // Unknown or unpublished slugs are ignored rather than rejecting the visitor's message.
      const found = await tx
        .select({ id: sites.id })
        .from(sites)
        .where(and(inArray(sites.slug, slugs), eq(sites.isPublished, true)));
      if (found.length) {
        await tx.insert(inquirySites).values(found.map((s) => ({ inquiryId: row!.id, siteId: s.id })));
      }
    }
    return row!.id;
  });
}

export async function listInquiries(filters: { status?: InquiryStatus; q?: string }) {
  const where: SQL[] = [];
  if (filters.status) where.push(eq(inquiries.status, filters.status));
  if (filters.q) {
    const term = `%${filters.q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
    where.push(or(ilike(inquiries.name, term), ilike(inquiries.email, term), ilike(inquiries.message, term))!);
  }
  const rows = await db.query.inquiries.findMany({
    where: where.length ? and(...where) : undefined,
    orderBy: [desc(inquiries.createdAt)],
    with: withRelations,
    limit: 200,
  });
  return rows.map(serializeInquiry);
}

export async function getInquiry(id: string) {
  const row = await db.query.inquiries.findFirst({ where: eq(inquiries.id, id), with: withRelations });
  if (!row) throw notFound('Inquiry');
  return serializeInquiry(row);
}

export async function updateInquiry(
  id: string,
  data: { status?: InquiryStatus; adminNotes?: string | null },
  staffId: string,
) {
  const values: Partial<typeof inquiries.$inferInsert> = { handledById: staffId };
  if (data.status !== undefined) values.status = data.status;
  if (data.adminNotes !== undefined) values.adminNotes = data.adminNotes;
  const updated = await db.update(inquiries).set(values).where(eq(inquiries.id, id)).returning({ id: inquiries.id });
  if (updated.length === 0) throw notFound('Inquiry');
  return getInquiry(id);
}

export async function deleteInquiry(id: string) {
  const deleted = await db.delete(inquiries).where(eq(inquiries.id, id)).returning({ id: inquiries.id });
  if (deleted.length === 0) throw notFound('Inquiry');
}

export async function inquiryCounts() {
  const rows = await db.select({ status: inquiries.status, n: count() }).from(inquiries).groupBy(inquiries.status);
  const by = Object.fromEntries(rows.map((r) => [r.status, Number(r.n)])) as Partial<Record<InquiryStatus, number>>;
  const result = { new: by.NEW ?? 0, inProgress: by.IN_PROGRESS ?? 0, resolved: by.RESOLVED ?? 0 };
  return { ...result, total: result.new + result.inProgress + result.resolved };
}

export async function recentInquiries(limit = 5) {
  const rows = await db.query.inquiries.findMany({
    orderBy: [desc(inquiries.createdAt)],
    with: withRelations,
    limit,
  });
  return rows.map(serializeInquiry);
}
