# CENTRICO ORGANIC GROWTH ENGINE V1.0 — Report (2026-12-12)

Live staging: https://centrico-platform.onrender.com · Canonical domain
(pending, last step by user order): https://centrico.ma · Repo:
`Bofrahi12/centrico-platform` main (curated push + secrets scan).
Backup before work: `~/workspace/backups/centrico-pre-organic-2026-12-12.tar.gz`.
Read first: VISION5-REPORT, APARTMENT-AUDIT-PERF, SECOND-AUDIT — only
genuine gaps were built; the existing SEO base (canonicals, hreflang,
sitemap, staging noindex, JSON-LD, guide-tanger, llms.txt, internal
events, static WebP) was kept, not rebuilt.

**Honest frame.** Staging stays `X-Robots-Tag: noindex, nofollow` until
centrico.ma serves the platform (middleware removes it automatically on
that host — no code change at launch). Nothing here is indexed yet and
no ranking, traffic or AI-citation outcome is promised. No GA4 / Search
Console / GBP manager access exists (pending management); tracking is
ready-to-connect and no analytics numbers are invented. Keyword work is
seed + free SERP-intent research only — no volumes/difficulty claimed.
**KPI = confirmed direct bookings from organic**, not traffic.
Addresses used: CENTRICO 1 Av Tarik Ibn Ziad N°64, Idrissia, Tanger
90000 (90000 vs 90060 conflict flagged, §G/L); CENTRICO 2 Rue Florencia
Lt 74, Bendiban, Tanger 90000. Units Idrissia 1,2,3,4 / Bendiban
5,9,12,14,15,16,17. Verified distances only: airport ~11 km, beach
~2.5 km. Admin untouched; booking logic preserved; FR/AR/EN + RTL.

Classification key: **COMPLETED AND TESTED** / **IMPLEMENTED BUT NOT
VERIFIED** / **BLOCKED** / **NOT STARTED**.

---

## A. Technical SEO discovery audit (evidence)

Method: live staging checks (2026-12-12 ~04:41 UTC) + local production
build crawl of every public URL × FR/AR/EN (63 URLs: home, contact, 2
guides, 3 policies, reservation, 2 buildings, 11 units) parsing title,
description, canonical, hreflang, H1 count, JSON-LD (parse + @type),
img alt, duplicate titles/descriptions, internal-link status.

Already correct before this pass (verified, kept):
- Canonicals all `https://centrico.ma…`; hreflang fr/ar/en + x-default
  on every page (Next renders `hrefLang` casing; valid HTML) and in
  sitemap alternates.
- Staging `X-Robots-Tag: noindex, nofollow` live; robots.txt disallows
  /admin, /api/, confirmation ×3; reservation + confirmation meta
  noindex (intentional: thin/parameterised — kept, §E).
- SSR: all content server-rendered (`force-dynamic`); no JS dependence
  for copy, FAQs (native details/summary) or links. Reveal animations
  have no-JS/reduced-motion guards.
- Images: pre-generated static WebP srcset 480–1600, lazy below fold,
  priority hero, captioned alt everywhere (0 missing alt in crawl);
  CLS 0 in prior Lighthouse (proxy-distorted scores, not re-claimed).
- No duplicate titles/descriptions, no orphan pages (footer/nav/guide
  links reach every indexable page), 41 internal links checked, 0 broken.

Gaps found → fixed in this pass (severity):
1. **P1 truth:** C2's disputed 70 m² still rendered in `Specs` /
   `UnitIndexRow` (collection already gated). Fixed; C2 page now shows
   70 m² only for related C1/C3/C4, never for itself.
2. **P2 titles:** unit/building titles 92–100 chars (name suffix +
   template). Shortened keyword-bearing absolute titles (§C/D).
3. **P2 sitemap:** fabricated `lastModified = now` on every crawl;
   compare guide missing. Removed fake freshness; 60 canonical URLs
   (20 paths × 3 languages), reservation correctly excluded (noindex).
4. **P2 schema:** no Organization/WebSite; unit pages used
   LodgingBusiness per unit; building amenityFeature could include
   unattested facilities; no FAQ schema outside home; guides had no
   Article/breadcrumb/OG image. Fixed (§F).
