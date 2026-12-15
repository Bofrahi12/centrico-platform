// Smart Assistant rule engine (Phase 3 staging, 2026-12-14).
//
// RULE-BASED ONLY: no external AI, no API keys, no network calls in this
// module. Every fact it can state comes from the AssistantUnit DTOs built
// server-side from the real DB rows (lib/booking listUnits, seeded from
// lib/seed AUDIT_UNITS + BOOKING_PRICE_SNAPSHOT) joined with the documented
// editorial layer (lib/editorial: character/bestFor, DISPUTED_SPECS,
// BUILDING_TO_CONFIRM, BALCONY_TO_CONFIRM, PHOTO_ROOMS) and the sourced
// disclosures (lib/disclosures: amenities/house-rule/safety/works/floor
// copy, attributed to each unit's own Airbnb listing). See
// components/AssistantMount.tsx for the server-side builder.
//
// Honesty rules enforced here and in the UI copy:
// - Prices are the Booking.com-policy snapshot (C10 management 700;
//   C6/C7/C12 unverified), ALWAYS labelled indicative /
//   « selon les dates »; a unit with no snapshot price is never
//   given one, and a budget filter excludes unknown prices
//   while reporting how many were excluded for that reason.
// - Availability is NEVER asserted from this module: the UI may only
//   show what POST /api/availability returns for chosen dates, and
//   every booking stays a request confirmed manually by the team,
//   payment on arrival.
// - Disputed specs (C10 bedrooms, C14/C15 beds, C2 surface; C8/C12 resolved 2026-12-15) and
//   provisional building assignment (6/7/8/10/11) keep their
//   « à confirmer » flags in cards, comparison and answers.
// - Amenities are only claimed where lib/disclosures documents them
//   (9 units; Nespresso 6). Everything else: "not confirmed in the
//   verified data — ask on WhatsApp", never invented.
import type { Lang } from './i18n/client';

export type BuildingKey = 'idrissia' | 'bendiban';

export interface AssistantUnit {
  slug: string;
  /** Localized display name, e.g. « Centrico 15 » / « سنتريكو 15 ». */
  name: string;
  building: BuildingKey;
  /** Provisional Bendiban assignment (6/7/8/10/11) — flag, don't assert. */
  buildingToConfirm: boolean;
  capacity: number;
  bedrooms: number | null;
  beds: number | null;
  bathrooms: number | null;
  sizeM2: number | null;
  floor: number | null;
  terrace: 'yes' | 'toConfirm' | null;
  /** Indicative nightly MAD (Booking.com policy; unverified units flagged) (indicative) or null = selon les dates. */
  priceMad: number | null;
  /** True when the displayed price has no verified Booking.com source
   *  (C6 observed-not-applied, C7/C12 no listing — PRICE_SOURCE_STATUS
   *  in lib/seed). Rendered as an explicit « à confirmer » suffix so
   *  these never look as settled as verified-booking snapshots. */
  priceUnverified: boolean;
  bookingRating: number | null;
  bookingReviews: number | null;
  airbnbRating: number | null;
  airbnbReviews: number | null;
  /** ISO dates the rating snapshots were checked (per platform). */
  bookingCheckedAt: string | null;
  airbnbCheckedAt: string | null;
  photo: string | null;
  /** Room types with a real photo of THIS unit (PHOTO_ROOMS). */
  rooms: string[];
  character: string | null;
  bestFor: string | null;
  /** Sourced disclosure copy in the page language, or null = not documented. */
  amenitiesText: string | null;
  houseRuleText: string | null;
  safetyText: string | null;
  constructionText: string | null;
  floorElevatorText: string | null;
  /** Spec keys disputed between sources: rendered « à confirmer ». */
  disputed: string[];
}

export interface AssistantFilters {
  guests?: number | null;
  bedrooms?: number | null;
  maxBudgetMad?: number | null;
  building?: BuildingKey | null;
}

