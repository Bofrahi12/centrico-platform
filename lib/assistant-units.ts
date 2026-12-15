// Server-side Smart Assistant DTO builder (lane A perf, 2026-12-15).
// Moved out of components/AssistantMount.tsx: the DTOs are now served
// by GET /api/assistant on first open instead of being serialized into
// every public page's RSC payload (17 units × editorial/disclosure
// text) and forcing two catalog DB queries in the root layout.
// Builds the sanitized AssistantUnit DTOs from the REAL database rows
// (listUnits via the cached public catalog in components/server-data)
// joined with lib/editorial and lib/disclosures. No ical tokens or
// internal notes ever reach the client. Availability is NOT part of
// the DTO: the dialog only shows POST /api/availability results.
import { getPhotosByUnit, listUnits } from '@/components/server-data';
import { displayName } from '@/components/format';
import type { AssistantUnit } from '@/lib/assistant';
import {
  BALCONY_TO_CONFIRM, BUILDING_TO_CONFIRM, DISPUTED_SPECS, PHOTO_ROOMS,
  orderUnitPhotos, unitEditorial,
} from '@/lib/editorial';
import {
  airbnbRatingCheckedAt, amenitiesCopy, constructionCopy,
  floorElevatorCopy, houseRuleCopy, safetyCopy,
} from '@/lib/disclosures';
import { localizeUnitName, type Lang } from '@/lib/i18n';
import { todayCasablanca } from '@/lib/booking';
import { PRICE_SOURCE_STATUS } from '@/lib/seed';

export async function buildAssistantUnits(lang: Lang): Promise<AssistantUnit[]> {
  const [rows, photos] = await Promise.all([listUnits(), getPhotosByUnit()]);
  const today = todayCasablanca();
  return rows.map((u) => {
    const ed = unitEditorial(u.slug);
    const rooms = [...new Set(Object.values(PHOTO_ROOMS[u.slug] ?? {}))];
    return {
      slug: u.slug,
      name: localizeUnitName(lang, displayName(u.name)),
      building: u.property_slug === 'centrico-1' ? 'idrissia' : 'bendiban',
      buildingToConfirm: BUILDING_TO_CONFIRM.has(u.slug),
      capacity: u.capacity,
      bedrooms: u.bedrooms,
      beds: u.beds,
      bathrooms: u.bathrooms,
      sizeM2: u.size_m2,
      floor: u.floor ?? null,
      terrace: u.has_terrace ? 'yes' : BALCONY_TO_CONFIRM.has(u.slug) ? 'toConfirm' : null,
      priceMad: u.base_price_mad,
      priceUnverified: (PRICE_SOURCE_STATUS[u.slug]?.status ?? '')
        .startsWith('unverified'),
      bookingRating: u.booking_rating ?? null,
      bookingReviews: u.booking_reviews ?? null,
      airbnbRating: u.airbnb_rating ?? null,
      airbnbReviews: u.airbnb_reviews ?? null,
      bookingCheckedAt: u.ratings_checked_at ?? null,
      airbnbCheckedAt: airbnbRatingCheckedAt(u.slug, u.ratings_checked_at) ?? null,
      photo: orderUnitPhotos(u.slug, photos.get(u.id) ?? [])[0]?.url ?? null,
      rooms,
      character: ed?.character[lang] ?? null,
      bestFor: ed?.bestFor[lang] ?? null,
      amenitiesText: amenitiesCopy(u.slug)?.[lang] ?? null,
      houseRuleText: houseRuleCopy(u.slug)?.[lang] ?? null,
      safetyText: safetyCopy(u.slug)?.[lang] ?? null,
      constructionText: constructionCopy(u.slug, today)?.[lang] ?? null,
      floorElevatorText: floorElevatorCopy(u.slug)?.[lang] ?? null,
      disputed: [...(DISPUTED_SPECS[u.slug] ?? [])],
    } satisfies AssistantUnit;
  });
}
