import type { Inquiry, Site, StaffUser } from '@ph/shared';
import type { InquiryRow, SiteRow, UserRow } from '../db/schema';

export function serializeSite(row: SiteRow): Site {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

/** Never returns password hashes. */
export function serializeUser(row: UserRow): StaffUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    isActive: row.isActive,
    lastLoginAt: row.lastLoginAt ? row.lastLoginAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

type InquiryWithRelations = InquiryRow & {
  handledBy: Pick<UserRow, 'id' | 'name'> | null;
  inquirySites: { site: Pick<SiteRow, 'id' | 'slug' | 'name'> }[];
};

export function serializeInquiry(row: InquiryWithRelations): Inquiry {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    visitDate: row.visitDate,
    groupSize: row.groupSize,
    message: row.message,
    status: row.status,
    adminNotes: row.adminNotes,
    handledBy: row.handledBy ? { id: row.handledBy.id, name: row.handledBy.name } : null,
    sites: row.inquirySites.map((s) => ({ id: s.site.id, slug: s.site.slug, name: s.site.name })),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
