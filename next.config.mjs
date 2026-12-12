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
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self'",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-src https://maps.google.com https://www.google.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

export default {
  // Responsive real photography: AVIF/WebP, right-sized per viewport
  // (thumbnails no longer download full-size files).
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [360, 480, 640, 828, 1080, 1280, 1600, 1920],
    imageSizes: [96, 160, 220, 380, 480],
    minimumCacheTTL: 86400,
  },
  experimental: { serverActions: { bodySizeLimit: '5mb' } },
  async headers() {
    return [
    // Static media (unit photos/videos): cache 1 day in browsers/CDN.
    // Filenames are stable (not hashed), so keep max-age modest and allow
    // stale-while-revalidate instead of immutable.
    { source: '/media/:path*', headers: [
      { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' },
    ]},
    { source: '/(.*)', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
      { key: 'Content-Security-Policy', value: csp },
    ]}];
  },
};
