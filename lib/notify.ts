import { connect as netConnect, type Socket } from 'node:net';
import { connect as tlsConnect } from 'node:tls';
import { getDb, getSetting, ensurePhase2Schema, isPostgres, type Db } from './db';
import { isSafeEmail, safeHeaderValue } from './security';
import { guestLang, guestNotification } from './i18n/notifications';
import { guestUnitName } from './i18n/index';
import { normalizePhoneDigits } from './contact';

// Phase 2 schema migration lives in lib/db.ts and runs on DB open; re-exported
// here for existing importers.
export { ensurePhase2Schema };

// ---------------------------------------------------------------------------
// Notification layer. Honesty rule: status distinguishes 'logged_only'
// (recorded, NOT sent), 'queued' (SMTP configured, awaiting flush), 'sent'
// (SMTP accepted / in-app admin alert) and 'failed' (error in detail).
// Email only leaves the server when SMTP is fully configured: settings
// smtp_host + smtp_port + smtp_user + smtp_from AND password in the
// SMTP_PASSWORD environment variable (never stored in DB / UI).
// ---------------------------------------------------------------------------
export type NotificationEvent =
  | 'new_request' | 'whatsapp_inquiry_registered' | 'approved' | 'rejected'
  | 'cancelled' | 'pending_expired' | 'checked_in' | 'checked_out' | 'completed'
  | 'upcoming_arrival' | 'upcoming_departure' | 'sync_failure' | 'info'
  | 'pre_arrival' | 'post_stay_review' | 'follow_up_due'
  | 'awaiting_payment' | 'payment_received' | 'payment_failed' | 'no_show'
  | 'alternative_offered' | 'acknowledgment' | 'abandoned_follow_up'
  | 'returning_guest_promo' | 'sync_alert' | 'admin_alert';

export async function smtpConfig(db: Db = getDb()) {
  const host = await getSetting('smtp_host', '', db);
  const user = await getSetting('smtp_user', '', db);
  const from = await getSetting('smtp_from', '', db);
  const port = Number(await getSetting('smtp_port', '587', db)) || 587;
  const pass = process.env.SMTP_PASSWORD || '';
  return { host, user, from, port, pass, configured: Boolean(host && user && from && pass) };
}

// ---------------------------------------------------------------------------
// External admin alerts on a new booking request (P0 2026-12-14):
// BOTH e-mail (existing CENTRICO Gmail via SMTP) AND WhatsApp are
// required by management decision. WhatsApp has NO Business API
// provider/credentials yet, so the WhatsApp alert is an honest manual
// queue: a logged_only row with ready-to-send text + wa.me link in the
// notification centre, marked sent manually by the admin (actor
// recorded). Manual wa.me is NOT API delivery and is never claimed as
// such. To automate later, management must supply a WhatsApp Business
// Platform provider (Meta Cloud API or a BSP) with: WABA + registered
// sender number, phone-number ID, permanent access token (host secret
// store only, e.g. WHATSAPP_API_TOKEN — never DB/UI/chat/Git), an
// approved message template (required outside the 24 h service
// window) and webhook verify token. Until then: logged_only/manual.
// E-mail alert (original note):
// The in-app admin_dashboard alert stays the primary centre entry; this
// mirrors it to e-mail when a recipient is configured via the
// ADMIN_ALERT_EMAIL env var (preferred, host secret store) or the
// admin_alert_email admin setting. Unconfigured/invalid recipient or
// unconfigured SMTP => an honest 'logged_only' e-mail row in the centre
// (never silently dropped, never claimed sent). Delivery itself is the
// normal queued -> flushEmailQueue path, with retry + attempt cap.
// ---------------------------------------------------------------------------
export const ADMIN_ALERT_NOT_CONFIGURED = 'admin-alert-email-not-configured';

export async function adminAlertEmail(db: Db = getDb()):
  Promise<{ email: string; source: 'env' | 'setting' | 'none'; configured: boolean }> {
  const fromEnv = (process.env.ADMIN_ALERT_EMAIL || '').trim();
  const raw = fromEnv || (await getSetting('admin_alert_email', '', db)).trim();
  const source = fromEnv ? 'env' : raw ? 'setting' : 'none';
  // A malformed address is NOT configured: it must never reach the SMTP
  // envelope (header-injection guard in smtpSend is the second line).
  return { email: raw, source, configured: Boolean(raw) && isSafeEmail(raw) };
}

