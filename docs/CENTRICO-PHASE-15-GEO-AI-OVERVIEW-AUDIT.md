# CENTRICO Phase 15 — GEO / AI Overview Audit (Lane C)

Date: 2026-12-17 · **AUDIT ONLY. No code change, no deployment, no external
edit, message, review or spend was made or is authorised by this document.**
Production was read only (live fetches 2026-12-17 ~02:00 UTC). Frozen facts
throughout: prices preserved as published; booking = request → manual
confirmation by the administration → pay on arrival, no online prepayment,
no instant confirmation; pets strictly prohibited in all 17; cancellation
terms **pending** (confirmed by administration at booking — no 7-day or any
deadline/fee promise anywhere); site Bendiban address stays **Rue Florencia
Lt 74** (Maps shows Lt 54 — unresolved, not changed here); C10/C11 building
assignment unproven; Google Business Profiles are management's — never
claimed, edited or re-offered from the website side.

**No AI inclusion promise:** nothing below guarantees appearance in Google
AI Overviews, ChatGPT, Perplexity or any answer engine. llms.txt, robots
allowances, FAQ and schema only make facts easier to extract correctly.

## 1. The dated owner observation (evidence, not a guarantee)

- **2026-12-17, owner-observed:** a Google AI Overview answer about direct
  booking in Bendiban cited centrico.ma and correctly carried the core
  facts — pay on arrival / no prepayment, and Centrico 12 at ~658 MAD for
  3 travellers. This matches the live site exactly (C12: 658 MAD/night,
  occupancy max 3, Bendiban — verified live 2026-12-17, §3).
- **Limits:** one observation, one query, one device/locale; AI Overview
  composition varies by query wording, language, location and time, and can
  disappear or change without notice. It is recorded as a dated signal that
  the extractable facts (§2–§4) are being read correctly — not as a ranking,
  a citation rate, or a promise of repetition. Query text, language, device
  and screenshot were not captured in the brief; the measurement protocol in
  rec G-10 fixes that for future observations.

## 2. llms.txt — live audit

- Live `https://centrico.ma/llms.txt` returned 200 on 2026-12-17 and is
  **byte-identical** to `public/llms.txt` (7,862 bytes). Served dynamically
  via `app/api/llms/route.ts` (middleware rewrite) so an approved+published
  cancellation text can replace the pending bullet without redeploy.
- **Strong, keep:** one-paragraph entity definition (what/where/how:
  furnished short-stay, two buildings with addresses, request → personal
  confirmation → pay on arrival, no prepayment, no instant confirmation);
  all 17 unit URLs with confirmed nightly prices and the price-confirmation
  date (owner/team confirmed 2026-12-16) plus range 599–873 MAD; booking,
  payment/deposit honesty (no deposit amount or bank details to quote),
  cancellation-pending wording, pets prohibited, check-in/out, free street
  parking (not private), distances labelled approximate, Maps profile URLs,
  sourced-ratings attribution rule ("attribute them to their platform; do
  not present them as a house or Google rating"), name/spelling variants
  (Idrissia/Drissia/الإدريسية, Bendiban/Ben Dibane/بندبان, not Fnideq/
  Casablanca), Arabic/Spanish intent phrases, and a "Needs confirmation —
  do not state as fact" section (postal code, C2 surface, C10 bedrooms,
  C14/C15 beds, balconies beyond C4 terrace, unknown surfaces, payment
  methods beyond pay-on-arrival).
- **Gaps found (recs G-1…G-4):** (a) the unit list groups "Bendiban 5, 7, 8,
  9, 11, 12, 14, 15, 16 … plus 10" and the works bullet says "units 5–17",
  which reads as assigning C10/C11 to Bendiban while the same file says
  building assignment is not asserted without unit-level evidence — an AI
  can quote the grouping and drop the caveat; (b) no family/couple house
  rule and no amenities summary, so "family apartment Bendiban" / "wifi
  kitchen washer" answers must be assembled from unit pages; (c) ratings
  line says snapshots "checked 2026-12-11 to 2026-12-13" while unit pages
  now show Airbnb relevé 16/12/2026 (see §5 date split); (d) live response
  carries `Cache-Control: public, max-age=604800` (week-long, from
  `next.config.mjs` header rule) although the route sets `private,
  no-store` — a CDN/browser may serve a stale pending-cancellation bullet
  for up to a week after management publishes approved terms.

