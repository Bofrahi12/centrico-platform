import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { getDb, tx } from './db';
import { hasPermission, type Permission, type Role } from './permissions';

export type { Role };
export interface AdminUser { id: number; email: string; role: Role }

const COOKIE = 'centrico_admin_session';
const hashToken = (t: string) => createHash('sha256').update(t).digest('hex');

// Precomputed bcrypt hash compared against when the email does not exist,
// so login timing does not reveal which emails have accounts.
const DUMMY_HASH = '$2b$12$g5fEEFhM7l7JgOynpaRa7OVg1MqCHC9Cva2LjMsGtUPcG8ohKFA7q';

export async function login(email: string, password: string): Promise<AdminUser | null> {
  // Reserved staging-test accounts can only sign in while the staging
  // test-admin env is armed; removing the env disables them immediately
  // on restart, even if the row still exists in the ephemeral DB.
  const normalized = email.toLowerCase().trim();
  if (normalized.endsWith(STAGING_TEST_EMAIL_SUFFIX)) {
    const cfg = stagingTestAdminConfig();
    if (!cfg || cfg.email !== normalized) {
      await bcrypt.compare(password, DUMMY_HASH);
      return null;
    }
  }
  const db = getDb();
  const user = await db.prepare('SELECT * FROM admin_users WHERE email = ? AND active = 1')
    .get(email.toLowerCase().trim()) as any;
  const ok = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !ok) return null;
  const token = randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + 7 * 86400_000).toISOString();
  await db.prepare('INSERT INTO admin_sessions(id, admin_id, expires_at) VALUES(?,?,?)')
    .run(hashToken(token), user.id, expires);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: 'lax', path: '/',
    secure: process.env.NODE_ENV === 'production', maxAge: 7 * 86400,
  });
  return { id: user.id, email: user.email, role: user.role };
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await getDb().prepare('DELETE FROM admin_sessions WHERE id = ?').run(hashToken(token));
  jar.delete(COOKIE);
}

export async function currentAdmin(): Promise<AdminUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const row = await getDb().prepare(
    `SELECT u.id, u.email, u.role FROM admin_sessions s
     JOIN admin_users u ON u.id = s.admin_id
     WHERE s.id = ? AND s.expires_at > datetime('now') AND u.active = 1`
  ).get(hashToken(token)) as AdminUser | undefined;
  if (row && row.email.endsWith(STAGING_TEST_EMAIL_SUFFIX)) {
    const cfg = stagingTestAdminConfig();
    if (!cfg || cfg.email !== row.email) return null;
  }
  return row ?? null;
}

/** Role gate. Default excludes marketing (least privilege): routes that
 *  marketing may use must opt in explicitly, preferably via
 *  requirePermission so the matrix in lib/permissions.ts decides. */
export async function requireAdmin(roles: Role[] = ['owner', 'admin', 'staff']): Promise<AdminUser> {
  const admin = await currentAdmin();
  if (!admin || !roles.includes(admin.role))
    throw Object.assign(new Error('Non autorisé'), { code: 'UNAUTHORIZED', status: 401 });
  return admin;
}

/** Permission gate (Roles v2 matrix, enforced server-side). */
export async function requirePermission(permission: Permission): Promise<AdminUser> {
  const admin = await currentAdmin();
  if (!admin || !hasPermission(admin.role, permission))
    throw Object.assign(new Error('Non autorisé'), { code: 'UNAUTHORIZED', status: 401 });
  return admin;
}

/** Number of admin accounts — 0 means first-run setup is still open. */
export async function adminCount(): Promise<number> {
  const row = await getDb().prepare('SELECT COUNT(*) AS n FROM admin_users').get() as { n: number };
  return row.n;
}

/**
 * First-run setup: create the owner account ONLY while no admin exists.
 * The count check and insert run in one locked transaction, so setup
 * permanently disables itself the moment the first account is created.
 * Returns null if an admin already exists.
 */