5. **P2 content:** no unit/building FAQs, no Idrissia-vs-Bendiban
   answer page, distances only on home. Fixed (§C/D/H).
6. **P3 metadata:** no Twitter cards. Added via `pageMetadata`.
7. **P3 events:** `unit_view`/`guide_view` allowlisted but never fired;
   no landing/building/form-start events; GA4 ID setting existed but
   nothing would load even with a real ID. Fixed (§K).
8. **P3 GEO:** robots silent on AI crawlers; llms.txt thin. Fixed (§G/H).

Still open (not code-fixable here): Render free cold starts; `force-
dynamic` (deliberate, DB-live copy); dictionary bundle size; postal-code
conflict; disputed specs/prices (management). GSC/GA4/GBP: **BLOCKED**
(no access) — setup steps §J.

## B. Keyword map (seeds + SERP intent; no invented volumes)

Free SERP check 2026-12-12: FR «appartement meublé à louer Tanger
location courte durée» is dominated by classifieds (Avito, 1immo,
saqf) mixing monthly long-term with nightly; EN «furnished apartment
Tangier short stay» by Airbnb/Flatio listings; AR «شقق مفروشة للإيجار
طنجة» by Mubawab long-term + Airbnb. Intent lesson: do **not** chase
bare «location appartement Tanger / شقق للإيجار» (long-term classified
intent, cannibalises and misleads). Differentiate on apparthotel +
short stay + direct + pay-on-arrival, which classifieds/OTAs cannot
copy verbatim. One primary intent per page; supporting terms only.

| Page | Primary intent (FR / EN / AR) | Group |
|---|---|---|
| `/` | apparthôtel de luxe à Tanger, réservation directe / luxury aparthotel Tangier book direct / شقق فندقية فاخرة في طنجة حجز مباشر | transactional + branded |
| `/proprietes/centrico-1` | appartement meublé Idrissia Tanger, deux chambres famille / furnished two-bedroom apartment Idrissia Tangier / شقة مفروشة الإدريسية طنجة | local + transactional |
| `/proprietes/centrico-2` | appartement meublé Bendiban Tanger, pied-à-terre / furnished apartment Bendiban Tangier / شقة مفروشة بندبان طنجة | local + transactional |
| `/appartements/centrico-N` | Centrico N + district + furnished (branded/long-tail; capacity/terrace variants only where verified, e.g. C4 terrasse, C17 grand format) | branded + long-tail |
| `/guide-tanger` | guide Tanger séjour, que visiter / Tangier guide where to stay / دليل طنجة | informational |
| `/guide-idrissia-bendiban` | Idrissia ou Bendiban appartement Tanger / Idrissia vs Bendiban Tangier apartment / الإدريسية أم بندبان | informational → transactional |
| `/contact` | contact Centrico Hospitality Tanger WhatsApp | branded/local |
| Home sections (no new doorway pages) | surprises romantiques Tanger / romantic surprise Tangier; appartement famille Tanger; location courte durée Tanger | transactional support |

Anti-cannibalisation: home owns generic apparthotel; buildings own
district terms; units own branded terms; guides own informational and
link down to buildings/units; family/two-bedroom/romantic/short-stay
stay as home/building sections + collection filters until real demand
data (GSC) justifies a landing page — no thin doorway pages created.
**COMPLETED AND TESTED** (map + titles/H1s aligned); volume validation
**BLOCKED** until GSC/Keyword Planner access at domain launch.

## C. The 11 optimized unit pages

Each unit (FR/AR/EN): unique absolute title
(`Centrico N — Appartement meublé à Idrissia/Bendiban, Tanger | Centrico`
and EN/AR equivalents, ~55–65 chars), unique meta description from its
editorial character, H1 = unit name, original story/character/best-for
(editorial layer, documented facts only), correct building + exact
address, verified specs with disputed fields «à confirmer» (C2 surface,
C12 bedrooms/beds, C14/C15 beds), real-photo gallery with room-caption
alt text, location section with verified distances + map + building and
compare-guide internal links, booking panel + WhatsApp CTA, related
units (same building first), and **6 unit-unique FAQs** (capacity,
location/distances, direct booking + pay-on-arrival + check-in/out,
price status — indicative amount only for C1 685 / C2 629 / C4 679,
terrace/balcony honest state, no parking) visible + FAQPage schema
mirroring them exactly. Apartment schema (§F). `unit_view` event fires.
**COMPLETED AND TESTED** (crawl: 33 unit URLs 200, 1×H1, unique
title/description, JSON-LD parses; organic tests cover FAQ honesty).

