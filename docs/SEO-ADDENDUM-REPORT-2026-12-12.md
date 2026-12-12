# CENTRICO — SEO Implementation Addendum Report (2026-12-12)

Live staging: https://centrico-platform.onrender.com · Launch canonicals:
https://centrico.ma · Repo: `Bofrahi12/centrico-platform` (main).
Backup before changes: `~/workspace/backups/centrico-pre-seo-addendum-2026-12-12.tar.gz`
(53 MB, 826 entries; node_modules/.next/data/backups/screenshots excluded).

**Honesty contract:** staging `noindex, nofollow` remains until the
centrico.ma domain launch (user order: domain last). Nothing in this
report claims rankings, indexing, AI citations, traffic or bookings
improved — there is no GA4/Search Console/GBP access yet and the
staging host is intentionally not indexable. Unverifiable items are
labelled **NOT VERIFIED** / **BLOCKED**, never "missing".

## 1. Audit findings (actual implementation, before changes)

Method: code inspection + live crawl of 21 paths × FR/AR/EN = 63 pages
(home, contact, 2 guides, 3 policies, reservation, 2 buildings,
11 apartments) + robots.txt/sitemap.xml/llms.txt, plus three
read-only audit lanes (metadata/content, technical/tracking,
local/GBP).

What was already correct (Organic Growth V1.0, preserved):
- All 63 pages HTTP 200; unique titles/descriptions; exactly one H1
  per page; canonicals on centrico.ma; 4 hreflang alternates
  (fr/ar/en/x-default) per page; `lang`/`dir` correct (fr-MA LTR,
  ar-MA RTL, en LTR); reservation meta-noindex; staging
  `x-robots-tag: noindex, nofollow` on every page.
- Sitemap 60 canonical URLs with hreflang, no fabricated lastmod;
  robots disallows /admin, /api/, confirmation pages and explicitly
  allows major search/AI crawlers; llms.txt factual with a
  confirmed/needs-confirmation split.
- Unit pages: unique editorial story, room chapters from real-photo
  classification, 6 unit-unique FAQs, Apartment+Breadcrumb+FAQ schema,
  sourced/dated Booking/Airbnb ratings, disputed specs shown
  «à confirmer» and omitted from schema.
- Images: pre-generated WebP srcset (480/828/1280/1600), localized
  room alt text, lazy loading; 0 images without an alt attribute
  (339/930 empty alt = decorative duplicates/thumbnails).
- Internal linking: every FR unit page links 19 unique internal
  targets (building, related units, reservation, guides, policies);
  0 broken among the 66 site targets checked.

Gaps found and fixed in this addendum:
1. **Snippet intent was brand/luxury-led, not booking-led.** Home
   title led with "Apparthôtel de luxe"; building titles with
   "Apparthôtel à Tanger"; unit titles differed only by number +
   district (cannibalization risk, no verified differentiator).
2. **Template pile-up:** guide/contact/policy titles carried the long
   layout template suffix (up to 85 chars); building meta descriptions
   reached 245–253 chars and reused the stored marketing description
   containing the undocumented proximity claim «à quelques minutes de
   la plage et de la médina».
3. **No About/entity page** for guests or AI search systems.
4. **Undated Google rating snapshot** (no building attribution, no
   check date) displayed on the home page.
5. **Attribution plumbing was dataLayer-only:** UTMs never persisted
   first-party; WhatsApp/phone clicks recorded only the event name
   (no unit/language/location/channel); reservations always stored
   source `website`; availability searches were counted on every
   debounced quote refresh, inflating the funnel; admin stats could
   not attribute confirmed bookings or revenue to organic search.
6. **Schema entity graph incomplete:** building LodgingBusiness had
   no parentOrganization and only the mobile phone; home
   LodgingBusiness had no @id/parent link.

## 2. Keyword mappings (one primary per page)

Full machine-readable map: `lib/seo-keywords.ts` (tested invariants).
No search volumes are asserted — none have been measured.

