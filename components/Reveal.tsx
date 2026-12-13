'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

/**
 * Vision 3.0 motion primitives.
 *
 * Variants: up / left / right / scale / clip (existing) plus
 *  - `text`  : line-mask headline reveal (child rises inside an
 *              overflow-hidden mask — see .v3-text-mask/.v3-text-line)
 *  - `image` : image reveal (clip-path wipe + inner media settle —
 *              see .v3-image-reveal/.v3-image-reveal-inner)
 *  - `depth` : reveal + gentle scroll-linked depth drift
 *              (--v3-depth-y, transform-only, no scroll hijack)
 *
 * Rules held for every variant:
 *  - prefers-reduced-motion: content shown immediately, no listeners.
 *  - coarse pointers keep a *gentle* (roughly half-strength) parallax /
 *    depth drift instead of none — mobile is the primary device and must
 *    not get the least cinematic version. Data-saver halves it again.
 *  - transform/opacity/clip-path only; rAF-throttled passive listeners;
 *    depth/parallax work only while the element is near the viewport.
 *  - no-JS never hides content (@media (scripting:none) guard in CSS)
 *    and a safety timeout reveals anything the observer missed.
 */
export type RevealVariant =
  | 'up' | 'left' | 'right' | 'scale' | 'clip'
  | 'text' | 'image' | 'depth';

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** 1 on fine pointers, ~0.45 on coarse (touch), halved again on data-saver. */
function motionFactor() {
  let factor = window.matchMedia('(pointer: coarse)').matches ? 0.45 : 1;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) factor *= 0.5;
  return factor;
}

export default function Reveal({
  children,
  className = '',
  variant = 'up',
  delay = 0,
  depthStrength = 30,
}: {
  children: ReactNode;
  className?: string;
  variant?: RevealVariant;
  delay?: number;
  /** Max depth drift in px for variant="depth" (fine-pointer value). */
  depthStrength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.classList.add('in');
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }),
      { threshold: 0, rootMargin: '0px 0px 12% 0px' },
    );
    io.observe(el);
    // Safety net (audit 2026-12-13 P0): Chromium clips IO intersection
    // by the target's own clip-path, so a fully-clipped reveal-image
    // never intersected and photos stayed invisible live. CSS now
    // leaves a 0.1% sliver, and this rect check (scroll/resize,
    // rAF-throttled, self-removing) guarantees reveal regardless.
    let raf = 0;
    const check = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92 && r.bottom > 0) {
        el.classList.add('in');
        cleanup();
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    const cleanup = () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    const fallback = window.setTimeout(check, 2600);
    return () => { cleanup(); window.clearTimeout(fallback); };
  }, []);

  // Depth drift (variant="depth" only): scroll-linked, transform-only via
  // the --v3-depth-y custom property so CSS composes it with the reveal
  // transition. Runs only while near the viewport; never hijacks scroll.
  useEffect(() => {
    if (variant !== 'depth') return;
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const strength = depthStrength * motionFactor();
    let raf = 0;
    let ticking = false;
    let near = false;
    const update = () => {
      ticking = false;
      if (!near) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const progress = (r.top + r.height / 2 - vh / 2) / vh;
      const clamped = Math.max(-1, Math.min(1, progress));
      el.style.setProperty('--v3-depth-y', `${(-clamped * strength).toFixed(1)}px`);
    };
    const onScroll = () => {
      if (near && !ticking) { ticking = true; raf = requestAnimationFrame(update); }
    };
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { near = e.isIntersecting; if (near) onScroll(); }),
      { rootMargin: '20% 0px 20% 0px' },
    );
    io.observe(el);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      el.style.removeProperty('--v3-depth-y');
    };
  }, [variant, depthStrength]);

  const style = delay ? ({ transitionDelay: `${delay}ms` } as CSSProperties) : undefined;
  const classes = `reveal reveal-${variant} v3-reveal v3-reveal-${variant} ${className}`;

  if (variant === 'text') {
    return (
      <div ref={ref} className={classes} style={style}>
        <div className="v3-text-mask">
          <div className="v3-text-line">{children}</div>
        </div>
      </div>
    );
  }
  if (variant === 'image') {
    return (
      <div ref={ref} className={classes} style={style}>
        <div className="v3-image-reveal-inner">{children}</div>
      </div>
    );
  }
  return (
    <div ref={ref} className={classes} style={style}>
      {children}
    </div>
  );
}

/** Convenience wrappers so callers read declaratively. */
export function TextReveal(props: {
  children: ReactNode; className?: string; delay?: number;
}) {
  return <Reveal variant="text" {...props} />;
}

export function ImageReveal(props: {
  children: ReactNode; className?: string; delay?: number;
}) {
  return <Reveal variant="image" {...props} />;
}

export function DepthReveal(props: {
  children: ReactNode; className?: string; delay?: number; depthStrength?: number;
}) {
  return <Reveal variant="depth" {...props} />;
}

/** Subtle scroll parallax for hero/building media. Transform-only,
 *  rAF-throttled, disabled for reduced-motion. Coarse pointers get a
 *  gentle half-strength drift (Vision 3.0) instead of none; the child
 *  media is oversized via CSS scale so edges never show. */
export function Parallax({ children, className = '', strength = 52 }: {
  children: ReactNode; className?: string; strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) return;
    const effective = strength * motionFactor();
    let raf = 0;
    let ticking = false;
    let near = true;
    const update = () => {
      ticking = false;
      if (!near) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      if (r.bottom < 0 || r.top > vh) return;
      const progress = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.setProperty('--parallax-y', `${(-progress * effective).toFixed(1)}px`);
    };
    const onScroll = () => {
      if (!ticking) { ticking = true; raf = requestAnimationFrame(update); }
    };
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { near = e.isIntersecting; if (near) onScroll(); }),
      { rootMargin: '10% 0px 10% 0px' },
    );
    io.observe(el);
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [strength]);
  return <div ref={ref} className={`parallax v3-parallax ${className}`}>{children}</div>;
}
