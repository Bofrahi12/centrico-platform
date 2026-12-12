'use client';

// FAQ item with faq_open tracking (Ultimate tracking gaps). Native
// details/summary stays accessible without JS; the beacon only fires
// on an actual open toggle, with language + section location, no PII.
import { trackFirstPartyEvent } from './format';

export default function FaqItem({
  q, a, lang = 'fr', location = 'faq', index = 0,
}: {
  q: string;
  a: string;
  lang?: string;
  location?: string;
  index?: number;
}) {
  return (
    <details
      className="faq-item mx-io"
      onToggle={(e) => {
        if ((e.currentTarget as HTMLDetailsElement).open) {
          trackFirstPartyEvent('faq_open', { lang, location: `${location}_${index}` });
        }
      }}
    >
      <summary>
        <span>{q}</span>
        <span className="faq-plus" aria-hidden="true">+</span>
      </summary>
      <p>{a}</p>
    </details>
  );
}
