import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import { getDb, audit, tx } from '@/lib/db';
import {
  acceptAlternativeUnit, decideReservation, isDate, offerAlternativeUnit,
  recordPayment, refreshPaymentStatus, reservationDetail,
} from '@/lib/booking';
import { createIntentForReservation } from '@/lib/payments';
import { ensurePhase2Schema, flushEmailQueue } from '@/lib/notify';

/** Full booking history: status history + payments + notifications + notes.
 *  Role-scoped: reception (staff) reads the operational record WITHOUT
 *  internal_notes and WITHOUT the payment ledger/intents/receipts;
 *  marketing has no access at all (no reservations:read). */
export async function GET(_req: Request, { params }: { params: Promise<{ reference: string }> }) {
  let admin;
  try { admin = await requirePermission('reservations:read'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const { reference } = await params;
  const detail = await reservationDetail(reference);
  if (!detail) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
  if (!hasPermission(admin.role, 'reservations:internal_notes'))
    delete (detail.reservation as any).internal_notes;
  if (!hasPermission(admin.role, 'payments:read')) {
    detail.payments = [];
    (detail as any).paymentIntents = [];
    (detail as any).receipts = [];
  }
  return NextResponse.json(detail);
}

const Body = z.object({
  action: z.enum(['approve', 'reject', 'cancel', 'review', 'check_in', 'check_out',
    'complete', 'no_show', 'awaiting_payment', 'back_to_pending',
    'record_payment', 'record_refund', 'edit',
    'offer_alternative', 'accept_alternative', 'create_payment_intent']),
  note: z.string().max(500).optional().default(''),
  amountMad: z.number().int().min(1).optional(),
  method: z.enum(['cash', 'card', 'transfer', 'other']).optional().default('cash'),
  paymentDate: z.string().refine(isDate).optional(),
  totalMad: z.number().int().min(0).nullable().optional(),
  specialRequests: z.string().max(1000).optional(),
  internalNotes: z.string().max(4000).optional(),
  alternativeUnitSlug: z.string().max(80).optional(),
  purpose: z.enum(['deposit', 'full', 'balance', 'arrival']).optional(),
  idempotencyKey: z.string().max(120).optional(),
});
export async function PATCH(req: Request, { params }: { params: Promise<{ reference: string }> }) {
  let admin; try { admin = await requirePermission('reservations:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  await ensurePhase2Schema();
  const { reference } = await params;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Action invalide' }, { status: 400 });
  const { action, note, amountMad, method, paymentDate, totalMad, specialRequests,
    internalNotes, alternativeUnitSlug, purpose, idempotencyKey } = parsed.data;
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
    if (action === 'create_payment_intent') {
      // Flag-gated inside lib/payments (deposit/online OFF => refused).
      const intent = await createIntentForReservation({
        reference, purpose: purpose ?? 'deposit', amountMad,
        actor: admin.email, idempotencyKey,
      });
      await audit(admin.email, 'payment_intent_create', 'reservation', reference,
        `${intent.purpose} ${intent.amount_mad} MAD via ${intent.provider}`);
      return NextResponse.json({ ok: true, intent });
    }
    if (action === 'offer_alternative') {
      if (!alternativeUnitSlug)
        return NextResponse.json({ error: 'alternativeUnitSlug requis' }, { status: 400 });
      const out = await offerAlternativeUnit(reference, alternativeUnitSlug, note, admin.email);
      await audit(admin.email, 'alternative_offered', 'reservation', reference, alternativeUnitSlug);
      return NextResponse.json({ ok: true, ...out });
    }
    if (action === 'accept_alternative') {
      const out = await acceptAlternativeUnit(reference, admin.email);
      await audit(admin.email, 'alternative_accepted', 'reservation', reference, out.unitSlug);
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

/** Hard-delete a booking — OWNER ONLY (reservations:delete), for cleaning
 *  test / cancelled / expired / rejected requests out of the list.
 *  Safety rails, all enforced server-side:
 *  - status must be terminal-dead (CANCELLED, EXPIRED, REJECTED), OR
 *    CHECKED_IN with a guest name containing TEST (case-insensitive) —
 *    audit/persistence fixtures that got checked in during testing; a live,
 *    pending or completed real stay can never be deleted (cancel it first);
 *  - refused when real money was recorded (payment/refund rows) so the
 *    financial ledger can never be silently erased;
 *  - an audit-log row with a snapshot is written in the SAME transaction
 *    before the delete, so the deletion itself stays traceable forever.
 *  Child rows (history, payments-due, addons, intents, receipts,
 *  notifications) are removed explicitly; the guest CRM row is kept. */
const DELETABLE_STATUSES = ['CANCELLED', 'EXPIRED', 'REJECTED'];
export async function DELETE(req: Request, { params }: { params: Promise<{ reference: string }> }) {
  let admin; try { admin = await requirePermission('reservations:delete'); }
  catch { return NextResponse.json({ error: 'Réservé au propriétaire (owner)' }, { status: 403 }); }
  await ensurePhase2Schema();
  const { reference } = await params;
  const body = await req.json().catch(() => ({} as any));
  const note = typeof body?.note === 'string' ? body.note.slice(0, 500) : '';
  try {
    const out = await tx(async (db) => {
      const r = await db.prepare(
        `SELECT r.*, u.name AS unit_name, g.full_name
         FROM reservations r
         JOIN accommodation_units u ON u.id = r.unit_id
         JOIN guests g ON g.id = r.guest_id
         WHERE r.reference = ?`).get(reference) as any;
      if (!r) return { status: 404, error: 'Introuvable' };
      const isCheckedInTest = r.status === 'CHECKED_IN' && /test/i.test(String(r.full_name ?? ''));
      if (!DELETABLE_STATUSES.includes(r.status) && !isCheckedInTest)
        return { status: 409, error: `Suppression impossible : statut ${r.status}. Seules les réservations annulées, expirées ou refusées — ou un CHECKED_IN dont le nom du client contient TEST — peuvent être supprimées.` };
      const money = await db.prepare(
        `SELECT COUNT(*) AS n FROM payments
         WHERE reservation_id = ? AND kind IN ('payment','refund')`).get(r.id) as any;
      if (Number(money?.n ?? 0) > 0)
        return { status: 409, error: 'Suppression impossible : des paiements/remboursements sont enregistrés sur cette réservation.' };
      await audit(admin.email, 'reservation_delete', 'reservation', reference,
        `status=${r.status} unit=${r.unit_name} ${r.check_in}→${r.check_out} total=${r.total_mad ?? '—'} guest=${r.full_name}${note ? ' note=' + note : ''}`,
        db);
      for (const table of ['reservation_status_history', 'payments', 'reservation_addons',
        'payment_intents', 'receipts', 'notification_logs', 'automation_jobs'])
        await db.prepare(`DELETE FROM ${table} WHERE reservation_id = ?`).run(r.id);
      await db.prepare('DELETE FROM reservations WHERE id = ?').run(r.id);
      return { status: 200, ok: true, reference, deletedStatus: r.status };
    });
    if ((out as any).error)
      return NextResponse.json({ error: (out as any).error }, { status: (out as any).status });
    return NextResponse.json(out);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 409 });
  }
}
