import Link from 'next/link';
import { Logo } from '@/components/atoms';
import { SITE } from '@/lib/site';
import styles from './SiteFooter.module.css';

/** Page footer: brand, quick links and project credits. */
export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.brand}>
          <Logo tone="inverse" />
          <p className={styles.blurb}>
            A digital showcase of Pangasinan’s natural, historical and religious heritage — built to load fast on mobile data.
          </p>
        </div>
        <nav aria-label="Footer">
          <h2 className={styles.heading}>Explore</h2>
          <ul className={styles.links}>
            <li><Link href="/sites/">All heritage sites</Link></li>
            <li><Link href="/sites/?category=NATURAL">Natural sites</Link></li>
            <li><Link href="/sites/?category=HISTORICAL">Historical sites</Link></li>
            <li><Link href="/sites/?category=RELIGIOUS">Religious sites</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className={styles.heading}>Project</h2>
          <ul className={styles.links}>
            <li><Link href="/about/">About &amp; photo credits</Link></li>
            <li><Link href="/design-system/">Design system</Link></li>
            <li><a href={SITE.repo}>Source code on GitHub</a></li>
          </ul>
        </div>
      </div>
      <div className={`container ${styles.bottom}`}>
        <p>© 2026 {SITE.author}. School project for the Pangasinan Heritage Digital Showcase.</p>
        <p>Always confirm fees and opening hours locally before you travel.</p>
      </div>
    </footer>
  );
}
