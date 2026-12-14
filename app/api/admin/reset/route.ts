import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createHash, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { getDb, tx, audit, getSetting, setSetting } from '@/lib/db';
import { rateLimit, clientIp } from '@/lib/ratelimit';

export const dynamic = 'force-dynamic';

/**
 * One-time owner password reset (forgotten-password recovery).
 * Armed ONLY when ADMIN_RESET_TOKEN_SHA256 + ADMIN_RESET_EXPIRES (epoch ms)
 * are set in the host secret store. The plaintext token is never stored
 * server-side; a successful reset records the token hash in settings so
 * the same token can never be reused, and all admin sessions are revoked.
 * Disarm by removing the env vars after use.
 */
const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

function armed(): { hash: string; expires: number } | null {
  const hash = process.env.ADMIN_RESET_TOKEN_SHA256 || '';
  const expires = Number(process.env.ADMIN_RESET_EXPIRES || 0);
  if (!/^[0-9a-f]{64}$/.test(hash) || !expires || Date.now() > expires) return null;
  return { hash, expires };
}

export async function GET() {
  return NextResponse.json({ enabled: !!armed() });
}

const Body = z.object({
  token: z.string().min(20).max(200),
  email: z.string().email(),
  password: z.string().min(10).max(200),
});

export async function POST(req: Request) {
  if (!rateLimit('admin-reset:' + clientIp(req), 5, 900_000))
    return NextResponse.json({ error: 'Trop de tentatives' }, { status: 429 });
  const cfg = armed();
  if (!cfg)
    return NextResponse.json({ error: 'Réinitialisation désactivée' }, { status: 403 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: 'Données invalides (mot de passe : 10 caractères minimum)' }, { status: 400 });

  const given = Buffer.from(sha256(parsed.data.token), 'hex');
  const expected = Buffer.from(cfg.hash, 'hex');
  if (given.length !== expected.length || !timingSafeEqual(given, expected))
    return NextResponse.json({ error: 'Lien de réinitialisation invalide' }, { status: 403 });

  if ((await getSetting('admin_reset_used_hash', '')) === cfg.hash)
    return NextResponse.json({ error: 'Lien déjà utilisé' }, { status: 403 });

  const email = parsed.data.email.toLowerCase().trim();
  const hash = await bcrypt.hash(parsed.data.password, 12);
  const done = await tx(async (db) => {
    const user = await db.prepare(
      "SELECT id FROM admin_users WHERE email = ? AND active = 1 AND role = 'owner'"
    ).get(email) as { id: number } | undefined;
    if (!user) return false;
    await db.prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?').run(hash, user.id);
    await db.prepare('DELETE FROM admin_sessions WHERE admin_id = ?').run(user.id);
    await setSetting('admin_reset_used_hash', cfg.hash, db);
    return true;
  }, { lockKey: 727_274 });
  if (!done)
    return NextResponse.json({ error: 'Compte introuvable' }, { status: 400 });
  await audit(email, 'owner_password_reset');
  return NextResponse.json({ ok: true });
}
