'use client';

// Ready-to-connect GA4 (Organic Growth V1.0). Rendered ONLY when the
// admin settings hold a real measurement ID (placeholder G-XXXXXXXXXX
// renders nothing — no script, no banner, no network call). Even then,
// gtag loads only after explicit consent (cookie centrico-consent=granted);
// declining stores the refusal and loads nothing. pushEvent() forwards
// custom events via gtag('event', …) once loaded (plain dataLayer
// objects alone would be ignored by gtag.js).
import { useEffect, useState } from 'react';
import type { Lang } from '@/lib/i18n';
import { trackCtaClick } from './format';

// Re-exported for Lane B call sites that own their click handler
// (booking panel / sticky bar): trackCtaClick('booking_panel', { unit, lang }).
export { trackCtaClick };

/** Phase 24 Lane C — [data-cta] delegation contract for markup-only
 *  hooks in components this lane does not own (Lane B booking panel /
 *  sticky bar / future CTAs). Add to the clickable element:
 *    data-cta="booking_panel"          (required, safe location code;
 *                                       enum in format.tsx
 *                                       CTA_CLICK_LOCATIONS, unknown
 *                                       values coerce to 'other')
 *    data-cta-unit="centrico-3"        (optional unit slug; the server
 *                                       only stores centrico-<n> shapes)
 *  One delegated listener counts the click as cta_click (first-party
 *  aggregate + GA4 only if consent was granted and gtag is loaded —
 *  consent behaviour is unchanged, pushEvent owns that gate).
 *  Do NOT add data-cta to an element that already tracks its own
 *  click (TrackLink / onClick trackFirstPartyEvent) or the click is
 *  counted twice under two event names.
 *  Mount note: this component is rendered by app/layout only when a
 *  real GA4 ID is configured, so until then [data-cta] clicks are not
 *  counted first-party either — see the Phase 24 Lane C doc blocker. */
function installCtaDelegation(lang: Lang): () => void {
  const onClick = (e: MouseEvent) => {
    const el = (e.target as Element | null)?.closest?.('[data-cta]');
    if (!el) return;
    const location = el.getAttribute('data-cta') || 'other';
    const unit = el.getAttribute('data-cta-unit') || undefined;
    trackCtaClick(location, {
      unit: unit && /^centrico-\d{1,2}$/.test(unit) ? unit : undefined,
      lang,
    });
  };
  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}

const COPY: Record<Lang, { text: string; accept: string; decline: string }> = {
  fr: {
    text: 'Nous utilisons Google Analytics pour comprendre les visites et améliorer la réservation directe. Aucun cookie de mesure sans votre accord.',
    accept: 'Accepter', decline: 'Refuser',
  },
  en: {
    text: 'We use Google Analytics to understand visits and improve direct booking. No measurement cookie without your consent.',
    accept: 'Accept', decline: 'Decline',
  },
  ar: {
    text: 'نستخدم Google Analytics لفهم الزيارات وتحسين الحجز المباشر. لا ملفات قياس دون موافقتكم.',
    accept: 'موافقة', decline: 'رفض',
  },
  es: {
    text: 'Utilizamos Google Analytics para comprender las visitas y mejorar la reserva directa. Ninguna cookie de medición sin su consentimiento.',
    accept: 'Aceptar', decline: 'Rechazar',
  },
};

function loadGtag(id: string) {
  const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void };
  w.dataLayer = w.dataLayer || [];
  if (!w.gtag) {
    w.gtag = (...args: unknown[]) => { w.dataLayer!.push(args); };
  }
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
  w.gtag('js', new Date());
  w.gtag('config', id, { anonymize_ip: true });
}

export default function Analytics({ gaId, lang }: { gaId: string; lang: Lang }) {
  const [choice, setChoice] = useState<'pending' | 'granted' | 'denied'>('pending');
  // [data-cta] delegation runs regardless of the GA4 consent choice:
  // first-party aggregate counting has always been consent-independent
  // (no PII/IP/UA stored), and the GA4 forward inside pushEvent still
  // only happens when gtag was loaded after a grant.
  useEffect(() => installCtaDelegation(lang), [lang]);
  useEffect(() => {
    const m = document.cookie.match(/(?:^|;\s*)centrico-consent=(granted|denied)/);
    if (m?.[1] === 'granted') { setChoice('granted'); loadGtag(gaId); }
    else if (m?.[1] === 'denied') setChoice('denied');
  }, [gaId]);
  if (choice !== 'pending') return null;
  const decide = (v: 'granted' | 'denied') => {
    document.cookie = `centrico-consent=${v}; path=/; max-age=${60 * 60 * 24 * 180}; samesite=lax`;
    setChoice(v);
    if (v === 'granted') loadGtag(gaId);
  };
  const c = COPY[lang];
  return (
    <div className="consent-bar" role="region" aria-label="Cookies">
      <p>{c.text}</p>
      <div className="consent-actions">
        <button type="button" className="btn small-btn" onClick={() => decide('granted')}>{c.accept}</button>
        <button type="button" className="btn ghost small-btn" onClick={() => decide('denied')}>{c.decline}</button>
      </div>
    </div>
  );
}
