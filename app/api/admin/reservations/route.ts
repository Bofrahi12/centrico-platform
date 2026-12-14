import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import { getDb, audit } from '@/lib/db';
import { STATUS_LABEL, createBookingRequest, decideReservation, expirePendingReservations, isDate } from '@/lib/booking';
import { ensurePhase2Schema } from '@/lib/notify';

export async function GET(req: Request) {
  let admin;
  try { admin = await requirePermission('reservations:read'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const seeInternalNotes = hasPermission(admin.role, 'reservations:internal_notes');
  await ensurePhase2Schema(); await expirePendingReservations();
  const q = new URL(req.url).searchParams;
  const where: string[] = [], args: any[] = [];
  if (q.get('status')) { where.push('r.status = ?'); args.push(q.get('status')); }
  if (q.get('property')) { where.push('p.slug = ?'); args.push(q.get('property')); }
  if (q.get('from')) { where.push('r.check_out >= ?'); args.push(q.get('from')); }
  if (q.get('to')) { where.push('r.check_in <= ?'); args.push(q.get('to')); }
  if (q.get('search')) { where.push('(g.full_name LIKE ? OR g.phone LIKE ? OR r.reference LIKE ?)');
    const s = `%${q.get('search')}%`; args.push(s, s, s); }
  const rows = await getDb().prepare(
    `SELECT r.*, u.name AS unit_name, u.slug AS unit_slug, p.name AS property_name,
            g.full_name, g.phone, g.email,
            r.payment_status,
            COALESCE((SELECT SUM(amount_mad) FROM payments
                      WHERE reservation_id = r.id AND kind IN ('payment','refund')),0) AS paid_net_mad
     FROM reservations r JOIN accommodation_units u ON u.id = r.unit_id
     JOIN properties p ON p.id = u.property_id JOIN guests g ON g.id = r.guest_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY r.check_in DESC, r.id DESC LIMIT 500`
  ).all(...args);
  return NextResponse.json({ canDelete: hasPermission(admin.role, 'reservations:delete'),
    reservations: (rows as any[]).map((r) => {
    const row = { ...r, status_label: STATUS_LABEL[r.status] ?? r.status,
      balance_due_mad: r.total_mad == null ? null : r.total_mad - r.paid_net_mad };
    if (!seeInternalNotes) delete row.internal_notes;
    return row;
  }) });
}

// Manual entry (walk-in / WhatsApp): creates pending request, optionally confirms immediately.
const Body = z.object({
  unitSlug: z.string().min(1), checkIn: z.string().refine(isDate), checkOut: z.string().refine(isDate),
  adults: z.number().int().min(1).max(20), children: z.number().int().min(0).max(20).default(0),
  fullName: z.string().min(2).max(120), phone: z.string().min(6).max(30),
  email: z.string().email().optional().or(z.literal('')), specialRequests: z.string().max(1000).optional().default(''),
  source: z.enum(['whatsapp', 'walk_in']).default('walk_in'), confirmNow: z.boolean().default(false),
  promoCode: z.string().max(40).optional(),
  addons: z.array(z.object({ id: z.number().int(), quantity: z.number().int().min(1).max(20).optional() })).max(20).optional(),
  marketingConsent: z.boolean().optional(),
  lang: z.enum(['fr', 'ar', 'en', 'es']).optional(),
});
export async function POST(req: Request) {
  let admin; try { admin = await requirePermission('reservations:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  try {
    const out = await createBookingRequest({ ...parsed.data, email: parsed.data.email || undefined });
    await audit(admin.email, 'reservation_manual_create', 'reservation', out.reference, parsed.data.source);
    if (parsed.data.confirmNow && !out.duplicate) {
      await decideReservation(out.reference, 'approve', admin.email, 'Confirmation manuelle');
      await audit(admin.email, 'reservation_approve', 'reservation', out.reference, 'Confirmation manuelle');
    }
    return NextResponse.json(out, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message, code: e.code, conflicts: e.conflicts }, { status: 409 });
  }
}
