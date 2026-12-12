import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { getDb, audit } from '@/lib/db';
import { ensurePhase2Schema } from '@/lib/notify';

const Body = z.object({
  name: z.string().min(2).max(160).optional(), description: z.string().max(4000).optional(),
  capacity: z.number().int().min(1).max(30).optional(),
  bedrooms: z.number().int().min(0).nullable().optional(), beds: z.number().int().min(0).nullable().optional(),
  bathrooms: z.number().int().min(0).nullable().optional(), sizeM2: z.number().int().min(0).nullable().optional(),
  basePriceMad: z.number().int().min(0).nullable().optional(),
  priceVerified: z.boolean().optional(), verified: z.boolean().optional(),
  minStay: z.number().int().min(1).max(90).optional(), cleaningFeeMad: z.number().int().min(0).optional(),
  status: z.enum(['active', 'inactive']).optional(),
  icalImportUrl: z.string().url().nullable().optional().or(z.literal('')),
  icalBookingUrl: z.string().url().nullable().optional().or(z.literal('')),
  icalAirbnbUrl: z.string().url().nullable().optional().or(z.literal('')),
  photoUrl: z.string().max(500).optional(),
}).strict();
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  let admin; try { admin = await requireAdmin(['owner', 'admin']); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const { id } = await params;
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  await ensurePhase2Schema();
  const map: Record<string, string> = { name: 'name', description: 'description', capacity: 'capacity',
    bedrooms: 'bedrooms', beds: 'beds', bathrooms: 'bathrooms', sizeM2: 'size_m2',
    basePriceMad: 'base_price_mad', minStay: 'min_stay', cleaningFeeMad: 'cleaning_fee_mad', status: 'status' };
  const db = getDb(), sets: string[] = [], args: any[] = [];
  for (const [k, col] of Object.entries(map))
    if ((p.data as any)[k] !== undefined) { sets.push(`${col} = ?`); args.push((p.data as any)[k]); }
  if (p.data.priceVerified !== undefined) { sets.push('price_verified = ?'); args.push(p.data.priceVerified ? 1 : 0); }
  if (p.data.verified !== undefined) { sets.push('verified = ?'); args.push(p.data.verified ? 1 : 0); }
  if (p.data.icalImportUrl !== undefined) { sets.push('ical_import_url = ?'); args.push(p.data.icalImportUrl || null); }
  if (p.data.icalBookingUrl !== undefined) { sets.push('ical_booking_url = ?'); args.push(p.data.icalBookingUrl || null); }
  if (p.data.icalAirbnbUrl !== undefined) { sets.push('ical_airbnb_url = ?'); args.push(p.data.icalAirbnbUrl || null); }
  if (sets.length) await db.prepare(`UPDATE accommodation_units SET ${sets.join(', ')}, updated_at = datetime('now') WHERE id = ?`)
    .run(...args, Number(id));
  if (p.data.photoUrl) await db.prepare('INSERT INTO unit_photos(unit_id,url,alt) VALUES(?,?,?)')
    .run(Number(id), p.data.photoUrl, p.data.name || '');
  await audit(admin.email, 'unit_update', 'unit', id, Object.keys(p.data).join(','));
  return NextResponse.json({ ok: true });
}
