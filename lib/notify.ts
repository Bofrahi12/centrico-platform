import { connect as netConnect, type Socket } from 'node:net';
import { connect as tlsConnect } from 'node:tls';
import { getDb, getSetting, ensurePhase2Schema, type Db } from './db';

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
  | 'upcoming_arrival' | 'upcoming_departure' | 'sync_failure' | 'info';

export async function smtpConfig(db: Db = getDb()) {
  const host = await getSetting('smtp_host', '', db);
  const user = await getSetting('smtp_user', '', db);
  const from = await getSetting('smtp_from', '', db);
  const port = Number(await getSetting('smtp_port', '587', db)) || 587;
  const pass = process.env.SMTP_PASSWORD || '';
  return { host, user, from, port, pass, configured: Boolean(host && user && from && pass) };
}

export async function notify(db: Db, n: {
  reservationId?: number; channel: 'email' | 'whatsapp' | 'admin_dashboard';
  recipient: string; subject: string; body: string;
  event?: NotificationEvent; dedupeKey?: string;
}) {
  await ensurePhase2Schema(db);
  const smtp = await smtpConfig(db);
  let status: string;
  let detail = '';
  if (n.channel === 'admin_dashboard') {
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
  return { status, smtpConfigured: smtp.configured, inserted: Number(info.changes) > 0 };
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
  return created;
}

// ---------------------------------------------------------------------------
// Minimal SMTP client (zero new deps): EHLO, STARTTLS when offered (implicit
// TLS on 465), AUTH LOGIN, one message per connection.
// ---------------------------------------------------------------------------
function smtpSend(cfg: Awaited<ReturnType<typeof smtpConfig>>, to: string, subject: string, body: string): Promise<void> {
  return new Promise((resolve, reject) => {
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
            if (cfg.port !== 465 && /STARTTLS/i.test(reply)) { send('STARTTLS'); step = 2; }
            else { send('AUTH LOGIN'); step = 3; }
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

/** Attempt delivery of queued emails; only marks 'sent' on SMTP acceptance. */
export async function flushEmailQueue(db: Db = getDb()):
  Promise<{ sent: number; failed: number; queued: number; smtpConfigured: boolean }> {
  await ensurePhase2Schema(db);
  const cfg = await smtpConfig(db);
  const rows = await db.prepare(
    "SELECT id, recipient, subject, body FROM notification_logs WHERE channel='email' AND status='queued' ORDER BY id LIMIT 50"
  ).all() as any[];
  if (!cfg.configured) return { sent: 0, failed: 0, queued: rows.length, smtpConfigured: false };
  let sent = 0, failed = 0;
  for (const r of rows) {
    try {
      await smtpSend(cfg, r.recipient, r.subject, r.body);
      await db.prepare("UPDATE notification_logs SET status='sent', detail=? WHERE id=?")
        .run(`Accepté par ${cfg.host}:${cfg.port}.`, r.id);
      sent++;
    } catch (e: any) {
      await db.prepare("UPDATE notification_logs SET status='failed', detail=? WHERE id=?")
        .run('Échec SMTP : ' + String(e?.message || e).slice(0, 300), r.id);
      failed++;
    }
  }
  return { sent, failed, queued: 0, smtpConfigured: true };
}
