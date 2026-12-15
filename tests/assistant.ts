// Smart Assistant rule-engine tests (Phase 3 staging, 2026-12-14).
// Run: npx tsx tests/assistant.ts
// Fixtures are built exactly like components/AssistantMount.tsx, but
// from the seed constants (lib/seed AUDIT_UNITS + BOOKING_PRICE_SNAPSHOT)
// instead of DB rows, joined with lib/editorial + lib/disclosures.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  cheapest, filterUnits, parseQuery, smartAssistantEnabled,
  unitsWithAmenity, type AssistantUnit,
} from '../lib/assistant';
import { A } from '../lib/assistant-copy';
import { AUDIT_UNITS, BOOKING_PRICE_SNAPSHOT, PRICE_SOURCE_STATUS } from '../lib/seed';
import {
  BALCONY_TO_CONFIRM, BUILDING_TO_CONFIRM, DISPUTED_SPECS, PHOTO_ROOMS,
  unitEditorial,
} from '../lib/editorial';
import {
  airbnbRatingCheckedAt, amenitiesCopy, constructionCopy,
  floorElevatorCopy, houseRuleCopy, safetyCopy,
} from '../lib/disclosures';
import type { Lang } from '../lib/i18n/client';

let passed = 0;
const check = (name: string, fn: () => void) => {
  fn(); passed += 1; console.log(`ok - ${name}`);
};

function buildUnits(lang: Lang): AssistantUnit[] {
  return AUDIT_UNITS.map((u) => {
    const ed = unitEditorial(u.slug);
    return {
      slug: u.slug,
      name: lang === 'ar' ? `سنتريكو ${u.slug.replace('centrico-', '')}`
        : `Centrico ${u.slug.replace('centrico-', '')}`,
      building: u.propertySlug === 'centrico-1' ? 'idrissia' : 'bendiban',
      buildingToConfirm: BUILDING_TO_CONFIRM.has(u.slug),
      capacity: u.capacity, bedrooms: u.bedrooms, beds: u.beds,
      bathrooms: u.bathrooms, sizeM2: u.sizeM2, floor: u.floor,
      terrace: u.terrace ? 'yes' : BALCONY_TO_CONFIRM.has(u.slug) ? 'toConfirm' : null,
      priceMad: BOOKING_PRICE_SNAPSHOT[u.slug],
      priceUnverified: PRICE_SOURCE_STATUS[u.slug].status.startsWith('unverified'),
      bookingRating: u.bookingRating, bookingReviews: u.bookingReviews,
      airbnbRating: u.airbnbRating, airbnbReviews: u.airbnbReviews,
      bookingCheckedAt: u.ratingsCheckedAt,
      airbnbCheckedAt: airbnbRatingCheckedAt(u.slug, u.ratingsCheckedAt) ?? null,
      photo: `/media/units/${u.slug}-1.jpg`,
      rooms: [...new Set(Object.values(PHOTO_ROOMS[u.slug] ?? {}))],
      character: ed?.character[lang] ?? null,
      bestFor: ed?.bestFor[lang] ?? null,
      amenitiesText: amenitiesCopy(u.slug)?.[lang] ?? null,
      houseRuleText: houseRuleCopy(u.slug)?.[lang] ?? null,
      safetyText: safetyCopy(u.slug)?.[lang] ?? null,
      constructionText: constructionCopy(u.slug, '2026-12-14')?.[lang] ?? null,
      floorElevatorText: floorElevatorCopy(u.slug)?.[lang] ?? null,
      disputed: [...(DISPUTED_SPECS[u.slug] ?? [])],
    };
  });
}
const units = buildUnits('fr');
const bySlug = new Map(units.map((u) => [u.slug, u]));