| Page | Primary keyword (FR) | Intent |
|---|---|---|
| `/` | appartements meublés à Tanger (+ appart hôtel Tanger) | Transactional — compare 11 apartments, direct request |
| `/proprietes/centrico-1` | appartement meublé Idrissia Tanger | Local transactional — 2BR, 5 guests |
| `/proprietes/centrico-2` | appartement meublé Bendiban Tanger | Local transactional — pieds-à-terre + family unit |
| `/a-propos` | Centrico Hospitality Tanger | Entity/informational |
| `/guide-tanger` | guide de Tanger séjour | Informational |
| `/guide-idrissia-bendiban` | Idrissia ou Bendiban Tanger | Comparison |
| `/contact` | contacter Centrico Tanger | Navigational/contact |

| Unit | Building | Primary keyword (FR) |
|---|---|---|
| Centrico 1 | CENTRICO 1 Idrissia | appartement meublé 2 chambres Idrissia |
| Centrico 2 | CENTRICO 1 Idrissia | appartement meublé coin bureau Idrissia |
| Centrico 3 | CENTRICO 1 Idrissia | appartement familial 2 chambres Idrissia |
| Centrico 4 | CENTRICO 1 Idrissia | appartement meublé avec terrasse Idrissia |
| Centrico 5 | CENTRICO 2 Bendiban | appartement meublé lumineux Bendiban |
| Centrico 9 | CENTRICO 2 Bendiban | appartement meublé 1 chambre Bendiban |
| Centrico 12 | CENTRICO 2 Bendiban | appartement meublé Bendiban 3 voyageurs |
| Centrico 14 | CENTRICO 2 Bendiban | appartement meublé séjour d'angle Bendiban |
| Centrico 15 | CENTRICO 2 Bendiban | appartement compact meublé Bendiban |
| Centrico 16 | CENTRICO 2 Bendiban | appartement meublé baies vitrées Bendiban |
| Centrico 17 | CENTRICO 2 Bendiban | grand appartement familial Bendiban |

EN/AR primaries + secondaries per unit/page are in
`lib/seo-keywords.ts`. Disputed specs are never keyword claims
(C2 surface, C12 bedrooms/beds, C14/C15 beds); only C4's terrace is
claimed as confirmed. Per-unit audit with before/after metadata, H1,
uniqueness, missing facts, image status, internal links, CTA and
recommendations: `docs/SEO-APARTMENT-AUDIT-2026-12-12.csv` +
`.md` (11 rows).

## 3. Corrected metadata (all pages, booking intent)

Absolute titles everywhere (no template suffix pile-up). After-crawl:
66 pages, 0 duplicate titles, 0 duplicate descriptions, longest title
69 chars, longest description 171 chars (the brief's FR home
description, kept verbatim).

FR (EN/AR equivalents in code + crawl):
- `/` — «Appartements meublés à Tanger | CENTRICO Hospitality» /
  «Découvrez les appartements CENTRICO à Tanger, à Idrissia et
  Bendiban. Consultez les logements, vérifiez les disponibilités et
  envoyez votre demande de réservation directe.»
- EN home — «Furnished Apartments in Tangier | CENTRICO»; AR home —
  «شقق مفروشة للإقامة في طنجة | CENTRICO» (brief references applied).
- Buildings — «CENTRICO 1 — Appartement meublé à Idrissia, Tanger |
  CENTRICO» with inventory/address/capacity/direct-booking
  description; same pattern for Bendiban. The undocumented
  «quelques minutes de la plage» claim no longer appears in metadata.
- Units — «Centrico N — {primary keyword} | CENTRICO» with a
  description built from the verified differentiator + district +
  capacity + direct-booking/pay-on-arrival terms.
- Guides/contact/policies/reservation/about — shortened absolute
  titles with short brand suffix; descriptions unchanged where
  already accurate, shortened where over-length.

## 4. Local SEO implementation

- Building pages remain the dedicated Idrissia/Bendiban landing pages:
  accurate address, original district editorial, real photos of that
  building's units only, actual inventory with sourced ratings,
  building FAQs, verified approximate distances (airport ~11 km,
  beach ~2.5 km), map, availability search and direct-booking CTAs.
  Metadata now leads with the local primary keyword + inventory.
