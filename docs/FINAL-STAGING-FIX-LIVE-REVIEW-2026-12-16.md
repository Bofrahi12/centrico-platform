# Final staging fix (live review) — 2026-12-16

Staging only: https://centrico-staging.onrender.com/ (branch
`centrico-final-staging`). No production, DNS, hosting, database,
payment, price or integration changes. No real bookings/customer data.

## Exact files changed

- `lib/i18n/dict.ts` — calendar-honesty wording (search notes,
  availOne/availMany/availNone, available, panelAvailableFor, availYes)
  and cancellation-pending wording (freeCancellation + FAQ) in
  FR/EN/AR/ES.
- `lib/i18n/policy.ts` — cancellation-pending wording in CONDITIONS and
  ANNULATION docs, FR/EN/AR/ES.
- `lib/assistant-copy.ts` — assistant cancellation answer x4 languages
  (+ header comment).
- `lib/seed.ts` — default `cancellation_policy` copy x2 seed paths;
  one-time replacement also matches the old 7-day string so an existing
  staging DB updates. Cancellation logic/settings values unchanged.
- `lib/flags.ts` — comment only (no values/logic changed).
- `app/admin/parametres/page.tsx` — admin placeholder copy only.
- `public/llms.txt` — availability + cancellation lines.
- `tests/final-staging-fix-2026-12-16.ts` — new targeted test (25 checks).
- `tests/targeted-staging-fix-2026-12-16.ts`, `tests/assistant.ts`,
  `tests/correction-safe2.ts`, `tests/lane-a-perf-seo.ts`,
  `tests/management-facts.ts` — assertions updated from the old
  7-day/first-night promise to the pending wording (internal fee-logic
  checks in management-facts unchanged and still passing).
- `package.json` — `test:final-staging` script.
- This document.

No apartment data, price, pet, address, booking-flow or integration
code was changed.

## 1. Apartment data — C10, C12, C13, C14, C15

Exact Booking.com verification attempted 2026-12-16. No exact
individual booking.com listing was recovered for any of the five, so
**no data was changed**; disputed fields remain omitted as public fact
(`DISPUTED_SPECS` in `lib/editorial.ts`). Bed types were not inferred
from photographs; nothing was transferred across units.

