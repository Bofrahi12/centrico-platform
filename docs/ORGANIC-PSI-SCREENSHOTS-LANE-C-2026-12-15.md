# Centrico lane C — organic + PSI + screenshots (2026-12-15, read-only)

Scope: staging https://centrico-staging.onrender.com (28 FR pages fetched,
all 200), prod https://centrico.ma read-only headers only, repo
~/workspace/centrico-platform (code/data read). No code/price edits, no push.
Note: repo files were being modified concurrently by other lanes during the
audit (e.g. lib/i18n/guide-compare.ts, components/views/ApartmentView.tsx
mtime 2026-12-15 01:11), so repo ≠ staging for some copy — re-verify at deploy.

## 1. PSI — blocked honestly, local Lighthouse fallback (NOT PSI)

- PageSpeed Insights API (unauthenticated, staging home, mobile):
  HTTP 429 after ~154 s — "Quota exceeded for quota metric 'Queries' …
  limit 'Queries per day' … quota_limit_value: 0", RESOURCE_EXHAUSTED.
  No API key available in scope; not retried (429 = hard stop).
  => No PSI mobile/desktop medians exist from this lane. Anyone quoting
  PSI numbers must run PSI with a key or on a phone.
- Fallback: local Lighthouse 13.8.0 (npx cache) via proxy-bridge
  127.0.0.1:18080 + Playwright Chromium 1243, staging home, x3 each.
  Per AGENTS.md these are proxy/shared-CPU distorted — relative only,
  CLS most trustworthy. Medians:
  - Mobile (44/47/51): perf 47, a11y 100, best-practices 100, SEO 58;
    FCP 3.28 s, LCP 3.28 s, TBT 7,127 ms (distorted), CLS 0.005,
    SI 11.69 s, TTI 12.56 s.
  - Desktop preset (75/75/80): perf 75, a11y 100, BP 100, SEO 58;
    FCP 1.77 s, LCP 1.77 s, TBT 122 ms, CLS 0.003, SI 3.58 s.
  - SEO 58 is explained by staging itself: is-crawlable fails on
    `x-robots-tag: noindex, nofollow` (correct for staging).
    meta-description also flagged 0 by LH although exactly one meta
    description is present in the HTML — unexplained LH/proxy artifact,
    do not "fix" blindly.
  - Real signals: root document 780 ms (mobile run1) / 1,150 ms
    (desktop run1); render-blocking CSS est. 1,510 ms (two CSS files
    27.1 KiB + 4.8 KiB); image-delivery est. saving 161 KiB mobile;
    unused JS 21 KiB, unused CSS 15 KiB; label-content-name-mismatch
    on header brand link (a11y category still 100).
  - LCP element = hero text paragraph, element render delay dominant
    in local run — consistent with hero animation delay, verify on PSI.

## 2. Screenshots (before)

docs/final-optimization-screenshots/ (CDP headless Chromium via
proxy-bridge, 12 s wait, staging):
- before-home-mobile.png 390x844 (261,501 B) — visually verified.
- before-home-desktop.png 1440x900 (1,154,939 B)
- before-unit-centrico-3-mobile.png 390x844 (341,734 B)
- before-unit-centrico-3-desktop.png 1440x900 (1,120,720 B) — verified.
Observation: mobile home hero rating pills are clipped at the fold and
partly covered by the Assistant pill; unit hero (C3 desktop) clean,
rating pills + breadcrumb legible.

## 3. The 17 apartment pages — unique content audit

Strengths (verified in code + staging HTML):
- All 17 titles unique (55–65 chars), all 17 meta descriptions unique
  (126–151 chars), one primary keyword per unit in lib/seo-keywords.ts
  derived from documented traits; disputed specs/balconies excluded.
- Per-unit editorial in lib/editorial.ts for all 17: character
  (39–85 FR chars, all unique), story (181–325 FR chars, all unique),
  bestFor (duplicates only by design: "Familles et groupes jusqu'à 5"
  and "Couples et séjours à trois" repeat across same-profile units).
- 147 real photos wired (8–12/unit, lib/seed.ts UNIT_PHOTO_FILES),
  room-classified (PHOTO_ROOMS), room-chapter tour + immersive tour;
  missing rooms get no chapter (honest gaps).
- Visible words/page 1,343–1,481 (median 1,373) incl. chrome/FAQ/
  booking panel — but the genuinely unique prose is thin: story
  ~35–55 words + character + specs/ratings/FAQ (templated, unit
  values swapped). Template duplication is the main organic risk:
  pages are differentiated, not deep. Do not add invented prose;
  deepen only from documented facts (photo-by-photo captions,
  floor/stairs, work corner, patio, twin beds…).
- Schema: Apartment + BreadcrumbList + FAQPage per unit; no ratings/
  prices/geo in markup; provisional-building units (6/7/8/10/11)
  correctly omit address/containedInPlace. Property pages:
  LodgingBusiness + Breadcrumb + FAQ. Home: Organization + WebSite +
  LodgingBusiness + FAQ. Guide: Article. All JSON-LD parsed clean.
- Canonical + hreflang (fr/ar/en/es + x-default) point to centrico.ma
  even on staging; staging serves X-Robots-Tag noindex,nofollow;
  sitemap.xml = 124 URLs (31 paths x 4 langs), no fabricated
  lastModified; robots.txt allows AI crawlers, disallows /admin,/api/;
  llms.txt present and honest (provisional building, postal-code TBC).

Defects found:
1. H1 weak/duplicated: C5–C17 H1 is bare "Centrico N"; C1 and C2 share
   "— Confort & Luxe au Centre"; C3 "— Idrissia", C4 "— Terrasse".
   Title carries the keyword, H1 does not. Recommend H1 =
   name + differentiator (same source as meta, no new claims).
