import type { ElementType, ReactNode } from 'react';
import styles from './Typography.module.css';

type HeadingLevel = 1 | 2 | 3 | 4;
type HeadingSize = 'display' | '3xl' | '2xl' | 'xl' | 'lg';

export interface HeadingProps {
  /** The real heading level (h1–h4) — keeps the document outline correct for screen readers. */
  level: HeadingLevel;
  /** Visual size, independent of the level. Defaults to a size that matches the level. */
  size?: HeadingSize;
  /** Serif (Fraunces) for editorial headings, sans for UI headings. */
  font?: 'serif' | 'sans';
  tone?: 'default' | 'inverse';
  id?: string;
  className?: string;
  children: ReactNode;
}

const defaultSize: Record<HeadingLevel, HeadingSize> = { 1: 'display', 2: '3xl', 3: 'xl', 4: 'lg' };

export function Heading({ level, size, font = 'serif', tone = 'default', id, className, children }: HeadingProps) {
  const Tag = `h${level}` as ElementType;
  const classes = [styles.heading, styles[`size-${size ?? defaultSize[level]}`], styles[font], styles[tone], className]
    .filter(Boolean)
    .join(' ');
  return (
    <Tag id={id} className={classes}>
      {children}
    </Tag>
  );
}

export interface TextProps {
  size?: 'lg' | 'md' | 'sm';
  tone?: 'default' | 'muted' | 'inverse';
  as?: 'p' | 'span' | 'div';
  className?: string;
  children: ReactNode;
}

export function Text({ size = 'md', tone = 'default', as: Tag = 'p', className, children }: TextProps) {
  const classes = [styles.text, styles[`text-${size}`], styles[`tone-${tone}`], className].filter(Boolean).join(' ');
  return <Tag className={classes}>{children}</Tag>;
}

/** Small uppercase label above a heading, e.g. "Featured" or "Natural". */
export function Eyebrow({ children, tone = 'default', className }: { children: ReactNode; tone?: 'default' | 'inverse'; className?: string }) {
  return <p className={[styles.eyebrow, tone === 'inverse' && styles.eyebrowInverse, className].filter(Boolean).join(' ')}>{children}</p>;
}
