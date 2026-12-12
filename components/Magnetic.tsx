'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Vision 3.0 magnetic button wrapper.
 *
 * Wrap a single CTA (link/button) and it drifts a few px toward the
 * pointer while hovered, then settles back on leave. Desktop fine
 * pointers with hover only: fully inert for touch/coarse pointers and
 * for prefers-reduced-motion (no listeners, no transform). Keyboard
 * focus is never transformed. Transform-only via the
 * --v3-magnetic-x/--v3-magnetic-y custom properties (CSS owns the
 * transition back; see .v3-magnetic in the Vision 3.0 class list).
 *
 * Usage (hero / CTA integration):
 *   <Magnetic><a className="btn" href="…">Réserver</a></Magnetic>
 */
export default function Magnetic({
  children,
  className = '',
  strength = 0.32,
  max = 10,
}: {
  children: ReactNode;
  className?: string;
  /** Fraction of the pointer's offset from centre applied as drift. */
  strength?: number;
  /** Hard cap on drift in px, per axis. */
  max?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine) and (hover: hover)').matches) return;

    let raf = 0;
    let ticking = false;
    let nextX = 0;
    let nextY = 0;
    const apply = () => {
      ticking = false;
      el.style.setProperty('--v3-magnetic-x', `${nextX.toFixed(1)}px`);
      el.style.setProperty('--v3-magnetic-y', `${nextY.toFixed(1)}px`);
    };
    const schedule = () => {
      if (!ticking) { ticking = true; raf = requestAnimationFrame(apply); }
    };
    const clamp = (v: number) => Math.max(-max, Math.min(max, v));

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const r = el.getBoundingClientRect();
      nextX = clamp((e.clientX - (r.left + r.width / 2)) * strength);
      nextY = clamp((e.clientY - (r.top + r.height / 2)) * strength);
      el.classList.add('v3-magnetic-active');
      schedule();
    };
    const reset = () => {
      nextX = 0;
      nextY = 0;
      el.classList.remove('v3-magnetic-active');
      schedule();
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', reset);
    el.addEventListener('focusin', reset);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', reset);
      el.removeEventListener('focusin', reset);
      el.style.removeProperty('--v3-magnetic-x');
      el.style.removeProperty('--v3-magnetic-y');
    };
  }, [strength, max]);

  return (
    <span ref={ref} className={`v3-magnetic ${className}`}>
      {children}
    </span>
  );
}

export { Magnetic };