- New trilingual About page (`/a-propos`, `/ar/a-propos`,
  `/en/a-propos`): factual identity, both addresses, full 11-unit
  distribution with links, booking process, payment-at-arrival,
  check-in/out, no-parking, approximate distances, contact numbers.
  Linked from the footer, in the sitemap (now 63 URLs), in llms.txt,
  with AboutPage schema tied to the Organization @id.
- GBP eligibility (public evidence only; nothing created/claimed):
  Google requires in-person contact during stated hours; rental
  apartments themselves are ineligible, a staffed reception can be
  eligible. Idrissia likely already has a Google Hotels entity
  ("Hôtel Centrico 1", N°64 Av. Tariq Ibn Ziad, Centrico mobile) —
  ownership **NOT VERIFIED**, claim/audit, never duplicate; its
  reported parking amenity contradicts the site. Bendiban entity
  **NOT VERIFIED**. OTA claims (24h reception, free parking, 5 stars)
  contradict the site and are not eligibility evidence. Postal code
  90000 vs 90060 unresolved for both buildings — management document
  required. Full decision gate + action plan appended to
  `docs/GBP-LOCAL-SEO-PLAN-2026-12-12.md` §7. No fake profiles.

## 5. Multilingual SEO validation

- FR unprefixed, AR `/ar/…`, EN `/en/…`, same slugs, separate
  indexable URLs; canonical self-referencing per language on
  centrico.ma; hreflang fr/ar/en + x-default→FR on every page and in
  the sitemap; OG locale + alternates per language.
- `html lang/dir`: fr-MA/LTR, ar-MA/RTL, en/LTR verified in crawl.
- Language-specific titles/descriptions for every page type
  (home/buildings/units/guides/contact/policies/reservation/about);
  Arabic metadata is native MSA, not transliteration.
- Language switcher preserves unit/dates (fixed in the apartment
  audit pass, preserved here); no duplicate-content pairs found
  (0 duplicate titles/descriptions across 66 pages).

## 6. Structured-data validation

Crawl-parsed JSON-LD per page type (all parse, no PARSE_ERROR):
home Organization+WebSite+LodgingBusiness+FAQPage; buildings
LodgingBusiness+Breadcrumb+FAQPage; units
Apartment+Breadcrumb+FAQPage; guides Breadcrumb+Article; contact
Organization+ContactPage+Breadcrumb; about Breadcrumb+AboutPage;
policies Breadcrumb; reservation none (noindex).
- Matches visible content; FAQ schema mirrors visible FAQs.
- No aggregateRating, reviews, prices, availability, geo coordinates,
  openingHours or hasMap anywhere (unverified — omitted on purpose).
- Improvements: Organization description (localized) + both phones +
  areaServed Tangier; home/building LodgingBusiness @id +
  parentOrganization + both phones; unit containedInPlace both
  phones; AboutPage mainEntity/about → Organization @id.
- Disputed unit specs remain omitted from Apartment schema.
- External Rich Results / Schema.org validator run: **NOT VERIFIED**
  (staging is noindex and canonicals point to the not-yet-live
  domain; validate again at domain launch).

## 7. Organic booking tracking

Implemented (`lib/attribution.ts`, tested):
- First-touch attribution per browser session (sessionStorage):
  channel (organic/paid/social/email/referral/direct/unknown),
  sanitized UTM source/medium/campaign, landing **path only**,
  referrer **host only**. No IP, user-agent, cookie ID or PII.
  Organic is claimed only from explicit organic UTM, a known
  search-engine UTM source, or a known search-engine referrer host;
  a bare client claim of "organic" is downgraded server-side.
- Every dataLayer event now carries channel/source/medium/campaign/
  landing_path/referrer_host, ready for a real GA4 property
  (consent-gated loader unchanged; placeholder IDs still load
  nothing). Booking reference removed from the GA event payload.
- First-party events persist attribution + location: landing/building/
  unit/guide/about views, availability searches (explicit searches
  only — silent quote refreshes send `track:false`), form starts,
  booking requests, WhatsApp clicks, phone clicks.