check('17 units, Idrissia 1-4 / Bendiban 5-17, provisional flags preserved', () => {
  assert.equal(units.length, 17);
  assert.deepEqual(units.filter((u) => u.building === 'idrissia').map((u) => u.slug),
    ['centrico-1', 'centrico-2', 'centrico-3', 'centrico-4']);
  assert.deepEqual(units.filter((u) => u.buildingToConfirm).map((u) => u.slug),
    ['centrico-6', 'centrico-7', 'centrico-8', 'centrico-10', 'centrico-11']);
  assert.deepEqual(bySlug.get('centrico-12')!.disputed, []); // resolved 2026-12-15
  assert.deepEqual(bySlug.get('centrico-2')!.disputed, ['surface']);
});

check('prices = Booking.com snapshot indicative + C10 management 700 (2026-12-14/15)', () => {
  assert.equal(bySlug.get('centrico-10')!.priceMad, 700); // management-approved 2026-12-15
  assert.equal(bySlug.get('centrico-9')!.priceMad, 744);
  assert.equal(bySlug.get('centrico-1')!.priceMad, 620);
  assert.equal(cheapest(units)!.slug, 'centrico-17');
  for (const lang of ['fr', 'en', 'ar', 'es'] as Lang[]) {
    assert.ok(/indicatif|indicative|إرشادي|indicativa/.test(A.priceIndicative[lang]), lang);
  }
});

check('filters: guests / bedrooms / building / budget', () => {
  assert.equal(filterUnits(units, { guests: 5 }).units.length, 8); // 1,2,3,4,6,10,13,17
  assert.ok(filterUnits(units, { guests: 5 }).units.every((u) => u.capacity >= 5));
  assert.equal(filterUnits(units, { bedrooms: 2 }).units.length, 8);
  assert.equal(filterUnits(units, { building: 'idrissia' }).units.length, 4);
  const budget = filterUnits(units, { maxBudgetMad: 700 });
  assert.deepEqual(budget.units.map((u) => u.slug).sort(),
    ['centrico-1', 'centrico-10', 'centrico-12', 'centrico-15', 'centrico-16', 'centrico-17', 'centrico-6', 'centrico-7', 'centrico-8'].sort());
  assert.equal(budget.excludedUnknownPrice, 0);
  assert.ok(budget.units.every((u) => (u.priceMad ?? 1e9) <= 700));
  const combo = filterUnits(units, { guests: 5, building: 'bendiban', maxBudgetMad: 650 });
  assert.deepEqual(combo.units.map((u) => u.slug), ['centrico-17']);
  assert.equal(combo.excludedUnknownPrice, 0);
});

check('amenities only where disclosures document them (17 units, Nespresso 7)', () => {
  assert.deepEqual(unitsWithAmenity(units, 'wifi').map((u) => u.slug),
    ['centrico-1','centrico-2','centrico-3','centrico-4', 'centrico-5', 'centrico-6', 'centrico-7', 'centrico-8', 'centrico-9', 'centrico-10',
     'centrico-11', 'centrico-12', 'centrico-13', 'centrico-14', 'centrico-15', 'centrico-16', 'centrico-17']);
  assert.deepEqual(unitsWithAmenity(units, 'nespresso').map((u) => u.slug),
    ['centrico-4','centrico-7', 'centrico-8', 'centrico-9', 'centrico-10', 'centrico-11', 'centrico-14']);
  assert.ok(bySlug.get('centrico-2')!.amenitiesText); // verified live 2026-12-15
  assert.ok(bySlug.get('centrico-2')!.houseRuleText);
  assert.ok(bySlug.get('centrico-2')!.safetyText);
  assert.ok(bySlug.get('centrico-4')!.houseRuleText!.includes('familles et aux couples mariés'));
  assert.ok(!bySlug.get('centrico-4')!.houseRuleText!.includes('amis'));
});

check('terrace: only C4 confirmed, balcony-to-confirm set preserved', () => {
  assert.deepEqual(units.filter((u) => u.terrace === 'yes').map((u) => u.slug), ['centrico-4']);
  assert.ok(units.filter((u) => u.terrace === 'toConfirm').length >= 10);
});

