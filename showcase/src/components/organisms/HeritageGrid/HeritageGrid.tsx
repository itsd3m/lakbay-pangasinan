import { HeritageCard, type HeritageCardData } from '@/components/molecules/HeritageCard';
import styles from './HeritageGrid.module.css';

export interface HeritageGridProps {
  sites: HeritageCardData[];
  /** `featured`: on wide screens the first card spans the full row and turns horizontal. */
  layout?: 'standard' | 'featured';
  headingLevel?: 2 | 3;
  /** How many cards at the top load their photo eagerly (those visible without scrolling). */
  priorityCount?: number;
  /** Accessible name for the list, e.g. "Featured heritage sites". */
  label?: string;
}

const CARD_SIZES = '(min-width: 72rem) 22rem, (min-width: 40rem) 46vw, 92vw';
const FEATURE_SIZES = '(min-width: 72rem) 34rem, (min-width: 40rem) 48vw, 92vw';

/**
 * Responsive list of HeritageCards. The number of columns is not set per breakpoint:
 * the grid fits as many 17.5rem-wide columns as the space allows (1 on phones, 2 on tablets, 3 on desktops).
 */
export function HeritageGrid({ sites, layout = 'standard', headingLevel = 3, priorityCount = 0, label }: HeritageGridProps) {
  return (
    <ul className={`${styles.grid} ${layout === 'featured' ? styles.featured : ''}`} aria-label={label}>
      {sites.map((site, i) => (
        <li key={site.slug} className={styles.cell}>
          <HeritageCard
            site={site}
            headingLevel={headingLevel}
            priority={i < priorityCount}
            imageSizes={layout === 'featured' && i === 0 ? FEATURE_SIZES : CARD_SIZES}
          />
        </li>
      ))}
    </ul>
  );
}