/** Admin WhatsApp alert recipient: ADMIN_WHATSAPP_NUMBER env (preferred)
 *  or admin_whatsapp_number setting. Normalised to international digits
 *  (Moroccan trunk 0 -> 212) for the wa.me manual-send link. */
export const ADMIN_WHATSAPP_NOT_CONFIGURED = 'admin-whatsapp-not-configured';
export async function adminWhatsAppNumber(db: Db = getDb()):
  Promise<{ number: string; source: 'env' | 'setting' | 'none'; configured: boolean }> {
  const fromEnv = (process.env.ADMIN_WHATSAPP_NUMBER || '').trim();
  const raw = fromEnv || (await getSetting('admin_whatsapp_number', '', db)).trim();
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('0') && digits.length === 10) digits = '212' + digits.slice(1);
  return { number: digits, source: fromEnv ? 'env' : raw ? 'setting' : 'none',
    configured: digits.length >= 8 && digits.length <= 15 };
}

/** Queue (or honestly log) BOTH external admin alerts for a new request:
 *  e-mail (SMTP queue / logged_only) and WhatsApp (manual wa.me queue,
 *  logged_only until a WhatsApp Business API provider + credentials are
 *  supplied — see header). Each channel dedupes per reservation, so
 *  replays/retries never duplicate an alert. WhatsApp "retry" is the
 *  manual queue itself: the row stays logged_only in the centre until
 *  an admin sends via wa.me and marks it sent (actor recorded there). */
export async function notifyAdminNewRequest(db: Db, n: {
  reservationId?: number; subject: string; body: string;
}) {
  const subject = `[Centrico] ${n.subject}`;
  const body = n.body +
    '\n\n— Alerte automatique Centrico : nouvelle demande à confirmer ' +
    'dans l’administration (Réservations / Notifications). ' +
    'Paiement à l’arrivée, aucune confirmation automatique.';
  const emailKey = n.reservationId != null
    ? `admin-alert:${n.reservationId}` : `admin-alert:${n.subject}`;
  const waKey = n.reservationId != null
    ? `admin-alert-wa:${n.reservationId}` : `admin-alert-wa:${n.subject}`;

  const alert = await adminAlertEmail(db);
  const email = !alert.configured
    ? await notify(db, { reservationId: n.reservationId, channel: 'email',
        recipient: alert.email || ADMIN_ALERT_NOT_CONFIGURED,
        event: 'admin_alert', dedupeKey: emailKey, subject, body,
        forceLoggedOnly: alert.email
          ? 'Alerte admin e-mail NON envoyée : adresse d’alerte configurée invalide (ADMIN_ALERT_EMAIL / réglage admin_alert_email).'
          : 'Alerte admin e-mail NON envoyée : aucune adresse d’alerte configurée (ADMIN_ALERT_EMAIL ou réglage admin_alert_email). Alerte visible dans le centre admin.' })
    : await notify(db, { reservationId: n.reservationId, channel: 'email',
        recipient: alert.email, event: 'admin_alert', dedupeKey: emailKey,
        subject, body });

  const wa = await adminWhatsAppNumber(db);
  const whatsapp = await notify(db, { reservationId: n.reservationId,
    channel: 'whatsapp',
    recipient: wa.configured ? wa.number : ADMIN_WHATSAPP_NOT_CONFIGURED,
    event: 'admin_alert', dedupeKey: waKey, subject,
    body: `${subject}\n${body}`,
    forceLoggedOnly: wa.configured
      ? 'Alerte WhatsApp admin NON envoyée automatiquement : aucune API WhatsApp Business connectée (fournisseur + identifiants requis). Envoi manuel via le lien wa.me dans Notifications, puis « Marquer envoyé ».'
      : 'Alerte WhatsApp admin NON envoyée : aucun numéro WhatsApp admin configuré (ADMIN_WHATSAPP_NUMBER ou réglage admin_whatsapp_number) et aucune API WhatsApp Business connectée. Alerte visible dans le centre admin.' });

  return { email, whatsapp, inserted: email.inserted || whatsapp.inserted,
    status: email.status, smtpConfigured: email.smtpConfigured };
}

/** Max SMTP delivery attempts per e-mail row (env EMAIL_MAX_ATTEMPTS,
 *  default 5, clamped 1..10). At the cap the row stays 'failed' with the
 *  last error in detail — visible in the centre, never retried forever. */
