import { relations, sql } from 'drizzle-orm';
import {
  boolean,
  customType,
  date,
  doublePrecision,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { INQUIRY_STATUSES, SITE_CATEGORIES, STAFF_ROLES } from '@ph/shared';

export const siteCategory = pgEnum('site_category', SITE_CATEGORIES);
export const inquiryStatus = pgEnum('inquiry_status', INQUIRY_STATUSES);
export const staffRole = pgEnum('staff_role', STAFF_ROLES);

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: staffRole('role').notNull().default('EDITOR'),
  isActive: boolean('is_active').notNull().default(true),
  lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
  ...timestamps,
});

export const sessions = pgTable(
  'sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** SHA-256 of the session token. The raw token only ever lives in the user's cookie. */
    tokenHash: text('token_hash').notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    userAgent: text('user_agent'),
    ip: text('ip'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('sessions_user_idx').on(t.userId), index('sessions_expires_idx').on(t.expiresAt)],
);

export const sites = pgTable(
  'sites',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    town: text('town').notNull(),
    category: siteCategory('category').notNull(),
    tags: text('tags')
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    summary: text('summary').notNull(),
    story: text('story').notNull(),
    imageUrl: text('image_url'),
    imageAlt: text('image_alt'),
    imageCredit: text('image_credit'),
    imageCreditUrl: text('image_credit_url'),
    address: text('address'),
    latitude: doublePrecision('latitude'),
    longitude: doublePrecision('longitude'),
    gettingThere: text('getting_there'),
    openingHours: text('opening_hours'),
    entranceFee: text('entrance_fee'),
    bestTimeToVisit: text('best_time_to_visit'),
    tips: text('tips')
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    isPublished: boolean('is_published').notNull().default(true),
    isFeatured: boolean('is_featured').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    ...timestamps,
  },
  (t) => [
    index('sites_category_idx').on(t.category),
    index('sites_published_idx').on(t.isPublished, t.sortOrder),
  ],
);

export const inquiries = pgTable(
  'inquiries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    phone: text('phone'),
    visitDate: date('visit_date', { mode: 'string' }),
    groupSize: integer('group_size').notNull().default(1),
    message: text('message').notNull(),
    status: inquiryStatus('status').notNull().default('NEW'),
    adminNotes: text('admin_notes'),
    handledById: uuid('handled_by_id').references(() => users.id, { onDelete: 'set null' }),
    ...timestamps,
  },
  (t) => [index('inquiries_status_idx').on(t.status, t.createdAt)],
);

export const inquirySites = pgTable(
  'inquiry_sites',
  {
    inquiryId: uuid('inquiry_id')
      .notNull()
      .references(() => inquiries.id, { onDelete: 'cascade' }),
    siteId: uuid('site_id')
      .notNull()
      .references(() => sites.id, { onDelete: 'cascade' }),
  },
  (t) => [primaryKey({ columns: [t.inquiryId, t.siteId] }), index('inquiry_sites_site_idx').on(t.siteId)],
);

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  handledInquiries: many(inquiries),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const sitesRelations = relations(sites, ({ many }) => ({
  inquirySites: many(inquirySites),
}));

export const inquiriesRelations = relations(inquiries, ({ one, many }) => ({
  handledBy: one(users, { fields: [inquiries.handledById], references: [users.id] }),
  inquirySites: many(inquirySites),
}));

export const inquirySitesRelations = relations(inquirySites, ({ one }) => ({
  inquiry: one(inquiries, { fields: [inquirySites.inquiryId], references: [inquiries.id] }),
  site: one(sites, { fields: [inquirySites.siteId], references: [sites.id] }),
}));

/** Raw bytes (PostgreSQL bytea). */
const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => 'bytea' });

/** Uploaded photos live in the database so they survive restarts on hosts without a persistent disk. */
export const images = pgTable('images', {
  id: uuid('id').primaryKey().defaultRandom(),
  mime: text('mime').notNull(),
  bytes: integer('bytes').notNull(),
  data: bytea('data').notNull(),
  uploadedById: uuid('uploaded_by_id').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export type UserRow = typeof users.$inferSelect;
export type SiteRow = typeof sites.$inferSelect;
export type NewSiteRow = typeof sites.$inferInsert;
export type InquiryRow = typeof inquiries.$inferSelect;
