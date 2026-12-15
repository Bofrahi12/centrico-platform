// Server-only data access for customer pages (imports the DB layer).
// IMPORTANT: unit rows contain
// secrets (ical_export_token). Everything returned here is mapped to plain,
// sanitized DTOs before it can reach client components / the RSC payload.
//
// Lane A perf (2026-12-15): the public catalog (properties, units,
// photos) is cached in-process for 30 s. Before, every SSR page ran
// the same 3 catalog queries (home/unit/property/landing/contact/
// reservation/sitemap + the assistant mount), each a Postgres
// round-trip on the Render free instance. This cache is DISPLAY
// ONLY: availability search, quotes and booking creation read the DB
// fresh through lib/booking (searchAvailability / getUnitBySlug /
// createBookingRequest never touch this module), so a cached catalog
// can never make a booked/blocked unit look available or change a
// charged price — at worst a just-edited display price/photo lags
// ≤30 s, and admin unit/property/photo mutations bust the cache
// immediately (bustCatalogCache). Callers must not mutate the
// returned arrays/rows (filter/map/sort copies only).
import { getDb } from '@/lib/db';
import { listUnits as listUnitsFresh, type UnitRow } from '@/lib/booking';
import { cleanDescription, displayName } from './format';
import type { Lang } from '@/lib/i18n';

export interface PropertyRow {
  id: number; slug: string; name: string; address: string; city: string;
  postal_code: string | null; description: string; facilities: string;
  photo: string | null; status: string; verified: number;
}

export interface UnitPhoto { unit_id: number; url: string; alt: string }

/** Public-safe unit DTO (no tokens, display name/description cleaned). */
export interface UnitCard {
  slug: string; name: string; description: string; capacity: number;
  bedrooms: number | null; beds: number | null; bathrooms: number | null;
  size_m2: number | null; base_price_mad: number | null;
  property_name: string; property_slug: string;
  booking_rating: number | null; booking_reviews: number | null;
  airbnb_rating: number | null; airbnb_reviews: number | null;
  floor: number | null; has_terrace: number;
  ratings_checked_at: string | null;
}

export function toUnitCard(u: UnitRow): UnitCard {
  return {
    slug: u.slug,
    name: displayName(u.name),
    description: cleanDescription(u.description),
    capacity: u.capacity,
    bedrooms: u.bedrooms,
    beds: u.beds,
    bathrooms: u.bathrooms,
    size_m2: u.size_m2,
    base_price_mad: u.base_price_mad,
    property_name: u.property_name || '',
    property_slug: u.property_slug || '',
    booking_rating: u.booking_rating ?? null, booking_reviews: u.booking_reviews ?? null,
    airbnb_rating: u.airbnb_rating ?? null, airbnb_reviews: u.airbnb_reviews ?? null,
    floor: u.floor ?? null, has_terrace: u.has_terrace ?? 0,
    ratings_checked_at: u.ratings_checked_at ?? null,
  };
}

const plainProperty = (r: PropertyRow): PropertyRow => ({
  id: r.id, slug: r.slug, name: r.name, address: r.address, city: r.city,
  postal_code: r.postal_code, description: r.description, facilities: r.facilities,
  photo: r.photo, status: r.status, verified: r.verified,
});

/* ---------------- public catalog cache (display only) ---------------- */

const CATALOG_TTL_MS = 30_000;
interface CacheSlot<T> { value: Promise<T>; expiresAt: number }
let propertiesSlot: CacheSlot<PropertyRow[]> | null = null;
let unitsSlot: CacheSlot<UnitRow[]> | null = null;
let photosSlot: CacheSlot<Map<number, UnitPhoto[]>> | null = null;

/** Drop the cached catalog (admin unit/property/photo mutations). */
export function bustCatalogCache(): void {
  propertiesSlot = null;
  unitsSlot = null;
  photosSlot = null;
}

function cached<T>(
  slot: CacheSlot<T> | null,
  set: (s: CacheSlot<T> | null) => void,
  load: () => Promise<T>,
): Promise<T> {
  if (slot && slot.expiresAt > Date.now()) return slot.value;
  // Store the promise itself: concurrent SSR hits share one query
  // (no stampede), and a rejection clears the slot so the next
  // request retries instead of serving a cached failure.
  const value = load().catch((e) => { set(null); throw e; });
  set({ value, expiresAt: Date.now() + CATALOG_TTL_MS });
  return value;
}

export function getProperties(): Promise<PropertyRow[]> {
  return cached(propertiesSlot, (s) => { propertiesSlot = s; }, async () => {
    const rows = await getDb()
      .prepare("SELECT * FROM properties WHERE status='active' ORDER BY id")
      .all() as unknown as PropertyRow[];
    return rows.map(plainProperty);
  });
}

export async function getPropertyBySlug(slug: string): Promise<PropertyRow | undefined> {
  return (await getProperties()).find((p) => p.slug === slug);
}

export function parseFacilities(json: string): string[] {
  try {
    const v = JSON.parse(json) as unknown;
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

const plainPhoto = (r: UnitPhoto): UnitPhoto => ({ unit_id: r.unit_id, url: r.url, alt: displayName(r.alt) });

/** All unit photos grouped by unit id, in display order. */
export function getPhotosByUnit(): Promise<Map<number, UnitPhoto[]>> {
  return cached(photosSlot, (s) => { photosSlot = s; }, async () => {
    const rows = await getDb()
      .prepare('SELECT unit_id, url, alt FROM unit_photos ORDER BY unit_id, sort_order, id')
      .all() as unknown as UnitPhoto[];
    const map = new Map<number, UnitPhoto[]>();
    for (const r of rows) {
      const arr = map.get(r.unit_id) || [];
      arr.push(plainPhoto(r));
      map.set(r.unit_id, arr);
    }
    return map;
  });
}

export async function getUnitPhotos(unitId: number): Promise<UnitPhoto[]> {
  return (await getPhotosByUnit()).get(unitId) ?? [];
}

/** Active units for display (cached catalog). Availability/booking
 *  code must use lib/booking listUnits directly — never this. */
export function listUnits(): Promise<UnitRow[]> {
  return cached(unitsSlot, (s) => { unitsSlot = s; }, () => listUnitsFresh(true));
}

export type { UnitRow };

/** Full postal-style address line for display + maps queries. */
export function fullAddress(p: PropertyRow, lang: Lang = 'fr'): string {
  const country = lang === 'ar' ? 'المغرب' : lang === 'en' ? 'Morocco'
    : lang === 'es' ? 'Marruecos' : 'Maroc';
  // Postal code omitted: 90000 vs 90060 disputed (docs/units/*).
  return `${p.name}, ${p.address}, ${p.city}, ${country}`;
}
