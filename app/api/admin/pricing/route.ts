import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth';
import { getDb, audit } from '@/lib/db';
import { isDate } from '@/lib/booking';
export async function GET() {
  try { await requirePermission('pricing:read'); } catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  return NextResponse.json({ seasonalPrices: await getDb().prepare(
    `SELECT s.*, u.name AS unit_name FROM seasonal_prices s
     JOIN accommodation_units u ON u.id = s.unit_id ORDER BY s.start_date`).all() });
}
const Body = z.object({ unitId: z.number().int(), label: z.string().max(120).default(''),
  startDate: z.string().refine(isDate), endDate: z.string().refine(isDate),
  nightlyPriceMad: z.number().int().min(0), weekendPriceMad: z.number().int().min(0).nullable().optional(),
  minStay: z.number().int().min(1).nullable().optional(),
  discountPercent: z.number().int().min(0).max(90).default(0) });
export async function POST(req: Request) {
  let admin; try { admin = await requirePermission('pricing:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success || p.data.endDate < p.data.startDate)
    return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  const d = p.data;
  const r = await getDb().prepare(`INSERT INTO seasonal_prices
    (unit_id,label,start_date,end_date,nightly_price_mad,weekend_price_mad,min_stay,discount_percent)
    VALUES(?,?,?,?,?,?,?,?)`).run(d.unitId, d.label, d.startDate, d.endDate, d.nightlyPriceMad,
    d.weekendPriceMad ?? null, d.minStay ?? null, d.discountPercent);
  await audit(admin.email, 'seasonal_price_create', 'unit', String(d.unitId));
  return NextResponse.json({ id: Number(r.lastInsertRowid) }, { status: 201 });
}
export async function DELETE(req: Request) {
  let admin; try { admin = await requirePermission('pricing:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const id = new URL(req.url).searchParams.get('id');
  await getDb().prepare('DELETE FROM seasonal_prices WHERE id = ?').run(Number(id));
  await audit(admin.email, 'seasonal_price_delete', 'seasonal_price', id || '');
  return NextResponse.json({ ok: true });
}
