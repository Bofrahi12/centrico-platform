import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { getDb, audit } from '@/lib/db';
import {
  decideReservation, isDate, recordPayment, refreshPaymentStatus, reservationDetail,
} from '@/lib/booking';
import { ensurePhase2Schema, flushEmailQueue } from '@/lib/notify';

/** Full booking history: status history + payments + notifications + notes.
 *  Admin-only (internal_notes must never reach a public route). */
export async function GET(_req: Request, { params }: { params: Promise<{ reference: string }> }) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const { reference } = await params;
  const detail = await reservationDetail(reference);
  if (!detail) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
  return NextResponse.json(detail);
}

const Body = z.object({
  action: z.enum(['approve', 'reject', 'cancel', 'review', 'check_in', 'check_out',
    'complete', 'record_payment', 'record_refund', 'edit']),
  note: z.string().max(500).optional().default(''),
  amountMad: z.number().int().min(1).optional(),
  method: z.enum(['cash', 'card', 'transfer', 'other']).optional().default('cash'),
  paymentDate: z.string().refine(isDate).optional(),
  totalMad: z.number().int().min(0).nullable().optional(),
  specialRequests: z.string().max(1000).optional(),
  internalNotes: z.string().max(4000).optional(),
});
export async function PATCH(req: Request, { params }: { params: Promise<{ reference: string }> }) {
  let admin; try { admin = await requireAdmin(['owner', 'admin']); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  await ensurePhase2Schema();
  const { reference } = await params;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Action invalide' }, { status: 400 });
  const { action, note, amountMad, method, paymentDate, totalMad, specialRequests, internalNotes } = parsed.data;
  const db = getDb();
  const r = await db.prepare('SELECT * FROM reservations WHERE reference = ?').get(reference) as any;
  if (!r) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
  try {
    if (action === 'record_payment' || action === 'record_refund') {
      const amount = amountMad ?? (action === 'record_payment' ? r.total_mad : null);
      if (!amount) return NextResponse.json({ error: 'Montant requis' }, { status: 400 });
      const out = await recordPayment(reference, {
        kind: action === 'record_refund' ? 'refund' : 'payment',
        amountMad: amount, method, date: paymentDate, note,
      }, admin.email);
      await audit(admin.email, action === 'record_refund' ? 'refund_recorded' : 'payment_recorded',
        'reservation', reference, `${amount} MAD ${method}`);
      return NextResponse.json({ ok: true, ...out });
    }
    if (action === 'edit') {
      if (totalMad !== undefined) {
        await db.prepare('UPDATE reservations SET total_mad = ? WHERE id = ?').run(totalMad, r.id);
        await refreshPaymentStatus(db, r.id);
      }
      if (specialRequests !== undefined)
        await db.prepare('UPDATE reservations SET special_requests = ? WHERE id = ?').run(specialRequests, r.id);
      if (internalNotes !== undefined)
        await db.prepare('UPDATE reservations SET internal_notes = ? WHERE id = ?').run(internalNotes, r.id);
      await audit(admin.email, 'reservation_edit', 'reservation', reference,
        [totalMad !== undefined ? 'total' : '', internalNotes !== undefined ? 'notes' : ''].filter(Boolean).join(','));
      return NextResponse.json({ ok: true });
    }
    const out = await decideReservation(reference, action, admin.email, note);
    await audit(admin.email, 'reservation_' + action, 'reservation', reference, note);
    void flushEmailQueue().catch(() => {});
    return NextResponse.json(out);
  } catch (e: any) {
    return NextResponse.json({ error: e.message, code: e.code, conflicts: e.conflicts }, { status: 409 });
  }
}
