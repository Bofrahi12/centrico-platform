'use client';

// First-party page-view beacon + dataLayer push. No PII: event name,
// unit slug, language, click location and sanitized first-touch
// attribution (channel/source/medium/campaign, landing path,
// referrer host only). Server allowlists the event name.
import { useEffect } from 'react';
import { trackFirstPartyEvent } from './format';

export default function PageView({ event, unitSlug = '', lang = 'fr', location }: {
  event: string; unitSlug?: string; lang?: string; location?: string;
}) {
  useEffect(() => {
    trackFirstPartyEvent(event, { unit: unitSlug || undefined, lang, location });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
