import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth';
import { audit } from '@/lib/db';
import { createIntentForReservation, paymentsModule } from '@/lib/payments';
import { listReceipts } from '@/lib/receipts';

/** Admin Payments module: intents (deposit/full/balance), ledger,
 *  balances, receipts, webhook log, provider/flag state. Online payment
 *  is disabled-by-default; creating an intent while flags are OFF or no
 *  provider is usable is refused with the honest reason. */
export async function GET() {
  try { await requirePermission('payments:read'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const data = await paymentsModule();
  return NextResponse.json({ ...data, receipts: await listReceipts() });
}

const Body = z.object({
  reference: z.string().min(4).max(40),
  purpose: z.enum(['deposit', 'full', 'balance', 'arrival']),
  amountMad: z.number().int().min(1).optional(),
  idempotencyKey: z.string().max(120).optional(),
}).strict();

export async function POST(req: Request) {
  let admin; try { admin = await requirePermission('payments:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Formulaire invalide' }, { status: 400 });
  try {
    const intent = await createIntentForReservation({ ...parsed.data, actor: admin.email });
    await audit(admin.email, 'payment_intent_create', 'reservation', parsed.data.reference,
      `${intent.purpose} ${intent.amount_mad} MAD via ${intent.provider}`);
    return NextResponse.json({ ok: true, intent }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message, code: e.code }, { status: 409 });
  }
}