export interface FilterResult {
  units: AssistantUnit[];
  /** Units dropped only because their price is unknown (selon les dates). */
  excludedUnknownPrice: number;
}

/** Filter + rank. Ranking is transparent: capacity fit first (smallest
 *  sufficient unit), then indicative price ascending (unknown last),
 *  then unit number. No hidden "best" claim. */
export function filterUnits(
  units: AssistantUnit[], f: AssistantFilters,
): FilterResult {
  let excludedUnknownPrice = 0;
  const out = units.filter((u) => {
    if (f.guests != null && u.capacity < f.guests) return false;
    if (f.bedrooms != null && (u.bedrooms ?? 0) < f.bedrooms) return false;
    if (f.building && u.building !== f.building) return false;
    if (f.maxBudgetMad != null) {
      if (u.priceMad == null) { excludedUnknownPrice += 1; return false; }
      if (u.priceMad > f.maxBudgetMad) return false;
    }
    return true;
  });
  const num = (u: AssistantUnit) => Number(u.slug.replace('centrico-', '')) || 99;
  out.sort((a, b) =>
    a.capacity - b.capacity ||
    (a.priceMad ?? Number.POSITIVE_INFINITY) - (b.priceMad ?? Number.POSITIVE_INFINITY) ||
    num(a) - num(b));
  return { units: out, excludedUnknownPrice };
}

/** Cheapest indicative snapshot price, or null when none is known. */
export function cheapest(units: AssistantUnit[]): AssistantUnit | null {
  const priced = units.filter((u) => u.priceMad != null);
  if (!priced.length) return null;
  return priced.reduce((a, b) => ((b.priceMad ?? 1e9) < (a.priceMad ?? 1e9) ? b : a));
}

/** Units whose sourced disclosure documents a given amenity. The
 *  disclosure text itself is the evidence; matching is on the stored
 *  per-language copy, so it can only find what is actually written. */
export function unitsWithAmenity(
  units: AssistantUnit[], amenity: AmenityKey,
): AssistantUnit[] {
  if (amenity === 'nespresso')
    return units.filter((u) => /nespresso/i.test(u.amenitiesText ?? ''));
  // Base amenity list (kitchen/Wi-Fi/workspace/TV/washer/AC/cameras) is
  // documented as one sourced sentence for the same 9 units.
  return units.filter((u) => u.amenitiesText != null);
}

export type AmenityKey =
  | 'wifi' | 'kitchen' | 'ac' | 'tv' | 'washer' | 'workspace'
  | 'cameras' | 'nespresso' | 'general';

export type TopicKey =
  | 'parking' | 'cancellation' | 'checkin' | 'payment' | 'availability'
  | 'price' | 'terrace' | 'elevator' | 'houseRules' | 'safety'
  | 'construction' | 'pets' | 'buildings' | 'rating' | 'tour'
  | 'amenities' | 'unit' | 'find' | 'unknown';

export interface ParsedQuery {
  topic: TopicKey;
  filters: AssistantFilters;
  amenity?: AmenityKey;
  unitSlug?: string;
}

/** Lowercase + strip Latin accents so FR/ES keywords match with or
 *  without diacritics. Arabic text passes through unchanged. */
export function normalizeQuery(q: string): string {
  return q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim();
}

const has = (q: string, words: string[]) => words.some((w) => q.includes(w));

