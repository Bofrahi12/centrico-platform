# CENTRICO — Second Deep Audit & Missing Features (2026-12-12)

Companion analyses: [DESIGN-GAP-ANALYSIS-2026-12-12.md](DESIGN-GAP-ANALYSIS-2026-12-12.md)
(12 areas, CURRENT / TARGET / REQUIRED) and
[second-audit-lanes-acd.md](second-audit-lanes-acd.md) (lanes A/C/D detail:
11-unit master table, amenity surface inventory, legal findings D1–D13,
exact texts management must approve). Backup before changes:
`~/workspace/backups/centrico-pre-gap-closure-2026-12-12.tar.gz`.

## Final validation table

| Problem | Location | Cause | Fix | Status | Test result |
|---|---|---|---|---|---|
| Hero static, no cinematic motion/cue | HomeView hero | Photo + parallax only | Ken Burns slow zoom, scroll cue, vertical «Tanger · Maroc» caption, trust strip (pay at arrival / no prepayment / check-in-out) | ✅ Fixed | Screenshot desktop+mobile viewed; reduced-motion disables |
| No signature visual device | Cards/collage | Generic bronze-ivory pills | Arch frame (Bendiban patio line) on prop cards, intro collage, building intro | ✅ Fixed | Screenshot viewed |
| Building page bounced to home search | PropertyView hero CTA | No on-page search | On-page AvailabilitySearch preselected to the building + smart mobile CTA | ✅ Fixed | Route 200; search preselect verified in code |
| No persistent CTA on home/building mobile | Home/Property | Sticky bar unit-only | SmartCta: appears after hero, hides over search/panel, thumb-zone, safe-area | ✅ Fixed | CSS ≤860px; IO hide logic |
| Sticky bar lost chosen dates/guests, no rating | ApartmentView static bar | Server-rendered, no state | Bar rendered by UnitBookingPanel with panel dates/guests + sourced rating | ✅ Fixed | Screenshot: «9,2/10 Booking.com» in bar |
| Native date inputs show US format on FR page | Search/panel/reservation/contact | Browser-locale segmented editor | Localized readback line (weekday/day/month/year) + nights count under every date field; `lang` attr; checkout auto-bumps; local-date `iso()` (UTC off-by-one fixed) | ✅ Fixed | Screenshot: «sam. 19 déc. 2026 · 2 nuits» |
| Gallery: no room tour, no mosaic nav | Gallery.tsx | Mosaic+thumbs only | Room filter chips (documented rooms), mosaic prev/next, aria-live counter, thumb auto-scroll (mount-guarded), lightbox neighbour preload, pan transition fix | ✅ Fixed | Screenshot mobile; mount scroll-yank bug found+fixed |
| Facilities: same icon + same filler sentence | Sections.FacilitiesGrid | One sparkle icon | Per-facility icons (Wi-Fi/kitchen/AC/security/heart/terrace), filler sentence removed, property attribution tags, qualifier rendered | ✅ Fixed | Code + screenshot |
| Unit chips read as unit amenities; terrasse chip on units without terrace | ApartmentView | Property record reused | Terrasse chip only when `has_terrace`; `facilityAt` qualifier under chips; icons in chips | ✅ Fixed | Code verified |
| Home JSON-LD amenityFeature merged both properties | HomeView jsonLd | Union convenience | amenityFeature per department only | ✅ Fixed | Code verified |
| Ratings misattributed as house scores; Google date-stamped without source | format.RATINGS, hero, stats, RatingsGrid | Best listings as brand proof | Each score attributed (Centrico 1 Booking/Airbnb, Centrico 3 Airbnb); Google carries no check date; decorative 5-star row removed; unit rating cards show checked date | ✅ Fixed | Screenshot hero proof |
| Disputed specs rendered as fact (C12 BR/beds, C14 beds) | Specs, detailRows | Seed picked one side | DISPUTED_SPECS → hidden in Specs, «à confirmer» in details | ✅ Fixed | Code verified |
| Balcony silence vs photos (C1/C2/C5/C12/C14/C16/C17) | detailRows | has_terrace only C4 | «Balcon / terrasse : à confirmer» row | ✅ Fixed | Code verified |
| Booking API leaked other guests' references | POST /api/bookings 409 | Raw conflicts in response | Generic public error, no conflicts field (admin paths unchanged) | ✅ Fixed | E2E duplicate test |
| Consent bundled + unrecorded | ReservationForm/API/DB | UI gate only | Consent sent, required server-side (400 CONSENT_REQUIRED), stored `consent_at` + `consent_version` (additive migration, SQLite+Postgres) | ✅ Fixed | Suites green; migration guarded |
| Contact form: no unit/occasion/date choice | ContactForm | Name/subject/message only | Apartment select (11 units), occasion (surprises chips), preferred date + readback, all composed into WhatsApp message | ✅ Fixed | Route 200 |
| No surprises experience on contact page | ContactView | Text only | Luxury surprises band, real poster photo, occasion chips, CTA to form; no packages/prices invented | ✅ Fixed | Screenshot |
| Confirmation: no arrival guidance | ConfirmationView | Reference + steps only | Arrival box: check-in/out, no prepayment, property address, pets/parking honesty; status stays «en attente» (no fake status) | ✅ Fixed | Code verified |
| Phone validation weak (≥6 chars) | ReservationForm | Length check | 9–15 digits + email format check client-side; server zod unchanged | ✅ Fixed | E2E invalid test 400 |
| Reservation summary photo not editorial cover | ReservationView | Raw photo order | orderUnitPhotos cover | ✅ Fixed | Screenshot resa |
| Index rows: price hidden on mobile, thumb over-fetch | Sections.UnitIndexRow | display:none ≤640; sizes 720px | Price visible mobile, thumb sizes=220px, hover zoom, rating in meta | ✅ Fixed | CSS verified |
| Chapter cards: no rating, bestFor unlabelled | Sections.UnitChapter | Data unused | Rating pill overlay (sourced, per unit), «Idéal pour» label, inset hairline frame on hover | ✅ Fixed | Code verified |
| Nav: no active state; menu no focus trap; WA float focusable when hidden | Chrome | — | Active underline + aria-current, menu focus trap + initial focus, visibility/tabIndex handling | ✅ Fixed | Code verified |
| Dead weight hero.mp4 3.5MB unreferenced | public/media | Leftover | Deleted | ✅ Fixed | grep 0 refs |
| Reveal content invisible without JS | globals.css | opacity:0 default | `@media (scripting:none)` guard | ✅ Fixed | CSS |
| Page transitions: full reload feel | — | MPA | Cross-document view transitions (progressive, reduced-motion safe) | ✅ Fixed | CSS |

