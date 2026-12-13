'use client';

// Visible-motion pass 2026-12-12: hero crossfade slideshow (real photos
// only) + animated counters for real sourced numbers. CSS/IO only, no
// library. prefers-reduced-motion: slideshow stays on slide 1 (manual
// dots still work), counters render their final value immediately.
// No-JS: first slide + final counter values are server-rendered.
import { useCallback, useEffect, useRef, useState } from 'react';
import LuxImage from './LuxImage';

export interface HeroSlide { src: string; caption: string }

const SLIDE_MS = 6000;

export function HeroSlideshow({ slides, label }: { slides: HeroSlide[]; label: string }) {
  const [active, setActive] = useState(0);
  // Only slide 1 mounts (and downloads) up front; the rest lazy-mount
  // after idle so the hero LCP never competes with 4 more full-screen
  // photos (audit 2026-12-12). Crossfade identity is unchanged.
  const [mounted, setMounted] = useState(1);
  const [paused, setPaused] = useState(false);
  const [manualPause, setManualPause] = useState(false);
  const [cycle, setCycle] = useState(0); // restarts the progress fill
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // PageSpeed Phase 1 (2026-12-13): mount slides 2-5 on idle instead
    // of a fixed 2.5s timer, so their downloads never compete with the
    // LCP paint / first interaction on slow mobile. The 4.5s cap still
    // lands before the first 6s crossfade; manual nav mounts instantly
    // via go(). Reduced-motion never auto-advances, so skip the extra
    // downloads entirely (manual dots still mount on demand).
    if (reduced.current) return;
    const mount = () => setMounted(slides.length);
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(mount, { timeout: 4500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(mount, 4500);
    return () => window.clearTimeout(t);
  }, [slides.length]);

  const go = useCallback((i: number) => {
    // Manual navigation = guest took control: stop auto-advance
    // (WCAG 2.2.2 pause mechanism; hover/focus already pause, touch
    // had no way to stop the 6s rotation). Lane B audit.
    setManualPause(true);
    setMounted(slides.length);
    setActive(((i % slides.length) + slides.length) % slides.length);
    setCycle((c) => c + 1);
  }, [slides.length]);

  useEffect(() => {
    if (paused || manualPause || slides.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      setActive((a) => (a + 1) % slides.length);
      setCycle((c) => c + 1);
    }, SLIDE_MS);
    return () => window.clearInterval(id);
  }, [paused, manualPause, slides.length, cycle]);

  if (slides.length === 0) return null;
  return (
    <div
      className="mx-slideshow"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slides.slice(0, Math.max(mounted, active + 1)).map((s, i) => (
        <div
          key={s.src}
          className={`mx-slide${i === active ? ' is-active' : ''}`}
          aria-hidden={i !== active}
        >
          <LuxImage
            src={s.src}
            alt={i === active ? s.caption : ''}
            sizes="100vw"
            priority={i === 0}
          />
        </div>
      ))}
      <div className="mx-slide-ui">
        <span key={`${active}-${cycle}`} className="mx-slide-caption">{slides[active].caption}</span>
        <span className="mx-slide-bars" role="group" aria-label={label}>
          {slides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              className={`mx-slide-bar${i === active ? ' is-active' : ''}${paused || manualPause ? ' is-paused' : ''}`}
              aria-label={s.caption}
              aria-current={i === active ? 'true' : undefined}
              onClick={() => go(i)}
            >
              {i === active && <span key={cycle} className="mx-slide-fill" aria-hidden="true" />}
            </button>
          ))}
        </span>
      </div>
    </div>
  );
}

/** Animated counter for a REAL sourced number. Server renders the final
 *  value (no-JS / reduced-motion correct); JS counts up once in view. */
export function Counter({
  value, decimals = 0, suffix = '', separator = ',',
}: {
  value: number; decimals?: number; suffix?: string; separator?: string;
}) {
  const format = useCallback(
    (n: number) => n.toFixed(decimals).replace('.', separator) + suffix,
    [decimals, suffix, separator],
  );
  const [text, setText] = useState(() => format(value));
  const ref = useRef<HTMLElement>(null);
  const done = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || done.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const run = () => {
      if (done.current) return;
      done.current = true;
      const t0 = performance.now();
      const dur = 1600;
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        setText(format(value * eased));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { run(); io.disconnect(); } }),
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value, format]);

  return <b ref={ref} dir="ltr" className="mx-counter">{text}</b>;
}