## 3. Robots / AI crawlers — live audit

Live `https://centrico.ma/robots.txt` (200, 2026-12-17) matches
`app/robots.ts`: `*` allowed everywhere except `/admin` and `/api/`;
explicit allow group for GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot,
Claude-SearchBot, PerplexityBot, Google-Extended, Bingbot,
Applebot-Extended with the same two disallows; sitemap + host declared.
Googlebot itself is covered by `*` (AI Overviews draw on the normal Google
index; Google-Extended governs Gemini training/grounding use, not Search).
Confirmation pages rely on meta noindex and stay crawlable by design.
Missing from the explicit list (decision, not defect): CCBot,
Meta-ExternalAgent, Amazonbot, Bytespider, cohere-ai — see rec G-5.
No change is needed for the observed AI Overview path.

## 4. FAQ / schema / entity clarity — what an answer engine can extract

Live-checked 2026-12-17: home `/`, `/proprietes/centrico-1`,
`/proprietes/centrico-2`, `/appartements/centrico-12`, `/annulation`,
`/contact` (FR; structure is shared across FR/AR/EN/ES).

| Question an AI must answer | Evidence today | Verdict |
|---|---|---|
| What is CENTRICO? | Org schema description ×4 languages (`lib/seo.ts` `organizationLd`): 17 furnished short-stay apartments, Idrissia + Bendiban, direct booking, team confirmation, pay on arrival. H1 home «Appartements meublés à Tanger». | Clear |
| Where? | Building `LodgingBusiness` schema with address (Lt 74 preserved), geo from each Maps profile URL, `hasMap`/`sameAs` (`lib/maps-profiles.ts`); postal code deliberately omitted (90000 vs 90060 unresolved, `postalAddress`). C10/C11 excluded from `containsPlace` and from unit address/containment (`BUILDING_TO_CONFIRM`, `lib/editorial.ts`). | Clear, honest gaps |
| How to book / confirmation? | Home FAQ (11 Q): «Ma réservation est-elle confirmée immédiatement ? Non…» + unit/building booking FAQs (`lib/seo.ts` `unitFaqs`/`buildingFaqs`). | Clear |
| Payment? | FAQ + llms + unit pages: no online prepayment, pay on arrival, modalities at confirmation; no deposit amount published. | Clear |
| Cancellation? | FAQ + `/annulation`: pending, confirmed at booking, no deadline/fee; unconfirmed request cancellable anytime free of charge. No 7-day promise anywhere in the checked pages. | Clear, pending by design |
| Price? | Unit `Apartment` schema `Offer` + `UnitPriceSpecification` per night (C12 live: 658 MAD, occupancy 3, `petsAllowed:false`); home FAQ range 599–873 MAD; llms per-unit list dated 2026-12-16. Visible pages say «tarif confirmé» without the date/source (rec G-6). | Clear; date only in llms |
| Amenities? | Building schema `amenityFeature`: Wi-Fi, equipped kitchen, AC only (filtered, `PropertyView.tsx`/`HomeView.tsx`). Per-unit sourced amenities (kitchen, Wi-Fi, workspace, TV, washer, AC, exterior cameras, Nespresso where listed) are visible copy attributed to each unit's Airbnb listing (`lib/disclosures.ts` `amenitiesCopy`) but absent from unit schema and unit FAQ. | Partial (rec G-7) |
| Family / couple fit? | Visible «Idéal pour Familles jusqu'à 5» / «Couples et séjours à trois» per unit; house rule attributed to Airbnb listing (families / married couples / same-gender friends; C4 narrower) via `houseRuleCopy`; segment landings `/appartements-famille-tanger`, `/sejour-romantique-tanger`. Not in llms.txt, not in FAQ. Marriage-certificate/document policy: **unconfirmed by management — must not be published** (Phase 13 GEO audit). | Partial (recs G-2, G-8) |
| Ratings source? | Visible per unit with platform + review count + relevé date; no `aggregateRating` in any checked schema (correct — Maps/OTA ratings are not copied into markup). Date split across surfaces, §5. | Transparent, dates inconsistent |
| Pets / parking / hours? | `petsAllowed:false` in schema + FAQ; parking free street, not private (FAQ); check-in 14:00 / check-out 12:00 in schema, 14:00–23:00 / 08:00–12:00 in FAQ/llms. No `openingHours` (reception hours unverified — correct to omit). | Clear |
| Entity identity | Org `sameAs`: Instagram + both Maps profiles; telephones +212660021117 and +212539434740 (`lib/contact.ts` single source); `areaServed` Tangier; contact points FR/AR/EN/ES. No legal identity asserted (unconfirmed — correct). Home `LodgingBusiness` carries only the Idrissia address (`properties[0]`, `HomeView.tsx`) with both buildings as `department` — an extractor reading only the parent node can misplace the whole business at Idrissia (rec G-9). | Mostly clear, one trap |

