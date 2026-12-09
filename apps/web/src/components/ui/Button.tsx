import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import { cn } from '../../lib/cn';
import { Spinner } from './Spinner';

type Variant = 'primary' | 'outline' | 'ghost' | 'danger' | 'soft' | 'gold' | 'outline-light';
type Size = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 rounded-[10px] font-bold whitespace-nowrap transition-[background,color,box-shadow,transform] duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-55 select-none';

const variants: Record<Variant, string> = {
  primary: 'bg-brand text-white shadow-button hover:bg-brand-hover active:bg-brand-pressed',
  outline: 'border-[1.5px] border-brand bg-white text-brand hover:bg-brand-tint',
  soft: 'bg-brand-soft text-brand hover:bg-[#d3dcea]',
  /** For dark backgrounds (photo hero): gold fill with navy text. */
  gold: 'bg-brand-bright text-ink shadow-[0_10px_24px_-12px_rgb(200_150_46_/_0.9)] hover:bg-gold-light',
  'outline-light': 'border-[1.5px] border-white/80 bg-white/5 text-white backdrop-blur-sm hover:bg-white/15',
  ghost: 'text-body hover:bg-brand-tint hover:text-ink',
  danger: 'bg-danger text-white hover:bg-[#9c2930]',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-[13px]',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-[15px]',
};

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading, icon, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClass(variant, size, className)}
      {...rest}
    >
      {loading ? <Spinner className="size-4" /> : icon}
      {children}
    </button>
  );
});

interface ButtonLinkProps extends LinkProps {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
}

export function ButtonLink({ variant = 'primary', size = 'md', icon, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link className={buttonClass(variant, size, typeof className === 'string' ? className : undefined)} {...rest}>
      {icon}
      {children}
    </Link>
  );
}
