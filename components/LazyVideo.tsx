'use client';

import { useState, type ReactNode } from 'react';
import LuxImage from './LuxImage';
import { lux } from '@/lib/editorial';
import type { Lang } from '@/lib/i18n';

/** Click-to-play video facade. The multi-MB file is never requested
 *  until the guest asks for it (no autoplay burden, reduced-motion and
 *  data-saver safe). Poster is a real photo via next/image. */
export default function LazyVideo({
  src, poster, alt, lang = 'fr', children, className = '',
}: {
  src: string; poster: string; alt: string; lang?: Lang;
  children?: ReactNode; className?: string;
}) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className={`lazy-video ${className}`}>
      {playing ? (
        <video
          src={src}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          controls
          preload="auto"
          aria-label={alt}
        />
      ) : (
        <>
          <div className="lazy-video-poster">
            <LuxImage src={poster} alt={alt} sizes="(max-width: 860px) 100vw, 1200px" />
          </div>
          <button
            type="button"
            className="lazy-video-play"
            aria-label={lux(lang, 'playVideo')}
            onClick={() => setPlaying(true)}
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5.5v13l11-6.5z" />
            </svg>
            <span>{lux(lang, 'playVideo')}</span>
          </button>
        </>
      )}
      {children}
    </div>
  );
}
