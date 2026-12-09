export type Category = 'NATURAL' | 'HISTORICAL' | 'RELIGIOUS';

export interface HeritageSite {
  slug: string;
  name: string;
  town: string;
  category: Category;
  tags: string[];
  summary: string;
  story: string;
  imageAlt: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  gettingThere?: string;
  openingHours?: string;
  entranceFee?: string;
  bestTimeToVisit?: string;
  tips: string[];
  isFeatured: boolean;
  sortOrder?: number;
}

/** Metadata written by scripts/optimize-images.mjs for each optimized photo. */
export interface SiteImage {
  width: number;
  height: number;
  /** Average colour, shown while the photo loads. */
  color: string;
  credit: string;
  license?: string;
  creditUrl?: string;
  /** CSS object-position used when the photo is cropped, e.g. "center 18%". */
  position?: string;
}