export async function createFirstAdmin(email: string, password: string): Promise<AdminUser | null> {
  const hash = await bcrypt.hash(password, 12);
  // Advisory lock (Postgres) / serialized IMMEDIATE tx (SQLite): two
  // concurrent first-run setups cannot both create an owner.
  return tx(async (db) => {
    const { n } = await db.prepare('SELECT COUNT(*) AS n FROM admin_users').get() as { n: number };
    if (n > 0) return null;
    const r = await db.prepare(`INSERT INTO admin_users(email,password_hash,role) VALUES(?,?,'owner')`)
      .run(email.toLowerCase().trim(), hash);
    return { id: Number(r.lastInsertRowid), email: email.toLowerCase().trim(), role: 'owner' as const };
  }, { lockKey: 727_273 });
}

/**
 * Staging owner seeding: when SETUP_DISABLED=1, public setup is closed
 * and the owner account is created at boot from STAGING_OWNER_EMAIL /
 * STAGING_OWNER_PASSWORD env vars (secret store only, never in code).
 * Idempotent: createFirstAdmin no-ops once any admin exists, so this is
 * safe on every boot and survives ephemeral-DB wipes on redeploy.
 */
export async function ensureEnvOwner(): Promise<void> {
  if (process.env.SETUP_DISABLED !== '1') return;
  const email = process.env.STAGING_OWNER_EMAIL;
  const password = process.env.STAGING_OWNER_PASSWORD;
  if (!email || !password || password.length < 10) return;
  await createFirstAdmin(email, password);
}

/**
 * Isolated staging acceptance account (STAGING ONLY).
 *
 * Armed ONLY when ALL of these env vars are set in the host secret store:
 *   SETUP_DISABLED=1                 (staging marker; production never sets it)
 *   STAGING_TEST_ADMIN_ENABLED=1     (explicit opt-in)
 *   STAGING_TEST_ADMIN_EMAIL         (must end with @staging-test.local)
 *   STAGING_TEST_ADMIN_PASSWORD_HASH (bcrypt hash only — never plaintext)
 * Hard refusals: production hostnames (centrico.ma / www.centrico.ma in
 * RENDER_EXTERNAL_URL or SITE_URL) and Postgres DATABASE_URL (production-
 * like) both disable it regardless of the flags above.
 *
 * The account (role 'admin', synthetic data only) is upserted at boot.
 * Disable/delete: remove the STAGING_TEST_ADMIN_* env vars and restart —
 * login and existing sessions are then refused immediately (see login()
 * and currentAdmin()); the row disappears with the ephemeral staging DB
 * or can be deleted from admin_users by the owner. It has no production
 * access: production has a separate DB and never sets these vars.
 */
export const STAGING_TEST_EMAIL_SUFFIX = '@staging-test.local';

export function stagingTestAdminConfig(
  env: Record<string, string | undefined> = process.env,
): { email: string; passwordHash: string } | null {
  if (env.SETUP_DISABLED !== '1') return null;
  if (env.STAGING_TEST_ADMIN_ENABLED !== '1') return null;
  const email = (env.STAGING_TEST_ADMIN_EMAIL || '').toLowerCase().trim();
  const passwordHash = env.STAGING_TEST_ADMIN_PASSWORD_HASH || '';
  if (!email.endsWith(STAGING_TEST_EMAIL_SUFFIX)) return null;
  if (!/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(passwordHash)) return null;
  for (const u of [env.RENDER_EXTERNAL_URL, env.SITE_URL]) {
    if (!u) continue;
    try {
      const host = new URL(u).hostname;
      if (host === 'centrico.ma' || host === 'www.centrico.ma') return null;
    } catch { /* unparseable URL: ignore */ }
  }
  if (env.DATABASE_URL && /^postgres(ql)?:\/\//.test(env.DATABASE_URL)) return null;
  return { email, passwordHash };
}

export async function ensureStagingTestAdmin(): Promise<void> {
  const cfg = stagingTestAdminConfig();
  if (!cfg) return;
  await getDb().prepare(
    `INSERT INTO admin_users(email,password_hash,role,active) VALUES(?,?,'admin',1)
     ON CONFLICT(email) DO UPDATE SET password_hash=excluded.password_hash,
       role='admin', active=1`
  ).run(cfg.email, cfg.passwordHash);
}
