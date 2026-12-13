# Centrico Senior Audit — Lane C: SEO / GEO / Perf / Data / I18N

Date: 2026-12-13 (domain launch day). Scope: metadata/SEO lib, sitemap/robots,
structured data, i18n strings, unit data flags. Booking logic and
`globals.css` untouched (other lanes). **No deploy/push — local fixes only.**

Method: live crawl of all 124 sitemap URLs on https://centrico.ma
(titles, descriptions, canonical, hreflang, robots meta/header, H1, img alt,
JSON-LD parse, lang/dir, OG), plus `/reservation` ×4, `/llms.txt`, www/http
redirects; local source audit vs `management-links-2026-12-13.md`,
`docs/units/*`, `lib/seed.ts`; local production build + spot-crawl of the
fixed build; asset-weight measurement over gzip.

## Headline numbers (live, before fixes)

| Check | Result |
|---|---|
| Sitemap URLs | **124** (31 paths × FR/AR/EN/ES), all unique, all HTTP 200 |
| Titles | 124/124 unique (31/31 per language); length 23–81, **50 > 60 chars** |
| Descriptions | 124/124 unique; length 90–197, **16 > 160 chars**, 0 empty |
| Canonical | Self-referencing on 123/124; FR home canonical `https://centrico.ma` vs sitemap loc `https://centrico.ma/` (equivalent, cosmetic) |
| hreflang | fr/ar/en/es + x-default→FR on **124/124** (emitted as `hrefLang`, valid HTML) |
| Robots | `index, follow` meta on 124/124; **no `X-Robots-Tag` on centrico.ma** (staging noindex correctly host-gated in middleware); robots.txt allows `/`, disallows `/admin` + `/api/`, AI crawlers explicitly allowed, sitemap declared |
| Redirects | www→apex 301, http→https 301 |
| `/reservation` ×4 | `noindex, follow`, absent from sitemap (deliberate) |
| JSON-LD | **368 blocks, 368 parse**; FAQPage 96 pages, BreadcrumbList 120, LodgingBusiness 80 pages, Apartment 76 pages, Organization 36, WebSite 4; **zero** `aggregateRating`/`Offer`/`priceRange` (no fake ratings/prices in schema) |
| H1 / semantics | Exactly 1 H1 on 124/124; `main/nav/header/footer` present; home links all 17 units + 2 buildings + 4 landings + 2 guides |
| Images | 1,964 `<img>` across crawl; 1,796 lazy (91%), 168 eager/high; 708 `alt=""` — almost all gallery thumbs/preloads inside aria-labelled buttons (correct a11y, same photo carries descriptive alt in mosaic/room tour) |
| WebP | 138 unit JPGs → 552 WebP variants (480/828/1280/1600) = **100% coverage**; all media 154 JPG / 616 WebP |
| JS/CSS (gzip) | Home JS ≈197 KB incl. 39.6 KB polyfills (nomodule), CSS ≈27 KB; unit page JS ≈157 KB; First Load JS shared 103 KB (build output) |
| HTML weight | Home ≈214 KB, unit ≈100 KB, crawl average ≈88 KB (RSC payload duplication) |
| TTFB (live, via proxy) | Home 0.92 s, unit 0.94 s, /ar 1.22 s — dynamic SSR, no HTML cache (`private, no-store`) |
| i18n | Dict parity **414 keys ×4 languages**, 0 empty; live FR-leak scan on AR/EN/ES home/unit/landing/contact/policy: **0 leaks, 0 placeholders**; `lang`/`dir` correct 31/31 per language (ar-MA rtl) |
| llms.txt | Current on 17 units + provisional assignment; stale on launch status + postal code (fixed, below) |

Lab CWV not run: local Lighthouse rig is proxy-distorted (AGENTS.md
2026-11-18) and would not be evidence-grade for centrico.ma; asset weights
+ TTFB above are the honest perf signal. Recommend CrUX/PSI after launch
traffic accrues.

## Findings

