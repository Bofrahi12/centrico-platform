/** @type {import('next').NextConfig} */

// CSP notes: script/style 'unsafe-inline' is required by Next.js inline
// bootstrap + inline styles used across the design system. frame-src allows
// the Google Maps embeds (maps.google.com / www.google.com). No YouTube or
// other third-party embeds exist on the public site. img-src https: covers
// map tiles inside the iframe document (not this page) and any future CDN
// photo; media stays same-origin. connect-src 'self' covers the
// availability/booking APIs (dataLayer pushes make no network calls).
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self'",
  "font-src 'self' data:",
  "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com",
  "frame-src https://maps.google.com https://www.google.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

export default {
  poweredByHeader: false,
  // Photos are PRE-GENERATED static WebP variants (scripts/gen-webp.mjs,
  // widths 480/828/1280/1600) served via LuxImage srcset. Runtime
  // AVIF/WebP transcoding in next/image collapsed the Render free
  // instance (8–20s CPU per cold image, 502s — audit 2026-12-12), so
  // the optimizer is disabled entirely.
  images: { unoptimized: true },
  experimental: { serverActions: { bodySizeLimit: '5mb' } },
  async redirects() {
    // Bare listings path has no page (only /appartements/[slug] units):
    // send it to the home collection section, per language.
    return [
      { source: '/appartements', destination: '/#collection', permanent: false },
      { source: '/ar/appartements', destination: '/ar#collection', permanent: false },
      { source: '/en/appartements', destination: '/en#collection', permanent: false },
      { source: '/es/appartements', destination: '/es#collection', permanent: false },
    ];
  },
  async headers() {
    return [
    // Static media (unit photos/videos): cache 1 day in browsers/CDN.
    // Filenames are stable (not hashed), so keep max-age modest and allow
    // stale-while-revalidate instead of immutable.
    { source: '/media/:path*', headers: [
      { key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=2592000' },
    ]},
    // Icons + llms.txt: stable names, week-long cache (PSI cache-lifetime audit).
    { source: '/(favicon.ico|icon.svg|apple-icon.png|llms.txt)', headers: [
      { key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' },
    ]},
    // robots.txt is static; sitemap.xml stays force-dynamic (build-time
    // DB unreachable on Render — lane B) but crawlers/CDN may reuse it
    // for an hour: unit slugs change rarely, and stale-while-revalidate
    // keeps a fresh copy one background fetch away (lane A, 2026-12-15).
    { source: '/robots.txt', headers: [
      { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' },
    ]},
    { source: '/sitemap.xml', headers: [
      { key: 'Cache-Control', value: 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400' },
    ]},
    { source: '/(.*)', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
      { key: 'Content-Security-Policy', value: csp },
    ]}];
  },
};
