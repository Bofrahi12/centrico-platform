// Simple in-memory rate limiter for public endpoints (per IP + route).
// Production multi-instance: move to Redis / platform rate limiting.
const hits = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (arr.length >= limit) { hits.set(key, arr); return false; }
  arr.push(now);
  hits.set(key, arr);
  return true;
}

/** Real client IP behind Render's proxy.
 *  X-Forwarded-For is a client-controllable list: a caller can prepend any
 *  fake hops ("1.2.3.4, <real>"). Render's edge APPENDS the address it
 *  actually saw as the LAST entry, so only that last hop is trustworthy.
 *  Taking split(',')[0] (the old code) let anyone rotate fake first hops
 *  and bypass every limit (booking spam, admin-login brute force).
 *  Fall back to x-real-ip (also set by the proxy), then 'unknown'. */
export function clientIp(req: Request): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) {
    const hops = xff.split(',').map((h) => h.trim()).filter(Boolean);
    if (hops.length) return hops[hops.length - 1];
  }
  return req.headers.get('x-real-ip')?.trim() || 'unknown';
}
