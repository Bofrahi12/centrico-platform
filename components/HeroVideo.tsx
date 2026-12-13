'use client';

// Hero background film (user-supplied apartment tour, enhanced 2026-12-13:
// lanczos upscale, light denoise/sharpen/grade, seamless crossfade loop).
// Poster-first: the static hero photo renders immediately (LCP); the film
// mounts only when motion + connection allow, fades in on canplay, pauses
// off-screen / hidden tab. prefers-reduced-motion or Save-Data / 2g →
// poster only, video bytes never requested.
import { useEffect, useRef, useState } from 'react';

export default function HeroVideo({ poster, label }: { poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const conn = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;
    if (conn?.saveData) return;
    if (conn?.effectiveType && /(^|-)2g$/.test(conn.effectiveType)) return;
    setEnabled(true);
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v || !enabled) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting && document.visibilityState === 'visible') v.play().catch(() => {}); else v.pause(); },
      { threshold: 0.05 },
    );
    io.observe(v);
    const onVis = () => {
      if (document.visibilityState === 'hidden') v.pause();
      else v.play().catch(() => {});
    };
    document.addEventListener('visibilitychange', onVis);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', onVis); };
  }, [enabled]);

  // Responsive poster: pre-generated variants (480/828/1280/1600, same
  // scheme as LuxImage). sizes must exceed 100vw on portrait phones —
  // object-fit:cover on a 100svh landscape photo is height-driven, so
  // the displayed crop is ~1.6x the viewport width; at sizes=100vw the
  // browser picked the 480w file and upscaled it ~3.3x (mobile blur).
  // 160vw @390px/DPR2 → 1280w, DPR3 → 1600w (largest variant).
  const posterSrcSet = /-\d+\.webp$/.test(poster)
    ? [480, 828, 1280, 1600]
        .map((w) => `${poster.replace(/-\d+\.webp$/, `-${w}.webp`)} ${w}w`)
        .join(', ')
    : undefined;

  return (
    <div className="hero-film" role="img" aria-label={label}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="hero-film-poster" src={poster} alt="" fetchPriority="high"
        srcSet={posterSrcSet} sizes="(max-width:700px) 160vw, 100vw"
      />
      {enabled && (
        <video
          ref={ref}
          className={`hero-film-video${ready ? ' is-ready' : ''}`}
          autoPlay muted loop playsInline preload="metadata"
          poster="/media/hero-poster.webp"
          aria-hidden="true" tabIndex={-1}
          onCanPlay={() => setReady(true)}
        >
          <source src="/media/hero.webm" type="video/webm" />
          <source src="/media/hero.mp4" type="video/mp4" />
        </video>
      )}
    </div>
  );
}