| # | Issue | Evidence | Severity | Fix (local) | Test |
|---|---|---|---|---|---|
| C1 | Provisional-building units (6,7,8,10,11) asserted Bendiban address in Apartment JSON-LD (`address` + `containedInPlace`) and in property `containsPlace`, while visible copy flags «à confirmer» | Live `/appartements/centrico-6` LD; `ApartmentView`/`PropertyView` source | **High** (schema honesty) | Omit `address`/`containedInPlace` for `BUILDING_TO_CONFIRM` units; omit them from property `containsPlace`; flag the visible "Situé à…" sentence and card/row property labels (`Sections`) | lane-c: source assertions + local build LD keys for C6 have no address |
| C2 | Disputed postal code 90000 (vs 90060 in records) asserted in JSON-LD (home/property/unit), MapCard display, maps query, llms.txt header | `docs/units/centrico-12/14/15.md`; live HTML contained `90000` | **High** (data honesty) | `postalAddress()` omits `postalCode`; removed from HomeView LD, `fullAddress()`, MapCard; llms.txt flags it as to-confirm | lane-c: `postalAddress` has no postalCode; local crawl 0× `90000` in HTML |
| C3 | Rating snapshot date hardcoded 11/12/2026 for units actually checked 13/12 (6,7,8,10,11,13) — proof note, rating cards, pills, Collection, property/landing aggregates | `lib/seed.ts` `ratingsCheckedAt`; live C6 page | **Medium** (accuracy) | Per-unit date via new `ratingDateLabel`/`ratingCheckedLabel` (i18n) threaded through ApartmentView, Sections, Collection (`ratingsCheckedAt` on UnitCard/CollectionUnit); aggregates read 11–13/12/2026; dict templates use `{date}` | lane-c: date helpers, seed 13/12 set, no hardcoded label; local C6 shows 13/12 only |
| C4 | Meta descriptions duplicated city for provisional units: «à Tanger, Tanger» ×20 (5 units ×4 langs) | Live crawl descriptions | Medium | Place phrase built once (`à {district}, Tanger` vs `à Tanger`) in `apartmentMetadata` | Local C6 desc verified; crawl pattern gone |
| C5 | 50 titles >60 chars (max 81, ES units), brand suffix eats SERP space | Live crawl | Low | `pageMetadata`: absolute titles >65 chars drop ` \| CENTRICO` suffix | lane-c: long/short title cases; local C6 FR 72→61, ES 81→70 |
| C6 | 16 descriptions >160 chars (landings luxe/famille/romantique/centre, home FR/ES, property ES, ES units) | Live crawl | Low | Trimmed landing + home metas to ≤160 all langs; property meta shortened + Bendiban provisional flag added (C1); ES unit descs remain ~163–173 (differentiator-driven, accepted) | lane-c: landing+home meta ≤160 ×4 langs |
| C7 | FR copy errors: «Dix-treize appartements» (home OG + luxe intro); family landing claimed five two-bedrooms (now eight: 1,2,3,4,6,10,13,17) | `dict.ts`, `landings.ts` vs seed | Medium | «Dix-sept»; family meta/intro count 5→8 in FR/EN/AR/ES (featured list of 5 unchanged, `unitsLead` still accurate) | lane-c: no Dix-treize, family meta «huit» |
| C8 | Duplicate LCP preload on unit pages: hero (100vw) + gallery main (780px) both `fetchPriority=high`, same cover, different sizes → double download | Live head of `/appartements/centrico-12`: 2 image preloads | Medium (perf) | Gallery mosaic main no longer `priority` (hero already preloads the cover) | Local crawl: 1 image preload on unit pages |
| C9 | Policy pages (conditions/annulation/confidentialite ×4 = 12) had no `og:image` | Live crawl OG check | Low | `policyMetadata` always sets image + alt | Local `/conditions` og:image present |
| C10 | Landing/contact hero images `alt=""` (decorative wrapper) — no image-SEO signal | Source | Low | Descriptive alt from existing localized strings (wrapper stays `aria-hidden` for AT) | Source |
| C11 | llms.txt stale: "staging noindex until centrico.ma launches", postal code asserted, rating dates undated | Live `/llms.txt` | Medium (GEO) | Launched/indexable note + sitemap line, postal flagged, rating window 2026-12-11→13 | lane-c: llms assertions |
| C12 | Bendiban property meta asserted "13 appartements à Bendiban" unflagged | Live `/proprietes/centrico-2` desc | Medium | Meta adds «(affectation de certaines unités à confirmer)» ×4 langs, length kept ≤160 | Local desc verified (149 chars FR) |

