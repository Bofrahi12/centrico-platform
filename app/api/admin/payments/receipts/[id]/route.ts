import { NextResponse } from 'next/server';
import { requirePermission } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { receiptHtml, type ReceiptRow } from '@/lib/receipts';

/** One receipt as JSON, or ?format=html for the printable view. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try { await requirePermission('payments:read'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const { id } = await params;
  const receipt = await getDb().prepare(
    `SELECT rc.*, r.reference FROM receipts rc
     JOIN reservations r ON r.id = rc.reservation_id WHERE rc.id = ?`)
    .get(Number(id)) as (ReceiptRow & { reference: string }) | undefined;
  if (!receipt) return NextResponse.json({ error: 'Reçu introuvable' }, { status: 404 });
  if (new URL(req.url).searchParams.get('format') === 'html')
    return new Response(receiptHtml(receipt),
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  return NextResponse.json({ receipt });
}
