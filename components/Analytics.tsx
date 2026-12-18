'use client';

// GA4 with Google Consent Mode v2 (advanced implementation).
// Rendered ONLY when admin settings hold a real measurement ID
// (placeholder G-XXXXXXXXXX renders nothing). gtag.js loads with
// analytics/ad storage DENIED by default, so Google receives only
// anonymous cookieless pings for aggregate modelling until the visitor
// explicitly accepts; no measurement cookie is set before consent.
// Accepting updates analytics_storage to granted (ad storage stays
// denied — no advertising); declining keeps everything denied.
// Root cause of the 2026-12-18 «no data received» GA4 state: the tag
// previously loaded ONLY after an explicit accept, with no Consent
// Mode default, so ordinary visits sent nothing at all.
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

type GtagWindow = {
  dataLayer?: unknown[];
  gtag?: (...a: unknown[]) => void;
  __centricoGtagLoaded?: string;
};

function gtagWindow(): GtagWindow {
  const w = window as unknown as GtagWindow;
  w.dataLayer = w.dataLayer || [];
  if (!w.gtag) {
    // MUST push the `arguments` object exactly like Google's snippet:
    // gtag.js silently ignores plain arrays pushed to dataLayer, which
    // was the deeper root cause of «no data received» — config/consent
    // commands never executed even after a visitor accepted.
    w.gtag = function gtag() { w.dataLayer!.push(arguments); } as (...a: unknown[]) => void;
  }
  return w;
}

/** Consent Mode v2: everything denied by default; only an explicit
 *  accept grants analytics_storage. Ad storage/personalization stay
 *  denied permanently (no advertising on this site). */
function consentState(analytics: 'granted' | 'denied') {
  return {
    analytics_storage: analytics,
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    functionality_storage: 'denied',
    personalization_storage: 'denied',
    security_storage: 'granted',
  } as const;
}

function loadGtag(id: string, analytics: 'granted' | 'denied') {
  const w = gtagWindow();
  if (w.__centricoGtagLoaded === id) return;
  w.__centricoGtagLoaded = id;
  // Default MUST be queued before config so the first page_view is
  // cookieless when consent is pending/denied.
  w.gtag!('consent', 'default', {
    ...consentState('denied'),
    wait_for_update: 500,
  });
  if (analytics === 'granted') {
    w.gtag!('consent', 'update', consentState('granted'));
  }
  w.gtag!('set', 'url_passthrough', true);
  w.gtag!('set', 'ads_data_redaction', true);
  w.gtag!('js', new Date());
  w.gtag!('config', id, { anonymize_ip: true });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}

function updateConsent(analytics: 'granted' | 'denied') {
  gtagWindow().gtag!('consent', 'update', consentState(analytics));
}

export default function Analytics({ gaId, lang }: { gaId: string; lang: Lang }) {
  const [choice, setChoice] = useState<'pending' | 'granted' | 'denied'>('pending');
  // [data-cta] delegation runs regardless of the GA4 consent choice:
  // first-party aggregate counting has always been consent-independent
  // (no PII/IP/UA stored). The GA4 forward inside pushEvent reaches
  // gtag in Consent Mode: cookieless/denied before a grant, full
  // analytics only after an explicit accept.
  useEffect(() => installCtaDelegation(lang), [lang]);
  useEffect(() => {
    const m = document.cookie.match(/(?:^|;\s*)centrico-consent=(granted|denied)/);
    if (m?.[1] === 'granted') { setChoice('granted'); loadGtag(gaId, 'granted'); }
    else if (m?.[1] === 'denied') { setChoice('denied'); loadGtag(gaId, 'denied'); }
    else loadGtag(gaId, 'denied');
  }, [gaId]);
  if (choice !== 'pending') return null;
  const decide = (v: 'granted' | 'denied') => {
    document.cookie = `centrico-consent=${v}; path=/; max-age=${60 * 60 * 24 * 180}; samesite=lax`;
    setChoice(v);
    updateConsent(v);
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