**Internal links (live home):** all 17 unit pages, both building pages,
`/guide-idrissia-bendiban`, `/guide-tanger`, the four segment landings,
`/reservation` (+ per-unit), `/annulation`, `/conditions`, `/contact`,
language homes. Unit pages link guide, famille/romantique landings,
annulation and both Maps profiles. Link graph already supports
home → building → unit → booking and segment → unit paths; no orphan
segment page found in the sample. Remaining weakness is anchor/context
depth on segment pages, not missing links (rec G-8).

## 5. Source-transparency defect: rating relevé dates disagree

Verified live/code 2026-12-17: unit pages show Airbnb «relevé le
16/12/2026» (`AIRBNB_RATING_CHECKED_AT='2026-12-16'`, `lib/disclosures.ts`);
home hero/proof still says «notes Airbnb relevées le 13/12/2026»
(`lib/editorial.ts`); building pages say «relevées les 11–13/12/2026»
(`PropertyView.tsx`); landing FAQ says 11–13/12/2026 (`lib/i18n/landings.ts`);
assistant copy says 13/12/2026 (`lib/assistant-copy.ts`); llms.txt says
2026-12-11 to 2026-12-13. Booking.com relevé 11/12/2026 is consistent.
An AI comparing surfaces can quote any of these dates; the fix is one
sourced date per platform everywhere (rec G-3). This is a wording
consistency fix only — no rating value changes.

## 6. Recommendations

Each rec: evidence/current · exact URL/file · change · benefit · risk ·
validation · approval. All are staging-first, production only on explicit
owner order; none was implemented in this lane.

