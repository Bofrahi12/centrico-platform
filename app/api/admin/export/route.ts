import { requirePermission } from '@/lib/auth';
import { csvCell } from '@/lib/security';
import { getDb, audit } from '@/lib/db';
import { ensurePhase2Schema } from '@/lib/notify';
export async function GET() {
  let admin; try { admin = await requirePermission('export:reservations'); }
  catch { return new Response('Non autorisé', { status: 401 }); }
  await ensurePhase2Schema();
  const rows = await getDb().prepare(
    `SELECT r.reference, p.name AS property, u.name AS unit, g.full_name, g.phone, g.email,
            r.check_in, r.check_out, r.nights, r.adults, r.children, r.total_mad, r.status, r.source,
            r.payment_status,
            COALESCE((SELECT SUM(amount_mad) FROM payments WHERE reservation_id=r.id
                      AND kind IN ('payment','refund')),0) AS paid_net_mad,
            CASE WHEN r.total_mad IS NULL THEN NULL ELSE r.total_mad -
              COALESCE((SELECT SUM(amount_mad) FROM payments WHERE reservation_id=r.id
                        AND kind IN ('payment','refund')),0) END AS balance_due_mad,
            r.created_at
     FROM reservations r JOIN accommodation_units u ON u.id=r.unit_id
     JOIN properties p ON p.id=u.property_id JOIN guests g ON g.id=r.guest_id ORDER BY r.check_in`).all() as any[];
  // csvCell neutralizes spreadsheet formula injection (= + - @ …) in
  // guest-controlled fields before quoting.
  const csv = [Object.keys(rows[0] || { reference: '' }).join(','),
    ...rows.map((r) => Object.values(r).map(csvCell).join(','))].join('\n');
  await audit(admin.email, 'reservations_export');
  return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': 'attachment; filename="centrico-reservations.csv"' } });
}