Verified-good (no change): sitemap 124 + hreflang alternates in sitemap;
robots.txt AI-crawler allowlist; reservation noindex strategy; FAQ schema
matches visible FAQs and flags disputed specs (C12 bedrooms/beds, C14/C15
beds, C2 surface, balconies); unit 12/14/15 detail rows show «à confirmer»
for disputed/missing fields (bedrooms/beds/surface/floor/balcony as
applicable) in all languages; ratings visible only with platform source +
count/date, C2 shows none; seed Airbnb/Booking IDs match
`management-links-2026-12-13.md` for all 17 units (now test-locked);
addresses Av. Tarik Ibn Ziad N°64 (Idrissia) / Rue Florencia Lt 74
(Bendiban) consistent across page/schema/llms; local-SEO signals (district
+ Tangier in titles/H1/FAQ, both addresses in footer/contact/schema,
guide + landing internal linking) present.

## Changed files

- `lib/i18n/index.ts` — title-suffix guard, `ratingDateLabel`/`ratingCheckedLabel`
- `lib/seo.ts` — `postalAddress` omits disputed postalCode
- `lib/i18n/dict.ts` — Dix-sept, home meta FR/ES trim, rating templates `{date}`
- `lib/i18n/landings.ts` — meta trims, family count 8, FAQ rating window, Dix-sept
- `components/views/ApartmentView.tsx` — place dedupe, provisional LD omission, located flag, per-unit rating dates
- `components/views/PropertyView.tsx` — containsPlace omission, meta flag/trim, rating window
- `components/views/HomeView.tsx` — LD postalCode removal, Collection rating date pass-through
- `components/views/PolicyView.tsx` — og:image on legal pages
- `components/views/LandingView.tsx`, `components/views/ContactView.tsx` — hero alt
- `components/Sections.tsx` — provisional card flags, per-unit rating dates, MapCard postal removal
- `components/Collection.tsx` — per-unit rating date on cards
- `components/Gallery.tsx` — remove duplicate priority preload
- `components/server-data.tsx` — `ratings_checked_at` on UnitCard, fullAddress postal removal
- `lib/booking.ts` — `ratings_checked_at` added to `UnitRow` type only (no logic)
- `public/llms.txt` — launch status, postal flag, rating window, sitemap line
- `tests/senior-audit-lane-c.ts` (new) + `package.json` `test:lane-c` script

## Tests

- `npm run test:lane-c` — **81 pass, 0 fail** (new)
- `npm run test:es` — 120 pass · `npm run test:seo` — 42 pass ·
  `npm run test:organic` — 25 pass
- `npx tsc --noEmit` — clean
- `npm run build` — succeeds (first attempt hit a stale-cache
  `/_not-found` invariant; clean retry passed, First Load JS shared 103 KB)
- Local production spot-crawl: C6/C12/property-2/conditions/home/family —
  titles/descriptions shortened, 0× `90000`, 1 image preload, C6 LD without
  address, C6 rating date 13/12/2026, og:image everywhere sampled

## Remaining management-confirmation items (not fixable in code)

1. Building assignment of Centrico 6, 7, 8, 10, 11 (provisional Bendiban) —
   schema/cards/meta now flag or omit until confirmed.
2. Official postal code (90000 vs 90060) — omitted from schema/display/llms
   until confirmed; re-add in `postalAddress` + seed once known.
3. Centrico 12 bedrooms/beds (1 vs 2 / 1 vs 3), Centrico 14 beds (2 vs 3),
   Centrico 15 beds (3 vs 2+sofa), Centrico 2 surface (70 vs 45 m²),
   balcony/terrace for 1,2,5,6,7,8,10,11,12,13,14,16,17 — all flagged
   «à confirmer», none asserted in schema/FAQ/meta.
4. Official prices for units shown «selon les dates» (incl. 6,7,8,10,11,13);
   indicative prices C1/C2/C4 remain labelled indicative.
5. Pets policy, cancellation terms, deposit, payment methods beyond
   pay-on-arrival; Centrico 15 Booking checkout 00:00 error (platform-side).
6. GBP verification + Bing Places (local SEO) — owner phone steps, outside
   code; site-side NAP is consistent for both addresses.
7. Post-launch: submit sitemap in Search Console/Bing, watch CrUX; consider
   HTML caching/ISR for TTFB (~0.9 s dynamic) — needs booking-freshness
   decision from the platform lane, not done here.