export function emailMaxAttempts(): number {
  const n = Number(process.env.EMAIL_MAX_ATTEMPTS);
  return Number.isInteger(n) && n >= 1 && n <= 10 ? n : 5;
}

let attemptsColumnEnsured = false;
/** Additive attempts/last_attempt_at columns (fresh DBs get them from
 *  db/schema*.sql; existing DBs are upgraded here — lib/db.ts untouched).
 *  Runs once per process, only from flushEmailQueue (never inside a
 *  booking transaction). Postgres: IF NOT EXISTS (a duplicate-column
 *  error would abort the caller's transaction); SQLite: guarded ALTER. */
export async function ensureEmailAttemptsColumn(db: Db = getDb()): Promise<void> {
  if (attemptsColumnEnsured) return;
  if (isPostgres) {
    await db.exec('ALTER TABLE notification_logs ADD COLUMN IF NOT EXISTS attempts INTEGER NOT NULL DEFAULT 0');
    await db.exec('ALTER TABLE notification_logs ADD COLUMN IF NOT EXISTS last_attempt_at TEXT');
  } else {
    for (const ddl of [
      'ALTER TABLE notification_logs ADD COLUMN attempts INTEGER NOT NULL DEFAULT 0',
      'ALTER TABLE notification_logs ADD COLUMN last_attempt_at TEXT',
    ]) {
      try { await db.exec(ddl); }
      catch (e: any) {
        if (!/duplicate column/i.test(String(e?.message || e))) throw e;
      }
    }
  }
  attemptsColumnEnsured = true;
}

export async function notify(db: Db, n: {
  reservationId?: number; channel: 'email' | 'whatsapp' | 'admin_dashboard';
  recipient: string; subject: string; body: string;
  event?: NotificationEvent; dedupeKey?: string;
  /** Force an honest logged_only row with this detail (e.g. admin alert
   *  with no/invalid recipient — must not queue for SMTP). */
  forceLoggedOnly?: string;
}) {
  await ensurePhase2Schema(db);
  const smtp = await smtpConfig(db);
  let status: string;
  let detail = '';
  if (n.forceLoggedOnly) {
    status = 'logged_only'; detail = n.forceLoggedOnly;
  } else if (n.channel === 'admin_dashboard') {
    status = 'sent'; detail = 'Alerte visible dans le centre de notifications admin.';
  } else if (n.channel === 'email' && smtp.configured) {
    status = 'queued'; detail = "En file d'envoi SMTP (flush requis).";
  } else if (n.channel === 'email') {
    status = 'logged_only';
    detail = 'SMTP non configuré (hôte/utilisateur/expéditeur + SMTP_PASSWORD) : e-mail NON envoyé, seulement journalisé.';
  } else {
    status = 'logged_only';
    detail = 'Aucune API WhatsApp Business configurée : message NON envoyé automatiquement.';
  }
  const info = await db.prepare(
    `INSERT OR IGNORE INTO notification_logs
       (reservation_id, channel, event, recipient, subject, body, status, detail, dedupe_key)
     VALUES(?,?,?,?,?,?,?,?,?)`
  ).run(n.reservationId ?? null, n.channel, n.event ?? 'info', n.recipient, n.subject, n.body,
    status, detail, n.dedupeKey ?? null);
  const inserted = Number(info.changes) > 0;
  // P0: mirror a NEW booking request's in-app admin alert to external
  // e-mail (same transaction as the booking when called inside one, so
  // the alert can neither be lost nor fire for a rolled-back request).
  // Only on actual insert: deduped replays never re-alert. The mirror is
  // channel='email' + event='admin_alert', so it cannot recurse and does
  // not inflate new_request/whatsapp_inquiry event counts. This hook is
  // why lib/booking.ts needs no edit for the alert.
  if (inserted && n.channel === 'admin_dashboard' &&
      (n.event === 'new_request' || n.event === 'whatsapp_inquiry_registered')) {
    await notifyAdminNewRequest(db, {
      reservationId: n.reservationId, subject: n.subject, body: n.body });
  }
  return { status, smtpConfigured: smtp.configured, inserted };
}

