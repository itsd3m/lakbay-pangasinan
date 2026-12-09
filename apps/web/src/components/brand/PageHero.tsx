import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

/**
 * Navy page header shared by the inner pages (Destinations, Plan, About).
 * Matches the home page hero: white headline, gold serif-italic accent, subtle dot pattern.
 * Content placed after it can overlap its bottom edge with a negative top margin.
 */
export function PageHero({
  eyebrow,
  lead,
  accent,
  description,
  children,
  className,
}: {
  eyebrow: string;
  lead: string;
  accent: string;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('relative isolate overflow-hidden bg-brand', className)}>
      <div
        className="absolute inset-0 -z-10 opacity-[0.09] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:22px_22px]"
        aria-hidden
      />
      <div className="absolute -top-40 -right-32 -z-10 size-[28rem] rounded-full bg-[#3f6fb0]/45 blur-3xl" aria-hidden />
      <div className="absolute -bottom-48 -left-24 -z-10 size-[26rem] rounded-full bg-[#0f2240]/70 blur-3xl" aria-hidden />
      <div className="container-narrow pt-14 pb-24 sm:pt-16 sm:pb-28">
        <div className="animate-rise">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-gold-light">{eyebrow}</p>
          <h1 className="mt-3 font-sans text-[40px] leading-[1.02] font-extrabold tracking-[-0.035em] text-white sm:text-[58px]">
            {lead} <span className="font-serif font-semibold tracking-[-0.02em] text-gold-light italic">{accent}</span>
          </h1>
          {description && <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-white/75">{description}</p>}
        </div>
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}
