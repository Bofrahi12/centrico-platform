// Server-side Smart Assistant mount (Phase 3 staging, 2026-12-14).
// Builds the sanitized AssistantUnit DTOs from the REAL database rows
// (listUnits — seeded from lib/seed AUDIT_UNITS + BOOKING_PRICE_SNAPSHOT,
// admin-editable thereafter) joined with lib/editorial (character,
// bestFor, disputed/building/balcony flags, PHOTO_ROOMS) and
// lib/disclosures (sourced amenities/house-rule/safety/works/floor
// copy). No ical tokens or internal notes ever reach the client.
// Rendered once from the root layout on public pages only (the
// middleware stamps x-centrico-path there; admin/API never get it).
// Any DB failure renders nothing — the assistant is an enhancement,
// never a reason for a page to fail. SMART_ASSISTANT=off = rollback.
import SmartAssistant from './SmartAssistant';
import { getPhotosByUnit, listUnits } from './server-data';
import { displayName } from './format';
import { smartAssistantEnabled, type AssistantUnit } from '@/lib/assistant';
import {
  BALCONY_TO_CONFIRM, BUILDING_TO_CONFIRM, DISPUTED_SPECS, PHOTO_ROOMS,
  orderUnitPhotos, unitEditorial,
} from '@/lib/editorial';
import {
  airbnbRatingCheckedAt, amenitiesCopy, constructionCopy,
  floorElevatorCopy, houseRuleCopy, safetyCopy,
} from '@/lib/disclosures';
import { localizeUnitName, type Lang } from '@/lib/i18n';
import { whatsappNumber } from '@/lib/whatsapp';
import { todayCasablanca } from '@/lib/booking';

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

export default async function AssistantMount({ lang }: { lang: Lang }) {
  if (!smartAssistantEnabled()) return null;
  try {
    const [units, waNumber] = await Promise.all([
      buildAssistantUnits(lang), whatsappNumber(),
    ]);
    if (!units.length) return null;
    return <SmartAssistant lang={lang} units={units} whatsappNumber={waNumber} />;
  } catch {
    return null;
  }
}
