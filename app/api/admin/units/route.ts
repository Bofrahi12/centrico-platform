import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { getDb, audit, getSetting } from '@/lib/db';
import { ensurePhase2Schema } from '@/lib/notify';

export async function GET() {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  await ensurePhase2Schema();
  const db = getDb();
  const units = await db.prepare(
    `SELECT u.*, p.name AS property_name,
       (SELECT url FROM unit_photos WHERE unit_id = u.id ORDER BY sort_order LIMIT 1) AS photo
     FROM accommodation_units u JOIN properties p ON p.id = u.property_id ORDER BY p.id, u.id`).all();
  const photos = await db.prepare(
    `SELECT id, unit_id, url, alt, sort_order, mime_type, size_bytes,
            CASE WHEN data_base64 IS NOT NULL THEN 1 ELSE 0 END AS uploaded
     FROM unit_photos ORDER BY unit_id, sort_order, id`).all() as any[];
  return NextResponse.json({
    units: (units as any[]).map((u) => ({
      ...u, photos: photos.filter((ph) => ph.unit_id === u.id) })),
    detectedUnitsPending: await getSetting('detected_units_pending', '', db),
  });
}
const Body = z.object({
  propertyId: z.number().int(), slug: z.string().regex(/^[a-z0-9-]+$/), name: z.string().min(2).max(160),
  description: z.string().max(4000).default(''), capacity: z.number().int().min(1).max(30).default(2),
  bedrooms: z.number().int().min(0).nullable().optional(), beds: z.number().int().min(0).nullable().optional(),
  bathrooms: z.number().int().min(0).nullable().optional(), sizeM2: z.number().int().min(0).nullable().optional(),
  basePriceMad: z.number().int().min(0).nullable().optional(), minStay: z.number().int().min(1).max(90).default(1),
  cleaningFeeMad: z.number().int().min(0).default(0), photoUrl: z.string().max(500).optional(),
});
export async function POST(req: Request) {
  let admin; try { admin = await requireAdmin(['owner', 'admin']); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  const d = p.data, db = getDb();
  try {
    const r = await db.prepare(`INSERT INTO accommodation_units
      (property_id,slug,name,description,capacity,bedrooms,beds,bathrooms,size_m2,base_price_mad,
       min_stay,cleaning_fee_mad,verified,ical_export_token) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,0,?)`)
      .run(d.propertyId, d.slug, d.name, d.description, d.capacity, d.bedrooms ?? null, d.beds ?? null,
        d.bathrooms ?? null, d.sizeM2 ?? null, d.basePriceMad ?? null, d.minStay, d.cleaningFeeMad,
        randomBytes(16).toString('hex'));
    if (d.photoUrl) await db.prepare('INSERT INTO unit_photos(unit_id,url,alt) VALUES(?,?,?)')
      .run(Number(r.lastInsertRowid), d.photoUrl, d.name);
    await audit(admin.email, 'unit_create', 'unit', d.slug);
    return NextResponse.json({ id: Number(r.lastInsertRowid) }, { status: 201 });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 409 }); }
}
