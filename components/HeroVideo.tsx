'use client';

import { useEffect, useRef, useState } from 'react';

/** Homepage hero film (owner-supplied, staging test 2026-12-15).
 *  Autoplay muted loop with poster fallback. Respects reduced-motion
 *  and Save-Data: those visitors keep the poster image only, and the
 *  video file is never requested. Pauses when scrolled off-screen. */
export default function HeroVideo({ label }: { label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!reduced && !conn?.saveData) setEnabled(true);
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v || !enabled) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { v.play().catch(() => {}); } else { v.pause(); } },
      { threshold: 0.15 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [enabled]);

  return (
    <div className="hero-video" role="img" aria-label={label}>
      {/* Poster / fallback image — always rendered first (LCP-safe). */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/media/hero/centrico-hero-poster.jpg"
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        className="hero-video-poster"
      />
      {enabled && (
        <video
          ref={ref}
          className="hero-video-film"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/media/hero/centrico-hero-poster.jpg"
          aria-hidden="true"
          tabIndex={-1}
        >
          <source src="/media/hero/centrico-hero-mobile.mp4" type="video/mp4" media="(max-width: 860px)" />
          <source src="/media/hero/centrico-hero.mp4" type="video/mp4" />
        </video>
      )}
    </div>
  );
}