## D. Homepage + location (building) pages

Homepage intent = apparthotel/direct-booking hub: collection, both
buildings, surprises, direct-booking proof, sourced ratings, location
with distances, FAQ, plus new internal links to both guides.
Building pages are the location pages (enhanced, not duplicated):
unique title (`CENTRICO 1 Idrissia — Apparthôtel à Tanger | Centrico
Hospitality`), exact address, original district character/intro, real
photos of that building's units only, its units in editorial order,
labelled per-unit sourced ratings, practical info, **verified distance
chips** (new), map, other-building card, availability search, and
**4 building-unique FAQs** (where/distances, which units + max guests,
Idrissia-vs-Bendiban difference, direct booking/parking) visible +
FAQPage schema. **COMPLETED AND TESTED.**

## E. Technical implementation

- `lib/seo.ts` (new): schema builders + trilingual unit/building FAQ
  generators from verified fields only.
- `pageMetadata`: Twitter summary_large_image cards, OG article type,
  absolute-title option. Canonical/hreflang/RTL unchanged.
- Sitemap: 60 canonical URLs incl. compare guide, no fake lastmod,
  reservation excluded (meta noindex by design — a parameterised form
  is not a landing page; revisit only with GSC evidence).
- Robots: explicit allow for GPTBot, OAI-SearchBot, ChatGPT-User,
  ClaudeBot, Claude-SearchBot, PerplexityBot, Google-Extended, Bingbot,
  Applebot-Extended with identical private-path disallows. Staging
  noindex header untouched and verified.
- Headings/semantics/anchors/breadcrumbs: single H1 per page (crawl),
  breadcrumb nav + schema on unit/building/guide/policy/contact.
- Images: unchanged WebP/lazy/dimensions system; alt verified in crawl.
- Disputed-surface rendering fix (Specs/UnitIndexRow).
- Booking/forms/WhatsApp/data untouched; suites green (§L).
**COMPLETED AND TESTED.**

## F. Structured data validation

Implemented: Organization + WebSite (home/contact, @id-linked,
contactPoints, Instagram sameAs), LodgingBusiness per building (@id,
address, telephone, check-in/out, filtered amenityFeature,
containsPlace Apartment stubs), **Apartment** per unit (@id, occupancy
maxValue, bedrooms/bathrooms/floorSize only when undisputed,
containedInPlace building, images, address), BreadcrumbList,
FAQPage (home/unit/building, mirrors visible text), Article (guides),
ContactPage. Deliberately absent: aggregateRating/reviews (platform
ratings stay visible-only with source+date), price/availability
(unconfirmed/dynamic), geo coordinates (not verified — omitted, never
guessed), openingHours (not a walk-in business; check-in window is in
copy/FAQ instead).
VacationRental: Google's VacationRental rich result requires, among
other things, a single rental unit with verified name/address/images
and typically price/availability/review data we cannot truthfully
supply for 8 unpriced units; claiming it now would risk misleading
markup. Apartment + LodgingBusiness is the honest eligible layer;
revisit VacationRental only after domain launch + confirmed prices +
verified coordinates. Validation: every JSON-LD block on 63 crawled
URLs parses; @types inventoried; tests assert no rating/geo/price
keys. Rich Results Test itself: **IMPLEMENTED BUT NOT VERIFIED**
(needs public indexable URL at domain launch).

## G. Local SEO / GBP plan

