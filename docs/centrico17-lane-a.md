# CENTRICO 17 pilot — Lane A audit (content / SEO / trust)

Read-only audit, staging only, 2026-12-14. No code edited; this doc is the only write.
Surfaces: live staging FR/EN/AR/ES `https://centrico-staging.onrender.com[/en|/ar|/es]/appartements/centrico-17`
(text extraction + title; raw `<head>`/headers not directly observable with the
available fetch tool, so head/schema findings are code-derived and marked as such),
`components/views/ApartmentView.tsx`, `lib/editorial.ts`, `lib/seed.ts`,
`lib/disclosures.ts`, `lib/seo.ts`, `lib/seo-keywords.ts`, plus `lib/i18n/*`,
`lib/tour.ts`, `components/Gallery.tsx`, `docs/units/centrico-17.md` as sources.
Reference facts (task): CENTRICO 2, Rue Florencia Lt 74 Bendiban, 65 m², 2 BR,
5 guests, 4 sleeping, 1 bath, floor 2, 620 MAD indicative, balcony **à confirmer**.

Verdict: core specs, ratings provenance, cancellation/payment/parking/works/safety
copy and the SEO plumbing are in good shape. One real contradiction (balcony sold
as fact in hero/story/schema/landings, «à confirmer» in details/FAQ), one
misattribution (in-unit Wi-Fi/kitchen/AC presented as building services that
"may not be in this apartment", while the unit's other documented amenities and
exterior cameras are missing), and a few trust gaps (no-lift omission, price
basis, restrictive house rule buried low) should be fixed before this page is
the template for the other 16.

---

## 1. Working (verified live and/or in code)

- **Specs consistent everywhere**: 5 guests / 2 bedrooms / 4 beds («Couchages»)
  / 1 bathroom / 65 m² / floor 2 in details grid, story, FAQ, meta description,
  schema (`occupancy`, `numberOfBedrooms`, `numberOfBathroomsTotal`, `floorSize`
  65 MTK). Seed: `lib/seed.ts:128`. Address CENTRICO 2, Rue Florencia Lt 74,
  Bendiban in hero eyebrow, story, location block, FAQ, schema `PostalAddress`
  (postal code deliberately omitted — disputed 90000/90060, `lib/seo.ts:26`).
- **Ratings with source + count + date**: hero pills and rating cards show
  Booking.com 9,8/10 · 4 avis (relevé 11/12/2026) and Airbnb 4,80★ · 25 avis
  (relevé 13/12/2026), with a split-date proof note. The two platforms never
  share a refreshed date (`lib/disclosures.ts:22` `airbnbRatingCheckedAt`,
  seed comment `lib/seed.ts:44-50`). Correctly **excluded from schema** (no
  `aggregateRating` for third-party scores).
- **Cancellation / payment / check-in / parking**: free cancellation to 7 days,
  first night due after (incl. no-show on `/annulation` + `/conditions`,
  `lib/i18n/policy.ts:76,322`); payment on arrival, no online prepayment;
  check-in 14:00–23:00, check-out 08:00–12:00 (`components/format.ts:11-12`,
  FAQ, good-to-know, schema `checkinTime/checkoutTime` on contained
  LodgingBusiness); free street parking, no private parking (good-to-know + FAQ).
  Consistent across page, FAQ schema and policy pages.
- **Works + safety + house rule disclosed, attributed, self-expiring**: building
  works to 31 Dec 2026, 10:00–18:00, sourced to the unit's Airbnb listing,
  auto-hidden after 31 Dec (`lib/disclosures.ts:54-69`); "no smoke/CO alarm
  **listed as installed**" (careful wording, not an assertion of absence);
  families/married couples/same-gender friends rule attributed to Airbnb.
- **Price labelled indicative** in tour, booking panel, sticky bar, FAQ
  («dès 620 MAD… à titre indicatif, selon les dates», final price confirmed by
  admin). Not in schema (no `offers`) — right call while unverified.