2. Meta copy bugs: C13 description "…à Bendiban à Bendiban, Tanger"
   (differentiator already ends "à Bendiban", place appended again —
   still in repo lib/seo-keywords.ts:356); C6/C12 repeat capacity
   ("pour cinq voyageurs … jusqu'à 5 voyageurs").
3. Staging guide-compare meta still says "Bendiban (7 appartements)"
   while repo now says 13 (5 à confirmer) — staging behind repo or
   concurrent edit; confirm which ships.
4. Photo alt in DB seed is generic ("<name> — photo réelle de
   l'appartement" for every photo); room captions exist in UI/OG alt
   but gallery alt should use roomCaption per photo.
5. bestFor duplicates (above) + room-chapter lines are one templated
   sentence per room type with {name} swapped — acceptable, but they
   add near-duplicate text on every unit; keep short.

## 4. Missing Tangier content (gaps, no invented facts)

Existing: /guide-tanger (~608 visible words: médina/kasbah, corniche,
Cap Spartel/Hercules, choosing an apartment, transport — no prices/
hours, correctly), /guide-idrissia-bendiban (~634 words), 4 segment
landings (luxe/famille/romantique/centre, ~968–1,066 words each,
4–5 featured units each), /a-propos, /contact. All x4 languages.
Gaps worth adding (only with verifiable/management-supplied facts):
- Arrival logistics per building: airport / Al Boraq station / port
  routes, parking reality (street, free), check-in 14:00–23:00 —
  distance chips exist (airport ~11 km, beach ~2.5 km, "approximatif")
  but no page explains arrival; high-intent local queries.
- Neighbourhood pages Idrissia and Bendiban separately (the compare
  guide covers both thinly); each links its units. No invented
  cafés/shops — management to supply real nearby POIs or keep generic.
- Practical stay content: family stays (beds/twin rooms), work stays
  (C2 desk corner — only if wifi speed verified), long-stay/monthly
  (only if management offers it), Ramadan/seasonality — all gated on
  management facts, none assumed here.
- FAQ expansion from real guest questions (WhatsApp/Booking/Airbnb
  messages management already receives) instead of templated FAQs.
- FR/AR local intent: Darija/Arabic queries for furnished apartments
  in Tangier — AR pages exist; check AR titles carry the same
  differentiators (spot-check before adding pages).
Cannibalization watch: /appartements-centre-tanger vs home vs
proprietes pages all target "appartement meublé Tanger" variants;
keep PAGE_KEYWORDS one-primary-per-page discipline when adding content.

## 5. Internal linking — measured skew, recommendations

Indegree from the 28 audited FR pages (nav/footer give every static
page 28): C5 = 22, C6/C7/C8 = 16 each, C4 = 11, C1 = 10,
C2/C3/C9/C17 = 8, C16 = 7, C12 = 5, C10/C11/C13/C14/C15 = 4 each.
Cause: related rail = same-property first in listUnits() order,
slice(0,4) (ApartmentView) — every Bendiban unit from C10 on links
back to C5–C8, so C10–C15 are near-orphans outside home/property/
sitemap. Landings feature only C1–C5/C12/C16/C17.
Recommendations (no code changed here):
1. Rotate related rail deterministically by unit index (e.g. next 4
   same-building units cyclically) so indegree evens out; keep
   same-building relevance, add 1 cross-building "other address" link.
2. Contextual in-copy links: unit story -> its landing (famille/
   romantique/luxe as documented), guide-tanger -> 2–3 named units
   per section, compare guide -> each building's units by capacity.
3. Anchor text = differentiator ("appartement avec terrasse à
   Idrissia"), not bare "Centrico N", in rails/landings.
4. Breadcrumb already correct; add "all 17 apartments" index section
   link from property pages if not present in body copy.

## 6. Local SEO plan (no invented NAP/reviews/backlinks)

Builds on docs/GBP-LOCAL-SEO-PLAN-2026-12-12.md (plan only, manager
access pending) — still valid; priorities:
1. Resolve blockers first: postal code (90000 site vs 90060 records),
   building assignment 6/7/8/10/11, GBP ownership/manager access.
   Until then no GBP edits, no citation submissions with guessed NAP.
2. Two GBP listings (one per physical address) linking to
   /proprietes/centrico-1|2 with UTM; categories/attributes only as
   verified (no parking/pool/breakfast claims); hours = check-in/
   check-out wording, no invented reception hours.
3. NAP consistency audit across site schema, GBP, Instagram,
   Booking/Airbnb (management-side), Bing Places, Apple Maps —
   same name/address/phone format everywhere; fix at source.
4. Reviews: neutral post-stay ask to every guest (existing queued
   WhatsApp flow), no incentives/gating/fakes; reply in guest's
   language; never copy Booking/Airbnb ratings into GBP or schema.
5. Photos/posts: real per-building photos only, weekly unit
   spotlight reusing guide/landing content; seed Q&A from site FAQs.
6. Backlinks: earn only — Tangier tourism/local directories that are
   real, partner mentions (pharmacies, transport, venues management
   actually works with), press/guide inclusion pitches. No bought
   links, no PBN, no invented partnerships.
7. Measure: GBP calls/directions/website clicks + Search Console
   queries per landing/unit vs confirmed direct bookings; submit
   sitemap in GSC/Bing once, monitor indexation of 124 URLs and
   hreflang errors; PSI with API key (or phone) for real medians.

## 7. Not done / blockers
- PSI medians: quota-blocked (429, limit 0/day unauthenticated).
- No code, price, or copy edits; nothing pushed; prod untouched.
- Local Lighthouse numbers are lab/proxy-distorted, not PSI/CrUX.
