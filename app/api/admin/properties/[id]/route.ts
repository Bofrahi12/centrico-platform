import { NextResponse } from 'next/server';
import { bustCatalogCache } from '@/components/server-data';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth';
import { getDb, audit } from '@/lib/db';
const Body = z.object({ name: z.string().min(2).max(120).optional(), address: z.string().max(300).optional(),
  postalCode: z.string().max(12).nullable().optional(), description: z.string().max(4000).optional(),
  facilities: z.array(z.string().max(120)).max(30).optional(), photo: z.string().max(500).optional(),
  status: z.enum(['active', 'inactive']).optional(), verified: z.boolean().optional() }).strict();
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  let admin; try { admin = await requirePermission('units:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const { id } = await params;
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  const sets: string[] = [], args: any[] = [], d: any = p.data;
  for (const [k, col] of Object.entries({ name: 'name', address: 'address', postalCode: 'postal_code',
    description: 'description', photo: 'photo', status: 'status' }))
    if (d[k] !== undefined) { sets.push(`${col} = ?`); args.push(d[k]); }
  if (d.facilities) { sets.push('facilities = ?'); args.push(JSON.stringify(d.facilities)); }
  if (d.verified !== undefined) { sets.push('verified = ?'); args.push(d.verified ? 1 : 0); }
  if (sets.length) await getDb().prepare(`UPDATE properties SET ${sets.join(', ')}, updated_at = datetime('now') WHERE id = ?`)
    .run(...args, Number(id));
  await audit(admin.email, 'property_update', 'property', id);
  bustCatalogCache();
  return NextResponse.json({ ok: true });
}
