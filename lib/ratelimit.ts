// Simple in-memory rate limiter for public endpoints (per IP + route).
//
// LIMITS (documented, docs/P2P3-HARDENING-2026-12-15.md): state is
// per-process, so N instances = N× the effective limit and a restart
// resets every bucket. That is acceptable for the current single
// Render instance; before scaling out, move to a shared store
// (Redis/Upstash) or platform rate limiting — do not just raise the
// numbers here. The map is bounded: expired buckets are swept and a
// hard key cap evicts oldest buckets, so rotating source IPs cannot
// grow memory without bound (previously keys were never deleted).
const hits = new Map<string, number[]>();
const MAX_KEYS = 10_000;
let lastSweep = 0;

function sweep(now: number): void {
  // Buckets only need their newest window (max 1h in current callers);
  // drop anything whose newest hit is over 1h old.
  for (const [k, arr] of hits) {
    if (!arr.length || now - arr[arr.length - 1] >= 3600_000) hits.delete(k);
  }
  lastSweep = now;
}

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (now - lastSweep > 60_000 || hits.size > MAX_KEYS) sweep(now);
  if (!hits.has(key) && hits.size >= MAX_KEYS) {
    // Still full after sweeping live buckets: evict oldest-inserted.
    const oldest = hits.keys().next().value;
    if (oldest !== undefined) hits.delete(oldest);
  }
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (arr.length >= limit) { hits.set(key, arr); return false; }
  arr.push(now);
  hits.set(key, arr);
  return true;
}

/** Test-only introspection/reset (tests/p2p3-hardening.ts). */
export function __rateLimitState(): { keys: number } {
  return { keys: hits.size };
}
export function __resetRateLimit(): void {
  hits.clear();
  lastSweep = 0;
}

/** Real client IP behind Render's proxy.
 *  X-Forwarded-For is a client-controllable list: a caller can prepend any
 *  fake hops ("1.2.3.4, <real>"). Render's edge APPENDS the address it
 *  actually saw as the LAST entry, so only that last hop is trustworthy.
 *  Taking split(',')[0] (the old code) let anyone rotate fake first hops
 *  and bypass every limit (booking spam, admin-login brute force).
 *  Fall back to x-real-ip (also set by the proxy), then 'unknown'.
 *  NOTE: behind a different proxy/CDN this trust assumption must be
 *  revisited — the last hop is only trustworthy if OUR edge appended it. */
export function clientIp(req: Request): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) {
    const hops = xff.split(',').map((h) => h.trim()).filter(Boolean);
    if (hops.length) return hops[hops.length - 1];
  }
  return req.headers.get('x-real-ip')?.trim() || 'unknown';
}
