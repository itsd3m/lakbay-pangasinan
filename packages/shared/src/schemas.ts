import { z } from 'zod';
import {
  INQUIRY_STATUSES,
  LIMITS,
  SITE_CATEGORIES,
  STAFF_ROLES,
} from './constants';

const trimmed = (min: number, max: number, label: string) =>
  z
    .string({ error: `${label} is required.` })
    .trim()
    .min(min, min <= 1 ? `${label} is required.` : `${label} must be at least ${min} characters.`)
    .max(max, `${label} must be ${max} characters or fewer.`);

/** Optional free text: empty strings become null so the database stores "no value". */
const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or fewer.`)
    .nullish()
    .transform((v) => (v ? v : null));

/** Accepts absolute http(s) URLs and paths to uploaded files (e.g. /uploads/abc.jpg). */
const imageUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => v === '' || v.startsWith('/uploads/') || /^https?:\/\/\S+$/i.test(v), {
    message: 'Enter a full image URL (https://…) or upload a photo.',
  })
  .nullish()
  .transform((v) => (v ? v : null));

const optionalUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => v === '' || /^https?:\/\/\S+$/i.test(v), { message: 'Enter a full URL (https://…).' })
  .nullish()
  .transform((v) => (v ? v : null));

const coordinate = (min: number, max: number, label: string) =>
  z
    .number({ error: `${label} must be a number.` })
    .min(min, `${label} must be between ${min} and ${max}.`)
    .max(max, `${label} must be between ${min} and ${max}.`)
    .nullish()
    .transform((v) => (v === undefined ? null : v));

export const slugSchema = z
  .string()
  .trim()
  .min(2, 'Slug must be at least 2 characters.')
  .max(80, 'Slug must be 80 characters or fewer.')
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single hyphens only.');

export const siteCategorySchema = z.enum(SITE_CATEGORIES, { error: 'Choose a category.' });

const tagsSchema = z
  .array(z.string().trim().min(1).max(24, 'Each tag must be 24 characters or fewer.'))
  .max(LIMITS.maxTags, `Use at most ${LIMITS.maxTags} tags.`);
const tipsSchema = z
  .array(z.string().trim().min(1).max(200, 'Each tip must be 200 characters or fewer.'))
  .max(LIMITS.maxTips, `Use at most ${LIMITS.maxTips} tips.`);
const sortOrderSchema = z.number().int().min(0).max(10000);

/** Field rules without defaults, so partial updates never overwrite untouched fields. */
const siteFields = z.object({
  name: trimmed(2, 120, 'Name'),
  slug: slugSchema.optional().or(z.literal('').transform(() => undefined)),
  town: trimmed(2, 120, 'Town or city'),
  category: siteCategorySchema,
  tags: tagsSchema,
  summary: trimmed(10, 240, 'Summary'),
  story: trimmed(20, 5000, 'Story'),
  imageUrl,
  imageAlt: optionalText(200, 'Image description'),
  imageCredit: optionalText(300, 'Photo credit'),
  imageCreditUrl: optionalUrl,
  address: optionalText(240, 'Address'),
  latitude: coordinate(-90, 90, 'Latitude'),
  longitude: coordinate(-180, 180, 'Longitude'),
  gettingThere: optionalText(2000, 'Getting there'),
  openingHours: optionalText(200, 'Opening hours'),
  entranceFee: optionalText(200, 'Entrance fee'),
  bestTimeToVisit: optionalText(200, 'Best time to visit'),
  tips: tipsSchema,
  isPublished: z.boolean(),
  isFeatured: z.boolean(),
  sortOrder: sortOrderSchema,
});

/** Creating a site: optional lists and flags get sensible defaults. */
export const siteInputSchema = siteFields.extend({
  tags: tagsSchema.default([]),
  tips: tipsSchema.default([]),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  sortOrder: sortOrderSchema.default(0),
});
export type SiteInput = z.input<typeof siteInputSchema>;
export type SiteData = z.output<typeof siteInputSchema>;

/** Updating a site: every field optional, no defaults applied. */
export const siteUpdateSchema = siteFields.partial();
export type SiteUpdate = z.input<typeof siteUpdateSchema>;

const csv = z
  .string()
  .trim()
  .transform((v) =>
    v
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  );

export const siteQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: siteCategorySchema.optional(),
  featured: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  slugs: csv.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});
export type SiteQuery = z.input<typeof siteQuerySchema>;

export const adminSiteQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: siteCategorySchema.optional(),
  status: z.enum(['published', 'draft']).optional(),
});

/** Philippine mobile/landline numbers and international formats; kept deliberately permissive. */
const phone = z
  .string()
  .trim()
  .max(30)
  .refine((v) => v === '' || /^\+?[0-9][0-9\s\-()]{6,}$/.test(v), {
    message: 'Enter a valid phone number, e.g. 0917 123 4567.',
  })
  .nullish()
  .transform((v) => (v ? v : null));

const isoDate = z
  .string()
  .trim()
  .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), { message: 'Use the format YYYY-MM-DD.' })
  .refine((v) => v === '' || !Number.isNaN(Date.parse(`${v}T00:00:00Z`)), { message: 'Enter a real date.' })
  .nullish()
  .transform((v) => (v ? v : null));

export const inquiryInputSchema = z.object({
  name: trimmed(2, 100, 'Name'),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.').max(200),
  phone,
  visitDate: isoDate,
  groupSize: z.coerce
    .number({ error: 'Group size must be a number.' })
    .int('Group size must be a whole number.')
    .min(1, 'Group size must be at least 1.')
    .max(500, 'For groups over 500, mention it in your message.'),
  siteSlugs: z
    .array(slugSchema)
    .max(LIMITS.maxInquirySites, `Choose at most ${LIMITS.maxInquirySites} places.`)
    .default([]),
  message: trimmed(10, 2000, 'Message'),
  /** Honeypot: real visitors never see or fill this field. */
  website: z.string().max(0).optional().or(z.literal('')),
});
export type InquiryInput = z.input<typeof inquiryInputSchema>;

export const inquiryUpdateSchema = z.object({
  status: z.enum(INQUIRY_STATUSES).optional(),
  adminNotes: optionalText(4000, 'Notes'),
});
export type InquiryUpdate = z.input<typeof inquiryUpdateSchema>;

export const inquiryQuerySchema = z.object({
  status: z.enum(INQUIRY_STATUSES).optional(),
  q: z.string().trim().max(100).optional(),
});

export const passwordSchema = z
  .string()
  .min(LIMITS.minPasswordLength, `Password must be at least ${LIMITS.minPasswordLength} characters.`)
  .max(128, 'Password must be 128 characters or fewer.')
  .refine((v) => /[A-Za-z]/.test(v) && /[0-9]/.test(v), {
    message: 'Password must include at least one letter and one number.',
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.').max(128),
});
export type LoginInput = z.input<typeof loginSchema>;

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password.').max(128),
  newPassword: passwordSchema,
});
export type ChangePasswordInput = z.input<typeof changePasswordSchema>;

export const staffCreateSchema = z.object({
  name: trimmed(2, 100, 'Name'),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.').max(200),
  role: z.enum(STAFF_ROLES, { error: 'Choose a role.' }),
  password: passwordSchema,
});
export type StaffCreateInput = z.input<typeof staffCreateSchema>;

export const staffUpdateSchema = z.object({
  name: trimmed(2, 100, 'Name').optional(),
  role: z.enum(STAFF_ROLES).optional(),
  isActive: z.boolean().optional(),
  password: passwordSchema.optional(),
});
export type StaffUpdateInput = z.input<typeof staffUpdateSchema>;

/** Turns a zod error into { field: message } for forms. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_';
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
