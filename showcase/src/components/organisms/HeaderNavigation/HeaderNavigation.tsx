'use client';

import { useEffect, useId, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Icon, Logo } from '@/components/atoms';
import { NavItem, type NavItemProps } from '@/components/molecules/NavItem';
import styles from './HeaderNavigation.module.css';

export const NAV_LINKS: Pick<NavItemProps, 'href' | 'label' | 'icon'>[] = [
  { href: '/', label: 'Home', icon: 'compass' },
  { href: '/sites/', label: 'Heritage Sites', icon: 'landmark' },
  { href: '/about/', label: 'About', icon: 'info' },
];

/**
 * Sticky site header. Desktop: logo + inline links. Phones and small tablets (< 48rem):
 * logo + a menu button that opens the links as large, easy-to-tap rows.
 */
export function HeaderNavigation({ links = NAV_LINKS }: { links?: typeof NAV_LINKS }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const pathname = usePathname();

  // Close the menu after navigating, and when Escape is pressed.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={styles.header}>
      <div className={`container ${styles.bar}`}>
        <Logo />

        <nav aria-label="Main" className={styles.desktopNav}>
          <ul className={styles.list}>
            {links.map((l) => (
              <NavItem key={l.href} href={l.href} label={l.label} />
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((v) => !v)}
        >
          <Icon name={open ? 'close' : 'menu'} size={22} />
          <span>{open ? 'Close' : 'Menu'}</span>
        </button>
      </div>

      <nav id={menuId} aria-label="Main" className={styles.mobileNav} hidden={!open}>
        <ul className={`container ${styles.mobileList}`}>
          {links.map((l) => (
            <NavItem key={l.href} {...l} variant="menu" onNavigate={() => setOpen(false)} />
          ))}
        </ul>
      </nav>
    </header>
  );
}
