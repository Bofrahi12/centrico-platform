import { getDb, type Db } from './db';

// Promo codes + add-on services (Ultimate backend). Models + validation
// live here; admin CRUD is app/api/admin/promos + app/api/admin/addons.
// A promo only ever discounts a PRICED quote: when the unit price is
// unverified (total null) the code is recorded on the reservation but the
// discount stays 0 until management quotes a real price — the platform
// never invents a price to discount.

export interface PromoRow {
  id: number; code: string; description: string;
  discount_type: 'percent' | 'fixed'; discount_value: number;
  min_nights: number; max_uses: number | null; used_count: number;
  starts_on: string | null; ends_on: string | null; active: number;
}

export interface AddonRow {
  id: number; slug: string; name: string; description: string;
  price_mad: number; price_unit: 'per_stay' | 'per_night' | 'per_guest';
  active: number;
}

export function normalizePromoCode(code: string): string {
  return String(code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 40);
}

/** Validate a promo for a stay; returns the row or throws a coded error
 *  whose message is safe to show the guest (no internal details). */
export async function validatePromo(
  db: Db, rawCode: string, nights: number, today: string,
): Promise<PromoRow> {
  const code = normalizePromoCode(rawCode);
  if (!code) throw Object.assign(new Error('Code promo invalide.'), { code: 'PROMO_INVALID' });
  const promo = await db.prepare('SELECT * FROM promo_codes WHERE code = ?')
    .get(code) as PromoRow | undefined;
  if (!promo || promo.active !== 1)
    throw Object.assign(new Error('Code promo inconnu ou inactif.'), { code: 'PROMO_INVALID' });
  if (promo.starts_on && today < promo.starts_on)
    throw Object.assign(new Error('Code promo pas encore valable.'), { code: 'PROMO_NOT_STARTED' });
  if (promo.ends_on && today > promo.ends_on)
    throw Object.assign(new Error('Code promo expiré.'), { code: 'PROMO_EXPIRED' });
  if (nights < promo.min_nights)
    throw Object.assign(
      new Error(`Code promo valable à partir de ${promo.min_nights} nuit(s).`),
      { code: 'PROMO_MIN_NIGHTS', minNights: promo.min_nights });
  if (promo.max_uses != null && promo.used_count >= promo.max_uses)
    throw Object.assign(new Error('Code promo épuisé.'), { code: 'PROMO_EXHAUSTED' });
  return promo;
}

/** Discount in MAD for a priced subtotal (nightly sum + cleaning fee).
 *  Percent is capped at 90, fixed at the subtotal; never negative total. */
export function promoDiscountMad(promo: PromoRow, subtotalMad: number | null): number {
  if (subtotalMad == null || subtotalMad <= 0) return 0;
  const raw = promo.discount_type === 'percent'
    ? Math.round((subtotalMad * Math.min(promo.discount_value, 90)) / 100)
    : promo.discount_value;
  return Math.max(0, Math.min(raw, subtotalMad));
}

export interface PricedAddon {
  addonId: number; slug: string; name: string; quantity: number;
  unitPriceMad: number; totalMad: number; priceUnit: string;
}

/** Price requested add-ons. Unknown/inactive add-on ids are an error
 *  (never silently dropped: the guest must know what they asked for). */
export async function priceAddons(
  db: Db, requested: { id: number; quantity?: number }[],
  nights: number, guests: number,
): Promise<{ items: PricedAddon[]; totalMad: number }> {
  const items: PricedAddon[] = [];
  for (const req of requested.slice(0, 20)) {
    const addon = await db.prepare('SELECT * FROM addon_services WHERE id = ?')
      .get(req.id) as AddonRow | undefined;
    if (!addon || addon.active !== 1)
      throw Object.assign(new Error('Service additionnel indisponible.'), { code: 'ADDON_INVALID' });
    const quantity = Math.min(20, Math.max(1, Math.trunc(req.quantity ?? 1)));
    const multiplier = addon.price_unit === 'per_night' ? nights
      : addon.price_unit === 'per_guest' ? guests : 1;
    items.push({
      addonId: addon.id, slug: addon.slug, name: addon.name, quantity,
      unitPriceMad: addon.price_mad,
      totalMad: addon.price_mad * multiplier * quantity,
      priceUnit: addon.price_unit,
    });
  }
  return { items, totalMad: items.reduce((s, i) => s + i.totalMad, 0) };
}

export async function listPromos(db: Db = getDb()): Promise<PromoRow[]> {
  return await db.prepare('SELECT * FROM promo_codes ORDER BY id DESC').all() as PromoRow[];
}

export async function listAddons(db: Db = getDb(), activeOnly = false): Promise<AddonRow[]> {
  return await db.prepare(
    `SELECT * FROM addon_services ${activeOnly ? 'WHERE active = 1' : ''} ORDER BY id`)
    .all() as AddonRow[];
}
