'use client';

import type { ReactNode } from 'react';
import { trackFirstPartyEvent } from './format';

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
        // dataLayer + first-party funnel count with sanitized
        // first-touch attribution (allowlisted server-side, no PII).
        trackFirstPartyEvent(event, eventParams);
      }}
    >
      {children}
    </a>
  );
}
