import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import { getDb, audit } from '@/lib/db';
import { FLAG_DESCRIPTIONS, FLAG_KEYS, getFlags, setFlag } from '@/lib/flags';
import { providerStatus } from '@/lib/payment-intents';
import { ensurePhase2Schema } from '@/lib/notify';

/** Feature flags: instant booking / online payment / deposit.
 *  All ship OFF (admin approval + pay on arrival). Readable by every
 *  admin role; writable by the OWNER only; every flip is audited. */
export async function GET() {
  let admin;
  try { admin = await requirePermission('flags:read'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  await ensurePhase2Schema();
  const db = getDb();
  return NextResponse.json({
    flags: await getFlags(db),
    descriptions: FLAG_DESCRIPTIONS,
    provider: await providerStatus(db),
    rows: await db.prepare('SELECT * FROM feature_flags ORDER BY key').all(),
    // UI hint only — PATCH enforces owner-only server-side regardless.
    canMutate: hasPermission(admin.role, 'flags:mutate'),
  });
}

const Body = z.object({
  key: z.enum(FLAG_KEYS),
  enabled: z.boolean(),
}).strict();

export async function PATCH(req: Request) {
  let admin; try { admin = await requirePermission('flags:mutate'); }
  catch {
    return NextResponse.json(
      { error: 'Réservé au propriétaire (OWNER) : bascule instant/paiement.' },
      { status: 401 });
  }
  await ensurePhase2Schema();
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  const flags = await setFlag(getDb(), parsed.data.key, parsed.data.enabled, admin.email);
  await audit(admin.email, 'feature_flag_update', 'feature_flag', parsed.data.key,
    parsed.data.enabled ? 'enabled' : 'disabled');
  return NextResponse.json({
    ok: true, flags, provider: await providerStatus(getDb()),
  });
}
