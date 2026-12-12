'use client';

// First-party page-view beacon + dataLayer push (Organic Growth V1.0).
// No PII: only event name, unit slug, language and sanitized utm_*
// source parameters. Server allowlists the event name.
import { useEffect } from 'react';
import { pushEvent } from './format';

export default function PageView({ event, unitSlug = '', lang = 'fr' }: {
  event: string; unitSlug?: string; lang?: string;
}) {
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const clean = (v: string | null) =>
      v ? v.replace(/[^\w\-./ ]/g, '').slice(0, 60) : undefined;
    pushEvent(event, {
      unit: unitSlug || undefined,
      lang,
      utm_source: clean(q.get('utm_source')),
      utm_medium: clean(q.get('utm_medium')),
      utm_campaign: clean(q.get('utm_campaign')),
    });
    try {
      navigator.sendBeacon?.('/api/events', new Blob(
        [JSON.stringify({ event, unitSlug, lang })],
        { type: 'application/json' }));
    } catch { /* analytics never blocks the page */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
