import { NextResponse } from 'next/server';
import { requirePermission } from '@/lib/auth';
import { getDb } from '@/lib/db';
export async function GET(req: Request) {
  try { await requirePermission('calendar:read'); } catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const q = new URL(req.url).searchParams;
  const from = q.get('from') || new Date().toISOString().slice(0, 10);
  const to = q.get('to') || '2999-12-31';
  const db = getDb();
  return NextResponse.json({
    units: await db.prepare(`SELECT u.id, u.name, u.slug, p.name AS property_name
      FROM accommodation_units u JOIN properties p ON p.id=u.property_id ORDER BY p.id,u.id`).all(),
    reservations: await db.prepare(
      `SELECT r.reference, r.unit_id, r.check_in, r.check_out, r.status, r.source, g.full_name
       FROM reservations r JOIN guests g ON g.id=r.guest_id
       WHERE r.check_out >= ? AND r.check_in <= ? AND r.status NOT IN ('REJECTED','CANCELLED','EXPIRED','COMPLETED')`).all(from, to),
    blocks: await db.prepare('SELECT * FROM availability_blocks WHERE end_date >= ? AND start_date <= ?').all(from, to),
    external: await db.prepare('SELECT * FROM external_reservations WHERE check_out >= ? AND check_in <= ?').all(from, to),
  });
}
