import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import { getDb, audit } from '@/lib/db';
import { listAddons } from '@/lib/offers';
import { ensurePhase2Schema } from '@/lib/notify';

/** Add-on services (petit-déjeuner, transfert aéroport, lit bébé…).
 *  Prices are management-set; nothing is seeded with invented prices —
 *  the catalogue starts empty until admin creates real services. */
export async function GET() {
  let admin;
  try { admin = await requirePermission('addons:read'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  await ensurePhase2Schema();
  return NextResponse.json({
    addons: await listAddons(),
    canMutate: hasPermission(admin.role, 'addons:mutate'),
  });
}

const Create = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/).max(60),
  name: z.string().min(2).max(120),
  description: z.string().max(500).default(''),
  priceMad: z.number().int().min(0).max(100000),
  priceUnit: z.enum(['per_stay', 'per_night', 'per_guest']).default('per_stay'),
  active: z.boolean().default(true),
}).strict();

export async function POST(req: Request) {
  let admin; try { admin = await requirePermission('addons:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  await ensurePhase2Schema();
  const parsed = Create.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  const d = parsed.data;
  try {
    const r = await getDb().prepare(
      `INSERT INTO addon_services(slug, name, description, price_mad, price_unit, active)
       VALUES(?,?,?,?,?,?)`)
      .run(d.slug, d.name, d.description, d.priceMad, d.priceUnit, d.active ? 1 : 0);
    await audit(admin.email, 'addon_create', 'addon_service', d.slug, `${d.priceMad} MAD`);
    return NextResponse.json({ ok: true, id: Number(r.lastInsertRowid) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Slug déjà existant.', code: 'DUPLICATE' }, { status: 409 });
  }
}

const Patch = z.object({
  id: z.number().int(),
  name: z.string().min(2).max(120).optional(),
  description: z.string().max(500).optional(),
  priceMad: z.number().int().min(0).max(100000).optional(),
  priceUnit: z.enum(['per_stay', 'per_night', 'per_guest']).optional(),
  active: z.boolean().optional(),
}).strict();

export async function PATCH(req: Request) {
  let admin; try { admin = await requirePermission('addons:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  await ensurePhase2Schema();
  const parsed = Patch.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  const d = parsed.data, sets: string[] = [], args: any[] = [];
  const map: Record<string, string> = {
    name: 'name', description: 'description', priceMad: 'price_mad', priceUnit: 'price_unit',
  };
  for (const [k, col] of Object.entries(map))
    if ((d as any)[k] !== undefined) { sets.push(`${col} = ?`); args.push((d as any)[k]); }
  if (d.active !== undefined) { sets.push('active = ?'); args.push(d.active ? 1 : 0); }
  if (sets.length)
    await getDb().prepare(
      `UPDATE addon_services SET ${sets.join(', ')}, updated_at = datetime('now') WHERE id = ?`)
      .run(...args, d.id);
  await audit(admin.email, 'addon_update', 'addon_service', String(d.id),
    Object.keys(d).filter((k) => k !== 'id').join(','));
  return NextResponse.json({ ok: true, addons: await listAddons() });
}
