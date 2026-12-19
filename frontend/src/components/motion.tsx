import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Motion primitives for SHIELD-X.
 *
 * Pages consume:
 *   import { Reveal } from '../components/motion';
 *   <Reveal delay={80} className="...">…</Reveal>
 *
 * The visual side lives in index.css (.sx-reveal / .sx-reveal-visible):
 * opacity 0 + translateY(14px) → visible over 600ms with the shared
 * --sx-ease curve. This component only decides *when* to flip the class.
 */

/** True when the user prefers reduced motion; updates if the OS setting changes. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/**
 * Reveals children once, the first time they scroll into view.
 *
 * - IntersectionObserver, threshold 0.12, slight bottom rootMargin so the
 *   animation starts just as the element enters rather than after it.
 * - `delay` (ms) staggers siblings; applied as transition-delay.
 * - Reduced motion, or no IntersectionObserver support: content is
 *   visible immediately (never left hidden).
 * - Renders a block div with min-w-0, so it can sit safely as a
 *   grid/flex child without re-introducing min-content overflow;
 *   pass any further item/layout classes via `className`.
 */
export function Reveal({ children, delay = 0, className }: {
  children: ReactNode; delay?: number; className?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;
    if (reduced || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) { setVisible(true); return; }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect(); // once only — never re-hide on scroll-up
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced, visible]);

  return (
    <div
      ref={ref}
      className={`sx-reveal min-w-0${visible ? ' sx-reveal-visible' : ''}${className ? ` ${className}` : ''}`}
      style={delay > 0 && !reduced ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