- **SEO plumbing (code-derived)**: unique title per lang from
  `lib/seo-keywords.ts:399` (FR 60 chars, EN 56, AR 47, ES 59 — all under the
  65-char brand-strip rule, `lib/i18n/index.ts:105`); meta descriptions
  131–170 chars, factual (65 m², 2 BR, Bendiban, 5 guests, payment on arrival),
  no balcony/price/rating claim; self-canonical per language on
  `https://centrico.ma/...`; hreflang fr/ar/en/es + x-default→FR
  (`lib/i18n/index.ts:70`); OG title/description = SEO title/description,
  `og:locale` + alternates, site name, image = living-room photo with localized
  alt; Twitter `summary_large_image`; keywords meta from keyword map.
  Staging is protected: canonicals point to centrico.ma and middleware sets
  `X-Robots-Tag: noindex, nofollow` on non-centrico.ma hosts
  (`middleware.ts:45`); sitemap carries the unit ×4 langs with hreflang
  (`app/sitemap.ts`), no fabricated `lastModified`.
- **Schema vs visible**: `Apartment` (not LodgingBusiness) with only visible
  facts; FAQPage built from the exact same `faqs` array that renders visibly
  (`ApartmentView.tsx` faqLd + FaqList) — no schema-only claims there;
  BreadcrumbList (Home › CENTRICO 2 › Centrico 17) matches the visible crumbs;
  JSON-LD escaped via `jsonLdScript`. No geo coordinates (unverified), no
  price/availability/rating markup.
- **Alt text basics**: every content image has localized room alt
  («Séjour — Centrico 17» etc. via `roomCaption`, `lib/editorial.ts:104`);
  gallery thumbs/preloads correctly `alt=""` with aria-labelled buttons
  (`components/Gallery.tsx:417,500`); OG image alt present and accurate.
- **Internal linking**: breadcrumb to CENTRICO 2, guide link
  (Idrissia ou Bendiban), related rail = same-property units first, landings
  (famille/luxe) link back to C17.

## 2. Bugs / contradictions (severity-ordered)

### B1 — HIGH · Balcony: definitive in hero/story/schema, «à confirmer» in details/FAQ
The single biggest trust bug on the page, in all 4 languages, live:
- Hero character + signature: «Le grand appartement de Bendiban, **balcon au
  couchant**» (`lib/editorial.ts:256-270`).
- Story: «**Son balcon** photographié au couchant, face à la ville…» — possessive,
  definitive. This same story is the **schema `description`**
  (`ApartmentView.tsx:297` jsonLd), so structured data asserts it too.
- Landings repeat it as fact: «et un balcon photographié au coucher du soleil
  face à la ville» (`lib/i18n/landings.ts:58,91,157,198,231,297`); C17's sunset
  photo is also the CENTRICO 2 card image (`lib/editorial.ts:416`) and a
  PropertyView/HomeView hero captioned "terrace".
- Yet details grid: «Balcon / terrasse : **à confirmer**», good-to-know:
  «visible sur les photos, à confirmer par l'administration», FAQ: «confirmation
  exacte en cours» — because `BALCONY_TO_CONFIRM` includes centrico-17
  (`lib/editorial.ts:516`ff) and seed `terrace:false` (Booking lists a private
  terrace, photo exists — unresolved, `docs/units/centrico-17.md`).
- Tour/room-chapter/gallery label the photo «Terrasse / balcon — Centrico 17»
  as a room of the unit, reinforcing the definitive reading.
Fix (pick one, apply everywhere): either management confirms the balcony →
remove C17 from `BALCONY_TO_CONFIRM`, set `has_terrace`, keep hero copy; or
until then hedge the editorial: character → «…balcon photographié au couchant
(à confirmer)» (pattern already used for C7/C8/C10 in the same file), story →
«un balcon photographié… (à confirmer)», same for landings; schema description
then inherits the hedge automatically. Do not leave hero and details disagreeing.