/** Guest notification with honest fallback (P1-tech 2026-12-15).
 *  E-mail is optional on the booking form, so decision messages used
 *  to vanish for guests without one. Routing, in order:
 *   1. valid e-mail -> e-mail channel (queued only if SMTP configured,
 *      else logged_only — notify() decides, never claimed sent);
 *   2. no/invalid e-mail -> WhatsApp MANUAL queue: logged_only row
 *      addressed to the guest's normalized phone, ready-to-send text
 *      in Notifications (wa.me link), marked sent by an admin. No
 *      WhatsApp Business API exists here and none is claimed;
 *   3. no usable phone either -> admin_dashboard alert carrying the
 *      intended message, so it is visible instead of silently lost
 *      (never queued to the house number as a guess).
 *  dedupeKey is suffixed per channel so replays cannot duplicate. */
export async function notifyGuest(db: Db, n: {
  reservationId?: number; email?: string | null; phone?: string | null;
  event: NotificationEvent; subject: string; body: string;
  dedupeKey?: string;
}): Promise<{ channel: 'email' | 'whatsapp' | 'admin_dashboard';
              status: string; inserted: boolean; recipient: string }> {
  const email = (n.email || '').trim();
  if (email && isSafeEmail(email)) {
    const out = await notify(db, { reservationId: n.reservationId,
      channel: 'email', recipient: email, event: n.event,
      subject: n.subject, body: n.body,
      dedupeKey: n.dedupeKey ? `${n.dedupeKey}:email` : undefined });
    return { channel: 'email', recipient: email, ...out };
  }
  const phone = normalizePhoneDigits(n.phone);
  if (phone) {
    const out = await notify(db, { reservationId: n.reservationId,
      channel: 'whatsapp', recipient: phone, event: n.event,
      subject: n.subject, body: n.body,
      dedupeKey: n.dedupeKey ? `${n.dedupeKey}:wa` : undefined,
      forceLoggedOnly: 'Client sans e-mail : message WhatsApp NON envoyé ' +
        'automatiquement (aucune API WhatsApp Business connectée). ' +
        'Envoi manuel via le lien wa.me dans Notifications, puis « Marquer envoyé ».' });
    return { channel: 'whatsapp', recipient: phone, ...out };
  }
  const out = await notify(db, { reservationId: n.reservationId,
    channel: 'admin_dashboard', recipient: 'admin', event: n.event,
    subject: `Client injoignable par e-mail/WhatsApp — ${n.subject}`,
    body: 'Aucun e-mail valide ni numéro WhatsApp utilisable pour ce ' +
      `client : message à transmettre manuellement.\n\n${n.body}`,
    dedupeKey: n.dedupeKey ? `${n.dedupeKey}:admin` : undefined });
  return { channel: 'admin_dashboard', recipient: 'admin', ...out };
}

/** Tomorrow arrival/departure alerts (deduped). On-read from admin overview /
 *  notification center — no cron needed. */