Full plan: `docs/GBP-LOCAL-SEO-PLAN-2026-12-12.md`. Summary: a Google
rating snapshot (4,8/5, 28 avis, undated) exists in copy, suggesting a
profile exists, but ownership/manager access is **BLOCKED** (pending
management) — nothing was claimed, created or edited. Plan covers:
verify/claim both locations (or one profile + departments — decide
with management; two physical addresses usually = two listings),
NAP exactly as site (resolve 90000 vs 90060 first), category
(aparthotel / furnished apartment building — pick Google's closest
available, never a hotel category that implies services not offered),
phone +212 6 60 02 11 17 primary, website = building page per listing
at domain launch, real photos per building, services/attributes only
when true (no parking attribute), hours = check-in window wording,
honest post-stay review flow (existing queued WhatsApp request after
checkout; ask every guest the same way, no incentives, no gating,
reply to all), citation consistency (Booking/Airbnb/IG/site same NAP),
and UTM-tagged GBP website links (`utm_source=google&utm_medium=
organic&utm_campaign=gbp-idrissia|gbp-bendiban`) feeding §K.
**Plan COMPLETED; execution BLOCKED on management access + domain.**

## H. GEO / AEO

Direct factual answers now crawlable in HTML (not JS-only): home FAQ,
unit FAQs, building FAQs, compare guide — covering book a furnished
apartment in Tangier direct, Idrissia vs Bendiban, pay on arrival,
confirmation process, capacities, check-in/out, honest no-parking,
terrace only where confirmed (C4; others «à confirmer»/photo-based).
About/identity: Organization schema + contact page with both addresses
and phones. `llms.txt` rewritten: confirmed facts vs needs-confirmation
split (postal code, disputed specs, pets/cancellation/deposit,
unpriced units), both guides, staging-noindex note. AI crawlers
explicitly allowed in robots. No AI-citation promise is made; this is
index-ready preparation. **COMPLETED AND TESTED** (content/schema);
citation outcome **NOT STARTED** (pre-domain).

## I. 90-day content calendar + first guide

Full calendar: `docs/CONTENT-CALENDAR-90D-2026-12-12.md` — weekly
rhythm (1 article, 2 short video/photo posts, 2 page updates, 1
review/FAQ cycle, 1 internal-link improvement), 10 seed topics each
with keyword/intent/originality rule/real-photo source/internal links/
CTA/language; no mass generic AI, no unverified travel facts; staging
weeks focus on assets + GBP/IG preparation, publishing cadence starts
at domain launch. First new guide published now (quality bar met,
verified facts only): `/guide-idrissia-bendiban` FR/AR/EN, linked from
footer, home, buildings, units and guide-tanger. **COMPLETED AND
TESTED** (screenshots viewed phone+desktop, AR RTL).

## J. GSC / Analytics status + exact setup steps

Status: **BLOCKED** — no Search Console, GA4 or GBP manager access;
no property exists under our control; zero analytics numbers claimed.
Ready-to-connect code: admin settings already hold `ga4_id` /
`google_ads_id` placeholders; layout now renders the consent-gated GA4
loader **only** for a real `G-…` ID (placeholder renders nothing — no
script, banner or network call; CSP allows googletagmanager/
google-analytics for that future load). Events already push to
dataLayer (§K), so GA4 inherits the funnel on day one.

Exact steps at domain launch (management/owner, ~1 hour):
1. Point centrico.ma DNS to the platform; verify https + www redirect;
   confirm `X-Robots-Tag` gone on centrico.ma and still present on
   onrender.com.
2. Search Console: add Domain property `centrico.ma`, verify by DNS
   TXT; submit `https://centrico.ma/sitemap.xml`; inspect `/`,
   both buildings, one unit per building, both guides; request
   indexing; check hreflang/canonical reports after 7 days.
3. GA4: create property (Africa/Casablanca, MAD), web stream
   centrico.ma; paste measurement ID into Admin → Paramètres →
   `ga4_id`; accept consent on the site; verify Realtime + events
   (§K) in DebugView; mark `booking_request` as key event; link
   Search Console.
4. Bing Webmaster Tools: import from GSC; submit sitemap.
5. GBP: follow §G plan; add UTM website links; verify NAP vs site.
6. Baseline: record GSC queries/pages + GA4 funnel weekly (§K
   dashboard); KPI = confirmed direct bookings attributed organic
   (source field + UTM + «how did you hear» at confirmation).

## K. Conversion tracking

