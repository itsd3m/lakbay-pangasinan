import imagesData from '@/data/images.json';
import type { SiteImage } from './types';

const images = imagesData as Record<string, SiteImage>;

/** Size, placeholder colour and credit of a site's optimized photo, if it has one. */
export const getSiteImage = (slug: string): SiteImage | undefined => images[slug];