const KW = {
  parking: ['parking', 'stationnement', 'voiture', 'garage', 'موقف', 'سيارة', 'aparcamiento', 'coche', 'estacionamiento', 'car park'],
  cancellation: ['annulation', 'annuler', 'cancel', 'إلغاء', 'الغاء', 'cancelacion', 'cancelar', 'refund', 'remboursement', 'استرجاع'],
  checkin: ['arrivee', 'depart', 'check-in', 'check in', 'checkout', 'check-out', 'horaire', 'heure', 'وصول', 'مغادرة', 'ساعة', 'llegada', 'salida', 'horario'],
  payment: ['paiement', 'payer', 'prepay', 'acompte', 'payment', 'pay ', 'دفع', 'pago', 'pagar', 'tarjeta', 'carte bancaire'],
  availability: ['disponib', 'available', 'availability', 'libre', 'توفر', 'متوفر', 'متاحة', 'disponibilidad', 'disponible'],
  price: ['prix', 'tarif', 'budget', 'combien', 'price', 'cost', 'cheap', 'moins cher', 'سعر', 'ثمن', 'ميزانية', 'أرخص', 'precio', 'tarifa', 'cuanto', 'barato'],
  terrace: ['terrasse', 'balcon', 'terrace', 'balcony', 'تراس', 'بالكون', 'شرفة', 'terraza', 'balcon'],
  elevator: ['ascenseur', 'etage', 'elevator', 'lift', 'floor', 'مصعد', 'طابق', 'ascensor', 'planta', 'piso'],
  houseRules: ['regle', 'famille', 'couple', 'marie', 'house rule', 'قاعدة', 'عائلة', 'متزوج', 'regla', 'familia', 'pareja'],
  safety: ['detecteur', 'fumee', 'securite', 'smoke', 'alarm', 'safety', 'كاشف', 'دخان', 'سلامة', 'detector', 'humo', 'seguridad'],
  construction: ['travaux', 'chantier', 'bruit', 'works', 'construction', 'noise', 'أشغال', 'ضجيج', 'obras', 'ruido'],
  pets: ['animal', 'animaux', 'chien', 'chat', 'pet', 'dog', 'cat', 'حيوان', 'كلب', 'قط', 'mascota', 'perro', 'gato'],
  buildings: ['idrissia', 'bendiban', 'quartier', 'adresse', 'ou se trouve', 'location', 'where', 'الإدريسية', 'بندبان', 'حي', 'عنوان', 'barrio', 'direccion', 'donde'],
  rating: ['note', 'avis', 'rating', 'review', 'mieux note', 'best rated', 'تقييم', 'آراء', 'valoracion', 'opiniones'],
  tour: ['visite', 'tour', 'photo', 'virtual', 'جولة', 'صور', 'visita', 'fotos'],
  wifi: ['wifi', 'wi-fi', 'internet', 'واي فاي'],
  kitchen: ['cuisine', 'kitchen', 'مطبخ', 'cocina'],
  ac: ['climatisation', 'clim', 'air conditioning', 'تكييف', 'aire acondicionado'],
  tv: ['television', ' tv', 'tele ', 'تلفاز', 'television'],
  washer: ['lave-linge', 'machine a laver', 'washer', 'washing', 'غسالة', 'lavadora'],
  workspace: ['bureau', 'travail', 'workspace', 'desk', 'work', 'مكتب', 'عمل', 'escritorio', 'trabajo'],
  cameras: ['camera', 'كاميرا', 'camara'],
  nespresso: ['nespresso', 'cafe', 'coffee', 'قهوة'],
  amenities: ['equipement', 'amenit', 'تجهيزات', 'equipamiento'],
  bedrooms: ['chambre', 'bedroom', 'غرفة نوم', 'غرف', 'dormitorio', 'habitacion'],
  guests: ['voyageur', 'personne', 'guest', 'people', 'ضيف', 'ضيوف', 'أشخاص', 'huesped', 'persona'],
};

/** Parse a free-text question (FR/AR/EN/ES) into a topic + filters.
 *  Deterministic keyword rules — the same question always gets the
 *  same answer, and unmatched questions fall back to WhatsApp. */