| ID | Evidence / current | Exact URL / file | Change | Benefit | Risk | Validation | Approval |
|---|---|---|---|---|---|---|---|
| G-1 | llms unit grouping + "units 5–17" works bullet imply C10/C11 ∈ Bendiban; same file + code (`BUILDING_TO_CONFIRM`) say unproven | `public/llms.txt` (live `/llms.txt`) | Reword: list C10/C11 separately as "building to confirm"; works bullet "Airbnb listings of units 5–9 and 12–17, plus C10/C11 listings" only if listing-level evidence supports it, else attribute per listing | AI answers stop asserting an unproven building | Low; wording only | Diff llms; fetch live after deploy; grep C10/C11 context | Owner (staging → production order) |
| G-2 | Family/couple evidence exists on unit pages/landings, absent from llms + FAQ; document policy unconfirmed | `public/llms.txt`; `lib/seo.ts` `unitFaqs`/`buildingFaqs`; `lib/i18n/dict.ts` home FAQ | Add one attributed line to llms (house rule per Airbnb listings, C4 narrower; family 2-bedrooms C1–C4/C6/C13/C17 up to 5, couples/3-guest 1-bedrooms) and one home/building FAQ Q in ×4 languages; **no** marriage-certificate claim until management confirms in writing | "Family apartment Tangier pay on arrival" answers become directly citable | Medium if wording drifts into an unconfirmed policy — keep attribution verbatim from `houseRuleCopy` | FAQ schema parses; visible = schema text; ×4 languages | Owner; document-policy part BLOCKED on management |
| G-3 | Rating relevé dates split 13 vs 16/12/2026 across home/building/landing/assistant/llms vs unit pages (§5) | `lib/editorial.ts`, `components/views/PropertyView.tsx`, `lib/i18n/landings.ts`, `lib/assistant-copy.ts`, `public/llms.txt` | One date per platform from `lib/disclosures.ts` constants everywhere (Airbnb 2026-12-16, Booking 2026-12-11), or explicitly label older surfaces as older snapshots | Source transparency an AI can quote without contradiction | Low; must not refresh a date without a real re-check | Grep all surfaces for 13/12; live fetch home/building/unit | Owner |
| G-4 | Live llms `Cache-Control: public, max-age=604800` overrides route `private, no-store`; approved cancellation text could stay stale ≤7 days | `next.config.mjs` header rule; `app/api/llms/route.ts` | Exclude `/llms.txt` from the week-long static header (keep icons), or set `max-age=3600, stale-while-revalidate` for llms only | Policy change reaches AI crawlers promptly | Low; tiny file, negligible load | `curl -I https://centrico.ma/llms.txt` after deploy | Owner |
| G-5 | Robots explicit AI list lacks CCBot/Meta-ExternalAgent/Amazonbot/Bytespider/cohere-ai; `*` already allows them | `app/robots.ts` (live `/robots.txt`) | Decide explicitly: either add them to the named allow group (signals intent, same rules) or leave as-is; do **not** block Google-Extended/Googlebot | Removes ambiguity for future audits | Low either way; naming bots grants nothing `*` doesn't | Fetch live robots; diff | Owner decision |
| G-6 | Visible price = «tarif confirmé» with no date/source; date exists only in llms (2026-12-16) | Unit/building/home price components; `lib/editorial.ts` | Add small "tarif confirmé par l'administration — relevé 16/12/2026" (×4) near price, driven by one constant; update constant only on real re-confirmation | Price answers carry provenance; stale-price risk visible | Medium: a forgotten constant ages in public — tie update to price-change checklist | Live unit page shows date; constant grep | Owner |
| G-7 | Per-unit amenities visible + attributed, absent from unit schema/FAQ; building schema lists only Wi-Fi/kitchen/AC | `components/views/ApartmentView.tsx`; `lib/disclosures.ts` `amenitiesCopy`; `lib/seo.ts` `unitFaqs` | Add unit FAQ Q "Quels équipements…?" answered from the same attributed copy ×4; optionally mirror as `amenityFeature` only where the listing evidence exists per unit | Amenity queries (washer, workspace, Nespresso) answerable per unit | Medium: schema must never exceed listing evidence; C2/C16 gates already in code must carry over | Rich-results/schema parse; spot-check C2, C12, C16 | Owner |
| G-8 | Segment landings linked sitewide but thin citable evidence (which units, capacities, prices, house rule) | `/appartements-famille-tanger`, `/sejour-romantique-tanger`, `/appartements-luxe-tanger`, `/appartements-centre-tanger`; `lib/i18n/landings.ts` | Each landing: named unit shortlist with capacity + confirmed price + building, one FAQ tying segment → manual confirmation → pay on arrival, internal links to those units + guide | Segment-intent AI answers cite centrico.ma instead of OTAs | Low; reuse verified fields only, C10/C11 without building label | Live fetch ×4 landings; link check | Owner |
| G-9 | Home parent `LodgingBusiness` address = Idrissia only; Bendiban only inside `department` | `components/views/HomeView.tsx` jsonLd | Drop parent `address` (keep departments with their addresses/geo/hasMap) or label parent as the collection; keep telephones/pets/check-in on parent | Prevents single-location entity misreading | Low; schema-only | Parse home JSON-LD; validator | Owner |
| G-10 | 2026-12-17 AI Overview observation lacks query/device/lang/screenshot; no repeatable measure | New log `docs/` (owner-side) | Monthly dated sample: fixed query set FR/AR/EN/ES (Bendiban/Idrissia/family/couple/pay-on-arrival), record date, query, language, device, cited URL, facts quoted, screenshot; report presence/absence honestly, never as a rate guarantee | Evidence over anecdote; catches wrong-fact citations early | Low; owner phone time only | Log exists with first full sample | Owner (his phone is the truth) |
| G-11 | Cancellation pending; llms dynamic route already prepared | `app/api/llms/route.ts`, `lib/setup-center.ts` | No action now. When management approves terms in writing: publish via Setup Center, then verify llms + FAQ + `/annulation` + schema-adjacent copy all changed together; never publish a 7-day promise before that approval | One consistent policy across AI surfaces | High if rushed — gated by design | Fetch all four surfaces post-publish | BLOCKED on management written approval |

## 7. What not to do

No fake reviews/testimonials, no copied Maps/OTA rating into schema or
copy, no `aggregateRating`, no invented amenities/star class/legal
identity, no marriage-document policy before management confirmation, no
claiming/editing the GBP profiles, no AI-inclusion or ranking promise to
management. Expected effect of G-1…G-9 is **estimate only**: fewer
contradictions for answer engines to trip on and more directly citable
facts; measurement is G-10's dated sample plus GSC/GA4, not a guarantee.
