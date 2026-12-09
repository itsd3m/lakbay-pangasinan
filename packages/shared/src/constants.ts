/** Filterable site categories. One set is shared by web, mobile and the database. */
export const SITE_CATEGORIES = ['HISTORICAL', 'RELIGIOUS', 'NATURAL'] as const;
export type SiteCategory = (typeof SITE_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<SiteCategory, string> = {
  HISTORICAL: 'Historical',
  RELIGIOUS: 'Religious',
  NATURAL: 'Natural',
};

export const INQUIRY_STATUSES = ['NEW', 'IN_PROGRESS', 'RESOLVED'] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  NEW: 'New',
  IN_PROGRESS: 'In progress',
  RESOLVED: 'Resolved',
};

/**
 * Staff roles.
 * - ADMIN: everything, including managing staff accounts and deleting inquiries.
 * - EDITOR: manages heritage sites, photos and inquiries.
 */
export const STAFF_ROLES = ['ADMIN', 'EDITOR'] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const ROLE_LABELS: Record<StaffRole, string> = {
  ADMIN: 'Administrator',
  EDITOR: 'Editor',
};

export const APP_NAME = 'Lakbay Pangasinan';
export const APP_TAGLINE = 'Heritage & travel guide';
export const PROVINCE = 'Pangasinan';

/** Limits shared by client-side and server-side validation. */
export const LIMITS = {
  maxTags: 4,
  maxTips: 6,
  maxInquirySites: 20,
  maxUploadBytes: 5 * 1024 * 1024,
  minPasswordLength: 10,
} as const;

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

/** Map settings shared by the website (Leaflet) and the mobile app (Leaflet in a WebView). */
export const MAP = {
  center: [15.95, 120.3] as [number, number],
  zoom: 9,
  /** CARTO Voyager tiles built on OpenStreetMap data: free for low-traffic use, attribution required. */
  tileUrl: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
} as const;

/** Pin colours per category (navy, gold, green) — readable on the light map tiles. */
export const CATEGORY_PIN_COLORS: Record<SiteCategory, string> = {
  HISTORICAL: '#1E3A64',
  RELIGIOUS: '#96690F',
  NATURAL: '#1F7A4F',
};
