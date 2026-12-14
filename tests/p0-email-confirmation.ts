// P0 lane 2 (2026-12-14): confirmation page reflects the REAL reservation
// status (FR/AR/EN/ES copy + mapping) and external admin e-mail alerts on
// new booking requests, with honest logged_only states and SMTP retry
// with an attempt cap. Local plaintext SMTP test server only
// (SMTP_ALLOW_PLAINTEXT=1, NODE_ENV != production — never real mail).
// Usage: npx tsx tests/p0-email-confirmation.ts   (fresh temp DB)
import { execSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:net';

process.env.DATABASE_PATH = join(mkdtempSync(join(tmpdir(), 'centrico-p0-')), 'test.db');
delete process.env.DATABASE_URL;
(process.env as Record<string, string>).NODE_ENV = 'test';
process.env.ADMIN_EMAIL = 'admin@test.local';
process.env.ADMIN_PASSWORD = 'test-password-123';
delete process.env.SMTP_PASSWORD;
delete process.env.SMTP_ALLOW_PLAINTEXT;
delete process.env.ADMIN_ALERT_EMAIL;
delete process.env.ADMIN_WHATSAPP_NUMBER;
delete process.env.EMAIL_MAX_ATTEMPTS;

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
  const N = await import('../lib/notify');
  const I = await import('../lib/i18n');
  const db = getDb();
  const mk = (unitSlug: string, phone: string, checkIn: string, checkOut: string, extra: any = {}) =>
    B.createBookingRequest({ unitSlug, checkIn, checkOut, adults: 2, children: 0,
      fullName: 'Guest ' + phone.slice(-3), phone, ...extra });
  const rows = async (sql: string, ...a: any[]) => db.prepare(sql).all(...a) as Promise<any[]>;
  const one = async (sql: string, ...a: any[]) => db.prepare(sql).get(...a) as Promise<any>;

  // ---- (a) confirmation status copy: all 4 languages, all states ----
  const keys = ['pending', 'awaitingPayment', 'approved', 'checkedIn', 'rejected',
    'cancelled', 'expired', 'checkedOut', 'completed', 'noShow'] as const;
  for (const lang of I.LANGS) {
    const st = I.dict(lang).confirmation.statuses;
    check(`dict ${lang}: all 10 status states with badge/title/lead/note/cta`,
      keys.every((k) => ['badge', 'title', 'lead', 'note', 'cta']
        .every((f) => typeof (st as any)[k][f] === 'string' && (st as any)[k][f].length > 3)));
    check(`dict ${lang}: badges distinct; approved/rejected/expired != pending copy`,
      new Set(keys.map((k) => st[k].badge)).size === keys.length &&
      st.approved.lead !== st.pending.lead && st.rejected.lead !== st.pending.lead &&
      st.expired.lead !== st.pending.lead && st.cancelled.badge !== st.pending.badge);
  }
  const mapCases: [string, string][] = [
    ['PENDING_ADMIN_CONFIRMATION', 'pending'], ['ADMIN_REVIEW', 'pending'],
    ['AWAITING_PAYMENT', 'awaitingPayment'], ['CONFIRMED', 'approved'],
    ['CHECKED_IN', 'checkedIn'], ['REJECTED', 'rejected'],
    ['CANCELLED', 'cancelled'], ['EXPIRED', 'expired'],
    ['CHECKED_OUT', 'checkedOut'], ['COMPLETED', 'completed'],
    ['NO_SHOW', 'noShow'], ['WHATEVER_LEGACY', 'pending'],
  ];
  check('confirmationStatusKey maps every stored status (unknown -> pending, never confirmed)',
    mapCases.every(([s, k]) => I.confirmationStatusKey(s) === k) &&
    I.confirmationStatusKey(null) === 'pending');
  const viewSrc = readFileSync(join(process.cwd(), 'components/views/ReservationViews.tsx'), 'utf8');
  check('ConfirmationView renders record.status copy (no static pending badge)',
    viewSrc.includes('confirmationStatusKey(record.status)') &&
    viewSrc.includes('t.confirmation.statuses[statusKey]') &&
    !viewSrc.includes('<span className="badge ok">{t.confirmation.badge}</span>'));

  // Real statuses arrive via getPublicReservationByReference (same record
  // the page + /api/confirmation render from).
  const approved = await mk('centrico-1', '+212600001001', '2027-03-10', '2027-03-12');
  check('public record starts PENDING_ADMIN_CONFIRMATION -> pending copy',
    (await B.getPublicReservationByReference(approved.reference))?.status ===
      'PENDING_ADMIN_CONFIRMATION');
  await B.decideReservation(approved.reference, 'approve', 'admin@test.local');
  check('public record CONFIRMED after approval -> approved copy',
    (await B.getPublicReservationByReference(approved.reference))?.status === 'CONFIRMED');
  await B.decideReservation(approved.reference, 'check_in', 'admin@test.local');
  check('public record CHECKED_IN -> checkedIn copy',
    (await B.getPublicReservationByReference(approved.reference))?.status === 'CHECKED_IN');
  await B.decideReservation(approved.reference, 'check_out', 'admin@test.local');
  await B.decideReservation(approved.reference, 'complete', 'admin@test.local');
  check('public record COMPLETED -> completed copy',
    (await B.getPublicReservationByReference(approved.reference))?.status === 'COMPLETED');
  const rejected = await mk('centrico-2', '+212600001002', '2027-03-10', '2027-03-12');
  await B.decideReservation(rejected.reference, 'reject', 'admin@test.local');
  const cancelled = await mk('centrico-3', '+212600001003', '2027-03-10', '2027-03-12');
  await B.decideReservation(cancelled.reference, 'approve', 'admin@test.local');
  await B.decideReservation(cancelled.reference, 'cancel', 'admin@test.local');
  const noShow = await mk('centrico-4', '+212600001004', '2027-03-10', '2027-03-12');
  await B.decideReservation(noShow.reference, 'approve', 'admin@test.local');
  await B.decideReservation(noShow.reference, 'no_show', 'admin@test.local');
  const expiring = await mk('centrico-5', '+212600001005', '2027-03-10', '2027-03-12');
  await db.prepare("UPDATE reservations SET hold_expires_at='2020-01-01T00:00:00.000Z' WHERE reference=?")
    .run(expiring.reference);
  await B.expirePendingReservations(db);
  check('public records REJECTED / CANCELLED / NO_SHOW / EXPIRED reach the page',
    (await B.getPublicReservationByReference(rejected.reference))?.status === 'REJECTED' &&
    (await B.getPublicReservationByReference(cancelled.reference))?.status === 'CANCELLED' &&
    (await B.getPublicReservationByReference(noShow.reference))?.status === 'NO_SHOW' &&
    (await B.getPublicReservationByReference(expiring.reference))?.status === 'EXPIRED');

  // ---- (b) admin alert: honest logged_only when unconfigured ----
  const unconf = await mk('centrico-6', '+212600001006', '2027-04-10', '2027-04-12',
    { email: 'guest-unconf@example.com' });
  const unconfId = (await one('SELECT id FROM reservations WHERE reference=?', unconf.reference)).id;
  const centre = await one(
    `SELECT status FROM notification_logs WHERE reservation_id=? AND channel='admin_dashboard'
     AND event='new_request'`, unconfId);
  const guestMail = await one(
    `SELECT status, detail FROM notification_logs WHERE reservation_id=? AND channel='email'
     AND recipient='guest-unconf@example.com'`, unconfId);
  const adminMail = await one(
    `SELECT status, recipient, detail FROM notification_logs WHERE reservation_id=?
     AND channel='email' AND event='admin_alert'`, unconfId);
  check('unconfigured: in-app centre alert preserved (sent to dashboard)',
    centre?.status === 'sent');
  check('unconfigured SMTP: guest acknowledgment logged_only, never sent',
    guestMail?.status === 'logged_only');
  check('unconfigured admin email: admin alert logged_only with explicit reason + sentinel',
    adminMail?.status === 'logged_only' &&
    adminMail.recipient === N.ADMIN_ALERT_NOT_CONFIGURED &&
    adminMail.detail.includes('ADMIN_ALERT_EMAIL'), JSON.stringify(adminMail));
  const adminWa = await one(
    `SELECT status, recipient, detail, body FROM notification_logs WHERE reservation_id=?
     AND channel='whatsapp' AND event='admin_alert'`, unconfId);
  check('unconfigured admin WhatsApp: manual-queue row logged_only, sentinel, API requirement stated',
    adminWa?.status === 'logged_only' &&
    adminWa.recipient === N.ADMIN_WHATSAPP_NOT_CONFIGURED &&
    adminWa.detail.includes('ADMIN_WHATSAPP_NUMBER') &&
    adminWa.detail.includes('API WhatsApp Business') &&
    adminWa.body.includes(unconf.reference), JSON.stringify(adminWa));
  const flushUnconf = await N.flushEmailQueue(db);
  check('flush with no SMTP sends nothing and says so',
    flushUnconf.smtpConfigured === false && flushUnconf.sent === 0 && flushUnconf.attempted === 0);

  // Invalid configured address: logged_only, never queued to SMTP.
  process.env.ADMIN_ALERT_EMAIL = 'not an address\r\nBcc: evil@example.com';
  const invalid = await mk('centrico-7', '+212600001007', '2027-04-10', '2027-04-12');
  const invalidId = (await one('SELECT id FROM reservations WHERE reference=?', invalid.reference)).id;
  const invalidMail = await one(
    `SELECT status, detail FROM notification_logs WHERE reservation_id=? AND event='admin_alert'`,
    invalidId);
  check('invalid ADMIN_ALERT_EMAIL: logged_only (invalide), not queued',
    invalidMail?.status === 'logged_only' && invalidMail.detail.includes('invalide') &&
    (await N.adminAlertEmail(db)).configured === false, JSON.stringify(invalidMail));
  delete process.env.ADMIN_ALERT_EMAIL;

  // ---- (c) local SMTP server: guest ack + admin alert e2e, retry, cap ----
  let received = '';
  let failRcpt = false;
  const server = createServer((socket) => {
    socket.write('220 fake ESMTP\r\n');
    let inData = false;
    socket.on('data', (chunk) => {
      const text = chunk.toString();
      received += text;
      if (inData) {
        if (text.includes('\r\n.\r\n')) { inData = false; socket.write('250 OK queued\r\n'); }
        return;
      }
      for (const line of text.split('\r\n').filter(Boolean)) {
        if (line.startsWith('EHLO')) socket.write('250 fake\r\n');
        else if (line.startsWith('AUTH LOGIN')) socket.write('334 VXNlcm5hbWU6\r\n');
        else if (line.startsWith('MAIL FROM')) socket.write('250 OK\r\n');
        else if (line.startsWith('RCPT TO'))
          socket.write(failRcpt ? '550 mailbox unavailable (test failure)\r\n' : '250 OK\r\n');
        else if (line === 'DATA') { inData = true; socket.write('354 End with .\r\n'); }
        else if (line === 'QUIT') socket.write('221 Bye\r\n');
        else socket.write('235 OK\r\n'); // AUTH user/pass lines
      }
    });
  });
  await new Promise<void>((res) => server.listen(0, '127.0.0.1', res));
  const port = (server.address() as any).port;
  await setSetting('smtp_host', '127.0.0.1');
  await setSetting('smtp_port', String(port));
  await setSetting('smtp_user', 'mailer');
  await setSetting('smtp_from', 'reservations@centrico.example');
  process.env.SMTP_PASSWORD = 'test-smtp-password';
  process.env.SMTP_ALLOW_PLAINTEXT = '1'; // local test server, NODE_ENV=test
  process.env.ADMIN_ALERT_EMAIL = 'admin-alert@example.com';
  check('adminAlertEmail: env source + configured',
    (await N.adminAlertEmail(db)).source === 'env' &&
    (await N.adminAlertEmail(db)).configured === true);

  const e2e = await mk('centrico-8', '+212600001008', '2027-05-10', '2027-05-12',
    { email: 'guest-e2e@example.com' });
  const e2eId = (await one('SELECT id FROM reservations WHERE reference=?', e2e.reference)).id;
  const queuedRows = await rows(
    `SELECT event, recipient, status FROM notification_logs
     WHERE reservation_id=? AND channel='email' ORDER BY id`, e2eId);
  check('new request queues BOTH guest acknowledgment and admin alert e-mail',
    queuedRows.length === 2 && queuedRows.every((r) => r.status === 'queued') &&
    queuedRows.some((r) => r.recipient === 'guest-e2e@example.com') &&
    queuedRows.some((r) => r.event === 'admin_alert' && r.recipient === 'admin-alert@example.com'),
    JSON.stringify(queuedRows));
  const flush1 = await N.flushEmailQueue(db);
  const sentRows = await rows(
    `SELECT status, attempts FROM notification_logs WHERE reservation_id=? AND channel='email'`,
    e2eId);
  check('flush sends guest ack + admin alert; server received both with the reference',
    flush1.sent >= 2 && sentRows.every((r) => r.status === 'sent' && r.attempts === 1) &&
    received.includes('RCPT TO:<guest-e2e@example.com>') &&
    received.includes('RCPT TO:<admin-alert@example.com>') &&
    received.includes(e2e.reference), JSON.stringify(flush1));

  // WhatsApp-registered requests alert the admin too.
  const waReq = await mk('centrico-9', '+212600001009', '2027-05-10', '2027-05-12',
    { source: 'whatsapp' });
  const waId = (await one('SELECT id FROM reservations WHERE reference=?', waReq.reference)).id;
  check('whatsapp_inquiry_registered also mirrors to admin alert e-mail',
    (await one(`SELECT status, recipient FROM notification_logs
      WHERE reservation_id=? AND event='admin_alert'`, waId))?.recipient ===
      'admin-alert@example.com');
  await N.flushEmailQueue(db);

  // Retry after failure, then success.
  failRcpt = true;
  const retry = await mk('centrico-11', '+212600001010', '2027-06-10', '2027-06-12',
    { email: 'guest-retry@example.com' });
  const retryId = (await one('SELECT id FROM reservations WHERE reference=?', retry.reference)).id;
  const flushFail1 = await N.flushEmailQueue(db);
  let retryRows = await rows(
    `SELECT status, attempts, detail FROM notification_logs
     WHERE reservation_id=? AND channel='email'`, retryId);
  check('SMTP failure: rows failed (not sent), attempt 1/5 recorded',
    flushFail1.failed >= 2 && retryRows.every((r) =>
      r.status === 'failed' && r.attempts === 1 && r.detail.includes('tentative 1/5')),
    JSON.stringify(retryRows));
  const flushFail2 = await N.flushEmailQueue(db);
  retryRows = await rows(
    `SELECT status, attempts FROM notification_logs WHERE reservation_id=? AND channel='email'`,
    retryId);
  check('next flush RETRIES failed rows (attempt 2)',
    flushFail2.attempted >= 2 && retryRows.every((r) => r.status === 'failed' && r.attempts === 2));
  failRcpt = false;
  const flushOk = await N.flushEmailQueue(db);
  retryRows = await rows(
    `SELECT status, attempts, last_attempt_at FROM notification_logs
     WHERE reservation_id=? AND channel='email'`, retryId);
  check('retry then success: sent on attempt 3, last_attempt_at stamped',
    flushOk.sent >= 2 && retryRows.every((r) =>
      r.status === 'sent' && r.attempts === 3 && r.last_attempt_at),
    JSON.stringify(retryRows));

  // Attempt cap: exhausted rows stay failed and are not retried forever.
  process.env.EMAIL_MAX_ATTEMPTS = '2';
  failRcpt = true;
  const capped = await mk('centrico-12', '+212600001011', '2027-07-10', '2027-07-12',
    { email: 'guest-cap@example.com' });
  const cappedId = (await one('SELECT id FROM reservations WHERE reference=?', capped.reference)).id;
  await N.flushEmailQueue(db);
  const flushCap = await N.flushEmailQueue(db);
  const flushAfterCap = await N.flushEmailQueue(db);
  const cappedRows = await rows(
    `SELECT status, attempts, detail FROM notification_logs
     WHERE reservation_id=? AND channel='email'`, cappedId);
  check('attempt cap (2): exhausted reported, no further retries, error kept in detail',
    flushCap.exhausted >= 2 && flushAfterCap.attempted === 0 &&
    cappedRows.every((r) => r.status === 'failed' && r.attempts === 2 &&
      r.detail.includes('abandon')), JSON.stringify({ flushCap, flushAfterCap, cappedRows }));
  delete process.env.EMAIL_MAX_ATTEMPTS;
  failRcpt = false;

  // Setting fallback + env precedence; dedupe of the admin alert.
  delete process.env.ADMIN_ALERT_EMAIL;
  await setSetting('admin_alert_email', 'setting-admin@example.com');
  check('adminAlertEmail: setting fallback when env unset',
    (await N.adminAlertEmail(db)).source === 'setting' &&
    (await N.adminAlertEmail(db)).email === 'setting-admin@example.com');
  const viaSetting = await mk('centrico-13', '+212600001012', '2027-08-10', '2027-08-12');
  const viaSettingId = (await one('SELECT id FROM reservations WHERE reference=?',
    viaSetting.reference)).id;
  check('admin alert goes to the setting address',
    (await one(`SELECT recipient FROM notification_logs
      WHERE reservation_id=? AND event='admin_alert'`, viaSettingId))?.recipient ===
      'setting-admin@example.com');
  const dup = await N.notifyAdminNewRequest(db, { reservationId: viaSettingId,
    subject: 'Nouvelle demande ' + viaSetting.reference, body: 'duplicate attempt' });
  const alertCounts = await rows(
    `SELECT channel, COUNT(*) AS n FROM notification_logs
     WHERE reservation_id=? AND event='admin_alert' GROUP BY channel`, viaSettingId);
  check('admin alerts (e-mail + WhatsApp) deduped per reservation, one row each',
    dup.inserted === false && dup.email.inserted === false &&
    dup.whatsapp.inserted === false && alertCounts.length === 2 &&
    alertCounts.every((r) => r.n === 1), JSON.stringify(alertCounts));

  // Admin WhatsApp configured: still honest manual queue (no API), number
  // normalised for wa.me, never claimed sent.
  process.env.ADMIN_WHATSAPP_NUMBER = '0612345678';
  check('adminWhatsAppNumber: env source, Moroccan trunk normalised',
    (await N.adminWhatsAppNumber(db)).source === 'env' &&
    (await N.adminWhatsAppNumber(db)).number === '212612345678' &&
    (await N.adminWhatsAppNumber(db)).configured === true);
  const waAlert = await mk('centrico-14', '+212600001013', '2027-09-10', '2027-09-12');
  const waAlertId = (await one('SELECT id FROM reservations WHERE reference=?',
    waAlert.reference)).id;
  const waRow = await one(
    `SELECT status, recipient, detail, dedupe_key FROM notification_logs
     WHERE reservation_id=? AND channel='whatsapp' AND event='admin_alert'`, waAlertId);
  check('configured admin WhatsApp: logged_only manual wa.me queue (NOT API-sent), dedupe key set',
    waRow?.status === 'logged_only' && waRow.recipient === '212612345678' &&
    waRow.detail.includes('wa.me') && waRow.detail.includes('aucune API WhatsApp Business') &&
    waRow.dedupe_key === `admin-alert-wa:${waAlertId}`, JSON.stringify(waRow));
  delete process.env.ADMIN_WHATSAPP_NUMBER;
  await setSetting('admin_whatsapp_number', '+212 6 98 76 54 32');
  check('adminWhatsAppNumber: setting fallback when env unset',
    (await N.adminWhatsAppNumber(db)).source === 'setting' &&
    (await N.adminWhatsAppNumber(db)).number === '212698765432');
  await N.flushEmailQueue(db);
  server.close();

  console.log(results.join('\n'));
  console.log(`\n${pass} passed, ${fail} failed`);
  if (fail) process.exit(1);
}

main().catch((e) => { console.error(e); process.exit(1); });
