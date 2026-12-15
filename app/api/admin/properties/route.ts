import { NextResponse } from 'next/server';
import { bustCatalogCache } from '@/components/server-data';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth';
import { getDb, audit } from '@/lib/db';
export async function GET() {
  try { await requirePermission('units:read'); } catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  return NextResponse.json({ properties: await getDb().prepare('SELECT * FROM properties ORDER BY id').all() });
}
const Body = z.object({ slug: z.string().regex(/^[a-z0-9-]+$/), name: z.string().min(2).max(120),
  address: z.string().min(3).max(300), city: z.string().max(80).default('Tanger'),
  postalCode: z.string().max(12).optional(), description: z.string().max(4000).default(''),
  facilities: z.array(z.string().max(120)).max(30).default([]), photo: z.string().max(500).optional() });
export async function POST(req: Request) {
  let admin; try { admin = await requirePermission('units:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  const d = p.data;
  try {
    const r = await getDb().prepare(`INSERT INTO properties(slug,name,address,city,postal_code,description,facilities,photo,verified)
      VALUES(?,?,?,?,?,?,?,?,0)`).run(d.slug, d.name, d.address, d.city, d.postalCode || null,
      d.description, JSON.stringify(d.facilities), d.photo || null);
    await audit(admin.email, 'property_create', 'property', d.slug);
    bustCatalogCache();
    return NextResponse.json({ id: Number(r.lastInsertRowid) }, { status: 201 });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 409 }); }
}
