import Link from 'next/link';
import { Heading, Icon, HeritageImage, Text } from '@/components/atoms';
import { categoryLabel } from '@/lib/categories';
import type { HeritageSite } from '@/lib/types';
import styles from './HeritageCard.module.css';

/** Only the fields a card shows — keeps pages that pass cards to the browser small. */
export type HeritageCardData = Pick<HeritageSite, 'slug' | 'name' | 'town' | 'category' | 'summary' | 'imageAlt'> & { tags?: string[] };

export interface HeritageCardProps {
  site: HeritageCardData;
  /** Heading level inside the card, so it fits the page outline (usually 2 or 3). */
  headingLevel?: 2 | 3;
  /** `sizes` hint for the photo; HeritageGrid passes the right value for its columns. */
  imageSizes?: string;
  /** Load the photo eagerly (first card at the top of the page). */
  priority?: boolean;
}

/**
 * Preview of one heritage site, linking to its detail page.
 * The whole card is clickable, but only the title is a link, so screen readers hear the name once.
 * It switches from stacked to side-by-side when its own container is wide (container query).
 */
export function HeritageCard({
  site,
  headingLevel = 3,
  imageSizes = '(min-width: 64rem) 22rem, (min-width: 40rem) 45vw, 92vw',
  priority = false,
}: HeritageCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.inner}>
        <HeritageImage slug={site.slug} alt={site.imageAlt} sizes={imageSizes} priority={priority} className={styles.media} />
        <div className={styles.body}>
          <span className={styles.badge} data-category={site.category}>
            {categoryLabel(site.category)}
          </span>
          <Heading level={headingLevel} size="xl" className={styles.title}>
            <Link href={`/sites/${site.slug}/`} className={styles.link}>
              {site.name}
            </Link>
          </Heading>
          <p className={styles.location}>
            <Icon name="mapPin" size={16} />
            {site.town}
          </p>
          <Text size="sm" className={styles.summary}>
            {site.summary}
          </Text>
          <span className={styles.more} aria-hidden="true">
            View site <Icon name="arrowRight" size={16} />
          </span>
        </div>
      </div>
    </article>
  );
}
