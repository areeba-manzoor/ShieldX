import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { LinkButton } from './ui';
import { Reveal } from './motion';

/**
 * Shared building blocks for the public marketing pages (Home, Features,
 * How It Works, About, Our Team) so every page opens and closes with the
 * same visual language: ambient hero band + final call to action.
 */

export function PublicHero({ eyebrow, title, body, children }: {
  eyebrow: string;
  title: ReactNode;
  body: string;
  children?: ReactNode;
}) {
  return (
    <section className="sx-ambient relative overflow-hidden">
      <div className="sx-grid-bg pointer-events-none absolute inset-0" aria-hidden />
      <Reveal className="relative mx-auto max-w-7xl min-w-0 px-4 pt-12 pb-12 sm:px-6 sm:pt-16 sm:pb-14">
        <p className="text-xs font-bold tracking-[0.2em] text-[#22D3EE] uppercase">{eyebrow}</p>
        <h1 className="sx-display mt-4 max-w-3xl break-words">{title}</h1>
        <p className="mt-6 max-w-3xl text-base leading-relaxed break-words text-[#94A3B8] sm:text-lg">{body}</p>
        {children && <div className="mt-8">{children}</div>}
      </Reveal>
    </section>
  );
}

export function FinalCta({ title, body, primaryLabel = 'Get Started', primaryTo = '/login?tab=register', secondaryLabel, secondaryTo }: {
  title: string;
  body: string;
  primaryLabel?: string;
  primaryTo?: string;
  secondaryLabel?: string;
  secondaryTo?: string;
}) {
  return (
    <section className="sx-ambient relative overflow-hidden">
      <Reveal className="mx-auto max-w-4xl min-w-0 px-4 py-14 text-center sm:px-6 sm:py-16">
        <h2 className="sx-display break-words">{title}</h2>
        <p className="mx-auto mt-5 max-w-xl leading-relaxed break-words text-[#94A3B8]">{body}</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 min-[430px]:flex-row">
          <LinkButton to={primaryTo} className="min-h-12 w-full px-7 py-3.5 text-base min-[430px]:w-auto">
            {primaryLabel} <ArrowRight size={17} aria-hidden />
          </LinkButton>
          {secondaryLabel && secondaryTo && (
            <LinkButton to={secondaryTo} variant="secondary" className="min-h-12 w-full px-7 py-3.5 text-base min-[430px]:w-auto">
              {secondaryLabel}
            </LinkButton>
          )}
        </div>
      </Reveal>
    </section>
  );
}