check('parseQuery FR/AR/EN/ES topics + filters', () => {
  assert.equal(parseQuery('Y a-t-il un parking ?').topic, 'parking');
  assert.equal(parseQuery('هل يوجد موقف للسيارة؟').topic, 'parking');
  assert.equal(parseQuery('¿Hay aparcamiento?').topic, 'parking');
  assert.equal(parseQuery('What is the cancellation policy?').topic, 'cancellation');
  assert.equal(parseQuery('annulation gratuite ?').topic, 'cancellation');
  assert.equal(parseQuery('wifi ?').amenity, 'wifi');
  assert.equal(parseQuery('machine Nespresso ?').amenity, 'nespresso');
  assert.equal(parseQuery('ascenseur ?').topic, 'elevator');
  assert.equal(parseQuery('disponible en janvier ?').topic, 'availability');
  const fr = parseQuery('appartement 2 chambres pour 5 voyageurs à Idrissia, budget 700 MAD');
  assert.equal(fr.filters.guests, 5);
  assert.equal(fr.filters.bedrooms, 2);
  assert.equal(fr.filters.building, 'idrissia');
  assert.equal(fr.filters.maxBudgetMad, 700);
  const en = parseQuery('2 bedrooms for 4 guests under 600 MAD price');
  assert.equal(en.filters.guests, 4);
  assert.equal(en.filters.bedrooms, 2);
  const ar = parseQuery('شقة غرفتين لخمسة ضيوف');
  assert.equal(ar.filters.bedrooms, 2);
  assert.equal(parseQuery('Centrico 15 ?').unitSlug, 'centrico-15');
  assert.equal(parseQuery('سنتريكو 9').unitSlug, 'centrico-9');
  assert.equal(parseQuery('piscine et spa ?').topic, 'unknown'); // never invented
});

check('copy complete in FR/AR/EN/ES, honest general facts', () => {
  const walk = (v: unknown, path: string) => {
    if (v && typeof v === 'object') {
      const keys = Object.keys(v as object);
      if (keys.includes('fr')) {
        assert.deepEqual(keys.sort(), ['ar', 'en', 'es', 'fr'], path);
        for (const l of keys) assert.ok(String((v as any)[l]).length > 0, `${path}.${l}`);
      } else for (const k of keys) walk((v as any)[k], `${path}.${k}`);
    }
  };
  walk(A, 'A');
  assert.ok(A.answers.parking.fr.includes('rue') && A.answers.parking.fr.includes('pas de parking privé'));
  assert.ok(A.answers.cancellation.fr.includes('7 jours') && A.answers.cancellation.fr.includes('première nuit'));
  assert.ok(A.answers.checkin.fr.includes('14:00') && A.answers.checkin.fr.includes('12:00'));
  assert.ok(A.answers.payment.fr.includes('paiement') || A.answers.payment.fr.includes('payez à l’arrivée'));
  assert.ok(A.datesHint.fr.includes('je ne peux pas affirmer'));
});

check('no external AI / API keys in assistant code', () => {
  for (const f of ['lib/assistant.ts', 'lib/assistant-copy.ts',
    'components/SmartAssistant.tsx', 'components/AssistantMount.tsx']) {
    const src = readFileSync(f, 'utf8');
    assert.ok(!/openai|anthropic|gemini|api[_-]?key/i.test(src), f);
  }
  const ui = readFileSync('components/SmartAssistant.tsx', 'utf8');
  assert.ok(ui.includes("fetch('/api/availability'"), 'availability only via existing API');
  assert.ok(ui.includes('/reservation'), 'booking navigation preselected');
  assert.ok(ui.includes('wa.me/'), 'WhatsApp handoff');
  assert.ok(ui.includes('aria-modal') && ui.includes('Escape'), 'accessible dialog');
});

check('feature flag rollback SMART_ASSISTANT=off', () => {
  const prev = process.env.SMART_ASSISTANT;
  delete process.env.SMART_ASSISTANT;
  assert.equal(smartAssistantEnabled(), true);
  process.env.SMART_ASSISTANT = 'off';
  assert.equal(smartAssistantEnabled(), false);
  if (prev === undefined) delete process.env.SMART_ASSISTANT;
  else process.env.SMART_ASSISTANT = prev;
});

console.log(`\n${passed} passed, 0 failed`);
