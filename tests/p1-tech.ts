// P1-tech (2026-12-15): guest notification fallback for guests without
// e-mail (WhatsApp manual queue, no API/send), AWAITING_PAYMENT hard
// checkout gate before instant/deposit flags, WhatsApp display number
// single source of truth (lib/contact.ts).
// Usage: npx tsx tests/p1-tech.ts   (fresh temp DB)
import { execSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

process.env.DATABASE_PATH = join(mkdtempSync(join(tmpdir(), 'centrico-p1tech-')), 'test.db');
delete process.env.DATABASE_URL;
(process.env as Record<string, string>).NODE_ENV = 'test';
process.env.ADMIN_EMAIL = 'admin@test.local';
process.env.ADMIN_PASSWORD = 'test-admin-password-1';
process.env.PAYMENT_WEBHOOK_SECRET = 'test-webhook-secret';
delete process.env.PAYMENT_PROVIDER;
delete process.env.SMTP_PASSWORD;
delete process.env.ADMIN_ALERT_EMAIL;
delete process.env.ADMIN_WHATSAPP_NUMBER;

let pass = 0, fail = 0;
const results: string[] = [];
function check(name: string, cond: boolean, detail = '') {
  if (cond) { pass++; results.push(`PASS  ${name}`); }
  else { fail++; results.push(`FAIL  ${name} ${detail}`); }
}

async function main() {
  execSync('npx tsx scripts/seed.ts', { stdio: 'pipe', env: process.env });
  const { getDb, setSetting } = await import('../lib/db');
  const B = await import('../lib/booking');
  const F = await import('../lib/flags');
  const N = await import('../lib/notify');
  const PI = await import('../lib/payment-intents');
  const C = await import('../lib/contact');
  const W = await import('../lib/whatsapp');
  const db = getDb();
  const one = async (sql: string, ...a: any[]) => db.prepare(sql).get(...a) as Promise<any>;
  const all = async (sql: string, ...a: any[]) => db.prepare(sql).all(...a) as Promise<any[]>;
  const idOf = async (ref: string) =>
    (await one('SELECT id FROM reservations WHERE reference=?', ref)).id;
  const mk = (unitSlug: string, phone: string, checkIn: string, extra: any = {}) =>
    B.createBookingRequest({ unitSlug, checkIn, checkOut: '2027-06-12',
      adults: 2, children: 0, fullName: 'Guest P1', phone, consent: true, ...extra });

  // ---- WhatsApp single source of truth ----
  check('contact: display/E164/tel all derive from one digit string',
    C.WHATSAPP_DISPLAY === '+212 6 60 02 11 17' &&
    C.WHATSAPP_E164 === '+212660021117' &&
    C.WHATSAPP_TEL === 'tel:+212660021117' &&
    C.FIXED_DISPLAY === '05 39 43 47 40');
  check('contact: normalize 06…/00212…/+212… equal; garbage -> empty',
    C.normalizePhoneDigits('0660021117') === C.WHATSAPP_DIGITS &&
    C.normalizePhoneDigits('00212660021117') === C.WHATSAPP_DIGITS &&
    C.normalizePhoneDigits('+212 6 60 02 11 17') === C.WHATSAPP_DIGITS &&
    C.normalizePhoneDigits('123') === '' && C.normalizePhoneDigits('') === '');
  await setSetting('whatsapp_number', '+212600000000', db);
  await setSetting('phone_display', '+212 6 00 00 00 00', db);
  check('whatsappNumber ignores legacy DB setting (no display/link divergence)',
    (await W.whatsappNumber()) === C.WHATSAPP_DIGITS &&
    (await W.whatsappLink('Bonjour')).startsWith(`https://wa.me/${C.WHATSAPP_DIGITS}?text=`));
  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|tsx)$/.test(name) && p !== join('lib', 'contact.ts')) {
        const src = readFileSync(p, 'utf8');
        if (/212660021117|6 60 02 11 17|212539434740|5 39 43 47 40/.test(src))
          offenders.push(p);
      }
    }
  };
  walk('lib'); walk('app'); walk('components');
  check('no hardcoded contact-number literal outside lib/contact.ts',
    offenders.length === 0, offenders.join(','));
  const settingsSrc = readFileSync('app/api/admin/settings/route.ts', 'utf8');
  check('admin settings cannot edit whatsapp/display/fixed numbers',
    !/'whatsapp_number'|'phone_display'|'phone_fixed'/.test(
      settingsSrc.split('const ALLOWED')[1].split('];')[0]));

  // ---- Guest without e-mail: creation + decisions -> WhatsApp queue ----
  const noMail = await mk('centrico-1', '0612345678', '2027-06-10');
  const noMailId = await idOf(noMail.reference);
  const ackWa = await one(
    `SELECT * FROM notification_logs WHERE reservation_id=? AND channel='whatsapp'
     AND event='new_request'`, noMailId);
  check('no-email create: WhatsApp manual queue (logged_only, normalized guest phone)',
    ackWa?.status === 'logged_only' && ackWa?.recipient === '212612345678' &&
    ackWa?.event === 'new_request' && ackWa.body.includes(noMail.reference) &&
    ackWa.body.includes(C.WHATSAPP_DISPLAY) &&
    /NON envoyé automatiquement/.test(ackWa.detail), JSON.stringify(ackWa));
  check('no-email create: no guest e-mail row invented',
    (await one(`SELECT COUNT(*) n FROM notification_logs WHERE reservation_id=?
      AND channel='email' AND event='new_request'`, noMailId)).n === 0);
  await N.runNotificationSweep(db);
  check('automation ack sweep does not duplicate the fallback WhatsApp ack',
    (await one(`SELECT COUNT(*) n FROM notification_logs WHERE reservation_id=?
      AND channel='whatsapp' AND dedupe_key=?`, noMailId, `ack:${noMailId}:wa`)).n === 1);

  await B.decideReservation(noMail.reference, 'approve', 'admin@test.local');
  const approvedWa = await one(
    `SELECT * FROM notification_logs WHERE reservation_id=? AND channel='whatsapp'
     AND event='approved'`, noMailId);
  check('no-email approve: decision queued on WhatsApp manual queue',
    approvedWa?.status === 'logged_only' &&
    approvedWa.recipient === '212612345678' &&
    approvedWa.body.includes(noMail.reference));

  const rejected = await mk('centrico-2', '+212612345679', '2027-06-10');
  await B.decideReservation(rejected.reference, 'reject', 'admin@test.local');
  check('no-email reject: decision queued on WhatsApp',
    Boolean(await one(`SELECT 1 x FROM notification_logs WHERE reservation_id=?
      AND channel='whatsapp' AND event='rejected' AND status='logged_only'`,
      await idOf(rejected.reference))));

  const cancelled = await mk('centrico-3', '00212612345670', '2027-06-10');
  await B.decideReservation(cancelled.reference, 'approve', 'admin@test.local');
  await B.decideReservation(cancelled.reference, 'cancel', 'admin@test.local');
  const cancelWa = await one(
    `SELECT * FROM notification_logs WHERE reservation_id=? AND channel='whatsapp'
     AND event='cancelled'`, await idOf(cancelled.reference));
  check('no-email cancel: decision queued on WhatsApp (00-prefix normalized)',
    cancelWa?.recipient === '212612345670' && cancelWa.status === 'logged_only');

  const expiring = await mk('centrico-4', '0612345671', '2027-06-10');
  await db.prepare("UPDATE reservations SET hold_expires_at='2020-01-01T00:00:00.000Z' WHERE reference=?")
    .run(expiring.reference);
  await B.expirePendingReservations(db);
  check('no-email expire: expiry queued on WhatsApp',
    Boolean(await one(`SELECT 1 x FROM notification_logs WHERE reservation_id=?
      AND channel='whatsapp' AND event='pending_expired' AND status='logged_only'`,
      await idOf(expiring.reference))));

  const withMail = await mk('centrico-5', '0612345672', '2027-06-10',
    { email: 'guest-p1@example.com' });
  await B.decideReservation(withMail.reference, 'approve', 'admin@test.local');
  const withMailId = await idOf(withMail.reference);
  check('with-email guest: decision by e-mail, no WhatsApp decision row',
    Boolean(await one(`SELECT 1 x FROM notification_logs WHERE reservation_id=?
      AND channel='email' AND event='approved' AND recipient='guest-p1@example.com'`,
      withMailId)) &&
    (await one(`SELECT COUNT(*) n FROM notification_logs WHERE reservation_id=?
      AND channel='whatsapp' AND event='approved'`, withMailId)).n === 0);

  const unreachable = await N.notifyGuest(db, { email: 'not-an-email', phone: '12',
    event: 'approved', subject: 'Test', body: 'Corps du message',
    dedupeKey: 'p1-unreachable' });
  check('invalid email+phone: admin alert, never queued to house number',
    unreachable.channel === 'admin_dashboard' &&
    (await one(`SELECT COUNT(*) n FROM notification_logs
      WHERE dedupe_key='p1-unreachable:wa'`)).n === 0 &&
    Boolean(await one(`SELECT 1 x FROM notification_logs
      WHERE dedupe_key='p1-unreachable:admin' AND channel='admin_dashboard'`)));

  // ---- Checkout hard gate: flag flips ----
  const gate0 = await PI.checkoutGate(db);
  check('gate closed with no provider configured', !gate0.ready && !gate0.usable);
  for (const key of ['deposit_enabled', 'online_payment_enabled'] as const) {
    let code = '';
    try { await PI.assertFlagEnableAllowed(db, key, true); }
    catch (e: any) { code = e.code; }
    check(`enabling ${key} refused without ready checkout`, code === 'CHECKOUT_NOT_READY');
  }
  let instantOk = true;
  try { await PI.assertFlagEnableAllowed(db, 'instant_booking_enabled', true); }
  catch { instantOk = false; }
  check('instant (pay-on-arrival, payment flags off) needs no checkout', instantOk);
  await F.setFlag(db, 'deposit_enabled', true, 'test'); // direct DB flip, bypassing API
  let instantCode = '';
  try { await PI.assertFlagEnableAllowed(db, 'instant_booking_enabled', true); }
  catch (e: any) { instantCode = e.code; }
  check('instant refused while deposit flag on + checkout not ready',
    instantCode === 'CHECKOUT_NOT_READY');
  let disableOk = true;
  try { await PI.assertFlagEnableAllowed(db, 'deposit_enabled', false); }
  catch { disableOk = false; }
  check('disabling a flag is always allowed', disableOk);
  await F.setFlag(db, 'deposit_enabled', false, 'test');

  // Admin awaiting_payment with flags OFF: refused, untouched.
  const manual = await mk('centrico-6', '0612345673', '2027-06-10');
  let manualCode = '';
  try { await B.decideReservation(manual.reference, 'awaiting_payment', 'admin@test.local'); }
  catch (e: any) { manualCode = e.code; }
  check('admin awaiting_payment refused when payment flags OFF (status untouched)',
    manualCode === 'CHECKOUT_NOT_READY' &&
    (await B.getPublicReservationByReference(manual.reference))?.status ===
      'PENDING_ADMIN_CONFIRMATION' &&
    (await one(`SELECT COUNT(*) n FROM payment_intents i JOIN reservations r
      ON r.id=i.reservation_id WHERE r.reference=?`, manual.reference)).n === 0);

  // Mock provider: ready outside production, hard-refused in production.
  process.env.PAYMENT_PROVIDER = 'mock';
  const gateMock = await PI.checkoutGate(db);
  check('gate ready with mock outside production', gateMock.ready && gateMock.isMock);
  (process.env as Record<string, string>).NODE_ENV = 'production';
  const gateProd = await PI.checkoutGate(db);
  const prodStatus = await PI.providerStatus(db,
    { instant_booking_enabled: true, online_payment_enabled: true, deposit_enabled: true });
  check('mock hard-refused in production (gate closed, provider unusable)',
    !gateProd.ready && prodStatus.usable === null);
  (process.env as Record<string, string>).NODE_ENV = 'test';

  // Instant + deposit + mock: AWAITING_PAYMENT with checkout everywhere.
  await F.setFlag(db, 'instant_booking_enabled', true, 'test');
  await F.setFlag(db, 'deposit_enabled', true, 'test');
  await db.prepare("UPDATE accommodation_units SET price_verified=1 WHERE slug='centrico-7'").run();
  const awaiting = await mk('centrico-7', '0612345674', '2027-06-10');
  check('instant+deposit+ready checkout -> AWAITING_PAYMENT with checkout_url',
    awaiting.status === 'AWAITING_PAYMENT' &&
    Boolean(awaiting.paymentIntent?.checkout_url), JSON.stringify(awaiting.status));
  const awaitingWa = await one(
    `SELECT * FROM notification_logs WHERE reservation_id=? AND channel='whatsapp'
     AND event='awaiting_payment'`, await idOf(awaiting.reference));
  check('no-email awaiting guest: WhatsApp queue carries absolute checkout link',
    awaitingWa?.status === 'logged_only' &&
    awaitingWa.body.includes(
      PI.absoluteCheckoutUrl(awaiting.paymentIntent!.checkout_url)));
  const pub = await B.getPublicReservationByReference(awaiting.reference);
  check('public confirmation record exposes open checkout (amount/url/mock)',
    pub?.paymentCheckout?.checkoutUrl === awaiting.paymentIntent!.checkout_url &&
    pub.paymentCheckout.amountMad === awaiting.paymentIntent!.amount_mad &&
    pub.paymentCheckout.isMock === true && Boolean(pub.holdExpiresAt));
  const viewSrc = readFileSync('components/views/ReservationViews.tsx', 'utf8');
  check('confirmation view renders checkout button, suppresses no-prepayment line',
    viewSrc.includes('record.paymentCheckout') &&
    viewSrc.includes('href={checkout.checkoutUrl}') &&
    viewSrc.includes("statusKey !== 'awaitingPayment'"));

  // Manual awaiting_payment now creates intent + notifies guest with link.
  await F.setFlag(db, 'instant_booking_enabled', false, 'test');
  const manual2 = await mk('centrico-8', '0612345675', '2027-06-10',
    { email: 'manual-p1@example.com' });
  const decided = await B.decideReservation(
    manual2.reference, 'awaiting_payment', 'admin@test.local');
  check('admin awaiting_payment creates checkout intent (never bare status flip)',
    decided.to === 'AWAITING_PAYMENT' &&
    Boolean((decided as any).paymentIntent?.checkout_url));
  const manualMail = await one(
    `SELECT * FROM notification_logs WHERE reservation_id=? AND channel='email'
     AND event='awaiting_payment'`, await idOf(manual2.reference));
  check('awaiting guest e-mail carries checkout link',
    manualMail?.body.includes(PI.absoluteCheckoutUrl(
      (decided as any).paymentIntent.checkout_url)));
  check('public record exposes manual checkout too',
    (await B.getPublicReservationByReference(manual2.reference))
      ?.paymentCheckout?.amountMad === (decided as any).paymentIntent.amount_mad);

  // Provider disappears: manual awaiting refused again, status untouched.
  delete process.env.PAYMENT_PROVIDER;
  const manual3 = await mk('centrico-9', '0612345676', '2027-06-10');
  let code3 = '';
  try { await B.decideReservation(manual3.reference, 'awaiting_payment', 'admin@test.local'); }
  catch (e: any) { code3 = e.code; }
  check('admin awaiting_payment refused when checkout not ready (provider gone)',
    code3 === 'CHECKOUT_NOT_READY' &&
    (await B.getPublicReservationByReference(manual3.reference))?.status ===
      'PENDING_ADMIN_CONFIRMATION');
  await F.setFlag(db, 'deposit_enabled', false, 'test');

  console.log(results.join('\n'));
  console.log(`\n${pass}/${pass + fail} passed`);
  if (fail) process.exit(1);
}

main().catch((e) => { console.error(e); process.exit(1); });
