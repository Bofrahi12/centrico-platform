import { NextResponse } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { requirePermission } from '@/lib/auth';
import { getDb, audit } from '@/lib/db';

// User management (Roles v2): owner = OWNER, admin = MANAGER,
// staff = RECEPTION, marketing = MARKETING (lib/permissions.ts matrix).
// Owner-only. Existing accounts/credentials are never touched unless the
// owner explicitly acts here; the last active owner cannot be removed.

export async function GET() {
  try { await requirePermission('users:manage'); }
  catch { return NextResponse.json({ error: 'Réservé au propriétaire (Super Admin)' }, { status: 401 }); }
  const users = await getDb().prepare(
    'SELECT id, email, role, active, created_at FROM admin_users ORDER BY id').all();
  return NextResponse.json({ users });
}

const Create = z.object({
  email: z.string().email().max(160),
  password: z.string().min(10).max(200),
  role: z.enum(['admin', 'staff', 'marketing']),
}).strict();

export async function POST(req: Request) {
  let admin; try { admin = await requirePermission('users:manage'); }
  catch { return NextResponse.json({ error: 'Réservé au propriétaire (Super Admin)' }, { status: 401 }); }
  const p = Create.safeParse(await req.json().catch(() => null));
  if (!p.success)
    return NextResponse.json({ error: 'E-mail valide et mot de passe de 10 caractères minimum requis.' }, { status: 400 });
  const db = getDb();
  const email = p.data.email.toLowerCase().trim();
  if (await db.prepare('SELECT id FROM admin_users WHERE email = ?').get(email))
    return NextResponse.json({ error: 'Un compte existe déjà avec cet e-mail.' }, { status: 409 });
  const hash = await bcrypt.hash(p.data.password, 12);
  const r = await db.prepare('INSERT INTO admin_users(email,password_hash,role) VALUES(?,?,?)')
    .run(email, hash, p.data.role);
  await audit(admin.email, 'user_create', 'admin_user', String(r.lastInsertRowid), `${email} (${p.data.role})`);
  return NextResponse.json({ ok: true, id: Number(r.lastInsertRowid) }, { status: 201 });
}

const Patch = z.object({
  id: z.number().int(),
  active: z.boolean().optional(),
  role: z.enum(['owner', 'admin', 'staff', 'marketing']).optional(),
  newPassword: z.string().min(10).max(200).optional(),
}).strict();

export async function PATCH(req: Request) {
  let admin; try { admin = await requirePermission('users:manage'); }
  catch { return NextResponse.json({ error: 'Réservé au propriétaire (Super Admin)' }, { status: 401 }); }
  const p = Patch.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  const db = getDb();
  const target = await db.prepare('SELECT * FROM admin_users WHERE id = ?').get(p.data.id) as any;
  if (!target) return NextResponse.json({ error: 'Compte introuvable' }, { status: 404 });
  // Never lock the business out: last active owner stays active owner.
  const owners = ((await db.prepare(
    "SELECT COUNT(*) n FROM admin_users WHERE role='owner' AND active=1").get()) as any).n as number;
  const demoting = target.role === 'owner' && target.active === 1 &&
    ((p.data.active === false) || (p.data.role && p.data.role !== 'owner'));
  if (demoting && owners <= 1)
    return NextResponse.json({ error: 'Impossible : dernier compte propriétaire actif.' }, { status: 409 });
  if (p.data.active !== undefined)
    await db.prepare('UPDATE admin_users SET active = ? WHERE id = ?')
      .run(p.data.active ? 1 : 0, p.data.id);
  if (p.data.role)
    await db.prepare('UPDATE admin_users SET role = ? WHERE id = ?').run(p.data.role, p.data.id);
  if (p.data.newPassword) {
    await db.prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?')
      .run(await bcrypt.hash(p.data.newPassword, 12), p.data.id);
  }
  if (p.data.active === false || p.data.newPassword)
    await db.prepare('DELETE FROM admin_sessions WHERE admin_id = ?').run(p.data.id);
  await audit(admin.email, 'user_update', 'admin_user', String(p.data.id),
    Object.keys(p.data).filter((k) => k !== 'newPassword').join(',') +
    (p.data.newPassword ? ',password_reset' : ''));
  return NextResponse.json({ ok: true });
}
