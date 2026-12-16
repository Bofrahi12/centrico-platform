// Phase 8 (2026-12-16): availability speed + conversion guards.
// Source-level assertions (no DB): parallel batch, no availability
// caching, expire-sweep throttling safety, unitSlug narrowing, GA4
// event names present, manual-confirmation copy intact.
import { readFileSync } from 'node:fs';
const read = (p: string) => readFileSync(p, 'utf8');
let pass = 0, fail = 0;
const ok = (name: string, cond: boolean) => {
  if (cond) { pass++; } else { fail++; console.error('FAIL', name); }
};
const booking = read('lib/booking.ts');
const route = read('app/api/availability/route.ts');
const form = read('components/ReservationForm.tsx');
const format = read('components/format.tsx');

ok('availability one parallel batch', booking.includes('Promise.all([') &&
  booking.includes('listUnits(),') && booking.includes('ACTIVE'));
ok('expire sweep throttled non-blocking in search',
  booking.includes('lastExpireSweepMs') && booking.includes('void expirePendingReservations'));
ok('expired holds ignored in conflict logic',
  booking.includes('r.hold_expires_at && r.hold_expires_at > now'));
ok('booking creation still sweeps synchronously',
  /createBookingRequest[\s\S]{0,200}await expirePendingReservations\(\)/.test(booking));
ok('no availability cache store', !booking.includes('availabilityCache') &&
  !route.includes('Cache-Control'));
ok('photos parallel with search', route.includes('Promise.all([') &&
  route.includes('photoRows'));
ok('unitSlug narrowing wired', route.includes('parsed.data.unitSlug') &&
  form.includes('track: false, unitSlug'));
ok('conflicts sanitized', route.includes('MESSAGES.conflict[lang]'));
ok('GA4 whatsapp_click', read('components/Chrome.tsx').includes('whatsapp_click'));
ok('GA4 unit_view (apartment_view)', read('components/views/ApartmentView.tsx').includes('unit_view'));
ok('GA4 booking_form_start deduped', form.includes('booking_form_start') &&
  form.includes('formStarted.current'));
ok('GA4 booking_request (submit) no PII params',
  form.includes("pushEvent('booking_request'") &&
  !/pushEvent\('booking_request'[\s\S]{0,300}(fullName|phone|email)/.test(form));
ok('consent gate: gtag only post-consent', format.includes('typeof w.gtag'));
ok('no instant confirmation claim in form',
  !/confirmed immediately|confirmation immédiate/i.test(form));
console.log(`phase8: ${pass}/${pass + fail}`);
if (fail) process.exit(1);
