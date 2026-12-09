import type { InquiryStatus, SiteCategory, StaffRole } from './constants';

/** A heritage site as returned by the API (dates are ISO strings). */
export interface Site {
  id: string;
  slug: string;
  name: string;
  town: string;
  category: SiteCategory;
  tags: string[];
  summary: string;
  story: string;
  imageUrl: string | null;
  imageAlt: string | null;
  imageCredit: string | null;
  imageCreditUrl: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  gettingThere: string | null;
  openingHours: string | null;
  entranceFee: string | null;
  bestTimeToVisit: string | null;
  tips: string[];
  isPublished: boolean;
  isFeatured: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

/** The slice of a site kept on the device for favorites and the trip planner (works offline). */
export interface SiteSnapshot {
  slug: string;
  name: string;
  town: string;
  category: SiteCategory;
  imageUrl: string | null;
  latitude: number | null;
  longitude: number | null;
}

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface InquirySiteRef {
  id: string;
  slug: string;
  name: string;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  visitDate: string | null;
  groupSize: number;
  message: string;
  status: InquiryStatus;
  adminNotes: string | null;
  handledBy: { id: string; name: string } | null;
  sites: InquirySiteRef[];
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  sites: { published: number; drafts: number; featured: number };
  inquiries: { new: number; inProgress: number; resolved: number; total: number };
  recentInquiries: Inquiry[];
}

/** Every list endpoint wraps results as { data: T[] }; single items as { data: T }. */
export interface ApiList<T> {
  data: T[];
}
export interface ApiItem<T> {
  data: T;
}

/** Error body returned by the API for every non-2xx response. */
export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    fields?: Record<string, string>;
  };
}