export function parseQuery(raw: string): ParsedQuery {
  const q = normalizeQuery(raw);
  const filters: AssistantFilters = {};

  const unitMatch = q.match(/(?:centrico|سنتريكو)\s*[- ]?\s*(\d{1,2})\b/);
  const unitSlug = unitMatch ? `centrico-${Number(unitMatch[1])}` : undefined;

  // Numbers: budget (≥100, near price words or MAD/DH), guests, bedrooms.
  const numbers = [...q.matchAll(/(\d{1,5})/g)].map((m) => Number(m[1]));
  const budgetMatch = q.match(/(\d{3,5})\s*(mad|dh|dirham|درهم)?/);
  if (has(q, KW.price) && budgetMatch && Number(budgetMatch[1]) >= 100)
    filters.maxBudgetMad = Number(budgetMatch[1]);
  const guestMatch = q.match(/(\d{1,2})\s*(voyageurs?|personnes?|guests?|people|ضيوف|ضيف|أشخاص|huespedes|personas)/)
    || q.match(/(pour|for|لـ|para)\s*(\d{1,2})\b/);
  if (guestMatch) {
    // Noun form captures the number in group 1 ("5 voyageurs", group 2
    // is the noun); prep form captures it in group 2 ("pour 5").
    const n = Number(/^\d+$/.test(guestMatch[2] ?? '')
      ? guestMatch[2] : guestMatch[1]);
    if (n >= 1 && n <= 10) filters.guests = n;
  }
  const bedMatch = q.match(/(\d)\s*(chambres?|bedrooms?|غرف|dormitorios?|habitaciones)/)
    || (has(q, ['deux chambres', 'two bedroom', 'غرفتين', 'dos dormitorios']) ? [null, '2'] : null)
    || (has(q, ['une chambre', 'one bedroom', 'غرفة واحدة', 'un dormitorio']) ? [null, '1'] : null);
  if (bedMatch) filters.bedrooms = Number(bedMatch[1]);
  if (q.includes('idrissia') || q.includes('الإدريسية')) filters.building = 'idrissia';
  else if (q.includes('bendiban') || q.includes('بندبان')) filters.building = 'bendiban';

  const amenity: AmenityKey | undefined =
    has(q, KW.nespresso) ? 'nespresso'
    : has(q, KW.wifi) ? 'wifi'
    : has(q, KW.washer) ? 'washer'
    : has(q, KW.workspace) ? 'workspace'
    : has(q, KW.ac) ? 'ac'
    : has(q, KW.cameras) ? 'cameras'
    : has(q, KW.tv) ? 'tv'
    : has(q, KW.kitchen) ? 'kitchen'
    : has(q, KW.amenities) ? 'general'
    : undefined;

  let topic: TopicKey = 'unknown';
  if (has(q, KW.parking)) topic = 'parking';
  else if (has(q, KW.cancellation)) topic = 'cancellation';
  else if (has(q, KW.payment)) topic = 'payment';
  else if (has(q, KW.checkin)) topic = 'checkin';
  else if (has(q, KW.safety)) topic = 'safety';
  else if (has(q, KW.construction)) topic = 'construction';
  else if (has(q, KW.pets)) topic = 'pets';
  else if (has(q, KW.houseRules)) topic = 'houseRules';
  else if (has(q, KW.availability)) topic = 'availability';
  else if (amenity) topic = 'amenities';
  else if (has(q, KW.terrace)) topic = 'terrace';
  else if (has(q, KW.elevator)) topic = 'elevator';
  else if (has(q, KW.rating)) topic = 'rating';
  else if (has(q, KW.tour)) topic = 'tour';
  else if (has(q, KW.price)) topic = 'price';
  else if (filters.guests != null || filters.bedrooms != null || filters.building
    || has(q, KW.guests) || has(q, KW.bedrooms)) topic = 'find';
  else if (has(q, KW.buildings)) topic = 'buildings';
  else if (unitSlug) topic = 'unit';
  else if (numbers.length && unitSlug) topic = 'unit';

  return { topic, filters, amenity, unitSlug };
}

/** Feature flag (rollback): SMART_ASSISTANT=off hides the assistant
 *  entirely, mirroring IMMERSIVE_TOUR=off. Default ON in staging. */
export function smartAssistantEnabled(): boolean {
  return process.env.SMART_ASSISTANT !== 'off';
}
