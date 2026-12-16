# CENTRICO SEO/GEO keyword cluster map — 2026-12-16

Seed: `centrico_1000_seo_geo_keywords-1_0_zv0d.xlsx` — 1,000 unique rows,
250 each FR/EN/AR/ES. Search volume is explicitly **not yet validated** for
every row; no volume, difficulty, or ranking is asserted here. Validate in
Google Keyword Planner/Search Console with authorized access before changing
priorities based on demand.

## Seed structure

- Clusters: Long-tail 762, local 56, core 38, features 36, luxury 29,
  audience 28, duration 27, transaction 24.
- Intent: Transactional/commercial 762, Commercial/informational 149,
  Transactional 89.
- Priority in seed: High 118, Medium 882.
- Most long-tail rows are generated suffix variants of the same core intent.
  They are supporting language, not 762 page opportunities.

## Canonical page ownership (anti-cannibalization)

| Intent cluster | Canonical existing page | Supporting pages / rules |
|---|---|---|
| Core furnished/short-stay/direct booking Tangier | `/` (+ `/ar`, `/en`, `/es`) | Apartment pages use unit-specific modifiers only; do not repeat the home primary as their title. |
| Luxury/premium | `/appartements-luxe-tanger` | Home may mention luxury brand positioning, but luxury landing owns the explicit luxury query. |
| Family/group/two-bedroom | `/appartements-famille-tanger` | Individual 5-guest units own their named/differentiator queries. No separate group page without distinct inventory/content. |
| Couple/romantic/weekend | `/sejour-romantique-tanger` | Unit pages remain named stays; no duplicate couples landing. |
| Centre/local Tangier | `/appartements-centre-tanger` | Idrissia/Bendiban pages own verified district intent. Do not create Malabata, Iberia, Marina, Corniche, airport, station, or beach pages: Centrico is not verified as located in those places. Guide may discuss visiting them without claiming proximity beyond documented approximate distances. |
| Idrissia | `/proprietes/centrico-1` | C1–C4 named pages. |
| Bendiban | `/proprietes/centrico-2` | Confirmed Bendiban units; provisional C6/C7/C8/C10/C11 assignment stays marked and is not used as a hard local claim in schema. |
| District comparison / where to stay | `/guide-idrissia-bendiban` | Links to both properties and relevant units. |
| Tangier travel planning | `/guide-tanger` | Informational only; links to home/properties, does not compete for transactional apartment terms. |
| Features: terrace/balcony/kitchen/Wi-Fi/AC/parking/bedrooms | Relevant apartment pages + collection filters | Only documented features. Parking copy must say free street parking, no private parking. No three-bedroom claim: inventory is one/two-bedroom. No feature landing pages. |
| Duration: nightly/daily/weekend/weekly | Home + apartment booking panels | Monthly/long-stay terms are not confirmed; do not target as an offer until management confirms. |
| Transaction: direct/no intermediary/pay on arrival | Home, reservation, FAQ, llms.txt | Never claim instant confirmation or online payment. Booking is a request confirmed personally; payment on arrival. |
| Brand/entity/contact | `/a-propos`, `/contact` | Organization schema and consistent phone/Instagram; legal identity/postal code remain unconfirmed and omitted. |
| Named apartment + differentiator | `/appartements/centrico-1` … `centrico-17` | One primary per unit in `lib/seo-keywords.ts`; confirmed MAD nightly price in visible copy, FAQ, Offer schema, and llms.txt. |

## High-intent implementation priorities

1. Home in FR/EN/AR/ES: furnished apartments Tangier + 17 units + direct
   request + confirmed prices + pay on arrival.
2. Existing luxury/family/romantic/centre landings: one intent each, internal
   links to featured units and each other, ItemList/FAQ/breadcrumb schema.
3. Seventeen unit pages: unique title/description/H1, real photos/alt,
   capacity/bedrooms where verified, confirmed price, FAQ, Apartment+Offer
   schema, breadcrumb, links to property/guide/related units.
4. Idrissia/Bendiban property pages: LodgingBusiness schema, contained
   apartments with confirmed Offer prices where assignment is not provisional.
5. Guides: factual Tangier/district comparison, no invented distances or
   neighborhood claims.

## SERP spot-check (2026-12-16, representative only)

- FR core results are dominated by Avito/Mubawab listings and agencies;
  price/location/amenity snippets are prominent.
- EN direct-booking results include local operators emphasizing furnished
  apartments, WhatsApp/direct booking, prices, and location.
- AR results are dominated by Airbnb listings with capacity, amenities,
  ratings, and location details.
- ES results include local direct-booking operators and Airbnb/Flatio.
- Implication: Centrico should compete with complete named-unit pages,
  confirmed prices, real photos, direct-request clarity, and factual FAQ —
  not thin keyword pages. This is not a ranking or volume measurement.

## Validation still required

- Google Keyword Planner volumes by language/location.
- Search Console queries/impressions/positions/indexation (authorized access).
- GA4 organic sessions and booking-request conversion (real GA4 ID/access).
- Google Business Profile access, official NAP/postal code, legal identity.
