'use client';

import { useState } from 'react';
import { lux } from '@/lib/editorial';
import type { Lang } from '@/lib/i18n';

/** Click-to-load Google Maps embed: no third-party iframe (and no map
 *  tiles / cookies) until the guest explicitly asks for the map. */
export default function MapFacade({
  embedUrl, title, lang = 'fr',
}: { embedUrl: string; title: string; lang?: Lang }) {
  const [loaded, setLoaded] = useState(false);
  if (loaded) {
    return (
      <iframe
        title={title}
        src={embedUrl}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="map-frame"
      />
    );
  }
  return (
    <div className="map-facade">
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11z" />
        <circle cx="12" cy="10" r="2.6" />
      </svg>
      <button type="button" className="btn ghost small-btn" onClick={() => setLoaded(true)}>
        {lux(lang, 'loadMap')}
      </button>
      <p className="small">{lux(lang, 'mapPrivacy')}</p>
    </div>
  );
}
