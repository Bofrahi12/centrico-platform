# CENTRICO — Second deep audit, lanes A / C / D

**Date:** 2026-12-12 · **Scope:** read-only analysis (this document is the only file written).
**Sources compared:** `lib/seed.ts`, `lib/editorial.ts`, `docs/units/centrico-<n>.md` (11 files),
`docs/LISTINGS-AUDIT-2026-12-11.md`, `docs/MASTER-V2-REPORT-2026-12-11.md`, plus the rendering
surfaces that publish the data (`components/Sections.tsx`, `components/views/{Home,Property,Apartment,Contact,Policy}View.tsx`,
`components/format.tsx`, `lib/i18n/dict.ts`, `lib/i18n/index.ts`, `lib/i18n/policy.ts`,
`components/ReservationForm.tsx`, `components/Chrome.tsx`).

**Ground rule applied throughout:** Booking/Airbnb public data is the reference; every conflict is
flagged for management, never silently resolved. No change to unconfirmed data is proposed as fact —
fixes below are labelling/omission/«à confirmer» treatments or questions for management.

**Headline:** the post-audit distribution (Idrissia = 1,2,3,4; Bendiban = 5,9,12,14,15,16,17) is
consistent across seed, editorial, unit docs and both reports. The remaining risk is not the
distribution — it is that **provisional, disputed or property-level data is rendered to guests as
settled per-unit fact**, because the public layer strips every «à vérifier» marker
(`displayName()` / `cleanDescription()` in `components/format.tsx`) and only null fields get
«à confirmer».

---

## Lane A — Data consistency

### A.0 Master table (seed = what the site renders; docs = evidence)

| Unit | Bldg | Cap | BR | Beds | Bath | m² | Floor | Terrace flag | Price MAD | Photos wired | Booking | Airbnb |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| C1 | Idrissia | 5 | 2 | 4 | 1 | 70 | 2 | false | **685** indic. | 8 | 9.1 / 43 | 4.97 / 98 |
| C2 | Idrissia | 5 | 2 | 4 | 1 | 70 | 3 | false | **629** indic. | 12 | — (doc: 9.0/17 indiv. + 9.0/64 grouped) | — (doc: ~4.91/107 stale crawl) |
| C3 | Idrissia | 5 | 2 | 4 | 1 | 70 | 4 | false | — | 7 | 8.8 / 68 | 4.94 / 109 |
| C4 | Idrissia | 5 | 2 | 4 | 1 | 70 | 5 | **true** | **679** indic. | 7 | 9.5 / 44 | 4.93 / 106 |
| C5 | Bendiban | 3 | 1 | 2 | 1 | 50 | 2 | false | — | 8 | 9.2 / 24 | 4.94 / 16 |
| C9 | Bendiban | 3 | 1 | 2 | 1 | — | 2 | false | — | 8 | — (slug renumbered →14) | 4.8 / 15 |
| C12 | Bendiban | 3 | 1⚠ | 1⚠ | 1 | — | — (doc: 2, was 3) | false | — | 8 | — (slug →17; old page 2BR) | 4.94 / 51 |
| C14 | Bendiban | 3 | 1 | 2⚠ (Booking 3) | 1 | — | — (doc: 2, was 3) | false | — | 8 | — (no rating seen) | 4.93 / 30 |
| C15 | Bendiban | 3 | 1 | 3 | 1 | 40 | 2 | false | — | 8 | 9.7 / count unknown | 4.82 / 22 |
| C16 | Bendiban | 3 | 1 | 2 | 1 | — | 2 | false | — | 8 | 9.4 / count unknown (crawl 2026-08-20) | 4.94 / 17 |
| C17 | Bendiban | 5 | 2 | 4 | 1 | 65 | 2 | false | — | 8 | 9.8 / 4 | 4.8 / 25 |

Photo counts verified on disk: 90 files in `public/media/units/` (C1=8, C2=12, C3=7, C4=7, rest 8),
matching `UNIT_PHOTO_FILES` and `PHOTO_ROOMS` keys. Airbnb listing IDs in seed match unit docs for
all 10 confirmed units; C2 correctly null. Prices: only C1/C2/C4, all `price_verified=0`.

### A.1 Findings

