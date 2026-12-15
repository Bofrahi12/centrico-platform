import { NextResponse } from 'next/server';
import { audit, getDb } from '@/lib/db';
import { verifyWhatsAppWebhook } from '@/lib/integrations';

// Meta WhatsApp webhook. GET = hub verification against the encrypted
// verify token. POST = event receipt: deduped by message id in
// notification_logs (dedupe_key), audited, never auto-replies.
export async function GET(req: Request) {
  const u = new URL(req.url);
  const challenge = await verifyWhatsAppWebhook(
    u.searchParams.get('hub.mode') || '',
    u.searchParams.get('hub.verify_token') || '',
    u.searchParams.get('hub.challenge') || '');
  if (challenge === null) return new NextResponse('Forbidden', { status: 403 });
  return new NextResponse(challenge, { status: 200 });
}

export async function POST(req: Request) {
  const body: any = await req.json().catch(() => null);
  const db = getDb();
  let recorded = 0;
  try {
    for (const entry of body?.entry || [])
      for (const change of entry?.changes || [])
        for (const msg of change?.value?.messages || []) {
          const r = await db.prepare(
            `INSERT OR IGNORE INTO notification_logs(channel,event,recipient,subject,body,status,dedupe_key)
             VALUES('whatsapp','info',?,'WhatsApp entrant',?,'logged_only',?)`)
            .run(String(msg.from || ''), String(msg.text?.body || msg.type || '').slice(0, 500),
              `wa-webhook:${msg.id}`);
          if (Number((r as any).changes ?? 0) > 0) recorded++;
        }
    if (recorded) await audit('whatsapp-webhook', 'integration_whatsapp_event',
      'integrations', 'whatsapp', `${recorded} message(s)`);
  } catch { /* never fail Meta delivery on logging */ }
  return NextResponse.json({ ok: true, recorded });
}
