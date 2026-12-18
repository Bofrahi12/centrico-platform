// Phase 24 Lane C — privacy + funnel analytics (2026-12-17).
// No DB writes: recordEvent runs against a fake in-memory Db.
// Covers: (1) booking reference / PII never in GA4 payloads
// (Phase 23 B-12) incl. the defensive strip; (2) new funnel events
// allowlisted, server-only events still unforgeable; (3) category
// enum sanitisation server-side + client/server enum copies in sync;
// (4) collection-card + [data-cta] wiring present in source.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  EVENT_ALLOWLIST, SERVER_ONLY_EVENTS, EVENT_CATEGORY_ALLOWLIST,
  AVAILABILITY_RESULT_CATEGORIES as SRV_AVAIL,
  FORM_VALIDATION_ERROR_CATEGORIES as SRV_FORM,
  CTA_CLICK_LOCATIONS as SRV_CTA,
  COLLECTION_CARD_CLICK_LOCATIONS as SRV_COLL,
  sanitizeEventLocation, recordEvent,
} from '../lib/stats';
import {
  stripEventParams,
  AVAILABILITY_RESULT_CATEGORIES as CLI_AVAIL,
  FORM_VALIDATION_ERROR_CATEGORIES as CLI_FORM,
  CTA_CLICK_LOCATIONS as CLI_CTA,
  COLLECTION_CARD_CLICK_LOCATIONS as CLI_COLL,
} from '../components/format';

let pass = 0, fail = 0;
const check = (name: string, fn: () => void | Promise<void>) =>
  Promise.resolve().then(fn)
    .then(() => { pass++; console.log(`PASS ${name}`); })
    .catch((e) => { fail++; console.log(`FAIL ${name}: ${e.message}`); });
const src = (p: string) => readFileSync(p, 'utf8');

const rows: unknown[][] = [];
const fakeDb = {
  prepare: () => ({
    run: async (...args: unknown[]) => { rows.push(args); },
    get: async () => undefined,
    all: async () => [],
  }),
} as never;