| # | Problem | Location | Cause | Recommended fix | Needs management? |
|---|---|---|---|---|---|
| A1 | **Provisional status invisible.** All 11 units `verified=0`, yet no public surface says so; «(à vérifier)» name suffix and «Informations à confirmer…» description are actively stripped before rendering. Specs, floors, surfaces, ratings render as settled fact. | `components/format.tsx` `displayName/cleanDescription`; `ApartmentView` detailRows; `Sections.Specs` | Editorial layer designed to hide internal markers; «à confirmer» only for nulls | Either verify units with management, or add a discreet «informations en cours de confirmation» line on unit pages until verified. Do not keep stripping silently. | **Yes** — verify each unit or approve the disclaimer |
| A2 | **Terrace/balcony contradiction (biggest spec gap).** `has_terrace=true` only for C4, so Specs/details show «Terrasse: Oui» only there. But unit docs + photos document a balcony/terrace for C1, C2, C5 (patio), C12, C14, C16, C17, and editorial stories actively sell those balconies. A guest comparing C12 vs C4 sees terrace claimed for one, silence for the other, photos of both. | `lib/seed.ts` AUDIT_UNITS; `lib/editorial.ts` stories C1/C2/C5/C12/C14/C16/C17; `docs/units/*` terrace lines | Seed only recorded C4's Booking «terrace»; balcony vs terrace terminology never resolved | Management confirms per unit: terrace / balcony / patio / none. Until then label photo captions only (already honest) and add «balcon/terrasse : à confirmer» row instead of omitting. | **Yes** — per-unit outdoor-space confirmation |
| A3 | **Disputed specs rendered as fact.** C12 bedrooms 1 vs 2 and beds 1 vs 3 (Airbnb vs old Booking); C14 beds 2 vs 3; C2 surface 70 m² vs 45 m² on the grouped Bendiban page; floors of C5/C12/C14/C15/C16 changed 3→2 between crawls. Site shows the seed value with no dispute marker. | `ApartmentView` detailRows + hero Specs; `UnitChapter/UnitIndexRow` meta | Seed picked one side (documented in audit_note, which is never rendered) | Render disputed fields as «à confirmer» (C12 BR/beds, C14 beds) or footnote the conflict; keep audit_note internal but surface its guest-relevant part. | **Yes** — physical-unit map + spec confirmation |
| A4 | **C12 capacity vs beds incoherence.** «Jusqu'à 3 voyageurs · 1 chambre · 1 lit» + bestFor «Couples et séjours à trois». How the 3rd guest sleeps is unexplained (sofa-bed?); C15 by contrast claims 3 beds for 3 guests. | `lib/editorial.ts` C12; Specs line | Airbnb 1-bed version retained without reconciling capacity 3 | Management confirms sleeping arrangement; until then bestFor should not promise «à trois» for C12. | **Yes** |
| A5 | **Floor data stale in opposite directions.** Seed floor=null for C12/C14 → site says «à confirmer», while unit docs record floor 2 (current Airbnb). Conversely C5/C15/C16 floor 2 rendered as fact although docs note an older floor-3 version. | `lib/seed.ts` vs `docs/units/centrico-{12,14,5,15,16}.md` | Seed written before/without the unit-doc floor findings | Align seed with docs **as «à confirmer» candidates**, or keep null and correct the docs; one source of truth. | **Yes** (confirm floors + lift) |
| A6 | **No-lift / accessibility omission.** All units documented «sans ascenseur» (C3 complaints: stairs, street noise, entrance via clothing shop). Only C3's story mentions stairs. C4 is 5th floor, C3 4th — hero/story sell the terrace/view with no access warning; conditions/FAQ silent. | `lib/editorial.ts` C4/C1/C2; `dict.ts` FAQ; `policy.ts` CONDITIONS | Editorial avoids negatives except C3 | Add factual access line per building/unit («4e étage sans ascenseur signalé — à confirmer») once management confirms lift status per building. | **Yes** |
| A7 | **House rules absent, bestFor may contradict them.** Airbnb rules: families / married couples / non-mixed friends (C4 narrower: families/married only). Site bestFor invites «groupes», «séjours entre amis» (C1, C3, C17) and conditions say nothing about who may stay. A group refused on arrival was invited by the site. | `lib/editorial.ts` bestFor C1/C3/C17; `policy.ts` CONDITIONS §5 | Rules live only in unit docs | Management states the actual guest policy; then align bestFor + conditions, or delete the rule everywhere including Airbnb. | **Yes — priority** |
| A8 | **Bendiban construction notice missing.** Airbnb Bendiban listings carry works notice 01/11–15/12/2026, 10:00–18:00 (still current at audit date 12/12). Site: no mention on home, Bendiban page, unit pages or conditions. Mosque-adjacent / busy-street context also only in unit docs. | All Bendiban surfaces | Notice treated as platform-only | If works are real and ongoing, disclose with dates; if finished/wrong, remove from Airbnb. Either way the two channels must agree. | **Yes — time-sensitive** |
| A9 | **Home ratings cherry-picked and unattributed.** `RATINGS` (format.tsx) = C1 Booking 9,1/43 + Google 4,8/28 + C1 Airbnb 4,97/98 + C3 Airbnb 4,94/109, presented as house ratings («Des notes qui parlent d'elles-mêmes», hero proof strip, stat «9,1/10 Booking.com · 43 avis»). No unit attribution; the weakest units (C15 4,82, C3 Booking 8,8) never appear. | `components/format.tsx` RATINGS; `HomeView` hero/stats/RatingsGrid | Best listings chosen as brand proof | Attribute each score to its unit («Centrico 1 sur Booking.com») or aggregate honestly with method. Keep count + date (already partly done). | **Yes** — approve attribution wording |
| A10 | **Google 4,8/28 unsourced.** No source, date or property split in any audited doc; yet RatingsGrid stamps it «Notes publiques relevées le 11/12/2026» like the others, while its dict note (all 3 languages) is the only one without a date. Which GBP profile (CENTRICO 1 or 2?) is unstated. | `format.tsx` RATINGS[1]; `Sections.RatingsGrid`; `dict.ts` ratings.notes | Score added outside the listings audit | Provide source/date/profile or remove until documented; do not date-stamp it 11/12 without evidence. | **Yes** |
| A11 | **Rating check-date overclaim.** Every unit rating card/badge context says «relevé le 11/12/2026», but C16's Booking 9,4 evidence is a 2026-08-20 crawl (seed note admits «donnée la plus ancienne») and C15/C16 have no review count. C17 9,8 rests on 4 reviews (count shown — good — but hero/index rows show score without count). | `ApartmentView` rating cards; `dict.ts` ratingBooking(NoCount); `UnitIndexRow/UnitChapter` | Single hardcoded proof date | Per-rating checked date from DB (`ratings_checked_at` exists but is hardcoded 2026-12-11 for all); show count wherever score shows, or omit score. | No (code) + Yes (refresh C16) |
| A12 | **C2 ratings: honest silence, undocumented elsewhere.** Seed nulls → no badge (correct). But unit doc records Booking 9,0/17 (individual) — the site neither shows nor explains; meanwhile C2 carries the **cheapest indicative price (629 MAD)** and a full editorial story despite dual Booking identity + unconfirmed Airbnb existence. | `lib/seed.ts` C2; `docs/units/centrico-2.md`; editorial C2 | Price/story predate identity problem | Management resolves C2 identity first; until then consider «selon les dates» like the other 8 instead of the collection's lowest «dès» price. | **Yes** |
| A13 | **«dès» prices + computed totals from unverified base.** «dès 685 MAD/nuit» implies a floor price nobody verified; booking panel/form/confirmation multiply it into «total estimé» for the whole stay. No taxes/fees anywhere, although partner pages showed 33 MAD city tax + cleaning fee on the grouped page. «Selon les dates» (unit) vs «sur demande» (index row) wording split for the 8 unpriced units. | `lib/i18n/index.ts` priceLabelLang; `UnitBookingPanel`, `ReservationForm`, confirmation; `policy.ts` §2 | Indicative label treated as sufficient | Management supplies price list incl. taxes/fees or approves removing «dès» + totals until verified; harmonise unpriced wording. | **Yes** |
| A14 | **Editorial superlatives / generic claims.** C3 «le plus commenté» (true for Airbnb 109 within the 11, unqualified in character line; inventory is actually >11). C1 «configuration rare». C2 «coin bureau… travailler au calme» + bestFor télétravail while C2 amenities/Wi-Fi are «à confirmer» (no live listing). C5 kettle/coffee machine from a photo presented as waiting for guests. Building intros: Idrissia «quatre appartements de 70 m²» (C2 45 m² conflict hidden); Bendiban «pieds-à-terre d'une chambre» (C12 dispute hidden); «onze appartements» while C6/C7/C10/C11/C13 are live elsewhere. | `lib/editorial.ts` UNIT/BUILDING_EDITORIAL; `dict.ts` heroSub | Photo-derived copy + provisional inventory stated as complete | Qualify («le plus commenté de nos onze appartements sur Airbnb»), drop «rare», mark photo-observed items as such; management confirms real inventory before «onze» is a brand claim. | **Yes** (inventory) / No (qualifiers) |
| A15 | **Unit docs internally stale.** C3/C4 docs header + table still list 8 photos incl. the deleted duplicate facade; footnote corrects to 7. Bendiban docs say «seed: bathrooms=null» — seed now sets 1 for all (MASTER V2 fix). C5/C16 Booking refs BG.532233 / BG.562265 in docs but `booking_ref=null` in seed (only C14/C15 stored). | `docs/units/centrico-{3,4,5,9,12,14,15,16,17}.md`; `lib/seed.ts` | Docs written pre-fix, never refreshed | Refresh unit docs from seed after management confirmation; store or drop the two extra BG refs consistently. | No |
| A16 | **Report-to-report conflicts.** C7 Airbnb: 5,0/3 (LISTINGS) vs 5,0/4 (MASTER). Host inventory: «17 annonces» (AirROI) vs «15 numéros distincts confirmés» (MASTER). C1 observed price: avg $51 (LISTINGS) vs $69 (MASTER, 3-day crawl). C3 Booking 8,8/68 vs 9,5/47 at another partner (MASTER §3) — site uses 8,8. | Both audit docs | Different crawl snapshots, no reconciliation note | Add dated errata; treat all observed prices/ratings as snapshots with crawl date, never as current. | No |
| A17 | **Seed migration asymmetries (data-integrity risk).** `applyAuditFixes` on every boot, unverified rows only: capacity/BR/beds/ratings/floor/terrace overwritten (admin edits to unverified units silently revert; ratings can never be refreshed by admin while verified=0); bathrooms `COALESCE(bathrooms, ?)` keeps any pre-existing wrong value; size `COALESCE(?, size_m2)` keeps stale size where audit size is null (C9/C12/C14/C16); `ratings_checked_at` hardcoded. | `lib/seed.ts` applyAuditFixes | Idempotent-fix design | One-way migration flag instead of boot-time overwrite; symmetric COALESCE; real checked-date per rating. | No (code), but coordinate with verification workflow |
| A18 | **Address/postal published as fact.** Seed 90000 both buildings → footer, maps, JSON-LD, policy pages. Docs: 90060 also seen; Bendiban «Rue Florencia Lt 74» vs «4 Florencia». Idrissia description «à quelques minutes de la plage et de la médina» vs distance chips «plage ≈2,5 km» (same chips for both buildings; airport 11 km / beach 2,5 km sourced only to redesign audit, not per-address). | `lib/seed.ts`; `Chrome` footer; JSON-LD; `dict.ts` dist*; `lib/i18n/index.ts` PROPERTY_DESCRIPTIONS | One variant chosen silently | Management confirms official address + postcode per building; verify distances per address or drop the chips. | **Yes** |
| A19 | **Photo coverage gaps vs claims.** C5: no bathroom photo (details still claim 1 bathroom — fine, but gallery can't prove it). C3/C9/C15: no balcony photo. Several galleries include building facade/reception/stairs captioned «Entrée & bâtiment» (honest). Site shows 7–12 photos/unit vs 20–30 on Booking partners — subset not stated; «photos réelles» claim itself is accurate. C2 photos come from a Booking-partner page (gites.fr), not Airbnb — provenance only in seed comment. | `docs/units/*` coverage lines; Gallery; `lib/seed.ts` photo comment | Listing subsets | Request missing bathroom/balcony shots from management; no guest-facing change needed beyond that. | **Yes** (supply photos) |
| A20 | **Names/descriptions generic where units differ.** Seed description identical for all 11 («Appartement de luxe…») — cleaned version still feeds meta/JSON-LD fallback; C1/C2 share «Confort & Luxe au Centre», C3 «Idrissia», C4 «Terrasse», rest bare numbers. Editorial character/story does differentiate (good), but search/meta surfaces inherit the generic layer. | `lib/seed.ts` units; `ApartmentView` metadata/JSON-LD | Template seed | After verification, per-unit verified description; until then meta should not out-claim the page. | **Yes** (approve texts) |

**What is consistent (keep):** building distribution everywhere; capacity/BR/beds/bath/m² seed↔docs
except A3–A5; photo counts disk↔seed↔editorial; Airbnb IDs; indicative-price labelling on cards;
«à confirmer» for null surface/floor; ratings shown with source+count on unit pages; no invented
reviews/testimonials; C5 bathroom-photo gap and C12/C14 conflicts documented in unit files.

---

## Lane C — Amenities

Seed facilities are **per-property**: CENTRICO 1 (Idrissia) = Wi-Fi haut débit, Cuisine équipée,
Climatisation, **Sécurité 24h/24, Surprises romantiques sur demande**; CENTRICO 2 (Bendiban) =
Wi-Fi haut débit, Cuisine équipée, Climatisation, **Terrasse (certains appartements)**.
Per-unit documented amenities (unit docs: TV/Netflix, washer, desk, cameras, dryer C4/C16,
fireplace C14, Wi-Fi speeds 50–93 Mbps where stated) are **not** what the site renders; the seeded
`amenities` table (TV, Machine à laver, Vue ville…) is never linked or rendered (`unit_amenities`
unused).

### C.0 Surface inventory

| Surface | What it shows | Scope problem |
|---|---|---|
| Home `FacilitiesGrid` (`HomeView` #services) | Union of both properties, deduped: Wi-Fi, cuisine, clim, **sécurité 24h, surprises, terrasse (certains)** + 4 practical items | Idrissia-only and Bendiban-only items presented house-wide, no property attribution |
| Building page `FacilitiesGrid` (`PropertyView`) | That property's facilities + same 4 practical items | Correct property scope; practical items visually identical to facilities |
| Unit page facility-chips (`ApartmentView`) | Property facilities under «Équipements & services de l'établissement» | Title is honest, chips on a unit page still read as unit amenities (see C2) |
| Home JSON-LD `amenityFeature` | Union of both properties on the umbrella LodgingBusiness | Sécurité/surprises/terrasse asserted for the whole business incl. Bendiban |
| Building JSON-LD `amenityFeature` | Property facilities | Correct scope; «Terrasse (certains appartements)» / «Surprises… sur demande» as machine features |
| Unit JSON-LD | No amenityFeature, no occupancy/beds | Inconsistent with building/home (safer, but incomplete structured data) |
| `dict.sections.practical` | Arrivée/départ, paiement, animaux, stationnement — appended inside FacilitiesGrid on home + both building pages | Policies rendered as «facilities»; identical for both buildings |
| `dict.sections.facilityText` / `property.facilityAt` | «Disponible dans nos appartements — détails confirmés… selon l'appartement» / «À {name} — détails confirmés…» | **Defined in FR/EN/AR but never rendered** — the qualifier that would fix scope exists and is dead code |
| Home surprises section + FAQ + unit surprise note + CONDITIONS §6 | Romantic surprises for every unit, both buildings | Seed lists surprises only under Idrissia; marketing/conditions generalise |
| Home intro / direct-booking cards | «accueil, sécurité et attentions sur demande», cuisine équipée | «Sécurité» house-wide again |
| Unit «Bon à savoir» / property checklist / contact practicalNote | Check-in/out, payment, pets, parking | Consistent wording; substance conflicts with platforms (C5 below) |

### C.1 Findings

| # | Problem | Location | Cause | Recommended fix | Needs management? |
|---|---|---|---|---|---|
| C1 | **«Sécurité 24h/24» unverified everywhere it appears.** No unit doc or audit evidences 24h security; documented fact is exterior cameras on Airbnb listings. Shown: Idrissia unit chips (C1–C4), home grid, home JSON-LD, home intro («accueil, sécurité…»). Bendiban guests see it on home/JSON-LD although seed scopes it to Idrissia. | `lib/seed.ts` p1 facilities; `HomeView`; `ApartmentView` chips; `dict.ts` introLead | Seed facility never sourced | Management confirms what security exists per building (guard? cameras? reception hours?). Until then: omit, or «caméras extérieures (à confirmer)» property-level label. Never per-unit. | **Yes — priority** |
| C2 | **Property facilities read as unit amenities.** Every Bendiban unit chip-list includes «Terrasse (certains appartements)» — including C9/C15 with no balcony documented/photographed. Every Idrissia unit shows sécurité + surprises. AC chip on C16 (AC absent from its Airbnb text, «à confirmer» in doc) and C2 (no live amenity list at all). «Wi-Fi haut débit» on C2/C9/C12 with no documented speed (others 50–93 Mbps). | `ApartmentView` facility-chips; `lib/i18n/index.ts` FACILITIES | Property record reused on unit page | Render the existing `facilityAt` qualifier under the chips; drop terrasse chip from units without confirmed outdoor space (or «à confirmer»); AC/Wi-Fi-speed per unit only when documented. | **Yes** (per-unit AC/Wi-Fi/terrace) |
| C3 | **Home grid + home JSON-LD merge the two properties.** A Bendiban guest is promised sécurité 24h + surprises; an Idrissia guest sees «terrasse (certains)» although Idrissia has no terrace facility in seed (yet C1/C2/C4 balconies exist — A2). | `Sections.FacilitiesGrid` (union), `HomeView` jsonLd | `flatMap` + dedupe for convenience | Split home grid by address, or render `facilityText` qualifier + per-item property tag; JSON-LD amenityFeature only on each `department`, not the umbrella. | No (code) once C1 decided |
| C4 | **Surprises: Idrissia facility, house-wide promise.** Home film section, chips (Anniversaire / Occasion romantique / Demande sur mesure), FAQ «Oui», every unit page note, CONDITIONS §6 — all unscoped. Price/content/availability «à confirmer» only in conditions. | `HomeView` #surprises; `dict.ts` faqs/surprise*; `policy.ts` §6 | Signature service generalised | Management confirms: both buildings? which units? price range? Then scope copy or keep «sur demande, à confirmer» adjacent to every promise, not only in conditions. | **Yes** |
| C5 | **Practical items contradict platforms.** Site (grid, checklist, FAQ, contact, conditions): «Pas de parking sur place», «Animaux sur demande (à confirmer)», check-in 14:00–23:00 / out 08:00–12:00, pay on arrival. Platforms: «free parking on site/on premises» most listings; pets prohibited except C14 «acceptés»; check-in to 23:30/00:00, C15 check-out 00:00, grouped check-out 05:00–12:00; payment cash-only / cash+online / «cash not accepted». Site chose one side without «à confirmer» on parking/times. | `dict.ts` practical/checkList/faqs; `policy.ts` §§3–5; `format.tsx` CHECKIN/CHECKOUT | Site policy written independently | Management locks one policy set; fix the losing channel (site or listings). Parking/times need the same «à confirmer» honesty until locked. | **Yes — priority** |
| C6 | **Documented per-unit amenities invisible; undocumented ones shown.** TV/Netflix, washer (+dryer), desk, cameras, C14 fireplace, Wi-Fi speeds, luggage storage C3 — in unit docs, nowhere on site. Shown instead: sécurité 24h (undocumented), surprises (unscoped), «haut débit» (unmeasured for 3 units). Seeded amenities table dead. | `docs/units/*` équipements; `lib/seed.ts` amenities | No per-unit amenity model wired | After management per-unit confirmation, wire `unit_amenities` and render unit chips from it; property chips stay property-labelled. | **Yes** (confirm lists) |
| C7 | **No smoke/CO detector claim — correct, keep it that way.** Absent from all Airbnb listings; site does not claim it. But «sécurité 24h» (C1) implies a safety level the detector gap contradicts. | Unit docs; seed facilities | — | Install/declare detectors or drop security language (management + platform fix). | **Yes** |
| C8 | **Facility localisation fallback.** Admin-edited facility strings render untranslated in EN/AR (by design, documented). Any management edit to facilities silently breaks trilingual parity. | `lib/i18n/index.ts` localizeFacility | FR-stored strings + fixed map | Admin guidance: facility edits need FR/EN/AR triple; or store per-language. | No |

---

## Lane D — Legal & trust

`lib/i18n/policy.ts`: CONDITIONS (9 sections), ANNULATION (5 blocks), CONFIDENTIALITE (9 sections),
FR reference + EN + AR (MSA). Parity check: section structure and every «à confirmer par
l'administration» item are preserved across the three languages. Placeholders `{checkin} {checkout}
{fixed} {mobile}` are substituted from **hardcoded constants** in `components/format.tsx`, not DB
settings — if management changes the WhatsApp number in admin, policy/contact display text will
diverge from the actual WhatsApp links (which read the setting).

**Strengths to keep:** request ≠ confirmation stated in conditions, form, confirmation page and
FAQ; indicative pricing + pay-on-arrival consistent; «à confirmer» items explicitly non-contractual
(conditions closing note); third-party-platform cancellation clause; CNDP declaration status flagged
«à confirmer» rather than claimed; click-to-load Google Maps (no iframe/cookies before click);
consent checkbox unticked by default and blocking submit.

### D.1 Findings (structural only — no legal text proposed)

| # | Problem | Location | Cause | Recommended fix | Needs management / legal? |
|---|---|---|---|---|---|
| D1 | **Controller identity incomplete.** «Centrico Hospitality» + two addresses + phones only. No legal form, RC/ICE/IF, legal representative, or email anywhere public (footer, contact, policy pages). Guests cannot identify the contracting entity; rights requests have no email channel. | `policy.ts` CONDITIONS §9 / CONFIDENTIALITE «Responsable»; `Chrome` footer; `ContactView` | Trade name only in source data | Management supplies legal identity block + contact email; legal review of mentions légales requirements. | **Yes — legal review** |
| D2 | **Consent bundled and unrecorded.** One checkbox = data-use consent + acceptance of privacy policy + conditions (annulation not linked). Client-side only: consent flag is **not sent to `/api/bookings` nor stored** — no proof of consent, version, or timestamp per request. | `ReservationForm.tsx` consent label + payload; `lib/booking.ts` createBookingRequest | UI gate without persistence | Record consent (timestamp + policy version) server-side; consider separating data consent from terms acceptance — structure for legal review. | **Yes — legal review** |
| D3 | **Privacy data list under-describes actual collection.** Policy lists name/phone/email/stay details. System also stores adults/children split, language, source, special requests (free text — may contain health/pet/occasion data), status history, payment-due record, notification logs (recipient + body), guest row per request (duplicates accumulate). Contact form sends name+message via wa.me with no privacy notice at point of collection. | `policy.ts` CONFIDENTIALITE; `lib/booking.ts`; `ContactForm.tsx` | Policy written from form fields, not schema | Reconcile policy inventory with schema; add notice on contact form; warn against sensitive data in free-text — wording by legal. | **Yes — legal review** |
| D4 | **Retention: no period, no mechanism.** «Durée d'archivage précise à confirmer»; code has no deletion/anonymisation/purge for guests, reservations or notification logs (search: none). Data therefore retained indefinitely by default, contradicting the minimisation tone. | `policy.ts` «Durée de conservation»; codebase | Policy placeholder + no job | Management/legal set retention periods per data class; implement purge/anonymisation to match. | **Yes — legal review** |
| D5 | **Rights section thin.** Access/rectification/opposition + CNDP recourse stated; no erasure wording, no response timeframe, no identity-verification process, contact by phone/WhatsApp only. CNDP declaration status «à confirmer» published as-is — honest, but it advertises an unresolved compliance item on a guest page. | `policy.ts` «Vos droits» + CNDP note | Draft pending management | Legal review of 09-08 rights list + procedure; management confirms CNDP declaration status/number before launch marketing. | **Yes — legal review** |
| D6 | **Processors / transfers undisclosed.** Hosting + PostgreSQL (Render), SMTP provider for guest emails, WhatsApp/Meta, Google Maps named; hosting/email processors and any cross-border transfer not mentioned. «Accès limité à l'administration» does not cover processor access. | `policy.ts` Cookies/Sécurité; `lib/notify.ts` | Policy predates infra choices | Legal/management list processors + locations; align security paragraph. | **Yes — legal review** |
| D7 | **Cookie/analytics statement will go false on activation.** Today: language cookie (1 year, refreshed by middleware — policy says «peut être déposé»), no gtag loaded, dataLayer pushes only. But admin settings accept GA4 + Google Ads IDs; once entered, advertising cookies/events activate with no consent mechanism, while policy says «n'utilise pas de cookies publicitaires». Also `booking_request` event carries reference + dates + total — pseudonymous, not «sans identification personnelle» as claimed once sent to Google. | `policy.ts` Cookies; `format.tsx` pushEvent; `ReservationForm` pushEvent; admin paramètres | Ads-ready plumbing, policy written for current state | Decide analytics/ads before entering IDs; policy + consent mechanism updated in the same change — legal review. | **Yes — legal review** |
| D8 | **Conditions missing clauses (structure).** No: taxes/fees (city tax/cleaning seen on partners), deposit/caution amount (à confirmer), ID documents (à confirmer), guest policy (A7), noise/smoking/parties/visitors/minors, liability, force majeure, governing law/jurisdiction, language precedence FR/AR/EN, terms version/last-updated (conditions + annulation have no date at all; privacy date «à confirmer»), min/max stay, price validity window, damage process/cap («pourra être facturée» with no procedure). | `policy.ts` CONDITIONS | Draft scope | Management decisions + legal drafting for each; do not publish prices/deposit terms until decided. | **Yes — legal review** |
| D9 | **Pending-request expiry undisclosed.** Requests expire after hold window (default 24h, `pending_hold_hours`) and duplicate pending requests return the existing reference — neither told to the guest in conditions, annulation, form or confirmation page. Confirmation response timeframe also unstated («nous vous confirmons personnellement» — when?). | `lib/booking.ts` expirePendingReservations; `policy.ts` CONDITIONS §1 / ANNULATION | Operational rules not surfaced | Disclose hold duration + expected response time once management confirms both values. | **Yes** |
| D10 | **Cancellation policy has no operative terms.** Free-cancellation deadline, late fees, no-show: all «à confirmer», specified «lors de la confirmation» — i.e. after the request. «Notre engagement» remedy (other apartment/dates) vague, modalities à confirmer. Acceptable only while no prepayment/deposit exists; breaks the moment a deposit is introduced. | `policy.ts` ANNULATION | Management terms pending | Management locks deadlines/fees/no-show/deposit interplay; legal review; publish before taking any deposit. | **Yes — legal review** |
| D11 | **Definitive statements that platforms contradict.** Conditions §5: «Il n'y a pas de parking sur place» (bold, no à-confirmer), pets «acceptés sur demande», check-in/out windows via placeholders, pay-on-arrival §3 with methods à confirmer. Each contradicts at least one live listing (C5). Guest contracts on site terms, arrives to platform terms. | `policy.ts` CONDITIONS §§3–5 | Single-channel drafting | One locked policy set across site + Booking + Airbnb (see C5); until then soften definitive claims to à-confirmer. | **Yes** |
| D12 | **Contact-data consistency (mostly good, two risks).** Mobile +212 6 60 02 11 17 and fixed 05 39 43 47 40 identical in footer, header, contact page, policy placeholders, JSON-LD telephone, dict meta descriptions (FR/EN/AR). Risks: (1) display constants vs DB WhatsApp setting divergence (above); (2) Instagram @centrico_hospitality_tanger (footer only) unverified in audited docs; (3) no email; (4) JSON-LD/metadata canonicalise to centrico.ma while domain is not yet linked — trust/SEO mismatch on staging. | `format.tsx`; `Chrome.tsx`; `ContactView`; `lib/whatsapp.ts`; views' JSON-LD | Hardcoded + setting split | Single source for phone display; verify Instagram handle ownership; domain step last, as already planned. | **Yes** (verify handle/numbers) |
| D13 | **Invented-looking trust claims (cross-lane).** Sécurité 24h/24 (C1), Google 4,8/28 (A10), distances 11 km / 2,5 km both buildings (A18), «à quelques minutes de la plage et de la médina», «appart-hôtel de luxe» + slogan (puffery, low risk). Each is publishable only with a source or management attestation. | See A10/A18/C1 | Marketing copy ahead of evidence | Source or remove each; keep «approximatives, à titre indicatif» qualifier already on distances. | **Yes** |

### D.2 Exact texts management must approve (no drafting done here)

Management (with legal review where marked) must approve/decide the substance behind these existing
texts before they are relied on commercially — quoted by location, FR reference:

1. CONDITIONS §2 Tarifs — indicative pricing + final-price-at-confirmation model; taxes/fees silence.
2. CONDITIONS §3 Paiement — pay-on-arrival + «moyens de paiement… à confirmer».
3. CONDITIONS §4 — check-in/out windows (placeholders) + ID documents «à confirmer».
4. CONDITIONS §5 — capacity, pets-on-request, **no-parking** statement, damage invoicing + caution «à confirmer»; plus missing guest-policy/noise/smoking rules (A7).
5. CONDITIONS §6 — surprises content/availability/price «à confirmer» vs house-wide marketing (C4).
6. CONDITIONS closing note — «à confirmer» items non-contractual.
7. ANNULATION — free-cancellation deadline, late fees, no-show, remedy commitment (all pending).
8. CONFIDENTIALITE — controller identity, data inventory, retention period, rights procedure, **CNDP declaration status**, cookie/analytics paragraph (pre-GA4/Ads activation).
9. Consent checkbox text (`dict.reservation.consentA/consentPrivacy/consentConditions`, FR/EN/AR) + recording mechanism (D2).
10. Contact identity block — legal form/RC/ICE/email, phone numbers, Instagram handle (D1/D12).
11. Pending-hold duration + confirmation response time (D9) — values, then disclosure wording.
12. Rating attributions + Google score source (A9/A10) and security/amenity claims (C1) as trust statements.

---

## Priority order (cross-lane)

1. **Management locks policy set** — parking, pets, times, payment, guest policy, cancellation/deposit (C5, D10, D11, A7). One version, all channels.
2. **C2 identity + physical-unit map + real inventory** (A12, A14) — blocks iCal, prices, «onze appartements».
3. **Sécurité 24h + surprises scope** (C1, C4) — remove/qualify until attested.
4. **Bendiban works notice** agreement site↔Airbnb before 15/12 expiry (A8).
5. **Legal identity + CNDP + retention + consent recording** (D1, D2, D4, D5) before paid traffic / GA4-Ads activation (D7).
6. **Rating attribution + Google source + per-rating dates** (A9–A11); disputed-spec «à confirmer» rendering (A3, A4); terrace/balcony per unit (A2).
7. Housekeeping: refresh unit docs (A15), report errata (A16), seed migration flag (A17), render dead qualifiers `facilityText/facilityAt` (C.0), single phone source (D12).

*No code or data was edited for this audit. All «recommended fixes» are proposals for the
coordinator/management; unconfirmed values remain «à confirmer».*