Internal first-party funnel (no PII, allowlisted, `/api/events`):
existing `availability_search`, `booking_request` (server, on real
submission), `whatsapp_click`, `phone_click` + now actually firing
`landing_view` (home/contact), `building_view`, `unit_view`,
`guide_view`, and `booking_form_start` (first form focus, once).
dataLayer pushes carry unit slug, lang and sanitised
utm_source/medium/campaign only. Confirmed bookings remain the DB
truth (admin Statistiques: requests/confirmed/cancellation/occupancy/
ADR/source mix/funnel 30 d); visitors honestly `null` until GA4.
Weekly dashboard spec: confirmed direct bookings (organic-attributed),
booking requests, form starts, availability searches, WhatsApp clicks,
unit/building/guide views, GSC clicks/queries/position by page group,
GBP calls/directions/website clicks — reviewed against the KPI, with
one page-update + one internal-link action per week (§I).
**COMPLETED AND TESTED** (allowlist + recorder tests; beacons in code);
GA4-side verification **BLOCKED** until a real ID exists.

Free distribution plan: `docs/DISTRIBUTION-PLAN-2026-12-12.md`
(GBP/Search/Bing/IG/FB/TikTok organic/Pinterest/local partnerships;
explicitly no spam, link farms, bought backlinks or fake engagement).

## L. Remaining / next + validation

Priorities — **this week (staging):** management confirms postal code
+ disputed specs/prices; user phone verdict on guide/FAQ pages; GBP
ownership check (§G); prepare photo sets per building. **At domain
launch (month):** §J steps in order; GBP listings live with UTM links;
content calendar cadence starts; first GSC query review → only then
consider family/two-bedroom landing pages. **Later:** VacationRental
reassessment, coordinates verification, iCal/channel sync (existing
blocker), Postgres decision by 2026-12-31 (existing).

Validation this pass:
- Suites: `npm test` 19/19, `test:phase2` 63/63, `test:vision5` 17/17,
  new `test:organic` 19/19, `tsc --noEmit` clean, production build green.
- Local prod crawl: 63/63 URLs 200, unique titles/descriptions, 1×H1,
  canonicals centrico.ma, hreflang complete, JSON-LD parses everywhere,
  0 missing alt, 0 broken internal links (41 checked), sitemap 60 locs
  no lastmod, robots/llms 200, staging noindex header present,
  reservation meta noindex preserved.
- Screenshots actually viewed: compare guide FR mobile + desktop, AR
  mobile (RTL clean), Centrico 12 mobile incl. distances/map/guide-link/
  FAQ section. No overflow/broken layout seen. User phone verdict final.
- Live verification after deploy (commit d96da68, 2026-12-12 ~05:05 UTC):
  home/AR/EN, both guides ×3 languages, both buildings, reservation,
  contact, sitemap (60 locs), robots (AI crawlers listed), llms.txt and
  all 11 unit pages 200; new unit/building titles + unit FAQ schema live;
  `X-Robots-Tag: noindex, nofollow` + HSTS present on staging; admin
  stats API 401 unauthenticated; setup closed (`{"needed":false}`);
  availability API sane (2 nights, indicative quote); events endpoint
  accepts `landing_view`. No production data touched.

### Task classification
| Task | Status |
|---|---|
| SEO discovery audit + prioritised fixes | COMPLETED AND TESTED |
| Keyword map (seeds/SERP intent) | COMPLETED AND TESTED |
| Keyword volumes/difficulty | BLOCKED (no tools/access; not invented) |
| Homepage + Idrissia/Bendiban location pages | COMPLETED AND TESTED |
| 11 unit pages unique + FAQs | COMPLETED AND TESTED |
| Supporting landing pages (family/romantic/…) | NOT STARTED (deliberate: sections until GSC evidence) |
| Technical SEO implementation | COMPLETED AND TESTED |
| Structured data + validation | COMPLETED AND TESTED (Rich Results: IMPLEMENTED BUT NOT VERIFIED) |
| GBP/local plan | COMPLETED (plan) / BLOCKED (execution) |
| GEO/AEO + llms.txt | COMPLETED AND TESTED |
| 90-day calendar + compare guide | COMPLETED AND TESTED |
| Conversion events + GA4 ready-to-connect | COMPLETED AND TESTED / GA4 live BLOCKED |
| Distribution plan | COMPLETED (plan) / NOT STARTED (execution, pre-domain) |
| GSC/GA4/GBP/Bing setup | BLOCKED (access + domain; steps documented) |
| Indexing/rankings/AI citations | NOT STARTED (staging noindex by order) |
