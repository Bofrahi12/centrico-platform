'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * REDESIGN-2026 subtle 3D tilt (modelled on Magnetic.tsx).
 * Desktop fine-pointer + hover only; fully inert for touch/coarse
 * pointers and prefers-reduced-motion (no listeners, no transform).
 * Writes --tilt-x/--tilt-y (max ±4deg) via rAF; CSS owns perspective,
 * transition and the reduced-motion/no-JS static state (.r26-tilt).
 * Apply to card media, never to form/booking surfaces.
 */
export default function Tilt({
  children,
  className = '',
  max = 4,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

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
      el.style.setProperty('--tilt-x', `${nextX.toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${nextY.toFixed(2)}deg`);
    };
    const schedule = () => {
      if (!ticking) { ticking = true; raf = requestAnimationFrame(apply); }
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      nextX = Math.max(-max, Math.min(max, px * max * 2));
      nextY = Math.max(-max, Math.min(max, -py * max * 2));
      el.classList.add('r26-tilt-active');
      schedule();
    };
    const reset = () => {
      nextX = 0;
      nextY = 0;
      el.classList.remove('r26-tilt-active');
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
      el.style.removeProperty('--tilt-x');
      el.style.removeProperty('--tilt-y');
    };
  }, [max]);

  return (
    <div ref={ref} className={`r26-tilt ${className}`}>
      {children}
    </div>
  );
}

export { Tilt };