export async function runNotificationSweep(db: Db = getDb(), today?: string): Promise<number> {
  await ensurePhase2Schema(db);
  const base = today ?? new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.parse(base + 'T00:00:00Z') + 86400_000).toISOString().slice(0, 10);
  let created = 0;
  const arrivals = await db.prepare(
    `SELECT r.id, r.reference, r.check_in, u.name AS unit_name, g.full_name
     FROM reservations r JOIN accommodation_units u ON u.id=r.unit_id
     JOIN guests g ON g.id=r.guest_id
     WHERE r.status='CONFIRMED' AND r.check_in = ?`).all(tomorrow) as any[];
  for (const r of arrivals) {
    const out = await notify(db, { reservationId: r.id, channel: 'admin_dashboard', recipient: 'admin',
      event: 'upcoming_arrival', dedupeKey: `arrival:${r.id}:${r.check_in}`,
      subject: `Arrivée demain — ${r.reference}`,
      body: `${r.full_name} arrive demain (${r.check_in}) — ${r.unit_name}. Check-in 14:00–23:00, paiement à l'arrivée.` });
    if (out.inserted) created++;
  }
  const departures = await db.prepare(
    `SELECT r.id, r.reference, r.check_out, u.name AS unit_name, g.full_name
     FROM reservations r JOIN accommodation_units u ON u.id=r.unit_id
     JOIN guests g ON g.id=r.guest_id
     WHERE r.status IN ('CONFIRMED','CHECKED_IN') AND r.check_out = ?`).all(tomorrow) as any[];
  for (const r of departures) {
    const out = await notify(db, { reservationId: r.id, channel: 'admin_dashboard', recipient: 'admin',
      event: 'upcoming_departure', dedupeKey: `departure:${r.id}:${r.check_out}`,
      subject: `Départ demain — ${r.reference}`,
      body: `${r.full_name} part demain (${r.check_out}) — ${r.unit_name}. Check-out 08:00–12:00.` });
    if (out.inserted) created++;
  }
  // --- Vision 5.0 guest-message queue -------------------------------------
  // No WhatsApp Business API exists here: guest WhatsApp messages are
  // QUEUED as logged_only with ready-to-send text; admin sends via the
  // wa.me deep link in the notification center and marks them sent.
  // Email copies queue only when SMTP is configured (notify() decides).
  const guestMsg = async (r: any, event: NotificationEvent, dedupe: string,
    subject: string, body: string) => {
    const wa = await notify(db, { reservationId: r.id, channel: 'whatsapp',
      recipient: r.phone, event, dedupeKey: dedupe + ':wa', subject, body });
    if (wa.inserted) created++;
    if (r.email) {
      const em = await notify(db, { reservationId: r.id, channel: 'email',
        recipient: r.email, event, dedupeKey: dedupe + ':email', subject, body });
      if (em.inserted) created++;
    }
  };
  // Pre-arrival (check-in tomorrow, confirmed): check-in instructions.
  for (const r of await db.prepare(
    `SELECT r.id, r.reference, r.check_in, r.check_out, r.lang, u.name AS unit_name,
            g.full_name, g.phone, g.email
     FROM reservations r JOIN accommodation_units u ON u.id=r.unit_id
     JOIN guests g ON g.id=r.guest_id
     WHERE r.status='CONFIRMED' AND r.check_in = ?`).all(tomorrow) as any[]) {
    const msg = guestNotification(guestLang(r.lang), 'pre_arrival', {
      name: r.full_name, reference: r.reference, unit: guestUnitName(guestLang(r.lang), r.unit_name),
      checkIn: r.check_in, checkOut: r.check_out });
    await guestMsg(r, 'pre_arrival', `prearrival:${r.id}:${r.check_in}`,
      msg.subject, msg.body);
  }
  // Post-stay review request (checked out / completed, checkout yesterday..today).
  const yesterday = new Date(Date.parse(base + 'T00:00:00Z') - 86400_000).toISOString().slice(0, 10);
  for (const r of await db.prepare(
    `SELECT r.id, r.reference, r.check_in, r.check_out, r.lang, u.name AS unit_name,
            g.full_name, g.phone, g.email
     FROM reservations r JOIN accommodation_units u ON u.id=r.unit_id
     JOIN guests g ON g.id=r.guest_id
     WHERE r.status IN ('CHECKED_OUT','COMPLETED')
       AND r.check_out BETWEEN ? AND ?`).all(yesterday, base) as any[]) {
    const msg = guestNotification(guestLang(r.lang), 'post_stay', {
      name: r.full_name, reference: r.reference, unit: guestUnitName(guestLang(r.lang), r.unit_name),
      checkIn: r.check_in, checkOut: r.check_out });
    await guestMsg(r, 'post_stay_review', `poststay:${r.id}:${r.check_out}`,
      msg.subject, msg.body);
  }
  // CRM follow-up reminders due (admin alert, deduped per profile+date).
  try {
    const due = await db.prepare(
      `SELECT phone_norm, display_name, follow_up_at, follow_up_note
       FROM crm_profiles WHERE follow_up_at IS NOT NULL AND follow_up_at <= ?`)
      .all(base) as any[];
    for (const f of due) {
      const out = await notify(db, { channel: 'admin_dashboard', recipient: 'admin',
        event: 'follow_up_due', dedupeKey: `followup:${f.phone_norm}:${f.follow_up_at}`,
        subject: `Relance client à faire — ${f.display_name || f.phone_norm}`,
        body: `Relance prévue le ${f.follow_up_at}${f.follow_up_note ? ' : ' + f.follow_up_note : ''} (voir Clients).` });
      if (out.inserted) created++;
    }
  } catch { /* crm_profiles absent on a pre-Vision5 DB: sweep stays silent */ }
  created += await runAutomationQueue(db, base);
  return created;
}

