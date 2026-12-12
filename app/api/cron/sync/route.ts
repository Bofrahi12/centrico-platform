import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { expirePendingReservations } from '@/lib/booking';
import { dueSyncRetries, runSyncJob } from '@/lib/channel';
import { flushEmailQueue, runNotificationSweep } from '@/lib/notify';
import { rateLimit, clientIp } from '@/lib/ratelimit';

/** Scheduled-sync endpoint (cron-ready). Protect with CRON_SECRET (env):
 *  call POST /api/cron/sync with header `x-cron-secret: <secret>` from a
 *  Render Cron Job / external scheduler, e.g. every 30–60 minutes.
 *  Without CRON_SECRET configured the endpoint is DISABLED (503) — it
 *  never runs unauthenticated. One call: expires stale holds, retries
 *  due sync jobs, runs a fresh iCal sync for configured units, runs the
 *  notification/automation sweep and flushes queued SMTP email. */
function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET || '';
  if (!secret) return false;
  const provided = req.headers.get('x-cron-secret') ||
    (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!provided || provided.length !== secret.length) return false;
  try {
    return timingSafeEqual(Buffer.from(provided), Buffer.from(secret));
  } catch { return false; }
}

export async function POST(req: Request) {
  if (!process.env.CRON_SECRET)
    return NextResponse.json(
      { error: 'Sync planifiée non configurée (CRON_SECRET absent).' },
      { status: 503 });
  if (!rateLimit('cron:' + clientIp(req), 30, 60_000))
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  if (!authorized(req))
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

  const expired = await expirePendingReservations();
  const retries = [];
  for (const job of await dueSyncRetries()) {
    const out = await runSyncJob({
      unitId: job.unit_id ?? undefined, trigger: 'scheduled',
      actor: 'cron', jobId: job.id,
    });
    retries.push({ jobId: job.id, status: out.job.status });
  }
  const fresh = await runSyncJob({ trigger: 'scheduled', actor: 'cron' });
  const notificationsCreated = await runNotificationSweep();
  const email = await flushEmailQueue().catch(() => null);
  return NextResponse.json({
    ok: true, expiredHolds: expired, retries,
    syncJob: { id: fresh.job.id, status: fresh.job.status, results: fresh.results },
    notificationsCreated, email,
  });
}
