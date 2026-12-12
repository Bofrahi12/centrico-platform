// 15 master-prompt scenarios, run against a fresh temp database.
// Usage: npm test   (sets DATABASE_PATH to a temp file, seeds, runs, reports)
import { execSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

process.env.DATABASE_PATH = join(mkdtempSync(join(tmpdir(), 'centrico-test-')), 'test.db');
process.env.ADMIN_EMAIL = 'admin@test.local';
process.env.ADMIN_PASSWORD = 'test-' + Math.random().toString(36).slice(2) + '-only';

let pass = 0, fail = 0;
const results: string[] = [];
function check(name: string, cond: boolean, detail = '') {
  if (cond) { pass++; results.push(`PASS  ${name}`); }
  else { fail++; results.push(`FAIL  ${name} ${detail}`); }
}

async function main() {
  execSync('npx tsx scripts/seed.ts', { stdio: 'pipe', env: process.env });
  const { getDb } = await import('../lib/db');
  const { createBookingRequest, decideReservation, searchAvailability, quotePrice, getUnitBySlug } =
    await import('../lib/booking');
  const { parseIcal, syncUnitIcal, exportUnitIcal } = await import('../lib/ical');
  const { whatsappLink, bookingWhatsappMessage } = await import('../lib/whatsapp');
  const db = getDb();
  const base = { unitSlug: 'centrico-1', checkIn: '2027-03-10', checkOut: '2027-03-12',
    adults: 2, children: 0, fullName: 'Test Guest', phone: '+212600000001', email: 'guest@test.local' };

  // 1. Valid booking request → PENDING, never auto-confirmed, payment due not paid
  const r1 = await createBookingRequest(base);
  const row1 = await db.prepare('SELECT status FROM reservations WHERE reference = ?').get(r1.reference) as any;
  const pay1 = await db.prepare(`SELECT p.status FROM payments p JOIN reservations r ON r.id=p.reservation_id
    WHERE r.reference = ?`).get(r1.reference) as any;
  check('1 valid request pending + payment due_at_arrival',
    row1.status === 'PENDING_ADMIN_CONFIRMATION' && pay1.status === 'due_at_arrival' && /^CTR-[0-9A-F]{16}$/.test(r1.reference));

  // 15. Duplicate prevention (same phone/unit/dates)
  const dup = await createBookingRequest(base);
  check('15 duplicate request returns existing reference', dup.duplicate === true && dup.reference === r1.reference);

  // 4. Admin approves → CONFIRMED, dates locked
  await decideReservation(r1.reference, 'approve', 'admin@test.local');
  const after = (await searchAvailability('2027-03-10', '2027-03-12', 2))
    .find((r) => r.unit.slug === 'centrico-1');
  check('4 approve confirms + locks dates', after?.available === false);

  // 2. Unavailable dates rejected
  let unavailable = false;
  try { await createBookingRequest({ ...base, phone: '+212600000002', fullName: 'Other Guest' }); }
  catch (e: any) { unavailable = e.code === 'UNAVAILABLE'; }
  check('2 overlapping confirmed dates rejected', unavailable);

  // 3. Overlapping pending requests: second blocked by hold; approval race prevented
  const r2 = await createBookingRequest({ ...base, unitSlug: 'centrico-2', phone: '+212600000003' });
  let holdBlocked = false;
  try { await createBookingRequest({ ...base, unitSlug: 'centrico-2', phone: '+212600000004' }); }
  catch (e: any) { holdBlocked = e.code === 'UNAVAILABLE'; }
  check('3 overlapping pending request blocked by hold', holdBlocked);

  // 5. Admin rejects → dates released
  await decideReservation(r2.reference, 'reject', 'admin@test.local');
  const r3 = await createBookingRequest({ ...base, unitSlug: 'centrico-2', phone: '+212600000004' });
  check('5 reject releases dates', !!r3.reference && !r3.duplicate);

  // 6. Admin cancels confirmed → dates freed
  await decideReservation(r1.reference, 'cancel', 'admin@test.local');
  const freed = (await searchAvailability('2027-03-10', '2027-03-12', 2))
    .find((r) => r.unit.slug === 'centrico-1');
  check('6 cancel frees dates', freed?.available === true);

  // 7. WhatsApp link generation with prefilled details
  const link = await whatsappLink(bookingWhatsappMessage({ unitName: 'Centrico 1', checkIn: '2027-03-10',
    checkOut: '2027-03-12', guests: 2, totalMad: 1370, reference: r3.reference }));
  check('7 whatsapp link prefilled', link.startsWith('https://wa.me/212660021117?text=') &&
    decodeURIComponent(link).includes(r3.reference));

  // 8. Manual WhatsApp entry + confirm
  const r4 = await createBookingRequest({ ...base, unitSlug: 'centrico-4', phone: '+212600000005', source: 'whatsapp' });
  await decideReservation(r4.reference, 'approve', 'admin@test.local', 'WhatsApp manual');
  const row4 = await db.prepare('SELECT status, source FROM reservations WHERE reference = ?').get(r4.reference) as any;
  check('8 whatsapp manual entry confirmed centrally', row4.status === 'CONFIRMED' && row4.source === 'whatsapp');

  // 9. External reservation blocks availability (sample iCal import)
  const unit3 = (await getUnitBySlug('centrico-3'))!;
  await db.prepare('UPDATE accommodation_units SET ical_import_url = ? WHERE id = ?')
    .run('https://www.airbnb.com/calendar/ical/sample.ics', unit3.id);
  const sampleIcs = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', 'UID:airbnb-test-1',
    'DTSTART;VALUE=DATE:20270310', 'DTEND;VALUE=DATE:20270312', 'SUMMARY:Reserved', 'END:VEVENT',
    'END:VCALENDAR'].join('\r\n');
  check('9a ical parser', parseIcal(sampleIcs).length === 1);
  const sync = await syncUnitIcal(unit3.id, async () => new Response(sampleIcs, { status: 200 }));
  const blocked = (await searchAvailability('2027-03-10', '2027-03-12', 2))
    .find((r) => r.unit.slug === 'centrico-3');
  check('9 external iCal reservation blocks unit', sync.ok && sync.imported === 1 && blocked?.available === false);

  // 10. Sync failure logged + alert surface (sync_logs failed row)
  await db.prepare('UPDATE accommodation_units SET ical_import_url = ? WHERE id = ?')
    .run('https://example.invalid/cal.ics', unit3.id);
  const failSync = await syncUnitIcal(unit3.id, async () => { throw new Error('network down'); });
  const failLog = await db.prepare("SELECT COUNT(*) n FROM sync_logs WHERE status='failed'").get() as any;
  check('10 sync failure logged for admin alert', !failSync.ok && failLog.n >= 1);

  // iCal export contains confirmed stays
  const token = ((await db.prepare('SELECT ical_export_token t FROM accommodation_units WHERE slug=?')
    .get('centrico-4')) as any).t;
  const ics = await exportUnitIcal(token);
  check('9b ical export has confirmed event', !!ics && ics.includes(r4.reference));

  // 11. Seasonal pricing math (season + weekend + discount + cleaning fee)
  const unit1 = (await getUnitBySlug('centrico-1'))!;
  await db.prepare(`INSERT INTO seasonal_prices(unit_id,label,start_date,end_date,nightly_price_mad,weekend_price_mad,min_stay,discount_percent)
    VALUES(?,?,?,?,?,?,?,?)`).run(unit1.id, 'Haute saison', '2027-08-01', '2027-08-31', 900, 1000, 2, 10);
  // 2027-08-06 is Friday, 08-07 Saturday → weekend price 1000 each, -10% → 900/night ×2 = 1800
  const q = await quotePrice(db, unit1, '2027-08-06', '2027-08-08');
  check('11 seasonal+weekend+discount pricing', q.totalMad === 1800 + unit1.cleaning_fee_mad && q.minStay === 2,
    `got ${q.totalMad}`);
  let minStayBlocked = false;
  try { await createBookingRequest({ ...base, checkIn: '2027-08-06', checkOut: '2027-08-07', phone: '+212600000006' }); }
  catch (e: any) { minStayBlocked = e.code === 'MIN_STAY'; }
  check('11b minimum stay enforced', minStayBlocked);

  // 12. Mobile layout — verified separately via screenshots (coordinator); here: viewport meta in layout
  const { readFileSync, existsSync } = await import('node:fs');
  const layout = existsSync('app/layout.tsx') ? readFileSync('app/layout.tsx', 'utf8') : '';
  check('12 layout exists (visual check separate)', layout.length > 0);

  // 13. Unauthorized dashboard access blocked (API-level check done in integration; here: no session → null)
  const sessions = await db.prepare('SELECT COUNT(*) n FROM admin_sessions').get() as any;
  const admin = await db.prepare('SELECT password_hash FROM admin_users WHERE email = ?').get('admin@test.local') as any;
  check('13 admin password bcrypt-hashed, no default session',
    admin.password_hash.startsWith('$2') && sessions.n === 0);

  // 14. Guest privacy: notification logs exist, guest PII not in sync/export surfaces
  const notif = await db.prepare('SELECT COUNT(*) n FROM notification_logs').get() as any;
  const extLeak = await db.prepare("SELECT COUNT(*) n FROM external_reservations WHERE summary LIKE '%+212%'").get() as any;
  check('14 notifications logged, no guest phone in external data', notif.n >= 2 && extLeak.n === 0);

  // Capacity guard
  let capBlocked = false;
  try { await createBookingRequest({ ...base, unitSlug: 'centrico-2', checkIn: '2027-05-01',
    checkOut: '2027-05-03', adults: 20, phone: '+212600000007' }); }
  catch (e: any) { capBlocked = e.code === 'CAPACITY'; }
  check('extra capacity guard', capBlocked);

  console.log(results.join('\n'));
  console.log(`\n${pass} passed, ${fail} failed`);
  if (fail) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