### B2 — MEDIUM · Wi-Fi / kitchen / AC: documented for C17, shown as building services that "may not be in this apartment"
`docs/units/centrico-17.md` (own listings, 2026-12-11) documents for C17 itself:
kitchen, Wi-Fi 82 Mbps, workspace, HDTV 50" Netflix, washer, AC, exterior
cameras. But `AMENITIES_UNITS` (`lib/disclosures.ts:116`) covers only 9 units
(6,7,8,9,10,11,12,13,14) — C17 excluded — so the page shows only the property
facilities chips (Wi-Fi haut débit / Cuisine équipée / Climatisation, from seed
property row `lib/seed.ts:366`) under «Équipements & services de
l'établissement» with the qualifier "ils ne sont pas nécessairement tous dans
cet appartement". Net effect: under-claim + misattribution; workspace/TV/
washer/cameras invisible; **exterior cameras not disclosed at all** (privacy-
relevant); "haut débit" is an unquantified speed claim while the sourced
82 Mbps figure is unused; "cuisine équipée" is stronger than the sourced
"cuisine". Knock-on: the assistant's amenity filter
(`lib/assistant.ts:123` `unitsWithAmenity`) also excludes C17 from
wifi/kitchen/AC/TV/washer/workspace answers.
Fix: re-verify C17's Airbnb amenities live (as was done 13/12 for the 9 units)
and add `'centrico-17': AMENITIES_BASE` (or a C17-specific line incl. cameras)
in `lib/disclosures.ts`; keep chips as building services only for genuinely
shared items. Until re-verified, at minimum drop "haut débit"/"équipée"
strengthening or source-date the chips.

### B3 — MEDIUM · Floor 2 shown, no-lift omitted
Unit doc: «2e étage, sans ascenseur (Airbnb)». Page shows «Étage : 2» and
nothing about lift/stairs: `FLOOR_ELEVATOR_UNITS` = {9,12,14,15} only
(`lib/disclosures.ts:88`), and the stairs line in ApartmentView only fires for
CENTRICO 1 units floor ≥4. Accessibility-relevant for the family audience the
page targets. Fix: add C17 (and audit 5,16,17-class Bendiban floor-2 units) to
`FLOOR_ELEVATOR_UNITS` after the same live re-check as B2, or add a generic
"2e étage — ascenseur à confirmer" line. Assistant elevator answers have the
same gap.

### B4 — MEDIUM · Restrictive house rule + works + safety buried in "Bon à savoir"
Eligibility rule (families/married couples/same-gender friends), works to
31 Dec 10:00–18:00, and no-alarm disclosure sit ~2/3 down the page, absent
from FAQ, booking panel and meta. A guest can complete a request before
discovering ineligibility or works during their dates; works notice also
omits start date and any noise expectation, and isn't date-aware in the panel.
Fix: add house-rule + works lines to FAQ (schema follows automatically) and a
one-line works/eligibility note in/near the booking panel while the works
notice is current; keep the attributed wording.

### B5 — MEDIUM · "dès 620 MAD" price basis undisclosed; "dès" not a proven floor
620 = Airbnb displayed total 1 240 MAD ÷ 2 nights (9→11 Mar 2027 snapshot,
may include fees/discounts; `lib/seed.ts:300-316`). Page says indicative/
selon les dates (good) but not: snapshot basis/date, whether taxes/cleaning/
fees included, min stay, or that the panel "total estimé" is 620 × nights.
"dès/from" implies a minimum rate that a single snapshot doesn't prove.
Fix: either management confirms a real floor rate (then keep "dès"), or change
to «environ 620 MAD / nuit à titre indicatif» + one line "tarif relevé sur
Airbnb, taxes/frais confirmés par l'administration avant l'arrivée" in
good-to-know/FAQ price answer (`lib/seo.ts:117` unitFaqs priceA).

### B6 — LOW-MEDIUM · Rating trust details
Booking 9,8 rests on **4 reviews** via partner mirrors of the renumbered
ex-12 page (`docs/units/centrico-17.md`); identity mapping still «à confirmer
avant iCal». Page shows count+date (good) but no small-sample caveat and no
link to either listing for verification; hero pills show counts without dates
(dates only in the ratings block). Fix: link rating cards to the public
listings (Airbnb ID in seed) and/or add "(4 avis seulement)"-style honesty;
keep dates in hero if space allows. Do not add aggregateRating schema.

### B7 — LOW · Alt/caption quality
- Same alt repeated for the same image across hero, tour, gallery, room
  chapter («Séjour — Centrico 17» ×4+); three bedroom photos (3,4,7) share
  identical alt «Chambre — Centrico 17» — twin vs double indistinguishable,
  though the story sells the twin bedroom. Add per-photo qualifiers
  (chambre lits jumeaux / chambre double) in `PHOTO_ROOMS`/caption layer.
