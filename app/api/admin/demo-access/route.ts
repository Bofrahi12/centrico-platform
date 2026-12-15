import { NextResponse } from 'next/server';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { getDb, audit } from '@/lib/db';
import { rateLimit, clientIp } from '@/lib/ratelimit';

export const dynamic = 'force-dynamic';

/**
 * Temporary owner demo access (STAGING ONLY).
 * Armed only when SETUP_DISABLED=1 (staging marker; production never sets
 * it) AND DEMO_ACCESS_TOKEN_SHA256 + DEMO_ACCESS_EXPIRES (epoch ms, <=24h
 * window enforced at arming time) are in the host secret store. The
 * plaintext token exists only in the magic link handed to the owner;
 * the server stores/compares only its SHA-256 hash. A valid link creates
 * a normal admin session (max 24h) for the seeded owner and redirects to
 * the integrations center. Every use is audit-logged. Disarm by removing
 * the env vars (or letting expiry pass).
 */
const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

function armed(): { hash: string; expires: number } | null {
  if (process.env.SETUP_DISABLED !== '1') return null;
  const hash = process.env.DEMO_ACCESS_TOKEN_SHA256 || '';
  const expires = Number(process.env.DEMO_ACCESS_EXPIRES || 0);
  if (!/^[0-9a-f]{64}$/.test(hash) || !expires || Date.now() > expires) return null;
  return { hash, expires };
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const cfg = armed();
  if (!cfg) return NextResponse.json({ enabled: false }, { status: 403 });
  if (!rateLimit('demo-access:' + clientIp(req), 10, 900_000))
    return NextResponse.json({ error: 'Trop de tentatives' }, { status: 429 });
  const token = url.searchParams.get('token') || '';
  const given = Buffer.from(sha256(token), 'hex');
  const expected = Buffer.from(cfg.hash, 'hex');
  if (!token || given.length !== expected.length || !timingSafeEqual(given, expected))
    return NextResponse.json({ error: 'Lien invalide ou expiré' }, { status: 403 });

  const db = getDb();
  const owner = await db.prepare(
    "SELECT id, email FROM admin_users WHERE active = 1 AND role = 'owner' ORDER BY id LIMIT 1"
  ).get() as { id: number; email: string } | undefined;
  if (!owner) return NextResponse.json({ error: 'Compte introuvable' }, { status: 400 });

  const sessionToken = randomBytes(32).toString('hex');
  const sessionExpires = new Date(Math.min(cfg.expires, Date.now() + 24 * 3600_000)).toISOString();
  await db.prepare('INSERT INTO admin_sessions(id, admin_id, expires_at) VALUES(?,?,?)')
    .run(sha256(sessionToken), owner.id, sessionExpires);
  (await cookies()).set('centrico_admin_session', sessionToken, {
    httpOnly: true, sameSite: 'lax', path: '/',
    secure: process.env.NODE_ENV === 'production',
    maxAge: Math.max(60, Math.floor((Date.parse(sessionExpires) - Date.now()) / 1000)),
  });
  await audit(owner.email, 'demo_access_login', 'admin', String(owner.id), 'staging magic link');
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || url.host;
  const proto = req.headers.get('x-forwarded-proto') || 'https';
  return NextResponse.redirect(`${proto}://${host}/admin/integrations`);
}