/** Automation queue additions (Ultimate). Every addition is logged in
 *  automation_jobs AND as a notification (wa.me manual-send queue /
 *  SMTP-if-configured email — never claimed sent). Rules:
 *   - acknowledgment: pending requests from the last 24 h get a queued
 *     "we received it, admin is reviewing" guest message (service msg).
 *   - abandoned follow-up: expired pendings are followed up ONLY when the
 *     guest gave explicit marketing consent (crm_profiles.marketing_consent
 *     or the reservation's marketing_consent). No consent = job logged as
 *     skipped, no guest message queued.
 *   - returning-guest promo suggestion: guests with >=2 confirmed stays
 *     and a completed stay in the last 30 days get an ADMIN suggestion
 *     (never an automatic guest promo; admin decides, promo codes are
 *     created in the Promos module). */
export async function runAutomationQueue(db: Db = getDb(), today?: string): Promise<number> {
  await ensurePhase2Schema(db);
  const base = today ?? new Date().toISOString().slice(0, 10);
  let created = 0;
  const logJob = async (jobType: string, reservationId: number | null,
    phoneNorm: string, status: string, consent: boolean, dedupe: string, detail: string) => {
    const info = await db.prepare(
      `INSERT OR IGNORE INTO automation_jobs(job_type, reservation_id, phone_norm,
         status, consent_verified, dedupe_key, detail)
       VALUES(?,?,?,?,?,?,?)`)
      .run(jobType, reservationId, phoneNorm, status, consent ? 1 : 0, dedupe, detail);
    return Number(info.changes) > 0;
  };
  const norm = (phone: string) => {
    let d = String(phone || '').replace(/\D/g, '');
    if (d.startsWith('00')) d = d.slice(2);
    if (d.startsWith('0') && d.length === 10) return '212' + d.slice(1);
    return d;
  };
  try {
    // Acknowledgment for fresh pending requests (service message).
    for (const r of await db.prepare(
      `SELECT r.id, r.reference, r.check_in, r.check_out, r.lang,
              u.name AS unit_name, g.full_name, g.phone, g.email
       FROM reservations r JOIN guests g ON g.id = r.guest_id
       JOIN accommodation_units u ON u.id = r.unit_id
       WHERE r.status IN ('PENDING_ADMIN_CONFIRMATION','ADMIN_REVIEW')
         AND r.created_at >= datetime('now','-1 days')`).all() as any[]) {
      if (!await logJob('acknowledgment', r.id, norm(r.phone), 'queued', false,
        `ack:${r.id}`, 'Accusé de réception en file (envoi manuel wa.me / SMTP si configuré).'))
        continue;
      const msg = guestNotification(guestLang(r.lang), 'acknowledgment', {
        name: r.full_name, reference: r.reference, unit: guestUnitName(guestLang(r.lang), r.unit_name),
        checkIn: r.check_in, checkOut: r.check_out });
      const wa = await notify(db, { reservationId: r.id, channel: 'whatsapp',
        recipient: r.phone, event: 'acknowledgment', dedupeKey: `ack:${r.id}:wa`,
        subject: msg.subject, body: msg.body });
      if (wa.inserted) created++;
    }
    // Abandoned follow-up: consent-gated, hard.
    for (const r of await db.prepare(
      `SELECT r.id, r.reference, r.check_in, r.check_out, r.marketing_consent, r.lang,
              u.name AS unit_name, g.full_name, g.phone, g.email
       FROM reservations r JOIN guests g ON g.id = r.guest_id
       JOIN accommodation_units u ON u.id = r.unit_id
       WHERE r.status = 'EXPIRED' AND r.cancelled_at >= datetime('now','-7 days')`).all() as any[]) {
      const phoneNorm = norm(r.phone);
      const profile = await db.prepare(
        'SELECT marketing_consent FROM crm_profiles WHERE phone_norm = ?')
        .get(phoneNorm) as any;
      const consent = Number(r.marketing_consent) === 1 ||
        Number(profile?.marketing_consent) === 1;
      if (!consent) {
        await logJob('abandoned_follow_up', r.id, phoneNorm, 'skipped', false,
          `abandoned:${r.id}`, 'Aucun consentement marketing : relance NON envoyée.');
        continue;
      }
      if (!await logJob('abandoned_follow_up', r.id, phoneNorm, 'queued', true,
        `abandoned:${r.id}`, 'Consentement marketing vérifié : relance en file.'))
        continue;
      const msg = guestNotification(guestLang(r.lang), 'abandoned_follow_up', {
        name: r.full_name, reference: r.reference, unit: guestUnitName(guestLang(r.lang), r.unit_name),
        checkIn: r.check_in, checkOut: r.check_out });
      const wa = await notify(db, { reservationId: r.id, channel: 'whatsapp',
        recipient: r.phone, event: 'abandoned_follow_up',
        dedupeKey: `abandoned:${r.id}:wa`,
        subject: msg.subject, body: msg.body });
      if (wa.inserted) created++;
    }
    // Returning-guest promo suggestion (admin-only, never auto-sent).
    const since = new Date(Date.parse(base + 'T00:00:00Z') - 30 * 86400_000)
      .toISOString().slice(0, 10);
    const stays = await db.prepare(
      `SELECT g.phone, g.full_name, COUNT(*) AS n, MAX(r.check_out) AS last_out
       FROM reservations r JOIN guests g ON g.id = r.guest_id
       WHERE r.status IN ('CONFIRMED','CHECKED_IN','CHECKED_OUT','COMPLETED')
       GROUP BY g.phone HAVING COUNT(*) >= 2`).all() as any[];
    for (const g of stays) {
      if (!g.last_out || g.last_out < since) continue;
      const phoneNorm = norm(g.phone);
      if (!await logJob('returning_guest_promo', null, phoneNorm, 'queued', false,
        `returning:${phoneNorm}:${g.last_out}`,
        `Client fidèle (${g.n} séjours) : suggestion promo à valider par l’administration.`))
        continue;
      const out = await notify(db, { channel: 'admin_dashboard', recipient: 'admin',
        event: 'returning_guest_promo', dedupeKey: `returning:${phoneNorm}:${g.last_out}`,
        subject: `Client fidèle — idée promo (${g.full_name})`,
        body: `${g.full_name} compte ${g.n} séjours confirmés (dernier départ ${g.last_out}). ` +
          `Suggestion : créer un code promo dans le module Promos et le lui envoyer manuellement. ` +
          `Aucun message n’a été envoyé automatiquement.` });
      if (out.inserted) created++;
    }
  } catch { /* automation tables absent mid-migration: sweep stays silent */ }
  return created;
}