- Reservations store first-touch attribution columns (additive
  migration, SQLite + Postgres; existing rows default `unknown`).
- Admin → Statistiques gains an "Acquisition organique" section:
  organic landing/building/unit/guide views, searches, form starts,
  requests, WhatsApp/phone clicks (labelled intent, never bookings),
  attributed requests, confirmed organic bookings,
  request→confirmed %, priced confirmed total, recorded organic
  revenue (payments joined to organic-attributed reservations).
- GA4 / Search Console / GBP / Bing: **BLOCKED** (no Centrico access
  yet). Internal metrics only until then; visitors remain honestly
  `null` in stats.

## 8. Before-and-after test results

Before (live staging crawl): 63/63 pages 200, unique titles/descs,
1 H1/page, canonicals+hreflang complete, sitemap 60 URLs, robots OK,
staging noindex present. Longest title 85 chars, longest description
253 chars. Full-response times ~0.55–1.96 s (crawler timings, not
Core Web Vitals).

After (local production build crawl, seeded DB): 66/66 pages 200
(incl. /a-propos ×3), 0 duplicate titles/descriptions, 1 H1/page,
canonicals+hreflang complete, sitemap 63 URLs, robots unchanged,
staging noindex on all 66, 0 broken internal targets (66 checked),
0 images without alt. Longest title 69 chars, longest description
171 chars.

Suites (all green): `npm test` 19/19 · `test:phase2` 63/63 ·
`test:vision5` 17/17 · `test:organic` 19/19 · new `test:seo` 42/42 (incl. late-lane checks, §10)
(keyword invariants, attribution classify/sanitize, About honesty,
organic funnel event→booking→stats, WhatsApp click ≠ booking) ·
`tsc --noEmit` clean · production build OK (home First Load 145 kB).

Performance (lab only, method stated): local Lighthouse mobile,
simulated throttling, shared-CPU VM — home score 70, FCP 1.3 s,
LCP 1.3 s, CLS 0, TBT 2,720 ms; Centrico 4 score 64, FCP 1.2 s,
LCP 3.3 s, CLS 0, TBT 1,870 ms. TBT is CPU-distorted locally; these
are **not** field Core Web Vitals. Field CWV: **NOT VERIFIED**
(no GSC/CrUX access; staging noindex). Prior apartment-audit lab
values (C4 LCP 3.5 s, C12 LCP 2.1 s after the WebP fix) remain the
comparable baseline.

Deploys: `3e9bd16` (addendum) exposed a migration-order bug — the
channel index was created before the column existed on the
pre-existing analytics_events table (both in the boot schema files
and the Vision5 DDL). The stuck deploy was cancelled via the Render
API, fixed in `5df6e90` + `5caef1c` with a legacy-table regression
test; the old instance kept serving throughout (no downtime).
Remote-tree scan after push: 756 files, only blocked-name hit is the
pre-existing `.env.example` (no secrets).

Live verification (2026-12-12 ~19:30, commit `5caef1c`): 66/66 pages
200 (home/buildings/all 11 units/guides/about/contact/policies/
reservation × FR/AR/EN), staging `noindex, nofollow` on all 66,
0 duplicate titles/descriptions, 1 H1/page, canonicals on
centrico.ma, 4 hreflang/page, schema types as §6, 0 images without
alt, response times 0.50–2.16 s. Sitemap 63 URLs incl. /a-propos;
robots.txt + llms.txt 200. Availability API 200 with attribution
payload; /api/events records organic about_view (`ok:true`) and
rejects junk (`ok:false`); admin stats unauthenticated 401; admin
setup closed (`{"needed":false}`) — admin account untouched.

## 9. Remaining issues (management / launch blockers)

1. Domain centrico.ma DNS access — launch step; only then remove
   staging noindex, submit sitemap in GSC/Bing, link GBP website.
2. GBP decision gate: staffed reception/signage per building, legal
   name, postal-code documents, parking truth, existing Google
   account owner (Idrissia entity claim).
