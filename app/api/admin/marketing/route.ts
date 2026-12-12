import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth';
import { getDb, audit } from '@/lib/db';
import { isDate } from '@/lib/booking';
import { marketingModule } from '@/lib/marketing';
import { ensurePhase2Schema } from '@/lib/notify';

/** Marketing module: leads (attribution, no guest PII), UTM campaigns,
 *  conversion. MARKETING role reads + manages campaigns; it cannot touch
 *  reservations, pricing or revenue (lib/permissions.ts). */
export async function GET() {
  try { await requirePermission('marketing:read'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  return NextResponse.json(await marketingModule());
}

const Create = z.object({
  name: z.string().min(2).max(160),
  utmSource: z.string().max(80).default(''),
  utmMedium: z.string().max(80).default(''),
  utmCampaign: z.string().max(120).default(''),
  landingPath: z.string().max(220).default(''),
  startsOn: z.string().refine(isDate).nullable().optional(),
  endsOn: z.string().refine(isDate).nullable().optional(),
  budgetMad: z.number().int().min(0).nullable().optional(),
  status: z.enum(['draft', 'active', 'paused', 'ended']).default('active'),
}).strict();

export async function POST(req: Request) {
  let admin; try { admin = await requirePermission('campaigns:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  await ensurePhase2Schema();
  const parsed = Create.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  const d = parsed.data;
  const r = await getDb().prepare(
    `INSERT INTO marketing_campaigns(name, utm_source, utm_medium, utm_campaign,
       landing_path, starts_on, ends_on, budget_mad, status, created_by)
     VALUES(?,?,?,?,?,?,?,?,?,?)`)
    .run(d.name, d.utmSource, d.utmMedium, d.utmCampaign, d.landingPath,
      d.startsOn ?? null, d.endsOn ?? null, d.budgetMad ?? null, d.status, admin.email);
  await audit(admin.email, 'campaign_create', 'marketing_campaign',
    String(r.lastInsertRowid), d.utmCampaign);
  return NextResponse.json({ ok: true, id: Number(r.lastInsertRowid) }, { status: 201 });
}

const Patch = z.object({
  id: z.number().int(),
  status: z.enum(['draft', 'active', 'paused', 'ended']).optional(),
  name: z.string().min(2).max(160).optional(),
  budgetMad: z.number().int().min(0).nullable().optional(),
  endsOn: z.string().refine(isDate).nullable().optional(),
}).strict();

export async function PATCH(req: Request) {
  let admin; try { admin = await requirePermission('campaigns:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  await ensurePhase2Schema();
  const parsed = Patch.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  const d = parsed.data, sets: string[] = [], args: any[] = [];
  if (d.status !== undefined) { sets.push('status = ?'); args.push(d.status); }
  if (d.name !== undefined) { sets.push('name = ?'); args.push(d.name); }
  if (d.budgetMad !== undefined) { sets.push('budget_mad = ?'); args.push(d.budgetMad); }
  if (d.endsOn !== undefined) { sets.push('ends_on = ?'); args.push(d.endsOn); }
  if (sets.length)
    await getDb().prepare(
      `UPDATE marketing_campaigns SET ${sets.join(', ')}, updated_at = datetime('now') WHERE id = ?`)
      .run(...args, d.id);
  await audit(admin.email, 'campaign_update', 'marketing_campaign', String(d.id),
    Object.keys(d).filter((k) => k !== 'id').join(','));
  return NextResponse.json({ ok: true });
}