// ---------------------------------------------------------------------------
// Minimal SMTP client (zero new deps): EHLO, STARTTLS when offered (implicit
// TLS on 465), AUTH LOGIN, one message per connection.
// ---------------------------------------------------------------------------
function smtpSend(cfg: Awaited<ReturnType<typeof smtpConfig>>, to: string, subject: string, body: string): Promise<void> {
  return new Promise((resolve, reject) => {
    // Header/envelope injection guard: From/To are interpolated raw.
    if (!isSafeEmail(cfg.from) || !isSafeEmail(to) || !safeHeaderValue(cfg.user))
      return reject(new Error('SMTP: expéditeur/destinataire invalide (en-tête refusé)'));
    // Plaintext AUTH is refused: credentials only ever cross a TLS socket
    // (implicit TLS on 465, STARTTLS otherwise). The single escape hatch is
    // an explicit non-production opt-in for local test servers.
    const allowPlaintext = process.env.SMTP_ALLOW_PLAINTEXT === '1' &&
      process.env.NODE_ENV !== 'production';
    let socket: Socket;
    const timeout = setTimeout(() => { socket.destroy(); reject(new Error('SMTP timeout')); }, 20000);
    let buffer = '';
    let step = 0;
    const fail = (e: Error) => { clearTimeout(timeout); socket.destroy(); reject(e); };
    const send = (line: string) => socket.write(line + '\r\n');
    const b64 = (s: string) => Buffer.from(s, 'utf8').toString('base64');
    const message = [
      `From: ${cfg.from}`, `To: ${to}`,
      `Subject: =?UTF-8?B?${b64(subject)}?=`,
      'MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8', '',
      body.replace(/\r?\n/g, '\r\n').replace(/^\./gm, '..'), '.',
    ].join('\r\n');

    const onData = (chunk: Buffer) => {
      buffer += chunk.toString('utf8');
      const lines = buffer.split('\r\n');
      const complete = lines.filter((l) => /^\d{3} /.test(l));
      if (!complete.length) return;
      const code = Number(complete[complete.length - 1].slice(0, 3));
      const reply = buffer; buffer = '';
      if (code >= 400) return fail(new Error(`SMTP ${code}: ${reply.trim().slice(0, 200)}`));
      try {
        switch (step) {
          case 0: send('EHLO centrico'); step = 1; break;
          case 1:
            if (cfg.port === 465) { send('AUTH LOGIN'); step = 3; } // already TLS
            else if (/STARTTLS/i.test(reply)) { send('STARTTLS'); step = 2; }
            else if (allowPlaintext) { send('AUTH LOGIN'); step = 3; }
            else return fail(new Error(
              'SMTP: STARTTLS non proposé par le serveur — AUTH en clair refusé (identifiants protégés).'));
            break;
          case 2: {
            const plain = socket;
            plain.removeAllListeners('data');
            socket = tlsConnect({ socket: plain, servername: cfg.host }, () => {
              socket.on('data', onData); send('EHLO centrico'); step = 25;
            });
            socket.on('error', fail);
            break;
          }
          case 25: send('AUTH LOGIN'); step = 3; break;
          case 3: send(b64(cfg.user)); step = 4; break;
          case 4: send(b64(cfg.pass)); step = 5; break;
          case 5: send(`MAIL FROM:<${cfg.from}>`); step = 6; break;
          case 6: send(`RCPT TO:<${to}>`); step = 7; break;
          case 7: send('DATA'); step = 8; break;
          case 8: socket.write(message + '\r\n'); step = 9; break;
          case 9: send('QUIT'); clearTimeout(timeout); socket.end(); resolve(); break;
          default: break;
        }
      } catch (e: any) { fail(e); }
    };

    socket = cfg.port === 465
      ? tlsConnect({ host: cfg.host, port: cfg.port, servername: cfg.host })
      : netConnect({ host: cfg.host, port: cfg.port });
    socket.on('data', onData);
    socket.on('error', fail);
  });
}