async function main() {
  // ---- (1) privacy: strip function ----
  await check('strip drops reference/ref/name/phone/email keys', () => {
    const out = stripEventParams({
      location: 'confirmation', lang: 'fr', reference: 'CTR-ABCDEF0123456789',
      ref: 'CTR-ABCDEF0123456789', name: 'Guest', fullName: 'Guest Name',
      phone: '+212600000000', email: 'guest@example.com',
    });
    assert.deepEqual(out, { location: 'confirmation', lang: 'fr' });
  });
  await check('strip catches key variants (booking_reference, full-name, guestName)', () => {
    const out = stripEventParams({
      booking_reference: 'x', 'full-name': 'x', guestName: 'x',
      reservationReference: 'x', phone_number: 'x', emailAddress: 'x',
      unit: 'centrico-3',
    });
    assert.deepEqual(out, { unit: 'centrico-3' });
  });
  await check('strip drops CTR- reference / email VALUES under any key', () => {
    const out = stripEventParams({
      note: 'see CTR-0123456789ABCDEF please', contact: 'a@b.example',
      total_mad: 1470, check_in: '2027-08-01', guests: 2,
    });
    assert.deepEqual(out, { total_mad: 1470, check_in: '2027-08-01', guests: 2 });
  });
  await check('strip recurses into nested objects, keeps safe params', () => {
    const out = stripEventParams({
      unit: 'centrico-3', meta: { reference: 'CTR-0123456789ABCDEF', step: 1 },
    });
    assert.deepEqual(out, { unit: 'centrico-3', meta: { step: 1 } });
  });
  await check('strip tolerates empty/undefined params', () => {
    assert.deepEqual(stripEventParams(), {});
    assert.deepEqual(stripEventParams({}), {});
  });

  // ---- (1) privacy: source scan of owned files ----
  await check('ReservationViews: no reference in any eventParams (B-12)', () => {
    const s = src('components/views/ReservationViews.tsx');
    assert.ok(!/eventParams=\{\{[^}]*reference/.test(s), 'reference in eventParams');
    assert.ok(!/eventParams=\{\{[^}]*\bref\b/.test(s), 'ref in eventParams');
    assert.ok(s.includes("eventParams={{ location: 'confirmation', lang }}"));
    // The one remaining `reference: ref` is the guest-initiated
    // WhatsApp message body, not an analytics payload — keep exactly 1.
    assert.equal((s.match(/reference: ref/g) || []).length, 1);
  });
  await check('owned files: no PII keys in event payloads', () => {
    for (const f of [
      'components/views/ReservationViews.tsx', 'components/Collection.tsx',
      'components/TrackLink.tsx', 'components/Analytics.tsx',
    ]) {
      const s = src(f);
      assert.ok(!/(eventParams|track\w*)\([^)]*\b(phone|email|fullName)\s*:/.test(s), f);
    }
  });
  await check('pushEvent + trackFirstPartyEvent + TrackLink all strip', () => {
    const fmt = src('components/format.tsx');
    assert.match(fmt, /const payload = stripEventParams\(/);
    assert.match(fmt, /params = stripEventParams\(params\)/);
    assert.match(src('components/TrackLink.tsx'),
      /trackFirstPartyEvent\(event, stripEventParams\(eventParams\)\)/);
  });
  await check('consent mode gate (denied default, grant only on accept)', () => {
    const fmt = src('components/format.tsx');
    assert.match(fmt, /if \(typeof w\.gtag === 'function'\) w\.gtag\('event'/);
    const ana = src('components/Analytics.tsx');
    assert.match(ana, /centrico-consent=\(granted\|denied\)/);
    assert.match(ana, /'consent', 'default'/);
    assert.match(ana, /updateConsent\(v\)/);
  });

  // ---- (2) allowlist + server-only ----
  await check('new funnel events allowlisted', () => {
    for (const ev of ['availability_result', 'form_validation_error',
      'cta_click', 'collection_card_click']) {
      assert.ok((EVENT_ALLOWLIST as readonly string[]).includes(ev), ev);
    }
  });
  await check('server-only events unchanged and unforgeable via beacon', async () => {
    assert.deepEqual([...SERVER_ONLY_EVENTS],
      ['availability_search', 'booking_request', 'payment_start']);
    rows.length = 0;
    for (const ev of SERVER_ONLY_EVENTS) {
      assert.equal(await recordEvent(ev, 'centrico-3', 'fr', fakeDb), false, ev);
    }
    assert.equal(rows.length, 0);
    assert.equal(await recordEvent('booking_request', 'centrico-3', 'fr',
      fakeDb, { trusted: true }), true);
    assert.equal(rows.length, 1);
  });
  await check('unknown event still rejected', async () => {
    assert.equal(await recordEvent('guest_email_harvest', '', 'fr', fakeDb), false);
  });

  // ---- (3) category sanitisation ----
  await check('client/server category enums identical', () => {
    assert.deepEqual([...CLI_AVAIL], [...SRV_AVAIL]);
    assert.deepEqual([...CLI_FORM], [...SRV_FORM]);
    assert.deepEqual([...CLI_CTA], [...SRV_CTA]);
    assert.deepEqual([...CLI_COLL], [...SRV_COLL]);
  });
  await check('sanitizeEventLocation: enum events accept only enum codes', () => {
    assert.equal(sanitizeEventLocation('availability_result', 'available'), 'available');
    assert.equal(sanitizeEventLocation('availability_result', 'unavailable'), 'unavailable');
    assert.equal(sanitizeEventLocation('form_validation_error', 'invalid_phone'), 'invalid_phone');
    assert.equal(sanitizeEventLocation('cta_click', 'booking_panel'), 'booking_panel');
    assert.equal(sanitizeEventLocation('cta_click', 'sticky_bar'), 'sticky_bar');
    assert.equal(sanitizeEventLocation('collection_card_click', 'collection_media'), 'collection_media');
    // Free text / PII-shaped / cross-event codes are dropped, not stored.
    assert.equal(sanitizeEventLocation('availability_result', 'guest@example.com'), '');
    assert.equal(sanitizeEventLocation('form_validation_error', '+212600000000'), '');
    assert.equal(sanitizeEventLocation('cta_click', 'CTR-0123456789ABCDEF'), '');
    assert.equal(sanitizeEventLocation('cta_click', 'available'), '');
    assert.equal(sanitizeEventLocation('availability_result', ''), '');
    assert.equal(sanitizeEventLocation('availability_result', undefined), '');
  });
  await check('sanitizeEventLocation: legacy events keep shape check', () => {
    assert.equal(sanitizeEventLocation('whatsapp_click', 'assistant_card'), 'assistant_card');
    assert.equal(sanitizeEventLocation('whatsapp_click', 'landing_centrico-1'), 'landing_centrico-1');
    assert.equal(sanitizeEventLocation('whatsapp_click', 'bad location!'), '');
  });
  await check('recordEvent stores category in location, drops junk category', async () => {
    rows.length = 0;
    assert.equal(await recordEvent('availability_result', 'centrico-3', 'fr',
      fakeDb, { location: 'unavailable' }), true);
    assert.deepEqual(rows[0].slice(0, 4),
      ['availability_result', 'centrico-3', 'fr', 'unavailable']);
    assert.equal(await recordEvent('form_validation_error', 'centrico-3', 'ar',
      fakeDb, { location: 'invalid_email' }), true);
    assert.equal(rows[1][3], 'invalid_email');
    assert.equal(await recordEvent('cta_click', '<script>', 'fr',
      fakeDb, { location: 'not_a_location' }), true);
    assert.equal(rows[2][1], ''); // junk slug dropped
    assert.equal(rows[2][3], ''); // junk category dropped
  });
  await check('EVENT_CATEGORY_ALLOWLIST covers exactly the 4 new events', () => {
    assert.deepEqual(Object.keys(EVENT_CATEGORY_ALLOWLIST).sort(), [
      'availability_result', 'collection_card_click',
      'cta_click', 'form_validation_error',
    ]);
  });
  await check('events route: category field, strict schema, no PII fields', () => {
    const s = src('app/api/events/route.ts');
    assert.match(s, /category: z\.string\(\)\.max\(60\)\.optional\(\)/);
    assert.match(s, /location: p\.data\.category \|\| p\.data\.location/);
    assert.match(s, /\}\)\.strict\(\)/);
    assert.ok(!/\b(reference|phone|email|name): z\./.test(s));
  });

  // ---- (4) wiring: collection + data-cta delegation + helpers ----
  await check('Collection tracks media/title/request distinctly', () => {
    const s = src('components/Collection.tsx');
    for (const loc of ['collection_media', 'collection_title', 'collection_request']) {
      assert.ok(s.includes(`trackCollectionCardClick('${loc}'`), loc);
    }
  });
  await check('Analytics installs [data-cta] delegation, consent-independent', () => {
    const s = src('components/Analytics.tsx');
    assert.match(s, /closest\?\.\('\[data-cta\]'\)/);
    assert.match(s, /useEffect\(\(\) => installCtaDelegation\(lang\), \[lang\]\)/);
    assert.match(s, /export \{ trackCtaClick \}/);
    assert.match(s, /data-cta-unit/);
  });
  await check('Lane B helpers exported from format.tsx', () => {
    const s = src('components/format.tsx');
    for (const fn of ['trackAvailabilityResult', 'trackFormValidationError',
      'trackCtaClick', 'trackCollectionCardClick', 'stripEventParams']) {
      assert.ok(s.includes(`export function ${fn}(`), fn);
    }
  });

  console.log(`phase24-analytics: ${pass} pass, ${fail} fail`);
  if (fail) process.exit(1);
}
void main();
