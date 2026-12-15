import { exportUnitIcal } from '@/lib/ical';
import { rateLimit, clientIp } from '@/lib/ratelimit';

// Tokenized calendar export for OTA polling. The token in the URL is
// the credential: never let a shared cache store the response, and
// rate-limit per IP (generous: Booking/Airbnb poll from shared IPs,
// a few times per hour per unit — 120/min cannot break real sync,
// it only blunts token guessing/scraping).
export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  if (!rateLimit('ical:' + clientIp(req), 120, 60_000))
    return new Response('Too many requests', {
      status: 429, headers: { 'Retry-After': '60', 'Cache-Control': 'private, no-store' },
    });
  const { token } = await params;
  const ics = await exportUnitIcal(token.replace(/\.ics$/, ''));
  if (!ics)
    return new Response('Not found', {
      status: 404, headers: { 'Cache-Control': 'private, no-store' },
    });
  return new Response(ics, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
