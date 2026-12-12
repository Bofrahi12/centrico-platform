import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import { getDb, audit } from '@/lib/db';
import { isDate } from '@/lib/booking';
import { listPromos, normalizePromoCode } from '@/lib/offers';
import { ensurePhase2Schema } from '@/lib/notify';

/** Promo codes. Marketing may read; creating/changing a code changes
 *  prices, so mutations are manager+ (promos:mutate). */
export async function GET() {
  let admin;
  try { admin = await requirePermission('promos:read'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  await ensurePhase2Schema();
  return NextResponse.json({
    promos: await listPromos(),
    canMutate: hasPermission(admin.role, 'promos:mutate'),
  });
}

const Create = z.object({
  code: z.string().min(3).max(40),
  description: z.string().max(300).default(''),
  discountType: z.enum(['percent', 'fixed']).default('percent'),
  discountValue: z.number().int().min(1).max(100000),
  minNights: z.number().int().min(1).max(90).default(1),
  maxUses: z.number().int().min(1).nullable().optional(),
  startsOn: z.string().refine(isDate).nullable().optional(),
  endsOn: z.string().refine(isDate).nullable().optional(),
  active: z.boolean().default(true),
}).strict();

export async function POST(req: Request) {
  let admin; try { admin = await requirePermission('promos:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  await ensurePhase2Schema();
  const parsed = Create.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  const d = parsed.data;
  if (d.discountType === 'percent' && d.discountValue > 90)
    return NextResponse.json({ error: 'Remise en % : 90 maximum.' }, { status: 400 });
  if (d.startsOn && d.endsOn && d.endsOn < d.startsOn)
    return NextResponse.json({ error: 'Dates de validité invalides.' }, { status: 400 });
  const code = normalizePromoCode(d.code);
  if (code.length < 3) return NextResponse.json({ error: 'Code promo invalide.' }, { status: 400 });
  try {
    const r = await getDb().prepare(
      `INSERT INTO promo_codes(code, description, discount_type, discount_value,
         min_nights, max_uses, starts_on, ends_on, active, created_by)
       VALUES(?,?,?,?,?,?,?,?,?,?)`)
      .run(code, d.description, d.discountType, d.discountValue, d.minNights,
        d.maxUses ?? null, d.startsOn ?? null, d.endsOn ?? null,
        d.active ? 1 : 0, admin.email);
    await audit(admin.email, 'promo_create', 'promo_code', code,
      `${d.discountType} ${d.discountValue}`);
    return NextResponse.json({ ok: true, id: Number(r.lastInsertRowid), code }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: 'Code déjà existant.', code: 'DUPLICATE' }, { status: 409 });
  }
}

const Patch = z.object({
  id: z.number().int(),
  active: z.boolean().optional(),
  description: z.string().max(300).optional(),
  maxUses: z.number().int().min(1).nullable().optional(),
  endsOn: z.string().refine(isDate).nullable().optional(),
}).strict();

export async function PATCH(req: Request) {
  let admin; try { admin = await requirePermission('promos:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  await ensurePhase2Schema();
  const parsed = Patch.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  const d = parsed.data, sets: string[] = [], args: any[] = [];
  if (d.active !== undefined) { sets.push('active = ?'); args.push(d.active ? 1 : 0); }
  if (d.description !== undefined) { sets.push('description = ?'); args.push(d.description); }
  if (d.maxUses !== undefined) { sets.push('max_uses = ?'); args.push(d.maxUses); }
  if (d.endsOn !== undefined) { sets.push('ends_on = ?'); args.push(d.endsOn); }
  if (sets.length)
    await getDb().prepare(
      `UPDATE promo_codes SET ${sets.join(', ')}, updated_at = datetime('now') WHERE id = ?`)
      .run(...args, d.id);
  await audit(admin.email, 'promo_update', 'promo_code', String(d.id),
    Object.keys(d).filter((k) => k !== 'id').join(','));
  return NextResponse.json({ ok: true, promos: await listPromos() });
}
