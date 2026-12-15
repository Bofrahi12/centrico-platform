// Senior audit lane A (booking/date/forms) regression tests, 2026-12-13.
// Usage: npx tsx tests/senior-audit-lane-a.ts  (fresh temp DB, like tests/run.ts)
import { execSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

process.env.DATABASE_PATH = join(mkdtempSync(join(tmpdir(), 'centrico-lane-a-')), 'test.db');
process.env.ADMIN_EMAIL = 'admin@test.local';
process.env.ADMIN_PASSWORD = 'test-admin-password-123';
delete process.env.SMTP_PASSWORD;

let pass = 0, fail = 0;
const results: string[] = [];
function check(name: string, cond: boolean, detail = '') {
  if (cond) { pass++; results.push(`PASS  ${name}`); }
  else { fail++; results.push(`FAIL  ${name} ${detail}`); }
}
async function throwsCode(fn: () => Promise<unknown>, code: string): Promise<boolean> {
  try { await fn(); return false; } catch (e: any) { return e.code === code; }
}

async function main() {
  execSync('npx tsx scripts/seed.ts', { stdio: 'pipe', env: process.env });
  const { getDb } = await import('../lib/db');
  const B = await import('../lib/booking');
  const I = await import('../lib/i18n/index');
  const db = getDb();

  // ---- confirmation reference parsing (the 6-vs-16 hex bug) ----
  check('ref: current 16-hex accepted + normalized',
    B.parseBookingReference('ctr-0123456789abcdef') === 'CTR-0123456789ABCDEF');
  check('ref: legacy 6-hex still accepted',
    B.parseBookingReference('CTR-AB12CD') === 'CTR-AB12CD');
  check('ref: garbage / wrong lengths rejected',
    B.parseBookingReference('CTR-XYZ') === null &&
    B.parseBookingReference('CTR-0123456789ABCDE') === null &&
    B.parseBookingReference('') === null && B.parseBookingReference(undefined) === null);

  // ---- intl date formatting, 4 languages + impossible-date guard ----
  check('formatDateLang fr/ar/en/es 2027-01-12',
    I.formatDateLang('fr', '2027-01-12') === 'mar. 12 janv. 2027' &&
    I.formatDateLang('ar', '2027-01-12') === 'الثلاثاء، 12 يناير 2027' &&
    I.formatDateLang('en', '2027-01-12') === 'Tue, 12 Jan 2027' &&
    I.formatDateLang('es', '2027-01-12') === 'mar, 12 ene 2027',
    [I.formatDateLang('fr', '2027-01-12'), I.formatDateLang('ar', '2027-01-12'),
     I.formatDateLang('en', '2027-01-12'), I.formatDateLang('es', '2027-01-12')].join(' | '));
  check('formatDateLang: 2027-02-31 not rolled over to 3 Mar',
    I.formatDateLang('fr', '2027-02-31') === '2027-02-31' &&
    I.formatDateLang('en', '2027-13-01') === '2027-13-01');

  // ---- booking payload -> DB record -> admin notification ----
  const r1 = await B.createBookingRequest({
    unitSlug: 'centrico-5', checkIn: '2027-03-10', checkOut: '2027-03-12',
    adults: 2, children: 1, fullName: 'Lane A Guest', phone: '+212600000101',
    email: 'guest@test.local', consent: true, lang: 'es',
  });
  const row = await db.prepare(
    `SELECT r.*, u.slug AS unit_slug, p.slug AS property_slug, g.full_name, g.phone, g.email
     FROM reservations r JOIN accommodation_units u ON u.id = r.unit_id
     JOIN properties p ON p.id = u.property_id JOIN guests g ON g.id = r.guest_id
     WHERE r.reference = ?`).get(r1.reference) as any;
  check('booking: identifiers/dates/guests/lang/consent persisted, PENDING + pay-on-arrival',
    row.unit_slug === 'centrico-5' && row.property_slug === 'centrico-2' &&
    row.check_in === '2027-03-10' && row.check_out === '2027-03-12' &&
    row.adults === 2 && row.children === 1 && row.nights === 2 &&
    row.lang === 'es' && !!row.consent_at &&
    row.status === 'PENDING_ADMIN_CONFIRMATION' && row.booking_mode === 'request' &&
    row.payment_status === 'unpaid');
  const notifs = await db.prepare(
    'SELECT channel, status, event, recipient, subject, body FROM notification_logs WHERE reservation_id = ? ORDER BY id')
    .all(row.id) as any[];
  const adminNotif = notifs.find((n) => n.channel === 'admin_dashboard');
  const guestEmail = notifs.find((n) => n.channel === 'email' && n.recipient === 'guest@test.local');
  check('notify: admin dashboard alert sent with unit/dates/guests/phone',
    adminNotif?.status === 'sent' && adminNotif?.event === 'new_request' &&
    adminNotif.body.includes('2027-03-10') && adminNotif.body.includes('3 voyageurs') &&
    adminNotif.body.includes('+212600000101'), JSON.stringify(adminNotif));
  check('notify: guest email honestly logged_only while SMTP unconfigured',
    guestEmail?.status === 'logged_only' && guestEmail?.recipient === 'guest@test.local',
    JSON.stringify(guestEmail));
  const pub = await B.getPublicReservationByReference(r1.reference);
  check('confirmation lookup by 16-hex reference returns unit/dates/guests, no PII',
    pub?.unitSlug === 'centrico-5' && pub?.checkIn === '2027-03-10' &&
    pub?.guests === 3 && !('phone' in (pub as any)) && !('email' in (pub as any)));

  // ---- availability vs pending hold / confirmed / block / external ----
  const availOf = async (slug: string, ci: string, co: string, guests = 2) =>
    (await B.searchAvailability(ci, co, guests)).find((r) => r.unit.slug === slug)?.available;
  check('availability: unexpired pending hold blocks its dates',
    await availOf('centrico-5', '2027-03-11', '2027-03-13') === false);
  check('availability: checkout day is free for the next guest (exclusive)',
    await availOf('centrico-5', '2027-03-12', '2027-03-14') === true);
  await B.decideReservation(r1.reference, 'approve', 'admin@test.local');
  check('availability: confirmed reservation blocks, adjacent stay still free',
    await availOf('centrico-5', '2027-03-10', '2027-03-12') === false &&
    await availOf('centrico-5', '2027-03-12', '2027-03-13') === true);
  const unit7 = await B.getUnitBySlug('centrico-7');
  await db.prepare(
    "INSERT INTO availability_blocks(unit_id, start_date, end_date, reason) VALUES(?,?,?,?)")
    .run(unit7!.id, '2027-04-01', '2027-04-05', 'maintenance');
  await db.prepare(
    "INSERT INTO external_reservations(unit_id, channel, external_uid, check_in, check_out) VALUES(?,?,?,?,?)")
    .run(unit7!.id, 'airbnb', 'lane-a-test-1', '2027-04-10', '2027-04-12');
  check('availability: admin block + external reservation block their dates',
    await availOf('centrico-7', '2027-04-03', '2027-04-06') === false &&
    await availOf('centrico-7', '2027-04-11', '2027-04-13') === false &&
    await availOf('centrico-7', '2027-04-05', '2027-04-10') === true);
  check('booking: overlapping a block is rejected UNAVAILABLE',
    await throwsCode(() => B.createBookingRequest({
      unitSlug: 'centrico-7', checkIn: '2027-04-02', checkOut: '2027-04-04',
      adults: 1, children: 0, fullName: 'Blocked Guest', phone: '+212600000102',
    }), 'UNAVAILABLE'));

  // ---- capacity + min-stay enforcement ----
  check('capacity: 4 guests into a 3-guest unit rejected CAPACITY',
    await throwsCode(() => B.createBookingRequest({
      unitSlug: 'centrico-5', checkIn: '2027-05-10', checkOut: '2027-05-12',
      adults: 3, children: 1, fullName: 'Too Many', phone: '+212600000103',
    }), 'CAPACITY'));
  check('capacity: search filters out units below the guest count',
    (await B.searchAvailability('2027-05-10', '2027-05-12', 5))
      .every((r) => r.unit.capacity >= 5) &&
    (await B.searchAvailability('2027-05-10', '2027-05-12', 6)).length === 0);
  await db.prepare("UPDATE accommodation_units SET min_stay = 3 WHERE slug = 'centrico-9'").run();
  check('min-stay: 2-night request under a 3-night minimum rejected MIN_STAY',
    await throwsCode(() => B.createBookingRequest({
      unitSlug: 'centrico-9', checkIn: '2027-05-10', checkOut: '2027-05-12',
      adults: 1, children: 0, fullName: 'Short Stay', phone: '+212600000104',
    }), 'MIN_STAY'));
  check('min-stay: search marks the unit unavailable under the minimum',
    await availOf('centrico-9', '2027-05-10', '2027-05-12', 1) === false &&
    await availOf('centrico-9', '2027-05-10', '2027-05-13', 1) === true);

  // ---- WhatsApp deep link carries unit/dates/guests, localized ----
  const waMsg = I.bookingWhatsappMessageLang('ar', {
    unitName: 'Centrico 5', checkIn: '2027-03-10', checkOut: '2027-03-12', guests: 3 });
  check('whatsapp: AR message carries unit, localized dates, guests',
    waMsg.includes('Centrico 5') && waMsg.includes('10 مارس 2027') && waMsg.includes('3'),
    waMsg);

  console.log(results.join('\n'));
  console.log(`\n${pass} passed, ${fail} failed`);
  if (fail) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
