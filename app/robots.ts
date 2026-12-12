import type { MetadataRoute } from 'next';

// Confirmation pages are deliberately NOT disallowed: they carry meta
// noindex,nofollow, which crawlers can only honour if they may fetch
// the page (disallow + noindex can still index a leaked URL by itself).
const DISALLOW = [
  '/admin',
  '/api/',
];

// Staging stays noindex via the X-Robots-Tag header (middleware) until
// centrico.ma serves the platform; robots.txt is index-ready for launch.
// AI answer-engine crawlers are explicitly allowed on public pages
// (GEO/AEO) with the same private-path disallows as everyone else.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: DISALLOW },
      {
        userAgent: [
          'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot',
          'Claude-SearchBot', 'PerplexityBot', 'Google-Extended',
          'Bingbot', 'Applebot-Extended',
        ],
        allow: '/',
        disallow: DISALLOW,
      },
    ],
    sitemap: 'https://centrico.ma/sitemap.xml',
    host: 'https://centrico.ma',
  };
}