| Unit | Booking hotel_id (management map) | Attempt / evidence | Result |
|---|---|---|---|
| C10 | 15650107 | `site:booking.com Centrico 10` — no results. Exact Airbnb https://www.airbnb.fr/rooms/1589363304488283977: 5 guests, 2 bedrooms, 4 beds. Booking-side partner evidence: 1 bedroom + living room. Conflict stands. | Bedrooms disputed/omitted; capacity 5, beds 4 preserved. |
| C12 | NONE (no individual Booking listing; management file) | `site:booking.com "Centrico 12" Tangier Bendiban` — no results. Old slug `centrico-12-tanger-bendiban` now belongs to Centrico 17 (renumber trap). Relayed: 1BR, double + child bed (Airbnb https://www.airbnb.fr/rooms/1274098224862567787) vs 1 bed on Airbnb. | Beds disputed/omitted; 1 bedroom stands. |
| C13 | 12898028 | `site:booking.com "Centrico 13" Tangier Bendiban` — no results. Relayed Booking specs: 2BR, 4 beds, ~75 m² vs 3 beds elsewhere. Airbnb https://www.airbnb.fr/rooms/1260911509077691156. | Beds disputed/omitted; 2 bedrooms stands. |
| C14 | 13071981 | `site:booking.com Centrico 14` — only Airbnb (1BR/2 beds, https://www.airbnb.fr/rooms/1285649449462996365) + Booking-partner mirror https://hotel-menara.com/accommodation/tanger2/centrico-14-tanger-bendiban/501238 (3 beds, sofa bed). Conflict stands. | Beds disputed/omitted; 1 bedroom stands. |
| C15 | 13224464 | `site:booking.com "Centrico 15" Tangier Bendiban` — no results. Airbnb https://www.airbnb.fr/rooms/1306692174033122560: 3 guests, 1BR, 3 beds; relayed Booking: 1BR, 40 m²; sofa bed in partner evidence. | Beds disputed/omitted; 1 bedroom / 40 m² stands. |

Needed to resolve: Booking Extranet room/bed configuration
screenshots (hotel_ids above) or a live-browser Booking pass. C12 has
no Booking listing to verify against.

## 2. Calendar synchronization status

Management has not filled the Integration Center (recorded
2026-12-15/16): **0/17 Airbnb iCal feeds and 0/17 Booking.com iCal
feeds, all inactive.** The central calendar therefore does NOT receive
OTA availability for any apartment:

| Apartment | Airbnb iCal | Booking.com iCal |
|---|---|---|
| C1–C17 (each) | not configured / inactive | not configured / inactive (C7, C12: no Booking listing) |

Public wording corrected in FR/EN/AR/ES: availability is now
"subject to manual confirmation by administration" (e.g. FR
« Disponibilité sous réserve de confirmation manuelle par
l’administration »); "central calendar / calendrier central /
calendario central / تقويمنا المركزي" and "free on our calendar"
claims removed from dict + llms.txt. Booking flow/logic unchanged.
No integrations activated, no credentials entered.

## 3. Cancellation policy status — PENDING owner approval

The 7-day free-cancellation / first-night-due copy is **not**
owner-approved and is no longer presented as a confirmed policy.
All public surfaces (dict freeCancellation + FAQ, policy CONDITIONS +
ANNULATION, assistant answer, llms.txt, seed default copy) now say, in
four languages: cancellation conditions are confirmed by the
administration at booking; payment on arrival; no online prepayment.
No deadline or fee is promised. Internal cancellation logic/settings
values in `lib/flags.ts` were not changed (comment only).

## 4. Preserved invariants

- All 17 prices unchanged (MAD/night): C1 620, C2 735, C3 735, C4 735,
  C5 702, C6 873, C7 658, C8 661, C9 744, C10 700, C11 744, C12 658,
  C13 744, C14 744, C15 669, C16 669, C17 599.
- Pets strictly prohibited in all 17 (FR/EN/AR/ES wording unchanged).
- CENTRICO 1: Av Tarik Ibn Ziad N°64, Idrissia, Tanger.
  CENTRICO 2: Rue Florencia Lt 74, Bendiban, Tanger.
- Manual admin confirmation; payment at arrival; no online prepayment.
- Arabic RTL preserved; no new/duplicate/thin SEO pages.

## 5. Build and test results (2026-12-16, local)

- `npx tsc --noEmit` — OK.
- `npm run build` — OK (Next.js production build).
- `npm run test:final-staging` — **25/25**.
- `npx tsx tests/targeted-staging-fix-2026-12-16.ts` — **53/53**.
- `npm run test:seo` — 42/42. `npm run test:assistant` — 9/9.
- Pre-existing stale failures, NOT caused by this change:
  `test:mgmt` 29 pass / 2 fail (asserts old 14-priced/C6-C7-C12-null
  price state); `test:correction2` 7/9 (balcony-qualifier + location
  heading assertions from an earlier data state);
  `test:lane-a-perf-seo` 61/3 (Bendiban count, llms indicative-price,
  works-notice assertions from an earlier state).

## 6. Live staging verification

Filled after deploy (curl evidence): home FR/AR/EN/ES, /annulation +
language variants, FAQ (home), /llms.txt, apartment pages
C10/C12/C13/C14/C15 — old strings absent, new strings present,
prices/pets/address present. See commit + verification note appended
below after the staging redeploy.

## 7. Remaining blockers / owner decisions

1. Management: approve (or replace) the cancellation policy before any
   deadline/fee is published again.
2. Management: fill Integration Center iCal feeds (Airbnb + Booking)
   in the official admin; until then availability stays
   manual-confirmation only. Activation needs admin authorization.
3. Booking Extranet evidence for C10 bedrooms (15650107), C13 beds
   (12898028), C14 beds (13071981), C15 beds (13224464); C12 beds
   (Airbnb-only, no Booking listing).
4. Production deployment of staging-ahead fixes requires explicit
   approval; this fix is staging only.

### Live verification result (2026-12-16, after commit d98eaa8)

Render staging redeployed; curl checks (all HTTP 200, old-string regex
`calendrier central|central calendar|calendario central|تقويمنا المركزي|
7 jours|7 days before|7 أيام|7 días|première nuit est due|first night
is due|تُستحق الليلة الأولى|se deberá la primera noche|annulation
gratuite|free cancellation|cancelación gratuita|إلغاء/الإلغاء مجاني`
= **none** on every page):

- Home FR `/`, EN `/en`, AR `/ar`, ES `/es` — manual-confirmation
  availability note + pending-cancellation FAQ in each language;
  Rue Florencia Lt 74, pets wording, prices present.
- `/annulation`, `/en/annulation`, `/ar/annulation`, `/es/annulation`,
  `/conditions` — pending wording present, no deadline/fee promise.
- `/llms.txt` — "subject to manual confirmation … not live-synced",
  "no cancellation deadline or fee is published", all 17 prices.
- `/appartements/centrico-10|12|13|14|15`, `/ar/appartements/centrico-10`
  (dir=rtl, Arabic pending wording + pets), `/en/appartements/centrico-15`
  — pending wording, Bendiban address, pets prohibited, unit prices
  (700/658/744/744/669) present; no old strings.
