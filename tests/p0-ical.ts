// P0 lane 3: iCal parser/export unit tests with synthetic .ics fixtures
// (no real Booking/Airbnb feeds — sync is NOT connected), plus the admin
// reservation workflow transitions + audit-history rows behind the new UI
// actions. Run: npx tsx tests/p0-ical.ts  (fresh temp DB, seeded)
import { execSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

process.env.DATABASE_PATH = join(mkdtempSync(join(tmpdir(), 'centrico-p0-')), 'test.db');
process.env.ADMIN_EMAIL = 'admin@test.local';
process.env.ADMIN_PASSWORD = 'test-password-123';

let pass = 0, fail = 0;
function check(name: string, cond: boolean, detail = '') {
  if (cond) { pass++; console.log(`PASS  ${name}`); }
  else { fail++; console.log(`FAIL  ${name} ${detail}`); }
}
const cal = (...events: string[]) =>
  ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//synthetic//test//EN',
   ...events, 'END:VCALENDAR'].join('\r\n');
const ev = (...lines: string[]) => ['BEGIN:VEVENT', ...lines, 'END:VEVENT'].join('\r\n');

async function main() {
  const { parseIcal, exportUnitIcal } = await import('../lib/ical');

  // 1. Plain DATE event (Airbnb shape)
  let evs = parseIcal(cal(ev('UID:a1', 'DTSTART;VALUE=DATE:20270310',
    'DTEND;VALUE=DATE:20270312', 'SUMMARY:Reserved')));
  check('date event', evs.length === 1 && evs[0].start === '2027-03-10' && evs[0].end === '2027-03-12');

  // 2. Folded lines (CRLF + space, LF + tab) and escaped summary text
  evs = parseIcal(cal(ev('UID:folded-uid-1234567890\r\n abcdef',
    'DTSTART;VALUE=DATE:20270310', 'DTEND;VALUE=DATE:20270311',
    'SUMMARY:Guest\\, John\\; VIP\\nsecond line')) +
    '\nBEGIN:VEVENT\nUID:lf1\nDTSTART;VALUE=DATE:20270401\n\t\nDTEND;VALUE=DATE:20270402\nEND:VEVENT');
  check('folded UID rejoined', evs.some((e) => e.uid === 'folded-uid-1234567890abcdef'),
    JSON.stringify(evs));
  check('summary unescaped', evs[0]?.summary === 'Guest, John; VIP second line', evs[0]?.summary);

  // 3. DATETIME floating + TZID=Africa/Casablanca: literal local date
  evs = parseIcal(cal(
    ev('UID:float', 'DTSTART:20270310T150000', 'DTEND:20270312T110000'),
    ev('UID:tzid', 'DTSTART;TZID=Africa/Casablanca:20270310T150000',
       'DTEND;TZID=Africa/Casablanca:20270312T110000')));
  check('floating/TZID Casablanca dates', evs.length === 2 &&
    evs.every((e) => e.start === '2027-03-10' && e.end === '2027-03-12'), JSON.stringify(evs));

  // 4. UTC values convert to Casablanca date (UTC+1 outside Ramadan):
  //    23:30Z in July 2026 = 00:30 next day local. (Ramadan = UTC+0; tzdata
  //    only projects Morocco transitions through 2026, hence the 2026 date.)
  evs = parseIcal(cal(ev('UID:utc', 'DTSTART:20260710T233000Z', 'DTEND:20260712T100000Z')));
  check('UTC -> Casablanca date', evs[0]?.start === '2026-07-11' && evs[0]?.end === '2026-07-12',
    JSON.stringify(evs));

  // 5. Foreign TZID converts through the zone (New York EDT = UTC-4 in July)
  evs = parseIcal(cal(ev('UID:ny', 'DTSTART;TZID=America/New_York:20270710T200000',
    'DTEND;TZID=America/New_York:20270712T110000')));
  check('foreign TZID -> Casablanca date', evs[0]?.start === '2027-07-11' && evs[0]?.end === '2027-07-12',
    JSON.stringify(evs));

  // 6. STATUS:CANCELLED and TRANSP:TRANSPARENT never block
  evs = parseIcal(cal(
    ev('UID:cancelled', 'DTSTART;VALUE=DATE:20270310', 'DTEND;VALUE=DATE:20270312', 'STATUS:CANCELLED'),
    ev('UID:free', 'DTSTART;VALUE=DATE:20270310', 'DTEND;VALUE=DATE:20270312', 'TRANSP:TRANSPARENT'),
    ev('UID:kept', 'DTSTART;VALUE=DATE:20270310', 'DTEND;VALUE=DATE:20270312', 'STATUS:CONFIRMED')));
  check('cancelled/transparent dropped', evs.length === 1 && evs[0].uid === 'kept');

  // 7. Duplicate UID: highest SEQUENCE wins; later CANCELLED copy removes block
  evs = parseIcal(cal(
    ev('UID:dup', 'SEQUENCE:1', 'DTSTART;VALUE=DATE:20270310', 'DTEND;VALUE=DATE:20270312'),
    ev('UID:dup', 'SEQUENCE:2', 'DTSTART;VALUE=DATE:20270311', 'DTEND;VALUE=DATE:20270313'),
    ev('UID:dup2', 'SEQUENCE:1', 'DTSTART;VALUE=DATE:20270401', 'DTEND;VALUE=DATE:20270402'),
    ev('UID:dup2', 'SEQUENCE:3', 'DTSTART;VALUE=DATE:20270401', 'DTEND;VALUE=DATE:20270402',
       'STATUS:CANCELLED')));
  check('duplicate UID sequence wins', evs.length === 1 && evs[0].start === '2027-03-11',
    JSON.stringify(evs));

  // 8. Missing DTEND: DATE defaults to 1 night; DURATION honoured
  evs = parseIcal(cal(
    ev('UID:nodtend', 'DTSTART;VALUE=DATE:20270310'),
    ev('UID:dur', 'DTSTART;VALUE=DATE:20270401', 'DURATION:P3D'),
    ev('UID:sameday', 'DTSTART:20270501T140000', 'DTEND:20270501T160000')));
  check('missing DTEND = 1 night', evs.find((e) => e.uid === 'nodtend')?.end === '2027-03-11');
  check('DURATION:P3D', evs.find((e) => e.uid === 'dur')?.end === '2027-04-04');
  check('same-day timed event blocks night', evs.find((e) => e.uid === 'sameday')?.end === '2027-05-02');

  // 9. Invalid dates / missing UID / VALARM props never leak in
  evs = parseIcal(cal(
    ev('UID:bad', 'DTSTART;VALUE=DATE:20270230', 'DTEND;VALUE=DATE:20270302'),
    ev('DTSTART;VALUE=DATE:20270310', 'DTEND;VALUE=DATE:20270312'),
    ev('UID:alarm', 'DTSTART;VALUE=DATE:20270601', 'DTEND;VALUE=DATE:20270602',
       'BEGIN:VALARM', 'TRIGGER:-PT15M', 'SUMMARY:Alarm summary', 'END:VALARM',
       'SUMMARY:Real summary')));
  check('invalid/no-UID dropped, VALARM isolated',
    evs.length === 1 && evs[0].uid === 'alarm' && evs[0].summary === 'Real summary',
    JSON.stringify(evs));

  // 10. RRULE: weekly COUNT + EXDATE; daily UNTIL; unbounded/unsupported = base only
  evs = parseIcal(cal(ev('UID:weekly', 'DTSTART;VALUE=DATE:20270301', 'DTEND;VALUE=DATE:20270303',
    'RRULE:FREQ=WEEKLY;COUNT=4', 'EXDATE;VALUE=DATE:20270315')));
  check('RRULE weekly+EXDATE', evs.length === 3 &&
    evs.map((e) => e.start).join() === '2027-03-01,2027-03-08,2027-03-22' &&
    evs.every((e) => e.end > e.start), JSON.stringify(evs));
  evs = parseIcal(cal(ev('UID:daily', 'DTSTART;VALUE=DATE:20270301', 'DTEND;VALUE=DATE:20270302',
    'RRULE:FREQ=DAILY;INTERVAL=2;UNTIL=20270307')));
  check('RRULE daily interval/until', evs.map((e) => e.start).join() ===
    '2027-03-01,2027-03-03,2027-03-05,2027-03-07', JSON.stringify(evs));
  evs = parseIcal(cal(
    ev('UID:unbounded', 'DTSTART;VALUE=DATE:20270301', 'DTEND;VALUE=DATE:20270302', 'RRULE:FREQ=WEEKLY'),
    ev('UID:yearly', 'DTSTART;VALUE=DATE:20270301', 'DTEND;VALUE=DATE:20270302',
       'RRULE:FREQ=YEARLY;COUNT=5')));
  check('unbounded/unsupported RRULE = base only', evs.length === 2, JSON.stringify(evs));
  evs = parseIcal(cal(ev('UID:byday', 'DTSTART;VALUE=DATE:20270301', 'DTEND;VALUE=DATE:20270302',
    'RRULE:FREQ=WEEKLY;BYDAY=MO,WE;COUNT=4'))); // 2027-03-01 is a Monday
  check('RRULE weekly BYDAY', evs.map((e) => e.start).join() ===
    '2027-03-01,2027-03-03,2027-03-08,2027-03-10', JSON.stringify(evs));

  // 11. RECURRENCE-ID override cancels one occurrence, moves another
  evs = parseIcal(cal(
    ev('UID:series', 'DTSTART;VALUE=DATE:20270301', 'DTEND;VALUE=DATE:20270302',
       'RRULE:FREQ=WEEKLY;COUNT=3'),
    ev('UID:series', 'RECURRENCE-ID;VALUE=DATE:20270308', 'DTSTART;VALUE=DATE:20270308',
       'DTEND;VALUE=DATE:20270309', 'STATUS:CANCELLED'),
    ev('UID:series', 'RECURRENCE-ID;VALUE=DATE:20270315', 'DTSTART;VALUE=DATE:20270316',
       'DTEND;VALUE=DATE:20270317')));
  check('RECURRENCE-ID override', evs.map((e) => e.start).join() === '2027-03-01,2027-03-16',
    JSON.stringify(evs));

  // 12. Export feed: seeded DB, confirmed + awaiting-payment exported as
  // all-day DATE events that round-trip through our own parser; pending not.
  execSync('npx tsx scripts/seed.ts', { stdio: 'pipe', env: process.env });
  const { getDb } = await import('../lib/db');
  const { createBookingRequest, decideReservation, recordPayment, reservationDetail } =
    await import('../lib/booking');
  const db = getDb();
  const mk = (unitSlug: string, phone: string) => createBookingRequest({
    unitSlug, checkIn: '2027-09-10', checkOut: '2027-09-12', adults: 2, children: 0,
    fullName: 'P0 Guest', phone, email: 'p0@test.local' });
  const rConfirmed = await mk('centrico-1', '+212600000101');
  await decideReservation(rConfirmed.reference, 'approve', 'admin@test.local');
  const rAwaiting = await mk('centrico-1', '+212600000102').catch(() => null);
  // centrico-1 same dates now conflict; use another unit for awaiting/pending
  const rAwait = await createBookingRequest({ unitSlug: 'centrico-2',
    checkIn: '2027-09-10', checkOut: '2027-09-12', adults: 2, children: 0,
    fullName: 'P0 Guest', phone: '+212600000103', email: 'p0@test.local' });
  await decideReservation(rAwait.reference, 'awaiting_payment', 'admin@test.local');
  const token2 = ((await db.prepare(
    "SELECT ical_export_token t FROM accommodation_units WHERE slug='centrico-2'").get()) as any).t;
  const ics2 = await exportUnitIcal(token2);
  check('export includes AWAITING_PAYMENT hold', !!ics2 && ics2.includes(rAwait.reference));
  const round = parseIcal(ics2 ?? '');
  check('export round-trips as DATE event', round.length === 1 &&
    round[0].start === '2027-09-10' && round[0].end === '2027-09-12', JSON.stringify(round));
  check('export is VCALENDAR with CRLF', !!ics2 && ics2.includes('BEGIN:VCALENDAR') &&
    ics2.includes('\r\n'));
  void rAwaiting;

  // 13. Admin workflow transitions behind the new UI actions + history rows
  await decideReservation(rAwait.reference, 'back_to_pending', 'admin@test.local');
  await decideReservation(rAwait.reference, 'awaiting_payment', 'admin@test.local');
  await decideReservation(rAwait.reference, 'approve', 'admin@test.local');
  await recordPayment(rAwait.reference,
    { kind: 'payment', amountMad: 500, method: 'cash', note: 'p0' }, 'admin@test.local');
  let detail = await reservationDetail(rAwait.reference);
  const notes = detail!.history.map((h: any) => `${h.from_status}->${h.to_status}:${h.note}`);
  check('history: awaiting/back/approve recorded',
    notes.some((n: string) => n.includes('->AWAITING_PAYMENT')) &&
    notes.some((n: string) => n.includes('AWAITING_PAYMENT->PENDING_ADMIN_CONFIRMATION')) &&
    notes.some((n: string) => n.includes('->CONFIRMED')), notes.join(' | '));
  check('history: payment recorded in timeline',
    notes.some((n: string) => n.includes('Paiement reçu : 500 MAD')), notes.join(' | '));
  await decideReservation(rAwait.reference, 'no_show', 'admin@test.local', 'absent');
  detail = await reservationDetail(rAwait.reference);
  check('no_show from CONFIRMED + history',
    detail!.reservation.status === 'NO_SHOW' &&
    detail!.history.some((h: any) => h.to_status === 'NO_SHOW' && h.note.includes('absent')));
  let invalid = false;
  try { await decideReservation(rAwait.reference, 'cancel', 'admin@test.local'); }
  catch (e: any) { invalid = e.code === 'INVALID_TRANSITION'; }
  check('terminal NO_SHOW rejects further actions', invalid);

  console.log(`\n${pass} passed, ${fail} failed`);
  if (fail) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
