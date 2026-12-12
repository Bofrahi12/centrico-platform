'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * REDESIGN-2026 horizontal editorial rail.
 * Native overflow-x + scroll-snap (no scroll hijacking, no wheel
 * interception). Server-rendered cards arrive as children; this client
 * shell only owns prev/next buttons and a hairline progress bar
 * (rAF-throttled, transform scaleX). Keyboard: the track is focusable
 * and arrow-scrollable natively. RTL: native overflow direction is
 * respected; button deltas are signed by document direction.
 * Reduced motion: snap softens to proximity (CSS) and buttons jump
 * instantly; progress is positional, so it still updates.
 */
export default function EditorialRail({
  children,
  label,
  prevLabel,
  nextLabel,
}: {
  children: ReactNode;
  label: string;
  prevLabel: string;
  nextLabel: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const bar = barRef.current;
    if (!track || !bar) return;
    let raf = 0;
    let ticking = false;
    const update = () => {
      ticking = false;
      const max = track.scrollWidth - track.clientWidth;
      const ratio = max > 0 ? Math.min(1, Math.abs(track.scrollLeft) / max) : 0;
      bar.style.setProperty('--r26-rail-progress', ratio.toFixed(4));
    };
    const onScroll = () => {
      if (!ticking) { ticking = true; raf = requestAnimationFrame(update); }
    };
    update();
    track.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      track.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const step = (dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>('.r26-rail-card');
    const amount = card ? card.offsetWidth + 20 : track.clientWidth * 0.8;
    const rtl = document.documentElement.dir === 'rtl';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({
      left: dir * amount * (rtl ? -1 : 1),
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  return (
    <div className="r26-rail">
      <div
        ref={trackRef}
        className="r26-rail-track"
        tabIndex={0}
        role="region"
        aria-label={label}
      >
        {children}
      </div>
      <div className="r26-rail-ui">
        <span className="r26-rail-progress" aria-hidden="true">
          <span ref={barRef} className="r26-rail-progress-fill" />
        </span>
        <span className="r26-rail-btns">
          <button type="button" className="r26-rail-btn" onClick={() => step(-1)} aria-label={prevLabel}>
            <span aria-hidden="true">←</span>
          </button>
          <button type="button" className="r26-rail-btn" onClick={() => step(1)} aria-label={nextLabel}>
            <span aria-hidden="true">→</span>
          </button>
        </span>
      </div>
    </div>
  );
}

export { EditorialRail };
