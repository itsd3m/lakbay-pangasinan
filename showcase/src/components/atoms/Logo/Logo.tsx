import Link from 'next/link';
import styles from './Logo.module.css';

/** Brand mark: the Cape Bolinao lighthouse with gold light rays. Links home. */
export function Logo({ tone = 'default' }: { tone?: 'default' | 'inverse' }) {
  return (
    <Link href="/" className={`${styles.logo} ${tone === 'inverse' ? styles.inverse : ''}`}>
      <span className={styles.mark} aria-hidden="true">
        <svg viewBox="0 0 64 64" width="28" height="28">
          <g stroke="#E3B350" strokeWidth="2.6" strokeLinecap="round">
            <path d="M24 19.5 15.5 16M24 23l-8.5 2.5M40 19.5l8.5-3.5M40 23l8.5 2.5" />
          </g>
          <path d="M26.5 18.5 32 12l5.5 6.5z" fill="#fff" />
          <rect x="28" y="18.5" width="8" height="6" rx="1" fill="#E3B350" />
          <path d="M28.6 24.5h6.8l2.2 23.5H26.4z" fill="#fff" />
          <path d="M27.9 32.2h8.2l.4 4.2h-9z" fill="#1E3A64" />
          <path d="M13 53.5c3-2.4 6-2.4 9 0s6 2.4 9 0 6-2.4 9 0 6 2.4 9 0" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      </span>
      <span className={styles.words}>
        <span className={styles.top}>Lakbay</span>
        <span className={styles.bottom}>Pangasinan</span>
      </span>
      <span className="visually-hidden">— Heritage Digital Showcase, home</span>
    </Link>
  );
}