- Photo 6 is the **building façade** (unit doc: no interior entrance photo)
  but alt/caption/tour-opener call it «Entrée & bâtiment» and the tour line
  says "pour reconnaître les lieux à l'arrivée" — rename label to
  «Façade & bâtiment» for C17-class exterior shots.
- Related-unit thumbs alt = «{name} — CENTRICO 2, Tanger» (no room), weaker
  than the unit's own alts (`components/Sections.tsx:121`).

### B8 — LOW · SEO polish
- H1 is bare «Centrico 17»; keyword/district live in title/eyebrow/character.
  Consider H1 «Centrico 17 — grand appartement familial à Bendiban» (visible
  change, needs design sign-off) or accept as brand style.
- Character line duplicated verbatim hero + signature block; story repeats
  specs already in details grid. Minor content thinning, not a bug.
- `og:type=website`, no og:image width/height/type; Twitter image has no alt
  (`lib/i18n/index.ts:117-135`). Add dimensions + twitter alt.
- hreflang codes bare `fr/ar/en/es` vs html lang `fr-MA/ar-MA/en/es-ES` —
  valid, but align to fr-MA/ar-MA/es-ES for local intent.
- Schema: contained LodgingBusiness checkin 14:00/checkout 12:00 loses the
  windows (14–23 / 08–12); no `amenityFeature` (correct until B2 resolved);
  `@id` is FR URL on all langs (fine as entity ID); breadcrumb property name
  unlocalized ("CENTRICO 2" in AR — acceptable proper noun).
- Distances "aéroport ~11 km, plage ~2,5 km" are identical for both buildings
  and unsourced in code (`lib/seo.ts:132`, dict distAirport/distBeach) —
  labelled approximate; verify per-address once, then keep.
- Landings superlative «le plus grand appartement de Bendiban»
  (`lib/i18n/landings.ts:58`) is unproven while C6/C10 surfaces are unknown;
  editorial «grand format» is the safe wording — align landings.
- `lib/seo-keywords.ts:399` missingFacts for C17 lists only "official direct
  price" — add balcony confirmation, lift, amenities re-check.

### B9 — LOW · Policy edge gaps on-page
Payment methods unspecified (cash/card? listings conflict per unit doc);
late arrival after 23:00 unaddressed (Booking showed 23:30 for C17);
pets «sur demande (à confirmer)» hedged correctly but absent from FAQ;
parking FAQ doesn't say availability isn't guaranteed / 2–3 min walk noted in
sources. Add one FAQ or good-to-know line each once management confirms.

## 3. Incomplete (known, awaiting management — not code bugs)
Balcony/terrace confirmation (B1); official direct price + fees/taxes/min-stay
(B5); amenities + lift live re-check for C17 (B2/B3); Booking identity mapping
ex-12 (B6); postal code; payment methods; check-in latest time 23:00 vs 23:30.
All correctly hedged on-page except where B1/B5 note otherwise.

## 4. Proposed fix order (exact files)
1. `lib/editorial.ts:256-270` + `lib/i18n/landings.ts` — hedge balcony (or
   confirm + remove from `BALCONY_TO_CONFIRM`). Schema inherits via story.
2. `lib/disclosures.ts:88,116` — add C17 to amenities + floor/elevator after
   live Airbnb re-check; assistant + page pick it up automatically.
3. `lib/seo.ts:117` unitFaqs — add house-rule/works FAQ; price-basis line.
4. `components/views/ApartmentView.tsx` booking-panel area — works/eligibility
   one-liner while notice current (needs panel prop; staging-only change).
5. `lib/i18n/index.ts:105` pageMetadata — og:image size/type, twitter alt,
   hreflang region codes. `lib/seo-keywords.ts:399` missingFacts update.
6. Alt qualifiers per photo + façade label (`lib/editorial.ts` PHOTO_ROOMS /
   ROOM_LABELS, `components/Sections.tsx:121`).

Nothing above was applied — read-only lane, staging only, no production deploy.