3. Official direct prices for all units; disputed specs (C2 surface,
   C12 bedrooms/beds, C14/C15 beds, C16 AC, balcony confirmations);
   Centrico 5 bathroom photo; exterior/entrance photos per building.
4. GA4 property + Search Console + Bing Webmaster access; then
   validate rich results, monitor query cannibalization
   (home vs building vs unit primaries), and measure real organic
   conversions against the new attribution baseline.
5. Booking/Airbnb physical-unit map + iCal/channel-manager access
   (double-booking risk unchanged; never link by unit number).
6. Legal/CNDP text approval; cancellation/deposit/pets/payment-method
   confirmation; OTA listing corrections (parking/24h/5-star claims,
   name/address variants).
7. Free Postgres expires 2027-01-10 — decision by 2026-12-31
   (upgrade ~$6/mo or Neon migration).
8. Commercial terms/deposit with Centrico still unconfirmed; nothing
   collected. User phone verdict on design still final.


## 10. Late audit-lane fixes (same day, after first live verification)

The metadata/content and technical/tracking audit lanes reported after
the first deploy; their verified findings were fixed in a second pass
(backup `~/workspace/backups/centrico-pre-seo-late-audit-fixes-2026-12-12.tar.gz`):

- **Truth copy:** the undocumented «quelques minutes de la plage et de
  la médina» / "centre" claims were still in the stored property
  descriptions (visible on home/building pages and in building schema),
  not only metadata — replaced in seed + EN/AR localization, with an
  exact-string truth fix for the existing production DB (admin edits
  untouched). Home intro «sécurité/security/أمن» claim removed (it
  contradicted the unattested-security stripping); English slogan
  removed from meta descriptions; home LodgingBusiness `amenityFeature`
  now filtered like the building page (security/surprises/per-unit
  terrace are not building amenities).
- **GA4 forwarding:** `pushEvent()` only pushed plain `{event: …}`
  dataLayer objects, which gtag.js ignores (GTM behaviour) — it now
  also calls `gtag('event', …)` once GA4 is loaded after consent.
  Before consent nothing is sent, by design. GA4 itself remains
  **BLOCKED** (no property/access); DebugView validation is still
  **NOT VERIFIED** until a real ID exists.
- **Indexation hygiene:** admin layout now carries meta
  `noindex,nofollow` (robots disallow alone can leave URL-only index
  entries); confirmation pages are no longer robots-disallowed so
  crawlers can read their meta noindex; `www.centrico.ma` 308-redirects
  to the apex in middleware for launch.
- **Schema:** all JSON-LD is serialized through an escaping helper
  (`<`, `>`, `&` → unicode escapes) so admin-editable strings cannot
  break out of the script tag; guide/about pages emit the Organization
  node so Article/AboutPage `@id` references resolve on-page; Article
  publisher carries name+logo; breadcrumb home label localized;
  `addressLocality` localized (Tanger/Tangier/طنجة); building schema
  name carries the district.
- **Cannibalisation/CTA:** nav labels disambiguated
  («Centrico 1 · Idrissia» / «Centrico 2 · Bendiban», AR equivalents);
  building H1 carries the district; header Réserver on a unit page
  keeps that unit (prefilled reservation form); contact addresses link
  to their building pages; guide/about pages end with a
  availability/booking/contact CTA line; guide «nos appartements»
  links target `/#collection`.
- **Language quality:** Arabic guide harmonised to plural formal
  address (site-wide register) and Bendiban spelling «بندبان»;
  AR nav/footer/eyebrow «تواصلوا معنا» (WhatsApp-first, not call-first);
  EN «pieds-à-terre» removed from FAQ/guide copy; unit FAQ questions
  use the short unit name.
- **Images:** collection/chapter/index cover alt now carries
  unit + building + city; availability-search thumbnails use the
  pre-generated WebP variant with a meaningful alt instead of raw JPG
  with empty alt.

Suites after this pass: `npm test` 19/19 · `test:phase2` 63/63 ·
`test:vision5` 17/17 · `test:organic` 19/19 · `test:seo` 42/42 ·
`tsc --noEmit` clean · production build OK (home First Load 145 kB).
