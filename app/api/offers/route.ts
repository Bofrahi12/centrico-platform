import { NextResponse } from 'next/server';
import { listAddons } from '@/lib/offers';
import { ensurePhase2Schema } from '@/lib/notify';
import { rateLimit, clientIp } from '@/lib/ratelimit';

/** Public add-on catalogue for the booking form picker (integration
 *  2026-12-12). Only ACTIVE, management-created services with their
 *  management-set prices — the catalogue ships empty, so this returns
 *  [] until admin creates real services. Promo codes are never listed
 *  publicly; guests type a code they received and it is validated
 *  server-side at booking time. */
export async function GET(req: Request) {
  if (!rateLimit('offers:' + clientIp(req), 60, 60_000))
    return NextResponse.json({ error: 'Trop de requêtes' }, { status: 429 });
  await ensurePhase2Schema();
  const addons = await listAddons(undefined, true);
  return NextResponse.json({
    addons: addons.map((a) => ({
      id: a.id, name: a.name, description: a.description,
      priceMad: a.price_mad, priceUnit: a.price_unit,
    })),
  });
}
