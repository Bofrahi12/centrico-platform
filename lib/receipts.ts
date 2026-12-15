import { randomBytes } from 'node:crypto';
import { getDb, type Db } from './db';

// Receipts (Ultimate backend): every recorded payment/refund can carry a
// numbered receipt with an immutable snapshot of what it was for. The
// printable view is served by GET /api/admin/payments/receipts/[id]
// (?format=html). A receipt records money that actually moved — it is
// never issued for a due/pending amount.

export interface ReceiptRow {
  id: number; reservation_id: number; payment_id: number | null;
  receipt_number: string; amount_mad: number; kind: 'payment' | 'refund';
  method: string; issued_to: string; snapshot_json: string;
  created_by: string; created_at: string;
}

async function newReceiptNumber(db: Db): Promise<string> {
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  for (let i = 0; i < 20; i++) {
    const n = `RCT-${day}-${randomBytes(3).toString('hex').toUpperCase()}`;
    if (!await db.prepare('SELECT 1 FROM receipts WHERE receipt_number = ?').get(n)) return n;
  }
  throw new Error('receipt number generation failed');
}

/** Issue a receipt for a payments row. Idempotent per payment: a second
 *  call returns the existing receipt instead of minting a duplicate. */
export async function issueReceiptForPayment(
  db: Db, paymentId: number, actor: string,
): Promise<ReceiptRow | null> {
  const existing = await db.prepare('SELECT * FROM receipts WHERE payment_id = ?')
    .get(paymentId) as ReceiptRow | undefined;
  if (existing) return existing;
  const p = await db.prepare(
    `SELECT p.*, r.reference, r.check_in, r.check_out, r.total_mad,
            u.name AS unit_name, g.full_name
     FROM payments p
     JOIN reservations r ON r.id = p.reservation_id
     JOIN accommodation_units u ON u.id = r.unit_id
     JOIN guests g ON g.id = r.guest_id
     WHERE p.id = ?`).get(paymentId) as any;
  if (!p || p.kind === 'due') return null; // due markers are not money moved
  const snapshot = {
    reference: p.reference, unitName: p.unit_name,
    checkIn: p.check_in, checkOut: p.check_out, totalMad: p.total_mad,
    kind: p.kind, method: p.method, provider: p.provider ?? null,
    paymentDate: p.payment_date, note: p.note ?? '',
  };
  const number = await newReceiptNumber(db);
  const info = await db.prepare(
    `INSERT INTO receipts(reservation_id, payment_id, receipt_number, amount_mad,
       kind, method, issued_to, snapshot_json, created_by)
     VALUES(?,?,?,?,?,?,?,?,?)`)
    .run(p.reservation_id, paymentId, number, Math.abs(p.amount_mad), p.kind,
      p.method, p.full_name, JSON.stringify(snapshot), actor);
  return await db.prepare('SELECT * FROM receipts WHERE id = ?')
    .get(Number(info.lastInsertRowid)) as ReceiptRow;
}

export async function listReceipts(db: Db = getDb(), limit = 100): Promise<ReceiptRow[]> {
  return await db.prepare(
    `SELECT rc.*, r.reference FROM receipts rc
     JOIN reservations r ON r.id = rc.reservation_id
     ORDER BY rc.id DESC LIMIT ?`).all(limit) as ReceiptRow[];
}

const esc = (v: unknown) => String(v ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

/** Standalone printable receipt (admin-only route serves this). */
export function receiptHtml(receipt: ReceiptRow & { reference?: string }): string {
  let snap: any = {};
  try { snap = JSON.parse(receipt.snapshot_json || '{}'); } catch { /* snapshot optional */ }
  const kindLabel = receipt.kind === 'refund' ? 'Remboursement' : 'Paiement reçu';
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<title>Reçu ${esc(receipt.receipt_number)} — CENTRICO</title>
<style>body{font-family:Georgia,serif;max-width:640px;margin:40px auto;padding:0 24px;color:#1a1a1a}
h1{font-size:22px;letter-spacing:.08em}table{width:100%;border-collapse:collapse;margin:24px 0}
td{padding:8px 0;border-bottom:1px solid #ddd}td:last-child{text-align:right}
.total{font-size:20px;font-weight:bold}.muted{color:#666;font-size:13px}
@media print{button{display:none}}</style></head><body>
<h1>CENTRICO HOSPITALITY</h1>
<p class="muted">Reçu ${esc(receipt.receipt_number)} — ${esc(receipt.created_at)}</p>
<table>
<tr><td>Type</td><td>${esc(kindLabel)}</td></tr>
<tr><td>Réservation</td><td>${esc(snap.reference ?? receipt.reference ?? '')}</td></tr>
<tr><td>Appartement</td><td>${esc(snap.unitName ?? '')}</td></tr>
<tr><td>Séjour</td><td>${esc(snap.checkIn ?? '')} → ${esc(snap.checkOut ?? '')}</td></tr>
<tr><td>Client</td><td>${esc(receipt.issued_to)}</td></tr>
<tr><td>Méthode</td><td>${esc(receipt.method)}${snap.provider ? ' (' + esc(snap.provider) + ')' : ''}</td></tr>
<tr><td class="total">Montant</td><td class="total">${esc(receipt.amount_mad)} Dirham marocain (MAD)</td></tr>
</table>
<p class="muted">Document généré par la plateforme Centrico. Il atteste uniquement
le montant ci-dessus, effectivement ${receipt.kind === 'refund' ? 'remboursé' : 'reçu'}.</p>
<button onclick="window.print()">Imprimer</button>
</body></html>`;
}
