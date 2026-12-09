'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from '@/components/atoms';
import styles from './NavItem.module.css';

export interface NavItemProps {
  href: string;
  label: string;
  icon?: IconName;
  /** `bar` for the desktop header row, `menu` for the stacked mobile menu. */
  variant?: 'bar' | 'menu';
  onNavigate?: () => void;
}

const normalize = (p: string) => (p.length > 1 ? p.replace(/\/$/, '') : p);

/** One navigation link. Marks itself as the current page (aria-current) so it is styled and announced. */
export function NavItem({ href, label, icon, variant = 'bar', onNavigate }: NavItemProps) {
  const pathname = normalize(usePathname() ?? '/');
  const target = normalize(href);
  const active = target === '/' ? pathname === '/' : pathname === target || pathname.startsWith(`${target}/`);

  return (
    <li className={styles.item}>
      <Link
        href={href}
        className={`${styles.link} ${styles[variant]}`}
        aria-current={active ? 'page' : undefined}
        onClick={onNavigate}
      >
        {icon && <Icon name={icon} size={18} />}
        {label}
      </Link>
    </li>
  );
}
