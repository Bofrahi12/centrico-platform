// P2/P3 hardening regression tests (2026-12-15).
// Run: npx tsx tests/p2p3-hardening.ts
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import nextConfig from '../next.config.mjs';
import {
  rateLimit, clientIp, __rateLimitState, __resetRateLimit,
} from '../lib/ratelimit';
import { recordEvent, SERVER_ONLY_EVENTS } from '../lib/stats';
import { PRICE_SOURCE_STATUS } from '../lib/seed';

let passed = 0;
const check = (name: string, fn: () => void | Promise<void>) => Promise.resolve()
  .then(fn).then(() => { passed += 1; console.log(`ok - ${name}`); });

async function main() {
  await check('rate limiter enforces limit and resets', () => {
    __resetRateLimit();
    assert.equal(rateLimit('t:1', 2, 60_000), true);
    assert.equal(rateLimit('t:1', 2, 60_000), true);
    assert.equal(rateLimit('t:1', 2, 60_000), false);
    __resetRateLimit();
    assert.equal(rateLimit('t:1', 2, 60_000), true);
  });

  await check('rate limiter map is bounded under rotating keys', () => {
    __resetRateLimit();
    for (let i = 0; i < 12_000; i += 1) rateLimit(`rot:${i}`, 5, 60_000);
    assert.ok(__rateLimitState().keys <= 10_000,
      `keys=${__rateLimitState().keys}`);
    __resetRateLimit();
  });

  await check('clientIp trusts only last XFF hop', () => {
    const req = new Request('https://x.test/', {
      headers: { 'x-forwarded-for': '1.2.3.4, 5.6.7.8' },
    });
    assert.equal(clientIp(req), '5.6.7.8');
  });

  const rows: unknown[][] = [];
  const fakeDb = {
    prepare: () => ({
      run: (...a: unknown[]) => { rows.push(a); },
      get: async () => undefined,
      all: async () => [],
    }),
  } as never;

  await check('public beacon cannot forge server-only events', async () => {
    for (const ev of SERVER_ONLY_EVENTS) {
      assert.equal(await recordEvent(ev, 'centrico-3', 'fr', fakeDb), false, ev);
    }
    assert.equal(rows.length, 0);
    // Trusted server caller still records them.
    assert.equal(await recordEvent('booking_request', 'centrico-3', 'fr',
      fakeDb, { trusted: true }), true);
    assert.equal(rows.length, 1);
  });

  await check('client events still record; junk slug/location dropped', async () => {
    rows.length = 0;
    assert.equal(await recordEvent('whatsapp_click', 'centrico-3', 'fr',
      fakeDb, { location: 'assistant_card' }), true);
    assert.equal(rows[0][1], 'centrico-3');
    assert.equal(rows[0][3], 'assistant_card');
    assert.equal(await recordEvent('whatsapp_click', '<script>', 'fr',
      fakeDb, { location: 'bad location!' }), true);
    assert.equal(rows[1][1], '');
    assert.equal(rows[1][3], '');
    assert.equal(await recordEvent('not_a_real_event', '', 'fr', fakeDb), false);
  });

  await check('unverified price set is exactly C6/C7/C12', () => {
    const unverified = Object.entries(PRICE_SOURCE_STATUS)
      .filter(([, v]) => v.status.startsWith('unverified'))
      .map(([k]) => k).sort();
    assert.deepEqual(unverified, ['centrico-12', 'centrico-6', 'centrico-7']);
    assert.equal(PRICE_SOURCE_STATUS['centrico-10'].status, 'management-approved');
  });

  await check('security headers: COOP + explicit CSP worker/manifest', async () => {
    const rules = await (nextConfig as any).headers();
    const all = rules.find((r: any) => r.source === '/(.*)');
    const map = Object.fromEntries(
      all.headers.map((h: any) => [h.key, h.value]));
    assert.equal(map['Cross-Origin-Opener-Policy'], 'same-origin');
    assert.match(map['Strict-Transport-Security'], /max-age=31536000/);
    assert.ok(!/preload/.test(map['Strict-Transport-Security']));
    assert.match(map['Content-Security-Policy'], /worker-src 'self'/);
    assert.match(map['Content-Security-Policy'], /manifest-src 'self'/);
    assert.match(map['Content-Security-Policy'], /object-src 'none'/);
  });

  await check('non-hashed media cache bounded to 7d, never immutable', async () => {
    const rules = await (nextConfig as any).headers();
    const media = rules.find((r: any) => r.source === '/media/:path*');
    const cc = media.headers[0].value as string;
    assert.match(cc, /max-age=604800/);
    assert.ok(!cc.includes('immutable'));
  });

  await check('photo + ical routes rate-limit and no-store token feed', () => {
    const photo = readFileSync('app/api/photos/[id]/route.ts', 'utf8');
    const ical = readFileSync('app/api/ical/[token]/route.ts', 'utf8');
    assert.match(photo, /rateLimit\('photo:'/);
    assert.match(photo, /MIME_ALLOWLIST/);
    assert.match(ical, /rateLimit\('ical:'/);
    assert.match(ical, /private, no-store/);
  });

  await check('funnel windows labelled; Casablanca day used', () => {
    for (const f of ['lib/stats.ts', 'lib/marketing.ts', 'lib/growth.ts']) {
      assert.match(readFileSync(f, 'utf8'), /windowTimezone/, f);
    }
    assert.match(readFileSync('lib/growth.ts', 'utf8'), /bookingRequests30d/);
    assert.match(readFileSync('lib/growth.ts', 'utf8'), /todayCasablanca\(\)/);
    assert.match(readFileSync('lib/stats.ts', 'utf8'), /todayCasablanca\(\)/);
  });

  console.log(`\n${passed} checks passed`);
}

main().catch((e) => { console.error(e); process.exit(1); });
