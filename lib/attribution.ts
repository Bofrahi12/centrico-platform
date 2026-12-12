// First-touch acquisition attribution shared by browser + server.
//
// Privacy contract: only a coarse channel, sanitized UTM labels, the
// landing *path* (never query string) and the referrer *host* (never
// the full referrer URL) are kept. No IP, user-agent, cookie id or
// personal data is stored. A WhatsApp click is an intent signal only;
// it is never counted as a booking anywhere in the reporting layer.

export type AttributionChannel =
  | 'organic' | 'paid' | 'social' | 'email' | 'referral' | 'direct' | 'unknown';

export interface Attribution {
  channel: AttributionChannel;
  source: string | null;
  medium: string | null;
  campaign: string | null;
  landingPath: string | null;
  referrerHost: string | null;
}

export const EMPTY_ATTRIBUTION: Attribution = {
  channel: 'unknown', source: null, medium: null, campaign: null,
  landingPath: null, referrerHost: null,
};

const CHANNELS = new Set<string>([
  'organic', 'paid', 'social', 'email', 'referral', 'direct', 'unknown',
]);

function cleanLabel(value: unknown, max = 80): string | null {
  if (typeof value !== 'string') return null;
  const cleaned = value.trim().toLowerCase().replace(/[^a-z0-9._\- ]/g, '').replace(/\s+/g, '-');
  return cleaned ? cleaned.slice(0, max) : null;
}

function cleanLandingPath(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const path = value.split(/[?#]/)[0].trim();
  if (!path.startsWith('/') || path.length > 180) return null;
  if (/[\s<>"']/.test(path)) return null;
  return path;
}

function cleanHost(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const host = value.trim().toLowerCase().replace(/^www\./, '');
  return /^[a-z0-9.-]+\.[a-z]{2,}$/.test(host) && host.length <= 120 ? host : null;
}

const SEARCH_HOSTS: Array<[RegExp, string]> = [
  [/(^|\.)google\.[a-z.]+$/, 'google'],
  [/(^|\.)bing\.com$/, 'bing'],
  [/(^|\.)duckduckgo\.com$/, 'duckduckgo'],
  [/(^|\.)search\.yahoo\.com$/, 'yahoo'],
  [/(^|\.)ecosia\.org$/, 'ecosia'],
  [/(^|\.)qwant\.com$/, 'qwant'],
  [/(^|\.)yandex\.[a-z.]+$/, 'yandex'],
  [/(^|\.)baidu\.com$/, 'baidu'],
];

const SOCIAL_HOSTS = [
  'instagram.com', 'facebook.com', 'm.facebook.com', 'l.facebook.com',
  'tiktok.com', 'x.com', 'twitter.com', 'linkedin.com', 'youtube.com',
  'pinterest.com', 'threads.net',
];

export function searchEngineForHost(host: string | null): string | null {
  if (!host) return null;
  return SEARCH_HOSTS.find(([re]) => re.test(host))?.[1] ?? null;
}

/** Classify one landing. Explicit UTM always wins over the referrer;
 *  organic is claimed only for an explicit organic medium, a known
 *  search-engine UTM source, or a known search-engine referrer host. */
export function classifyAttribution(input: {
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  landingPath?: string | null;
  referrerHost?: string | null;
}): Attribution {
  const source = cleanLabel(input.utmSource);
  const medium = cleanLabel(input.utmMedium);
  const campaign = cleanLabel(input.utmCampaign);
  const landingPath = cleanLandingPath(input.landingPath);
  const referrerHost = cleanHost(input.referrerHost);

  if (medium) {
    if (['cpc', 'ppc', 'paid', 'paid-search', 'paid-social', 'display'].includes(medium)) {
      return { channel: 'paid', source, medium, campaign, landingPath, referrerHost };
    }
    if (medium === 'organic' || medium === 'seo') {
      return { channel: 'organic', source: source ?? searchEngineForHost(referrerHost), medium, campaign, landingPath, referrerHost };
    }
    if (['social', 'social-media'].includes(medium)) {
      return { channel: 'social', source, medium, campaign, landingPath, referrerHost };
    }
    if (medium === 'email' || medium === 'newsletter') {
      return { channel: 'email', source, medium, campaign, landingPath, referrerHost };
    }
    return { channel: 'referral', source, medium, campaign, landingPath, referrerHost };
  }

  if (source && ['google', 'bing', 'duckduckgo', 'yahoo', 'ecosia', 'qwant', 'yandex', 'baidu'].includes(source)) {
    return { channel: 'organic', source, medium: 'organic', campaign, landingPath, referrerHost };
  }
  if (source) {
    return { channel: 'referral', source, medium: null, campaign, landingPath, referrerHost };
  }

  const engine = searchEngineForHost(referrerHost);
  if (engine) {
    return { channel: 'organic', source: engine, medium: 'organic', campaign, landingPath, referrerHost };
  }
  if (referrerHost && SOCIAL_HOSTS.some((h) => referrerHost === h || referrerHost.endsWith(`.${h}`))) {
    return { channel: 'social', source: referrerHost, medium: 'social', campaign, landingPath, referrerHost };
  }
  if (referrerHost) {
    return { channel: 'referral', source: referrerHost, medium: 'referral', campaign, landingPath, referrerHost };
  }
  return { channel: 'direct', source: null, medium: null, campaign, landingPath, referrerHost: null };
}

/** Server-side validation of a client-supplied attribution object.
 *  Anything malformed degrades to `unknown`, never to organic. */
export function sanitizeAttribution(value: unknown): Attribution {
  if (!value || typeof value !== 'object') return { ...EMPTY_ATTRIBUTION };
  const raw = value as Record<string, unknown>;
  const channel = typeof raw.channel === 'string' && CHANNELS.has(raw.channel)
    ? raw.channel as AttributionChannel
    : 'unknown';
  const source = cleanLabel(raw.source);
  const medium = cleanLabel(raw.medium);
  const campaign = cleanLabel(raw.campaign);
  const landingPath = cleanLandingPath(raw.landingPath);
  const referrerHost = cleanHost(raw.referrerHost);

  // Re-derive the channel from evidence when the claim is organic:
  // a bare client claim of "organic" without a search source/medium
  // or search referrer is not accepted as organic.
  if (channel === 'organic') {
    const evidence = medium === 'organic' || medium === 'seo'
      || (source != null && ['google', 'bing', 'duckduckgo', 'yahoo', 'ecosia', 'qwant', 'yandex', 'baidu'].includes(source))
      || searchEngineForHost(referrerHost) != null;
    if (!evidence) {
      return { channel: 'unknown', source, medium, campaign, landingPath, referrerHost };
    }
  }
  return { channel, source, medium, campaign, landingPath, referrerHost };
}

export function attributionParams(a: Attribution): Record<string, string> {
  const params: Record<string, string> = { channel: a.channel };
  if (a.source) params.source = a.source;
  if (a.medium) params.medium = a.medium;
  if (a.campaign) params.campaign = a.campaign;
  if (a.landingPath) params.landing_path = a.landingPath;
  if (a.referrerHost) params.referrer_host = a.referrerHost;
  return params;
}
