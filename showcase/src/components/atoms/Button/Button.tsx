import Link from 'next/link';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Icon, type IconName } from '../Icon';
import styles from './Button.module.css';

type Variant = 'primary' | 'secondary' | 'ghost' | 'inverse';
type Size = 'md' | 'lg';

interface BaseProps {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  iconLeft?: IconName;
  iconRight?: IconName;
  fullWidth?: boolean;
  className?: string;
}

type LinkButtonProps = BaseProps & { href: string; external?: boolean };
type NativeButtonProps = BaseProps & { href?: undefined } & Omit<ComponentPropsWithoutRef<'button'>, keyof BaseProps>;

export type ButtonProps = LinkButtonProps | NativeButtonProps;

/**
 * The one call-to-action control. Pass `href` to render a link that looks like a button
 * (navigation), or leave it out to render a real <button> (actions such as submitting a form).
 */
export function Button(props: ButtonProps) {
  const { children, variant = 'primary', size = 'md', iconLeft, iconRight, fullWidth, className } = props;
  const classes = [styles.button, styles[variant], styles[size], fullWidth && styles.full, className]
    .filter(Boolean)
    .join(' ');
  const content = (
    <>
      {iconLeft && <Icon name={iconLeft} size={18} />}
      <span>{children}</span>
      {iconRight && <Icon name={iconRight} size={18} />}
    </>
  );

  if (props.href !== undefined) {
    if (props.external) {
      return (
        <a href={props.href} className={classes} target="_blank" rel="noopener noreferrer">
          {content}
          <span className="visually-hidden"> (opens in a new tab)</span>
        </a>
      );
    }
    return (
      <Link href={props.href} className={classes}>
        {content}
      </Link>
    );
  }

  const { variant: _v, size: _s, iconLeft: _l, iconRight: _r, fullWidth: _f, className: _c, children: _ch, href: _h, ...rest } = props;
  return (
    <button type="button" {...rest} className={classes}>
      {content}
    </button>
  );
}
