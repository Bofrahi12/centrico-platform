import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth';
import { getDb, audit } from '@/lib/db';
import { isDate } from '@/lib/booking';
export async function GET() {
  try { await requirePermission('calendar:read'); } catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  return NextResponse.json({ blocks: await getDb().prepare(
    `SELECT b.*, u.name AS unit_name FROM availability_blocks b
     JOIN accommodation_units u ON u.id = b.unit_id ORDER BY b.start_date`).all() });
}
const Body = z.object({ unitId: z.number().int(), startDate: z.string().refine(isDate),
  endDate: z.string().refine(isDate),
  reason: z.enum(['blocked', 'maintenance', 'manual_emergency']).default('blocked'),
  note: z.string().max(300).default('') });
export async function POST(req: Request) {
  let admin; try { admin = await requirePermission('reservations:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success || p.data.endDate <= p.data.startDate)
    return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  const d = p.data;
  const r = await getDb().prepare('INSERT INTO availability_blocks(unit_id,start_date,end_date,reason,note) VALUES(?,?,?,?,?)')
    .run(d.unitId, d.startDate, d.endDate, d.reason, d.note);
  await audit(admin.email, 'block_create', 'unit', String(d.unitId), d.reason);
  return NextResponse.json({ id: Number(r.lastInsertRowid) }, { status: 201 });
}
export async function DELETE(req: Request) {
  let admin; try { admin = await requirePermission('reservations:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const id = new URL(req.url).searchParams.get('id');
  await getDb().prepare('DELETE FROM availability_blocks WHERE id = ?').run(Number(id));
  await audit(admin.email, 'block_delete', 'block', id || '');
  return NextResponse.json({ ok: true });
}
