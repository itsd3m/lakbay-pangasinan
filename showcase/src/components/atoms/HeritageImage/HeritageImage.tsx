import { asset } from '@/lib/site';
import { getSiteImage } from '@/lib/images';
import { Icon } from '../Icon';
import styles from './HeritageImage.module.css';

/** Widths produced by scripts/optimize-images.mjs for every photo. */
export const IMAGE_WIDTHS = [480, 800, 1200] as const;

export interface HeritageImageProps {
  /** Site slug — the optimized files are /images/sites/<slug>-<width>.webp */
  slug: string;
  alt: string;
  /** Tells the browser how wide the image will be shown, so it downloads the smallest file that fits. */
  sizes: string;
  ratio?: '4/3' | '3/2' | '16/9' | '21/9' | '1/1';
  /** Load immediately with high priority — only for the main image at the top of a page (LCP). */
  priority?: boolean;
  className?: string;
}

/**
 * Responsive, lazy-loaded photo with a fixed aspect ratio (no layout shift while loading)
 * and the photo's average colour as a placeholder. Shows a neutral panel if no photo exists.
 */
export function HeritageImage({ slug, alt, sizes, ratio = '4/3', priority = false, className }: HeritageImageProps) {
  const meta = getSiteImage(slug);
  const classes = [styles.frame, className].filter(Boolean).join(' ');

  if (!meta) {
    return (
      <div className={`${classes} ${styles.fallback}`} style={{ aspectRatio: ratio }} role="img" aria-label={alt}>
        <Icon name="landmark" size={40} />
      </div>
    );
  }

  const srcSet = IMAGE_WIDTHS.map((w) => `${asset(`/images/sites/${slug}-${w}.webp`)} ${w}w`).join(', ');
  return (
    <div className={classes} style={{ aspectRatio: ratio, backgroundColor: meta.color }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export: photos are pre-optimized at build time */}
      <img
        src={asset(`/images/sites/${slug}-800.webp`)}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        width={meta.width}
        height={meta.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        // React 18 passes the lowercase attribute straight to the HTML.
        {...{ fetchpriority: priority ? 'high' : 'auto' }}
        className={styles.img}
        style={meta.position ? { objectPosition: meta.position } : undefined}
      />
    </div>
  );
}
