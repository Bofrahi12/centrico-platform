'use client';

// Smart mobile CTA bar: appears after the hero, hides while the
// availability search / booking panel is on screen (no duplicated CTA),
// thumb-zone placement with safe-area padding. Desktop: CSS-hidden.
import { useEffect, useState } from 'react';
import { WhatsAppIcon } from './Chrome';
import { trackFirstPartyEvent } from './format';
import { localePath, type Lang } from '@/lib/i18n/client';

export default function SmartCta({
  lang = 'fr', whatsappHref, reserveHref, location, checkAvailabilityLabel,
}: {
  checkAvailabilityLabel: string;
  lang?: Lang;
  whatsappHref: string;
  reserveHref?: string;
  location: string;
}) {
  const [shown, setShown] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight * 0.85);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const targets = Array.from(
      document.querySelectorAll('#disponibilites, .booking-panel, .search-card, .sticky-bar'),
    );
    if (targets.length === 0) return;
    const visible = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) visible.add(e.target);
          else visible.delete(e.target);
        });
        setBlocked(visible.size > 0);
      },
      { threshold: 0 },
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const href = reserveHref ?? `${localePath(lang, '/')}#disponibilites`;
  return (
    <div className={`smart-cta ${shown && !blocked ? 'in' : ''}`} aria-hidden={!(shown && !blocked)}>
      <a className="btn small-btn" href={href} tabIndex={shown && !blocked ? 0 : -1}
        onClick={() => trackFirstPartyEvent('search_result_click', { location: `smart_cta_reserve_${location}`, lang })}>
        {checkAvailabilityLabel}
      </a>
      <a
        className="btn wa small-btn"
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={shown && !blocked ? 0 : -1}
        onClick={() => trackFirstPartyEvent('whatsapp_click', { location: `smart_cta_${location}`, lang })}
      >
        <WhatsAppIcon size={17} /> WhatsApp
      </a>
    </div>
  );
}
