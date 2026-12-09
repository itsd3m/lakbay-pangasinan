import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { APP_NAME, APP_TAGLINE } from '@ph/shared';
import { cn } from '../../lib/cn';

/** Lighthouse mark (Cape Bolinao) with gold light rays over the gulf. Same drawing as the app icon. */
export function LighthouseIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <g stroke="#E3B350" strokeWidth="2.6" strokeLinecap="round">
        <path d="M24 19.5 15.5 16M24 23l-8.5 2.5M40 19.5l8.5-3.5M40 23l8.5 2.5" />
      </g>
      <path d="M26.5 18.5 32 12l5.5 6.5z" fill="#fff" />
      <rect x="28" y="18.5" width="8" height="6" rx="1" fill="#E3B350" />
      <path d="M28.6 24.5h6.8l2.2 23.5H26.4z" fill="#fff" />
      <path d="M27.9 32.2h8.2l.4 4.2h-9z" fill="#1E3A64" />
      <path d="M13 53.5c3-2.4 6-2.4 9 0s6 2.4 9 0 6-2.4 9 0 6 2.4 9 0" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn('grid size-10 place-items-center rounded-xl bg-brand shadow-button', className)}>
      <LighthouseIcon className="size-[78%]" />
    </span>
  );
}

export function Logo({ to = '/', subtitle = APP_TAGLINE }: { to?: string; subtitle?: string }) {
  return (
    <Link to={to} className="flex items-center gap-3 rounded-lg" aria-label={`${APP_NAME} — home`}>
      <LogoMark />
      <span className="leading-none">
        <span className="block text-[11px] font-extrabold uppercase tracking-[0.22em] text-gold-text">Lakbay</span>
        <span className="mt-0.5 block text-[17px] font-extrabold tracking-[-0.01em] text-ink">Pangasinan</span>
        <span className="sr-only">{subtitle}</span>
      </span>
    </Link>
  );
}

/** Small uppercase gold label above headings. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('eyebrow', className)}>{children}</p>;
}

/** Heavy sans headline with a pink serif-italic accent word, the signature of the brand. */
export function DisplayHeading({
  lead,
  accent,
  as: Tag = 'h1',
  className,
  id,
}: {
  lead: ReactNode;
  accent?: ReactNode;
  as?: 'h1' | 'h2';
  className?: string;
  id?: string;
}) {
  return (
    <Tag id={id} className={cn('display', className)}>
      {lead}
      {accent ? <> <span className="accent">{accent}</span></> : null}
    </Tag>
  );
}
