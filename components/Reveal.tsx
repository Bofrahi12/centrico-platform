'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

export type RevealVariant = 'up' | 'left' | 'right' | 'scale' | 'clip';

/** Scroll-reveal wrapper. Variants: up / left / right / scale / clip.
 *  CSS owns the animation; prefers-reduced-motion disables it entirely. */
export default function Reveal({
  children,
  className = '',
  variant = 'up',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  variant?: RevealVariant;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.classList.add('in');
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }),
      { threshold: 0.02, rootMargin: '0px 0px 12% 0px' },
    );
    io.observe(el);
    // Safety: never leave content hidden if the observer misses a fast
    // anchor jump — reveal anything already inside the viewport.
    const fallback = window.setTimeout(() => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('in');
    }, 2600);
    return () => { io.disconnect(); window.clearTimeout(fallback); };
  }, []);
  const style = delay ? ({ transitionDelay: `${delay}ms` } as CSSProperties) : undefined;
  return (
    <div ref={ref} className={`reveal reveal-${variant} ${className}`} style={style}>
      {children}
    </div>
  );
}

/** Subtle scroll parallax for hero/building media. Transform-only,
 *  rAF-throttled, disabled for reduced-motion and coarse pointers
 *  (weak-device safe). The child media is oversized via CSS scale. */
export function Parallax({ children, className = '', strength = 26 }: {
  children: ReactNode; className?: string; strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    let raf = 0;
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      if (r.bottom < 0 || r.top > vh) return;
      const progress = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.setProperty('--parallax-y', `${(-progress * strength).toFixed(1)}px`);
    };
    const onScroll = () => {
      if (!ticking) { ticking = true; raf = requestAnimationFrame(update); }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [strength]);
  return <div ref={ref} className={`parallax ${className}`}>{children}</div>;
}