/** Attempt delivery of queued emails AND retry failed ones (P0
 *  2026-12-14): a 'failed' row is retried on every flush until
 *  emailMaxAttempts() attempts, then stays 'failed' with the last error
 *  (visible in the notification centre, never silently dropped, never
 *  retried forever). Legacy failed rows (attempts=0) become retryable.
 *  'logged_only' rows are terminal by design: they were recorded while
 *  SMTP / the admin alert address was unconfigured, and flushing must
 *  not suddenly send stale mail once SMTP appears. Only marks 'sent'
 *  on SMTP acceptance. At-least-once: a crash mid-send leaves the row
 *  queued/failed for the next flush (possible duplicate, never loss). */
export async function flushEmailQueue(db: Db = getDb()):
  Promise<{ sent: number; failed: number; queued: number; smtpConfigured: boolean;
            attempted: number; exhausted: number }> {
  await ensurePhase2Schema(db);
  await ensureEmailAttemptsColumn(db);
  const cfg = await smtpConfig(db);
  const maxAttempts = emailMaxAttempts();
  const retryable = `channel='email' AND (status='queued' OR
    (status='failed' AND COALESCE(attempts,0) < ${maxAttempts}))`;
  const rows = await db.prepare(
    `SELECT id, recipient, subject, body, COALESCE(attempts,0) AS attempts
     FROM notification_logs WHERE ${retryable} ORDER BY id LIMIT 50`
  ).all() as any[];
  if (!cfg.configured)
    return { sent: 0, failed: 0, queued: rows.length, smtpConfigured: false,
             attempted: 0, exhausted: 0 };
  let sent = 0, failed = 0, exhausted = 0;
  for (const r of rows) {
    const attempt = Number(r.attempts || 0) + 1;
    try {
      await smtpSend(cfg, r.recipient, r.subject, r.body);
      await db.prepare(
        `UPDATE notification_logs SET status='sent', attempts=?,
           last_attempt_at=datetime('now'), detail=? WHERE id=?`)
        .run(attempt, `Accepté par ${cfg.host}:${cfg.port} (tentative ${attempt}/${maxAttempts}).`, r.id);
      sent++;
    } catch (e: any) {
      const done = attempt >= maxAttempts;
      if (done) exhausted++;
      await db.prepare(
        `UPDATE notification_logs SET status='failed', attempts=?,
           last_attempt_at=datetime('now'), detail=? WHERE id=?`)
        .run(attempt,
          `Échec SMTP (tentative ${attempt}/${maxAttempts}` +
          `${done ? ', abandon après échecs répétés' : ', nouvel essai au prochain flush'}) : ` +
          String(e?.message || e).slice(0, 300), r.id);
      failed++;
    }
  }
  const remaining = await db.prepare(
    `SELECT COUNT(*) AS n FROM notification_logs WHERE ${retryable}`).get() as any;
  return { sent, failed, queued: Number(remaining?.n || 0),
           smtpConfigured: true, attempted: rows.length, exhausted };
}
