import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth';
import { audit } from '@/lib/db';
import { listClients, upsertProfile } from '@/lib/crm';
import { isDate } from '@/lib/booking';

/** CRM: clients aggregated from real bookings by normalized phone. */
export async function GET() {
  try { await requirePermission('clients:read'); } catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const clients = await listClients();
  return NextResponse.json({
    clients,
    summary: {
      total: clients.length,
      returning: clients.filter((c) => c.returning).length,
      followUpsDue: clients.filter((c) =>
        c.profile?.follow_up_at && c.profile.follow_up_at <= new Date().toISOString().slice(0, 10)).length,
    },
  });
}

const Body = z.object({
  phoneNorm: z.string().regex(/^\d{9,15}$/),
  displayName: z.string().max(120).optional(),
  email: z.string().email().max(160).optional().or(z.literal('')),
  language: z.enum(['fr', 'ar', 'en', 'es', '']).optional(),
  preferences: z.string().max(1000).optional(),
  internalNotes: z.string().max(4000).optional(),
  tags: z.string().max(200).optional(),
  followUpAt: z.string().nullable().optional(),
  followUpNote: z.string().max(500).optional(),
  marketingConsent: z.boolean().optional(),
  marketingConsentSource: z.string().max(60).optional(),
}).strict();

export async function PATCH(req: Request) {
  let admin; try { admin = await requirePermission('clients:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  if (p.data.followUpAt && !isDate(p.data.followUpAt))
    return NextResponse.json({ error: 'Date de relance invalide' }, { status: 400 });
  const { phoneNorm, ...input } = p.data;
  const profile = await upsertProfile(phoneNorm, input, admin.email);
  await audit(admin.email, 'crm_profile_update', 'client', phoneNorm,
    Object.keys(input).join(','));
  return NextResponse.json({ ok: true, profile });
}