## Booking journey E2E (real test, local instance)

1. Availability centrico-5, 2 guests, +30d → 200, available, 2 nights, total null («selon les dates») ✅
2. Capacity: 5 guests → only C1/C2/C3/C4/C17 returned (C5 cap 3 excluded) ✅
3. Past check-in → 400 PAST_CHECKIN, localized FR message ✅
4. Submit TEST booking → 201, reference issued, status PENDING_ADMIN_CONFIRMATION verified in DB ✅
5. Duplicate same unit/dates → 409 UNAVAILABLE, no reference leak after fix ✅
6. Invalid name/phone → 400 INVALID_FORM ✅
7. Test booking + guest + history/notifications deleted from local DB; production DB never touched ✅
8. Reservation page keeps selected unit (`?unit=centrico-5` screenshot), dates/guests carried from panel/search/sticky bar ✅
9. 36 routes (FR/AR/EN, 11 units, buildings, contact, reservation, policies, sitemap, robots) → all 200; admin API unauthenticated → 401; admin setup closed (`needed:false`) ✅
10. Suites: `npm test` 19/19, `test:phase2` 63/63, tsc clean, production build clean ✅

## Needs management / legal (not implemented — never invented)

From lanes A/C/D (full detail in second-audit-lanes-acd.md):
- Lock one policy set across site/Booking/Airbnb: parking, pets, check-in/out, payment methods, guest policy (families/couples rules vs bestFor), cancellation deadlines/fees/no-show/deposit.
- C2 identity + physical-unit Booking↔Airbnb map + real inventory (units 6/7/10/11/13) before iCal/prices/«onze appartements» claims.
- «Sécurité 24h/24» attestation or removal; surprises scope (both buildings? price?); Bendiban works notice agreement (Airbnb until 15/12/2026).
- Legal identity (form/RC/ICE/email), CNDP declaration status, retention periods + purge mechanism, rights procedure, processors/transfers, GA4/Ads consent before entering IDs.
- Per-unit confirmation: terrace/balcony, AC, Wi-Fi, floors/lift, C12 sleeping arrangement, prices incl. taxes/fees, Google rating source/profile, official addresses/postcodes, missing photos (C5 bathroom).
- Pending-hold duration + confirmation response time disclosure once values confirmed.

## Remaining design gaps (honest)

- Custom calendar popover not built (native picker + localized readback chosen — better mobile UX, zero a11y debt).
- Per-language dictionary bundle split not done (biggest JS win; deferred to avoid destabilising i18n in this run).
- Hero crossfade sequence not added (single real photo + Ken Burns; crossfade needs art-directed second frame per building).
- CSS strata consolidation (4 override layers) deferred; new layer appended cleanly instead.
- User phone verdict still pending — local/headless QA is not acceptance.
