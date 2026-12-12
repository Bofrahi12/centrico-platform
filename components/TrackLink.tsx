'use client';

import type { ReactNode } from 'react';
import { pushEvent } from './format';

interface Props {
  href: string;
  /** dataLayer event name, e.g. whatsapp_click / phone_click */
  event?: string;
  eventParams?: Record<string, unknown>;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
  external?: boolean;
}

/** Anchor that pushes a dataLayer event on click (Ads-ready, no gtag loaded). */
export default function TrackLink({ href, event, eventParams, className, children, ariaLabel, external }: Props) {
  const isExternal = external ?? /^https?:\/\//.test(href);
  return (
    <a
      href={href}
      className={className}
      aria-label={ariaLabel}
      {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      onClick={() => {
        if (!event) return;
        pushEvent(event, eventParams);
        // First-party funnel count (allowlisted server-side, no PII).
        try {
          navigator.sendBeacon?.('/api/events', new Blob(
            [JSON.stringify({ event })], { type: 'application/json' }));
        } catch { /* analytics never blocks the click */ }
      }}
    >
      {children}
    </a>
  );
}
