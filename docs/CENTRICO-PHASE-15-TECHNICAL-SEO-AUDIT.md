# CENTRICO Phase 15 — Technical SEO Audit (Lane A)

Date: 2026-12-17 (crawl from ~02:00 UTC) · Read-only: production
https://centrico.ma and staging https://centrico-staging.onrender.com were
fetched, never modified. No code change, deploy, external edit or spend
was made or is authorised by this document. Published prices, titles and
H1s are preserved. Companion:
`docs/CENTRICO-PHASE-15-GOOGLE-RANKING-EVIDENCE.md`.

## 1. Method and limits

- Full sitemap crawl: every URL in `https://centrico.ma/sitemap.xml`
  fetched once with a plain HTTP client (server-rendered HTML, no JS
  execution), parsed for status, title, meta description, robots meta,
  canonical, hreflang alternates, H1, `<html lang/dir>`, Open Graph
  locale, JSON-LD (parsed, types inventoried), internal anchors, visible
  text length, image alt attributes, response size and fetch time.
  Plus probes: robots.txt, llms.txt, 404s (FR + AR), `/admin`,
  `/reservation` × languages, http→https, www→apex, trailing-slash,
  uppercase path, staging home/robots/headers, and repeat curl timings
  on 6 priority URLs.
- Code read (read-only) for the parts a crawl cannot see: `app/layout.tsx`,
  `app/robots.ts`, `app/sitemap.ts`, `app/not-found.tsx`, `middleware.ts`,
  `lib/i18n/index.ts`, `lib/maps-profiles.ts`, `lib/seo.ts`.
- Limits: fetches went through this workspace's egress proxy, so absolute
  timings are distorted (extra hop, shared CPU) — usable for relative
  comparison and header/size facts, **not** as PageSpeed/Lighthouse
  scores and not as field Core Web Vitals. No PageSpeed run was performed
  in this lane and none is claimed; the owner's mobile 100/100/100/100
  observation is recorded in the companion evidence doc. Google index
  status cannot be proven from outside GSC — this audit verifies
  *indexability signals*; actual indexed counts are a Dec 19 GSC check.
  JS-rendered state (assistant, booking form interaction) was not
  exercised; §3.9 covers what raw HTML proves about content rendering.

## 2. Verdict in one paragraph

Technically the site is clean: 124/124 sitemap URLs return 200 with
unique titles and descriptions, exactly one H1 each, self-referencing
canonicals, complete reciprocal hreflang, valid JSON-LD on every page,
correct lang/dir per language including Arabic RTL, a correct localized
404, and no orphan pages. There is **no verified technical defect
blocking indexation or ranking** in this crawl. What remains is
authority/indexing time (especially Arabic), internal-link weight on a
few unit pages, and server response time worth measuring properly before
touching. Every recommendation in §4 is therefore an optimisation with
an owner-approval gate, not a repair — except none. Do not let anyone
sell a "technical fix" for rankings on the back of this audit.

## 3. Findings (evidence)

### 3.1 Robots and sitemap

- `https://centrico.ma/robots.txt` (200): `User-Agent: *` allows `/`,
  disallows `/admin` and `/api/`; the same rules are repeated explicitly
  for GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot,
  PerplexityBot, Google-Extended, Bingbot, Applebot-Extended (GEO/AEO
  allowlist). `Sitemap: https://centrico.ma/sitemap.xml` and `Host:`
  declared. Source: `app/robots.ts`. Confirmation pages are deliberately
  *not* disallowed so crawlers can read their `noindex` — correct.
- `https://centrico.ma/sitemap.xml` (200, 75,372 bytes): **124 URLs** =
  31 paths × 4 languages (FR unprefixed 31, `/ar` 31, `/en` 31, `/es` 31;
  12 static + 2 properties + 17 units, per `app/sitemap.ts`). Every entry
  carries the full hreflang set (fr/ar/en/es/x-default). No `lastmod` —
  deliberate in code (per-page content dates are not tracked; a fabricated
  "now" would be a false freshness signal). `priority`/`changefreq` are
  present and ignored by Google; harmless.
- `/reservation` (×4 languages) is intentionally **not** in the sitemap
  and serves `noindex, follow` with self-canonical;
  `/reservation/confirmation` serves `noindex, nofollow`. Verified live.
  This is a deliberate conversion-page exclusion, not an omission —
  changing it is an owner decision (R5), not a fix.
- `/admin` returns 200 with `noindex, nofollow` meta and is disallowed in
  robots. Trade-off noted in R6: a disallowed URL's `noindex` is never
  read, so if an external link ever pointed at `/admin`, Google could
  index the bare URL. Low risk today; standard practice either way.

### 3.2 Status codes, redirects, canonical host

- **124/124 sitemap URLs: HTTP 200, zero redirects** (final URL = sitemap
  URL for every entry). No redirect chains inside the sitemap.
- `http://centrico.ma/` → 301 → `https://centrico.ma/`;
  `https://www.centrico.ma/` and `/ar` → 301 → apex, path preserved
  (middleware also enforces www→apex 308 in code; observed 301 at the
  edge — either is fine, single hop). `/ar/` → 308 → `/ar`.
  Uppercase path `/APPARTEMENTS-LUXE-TANGER` → 404 (correct; no
  case-insensitive duplicate).
- Security/transport headers on HTML: HSTS `max-age=31536000;
  includeSubDomains`, CSP (self + GTM/GA + Maps frames), `nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`,
  `Permissions-Policy` denying camera/mic/geolocation/payment/usb,
  Brotli content-encoding. Static assets
  (`/_next/static/css/…`) serve `Cache-Control: public,
  max-age=31536000, immutable`. HTML serves `Cache-Control: private,
  no-cache, no-store` on every page — see §3.10/R3.

### 3.3 Titles, descriptions, H1s — duplicates and lengths

- Titles: present on 124/124, **0 duplicates**, length 23–70 chars.
  Only one title exceeds 65 chars:
  `https://centrico.ma/es/appartements/centrico-6` (70 chars,
  "Centrico 6 — Apartamento amueblado de 2 dormitorios 5 huéspedes
  Tánger") — truncation risk in SERP, cosmetic (R4).
- Meta descriptions: present on 124/124, **0 duplicates**, length
  85–186 chars, none under 70. Three exceed 170, all homepages:
  `https://centrico.ma` (175), `https://centrico.ma/en` (171),
  `https://centrico.ma/es` (186). Possible SERP truncation of the tail;
  the FR homepage description is part of a currently-winning result, so
  this is explicitly *not* a safe auto-fix (R4).
- H1: exactly **1 per page on 124/124**. Only duplicated H1 text:
  "CENTRICO 1 — Idrissia" ×3 and "CENTRICO 2 — Bendiban" ×3 (FR/EN/ES
  building pages share the proper noun; AR differs). Titles differ per
  language, so this is not a duplicate-content signal. Homepage H1s
  preserved as live: FR "Appartements meublés à Tanger", AR
  "شقق مفروشة في طنجة", EN "Furnished apartments in Tangier", ES
  "Apartamentos amueblados en Tánger".

### 3.4 Canonical and hreflang

- Canonical present on 124/124, **self-referencing on 124/124**, zero
  mismatches against sitemap URLs.
- Hreflang in HTML head: complete set (fr, ar, en, es, x-default→FR) on
  124/124; every alternate target exists in the sitemap (0 dangling);
  sitemap hreflang and head hreflang agree. Reciprocity holds by
  construction (same generator, `lib/i18n` `languageAlternates`) and by
  this crawl. No hreflang errors found.
- `og:locale` matches language on all pages (fr_MA/ar_MA/en_US/es_ES).

### 3.5 Indexability — priority and Arabic URLs

All 124 sitemap URLs serve `robots: index, follow`, self-canonical,
200, and are internally linked (§3.7). Priority Arabic URLs verified
individually in the crawl (200, `index, follow`, self-canonical, full
hreflang, `lang="ar-MA" dir="rtl"`):

- `https://centrico.ma/ar` — title "شقق مفروشة في طنجة للكراء باليوم |
  CENTRICO", H1 "شقق مفروشة في طنجة", ~14,276 chars visible text.
- `https://centrico.ma/ar/appartements-luxe-tanger`,
  `/ar/appartements-famille-tanger`, `/ar/sejour-romantique-tanger`,
  `/ar/appartements-centre-tanger`, `/ar/guide-tanger`,
  `/ar/guide-idrissia-bendiban`, `/ar/proprietes/centrico-1`,
  `/ar/proprietes/centrico-2`, and all 17 `/ar/appartements/centrico-N`.

Nothing in robots, meta, canonical, hreflang or status blocks Arabic
indexation. If Arabic pages are absent from Google results, the cause
is indexing/authority time and demand signals, not a technical block —
to be confirmed with GSC Indexing report on Dec 19 (evidence doc §5.2
step 8), which is the only source that can prove indexed counts.
Median visible text per page by language: FR ~7,631 chars, ES ~7,570,
EN ~6,953, AR ~5,965. Arabic pages run ~74–81% of their FR counterparts'
character count on sampled pairs (home 0.79, luxe 0.77, famille 0.78,
romantique 0.76, guide-idrissia-bendiban 0.74, proprietes/centrico-2
0.81). Arabic script is denser per word, so character ratio alone does
not prove thinner content — flagged as a content-review question for
the Arabic lane (R2), not a technical defect. Thinnest pages overall
are legal/policy pages (e.g. `/ar/annulation` ~2,036 chars) — expected.

### 3.6 Structured data (JSON-LD)

- **452 JSON-LD blocks across 124 pages, 0 parse errors, 0 pages
  without JSON-LD.**
- Type inventory (occurrences): Question/Answer 548 each, ListItem 384,
  Apartment 128, Offer 128, BreadcrumbList 120, QuantitativeValue 108,
  FAQPage 96, WebPage 84, LodgingBusiness 80, PostalAddress 80,
  ContactPoint 72, UnitPriceSpecification 68,
  LocationFeatureSpecification 48, Organization 44, City 36,
  GeoCoordinates 16, ItemList 16, Article 8, ImageObject 8, WebSite 4,
  ContactPage 4, AboutPage 4.
- Spot-verified consistency: `https://centrico.ma/appartements/centrico-12`
  Apartment/Offer carries price 658 MAD, `UnitPriceSpecification`
  658 MAD/night, occupancy max 3, `petsAllowed: false` — matching the
  published price and the AI Overview citation recorded in the evidence
  doc. Prices in schema are the published prices; this audit changed none.
- No `aggregateRating` anywhere (deliberate sourced-ratings policy in
  `lib/maps-profiles.ts`: Maps ratings stay on Maps). Correct — do not
  add ratings schema without a sourced, on-page review set.
- FAQPage on 96 pages: Google restricts FAQ rich results mainly to
  government/health sites since 2023, so expect no FAQ rich result;
  the markup still documents Q&A for AI answer engines. Keep; claim
  nothing for it (R7 is a no-action note).
- Maps linking is website-side only (`hasMap`/`sameAs` + visible links,
  `lib/maps-profiles.ts`): profiles are management-owned, never claimed
  or edited from here. The Centrico 2 profile displays "Lt 54" while
  the site publishes Rue Florencia **Lt 74** — unresolved discrepancy,
  preserved as-is, management's to confirm. C10/C11 building assignment
  remains unproven and is not asserted in schema or copy checked here.

### 3.7 Internal links and 404 behaviour

- Internal anchor graph from the 124 crawled pages: 128 unique internal
  URLs linked; the only linked URLs outside the sitemap are the 4
  `/reservation` pages (intentional, §3.1), each linked 169 times,
  all 200. **0 sitemap URLs with zero internal inlinks — no orphans.**
  No internal link to a 404 was found in the crawl.
- Inlink weight is uneven across unit pages (same pattern in FR and AR):
  lowest are Centrico 10 and Centrico 11 (15 inlinks each), then
  Centrico 7 (16), Centrico 8 and 13 (17), Centrico 6 (19); highest
  Centrico 4 (34), Centrico 1 (32), Centrico 17 (31). C10/C11's low
  weight is consistent with their unproven building assignment keeping
  them out of building-page lists. This is the one concrete,
  low-risk improvement candidate (R1).
- 404: `https://centrico.ma/page-inexistante-phase15-test` → 404,
  branded FR title "Page introuvable | CENTRICO", `noindex, follow`;
  AR equivalent → 404, Arabic title/body. Source `app/not-found.tsx`.
  Correct status (no soft-404), localized, recovery links present.

### 3.8 Mobile and RTL (code + raw HTML)

- Viewport meta present (`width=device-width, initial-scale=1`).
- `<html lang dir>` server-rendered per language from middleware header:
  fr-MA/ltr, ar-MA/**rtl**, en/ltr, es-ES/ltr — verified on all 124
  pages (`app/layout.tsx:109-110`, `lib/i18n/index.ts` `dirOf`/`htmlLang`).
- Arabic typeface IBM Plex Sans Arabic self-hosted via next/font,
  `display: swap`, `preload: false` so FR/EN/ES pages don't download it;
  only 2 font preloads in homepage HTML. Images use responsive
  `srcSet` (480/828/1280/1600w WebP) with `sizes`; decorative duplicate
  images carry `alt="" aria-hidden="true"` (sampled: all 14 empty-alt
  images on `/appartements/centrico-2` are aria-hidden duplicates —
  correct practice, not missing alt text). Content images carry
  descriptive alt text.
- Not verified in this lane: visual RTL layout, tap targets, CLS on a
  real device. Owner phone verdict remains final for anything visual.

### 3.9 JS dependence of content

Content is server-rendered: raw HTML (no JS executed) contains full
visible text — homepages ~14,276 (AR) to ~18,336 (ES) chars, median
page ~6–7.6k chars by language — including Arabic text, prices, FAQ
Q&A and JSON-LD. A crawler that never runs JS still sees the content
that ranks. JS is needed for interaction (assistant, booking form,
filters), not for indexable content. No JS-rendering SEO risk found.

### 3.10 Performance — independent re-test (curl only, no PageSpeed claim)

Repeat curl (Brotli, through egress proxy — relative values only):

| URL | Status | TTFB | Total | HTML (compressed) |
|---|---|---|---|---|
| `https://centrico.ma/` | 200 | 1.93s | 2.29s | 51,351 B |
| `https://centrico.ma/ar` | 200 | 1.32s | 1.51s | 55,221 B |
| `https://centrico.ma/en` | 200 | 0.80s | 1.00s | 48,983 B |
| `https://centrico.ma/es` | 200 | 1.09s | 1.24s | 50,937 B |
| `https://centrico.ma/appartements-luxe-tanger` | 200 | 0.88s | 0.95s | 25,778 B |
| `https://centrico.ma/sejour-romantique-tanger` | 200 | 1.11s | 1.22s | 25,447 B |

Full crawl: median page fetch ~1.24s, slowest
`https://centrico.ma/proprietes/centrico-1` 3.74s and
`/appartements-famille-tanger` 3.29s (single samples, proxy-distorted).
Uncompressed homepage HTML is 229–251 KB (Next.js RSC payload included),
~49–55 KB Brotli. HTML is `private, no-store` (§3.2), so every visit
and every crawl is an origin render — no CDN HTML cache absorbs it.
Static assets are immutable-cached and fonts are swap/non-blocking,
which is consistent with the owner's lab 100s; but TTFB in this range,
if it held from a Moroccan mobile network, would be the first thing to
investigate for field LCP. **This lane cannot settle that** — proxy
timings neither confirm nor refute the owner's PageSpeed observation.
R3 defines the measurement that can.

### 3.11 Staging

`https://centrico-staging.onrender.com/`: first request timed out at
30s (cold start / sleeping service behaviour), subsequent requests 200.
Headers include `X-Robots-Tag: noindex, nofollow` (middleware stamps it
on every non-centrico.ma host) and the same `private, no-store` HTML
cache policy. Staging robots.txt is the production file (allow `/`,
sitemap pointing at centrico.ma) — safe because the noindex header, not
robots, is what keeps staging out of the index, and canonicals point to
production. No staging indexation leak found. The cold-start timeout is
an operational note for whoever tests staging (first hit may need a
retry), not an SEO defect — production is on centrico.ma, and Render
build limits noted in prior phases are outside this lane.

### 3.12 llms.txt

`https://centrico.ma/llms.txt` → 200, 7,862 bytes, served dynamically
(middleware rewrite to `/api/llms`) so approved-terms changes reflect
without redeploy. Content states the direct-booking model (manual
confirmation, pay on arrival, no online prepayment), both buildings,
unit list, languages and sitemap. It publishes Lt 74 for Bendiban
(site address; Lt 54/74 discrepancy unresolved, §3.6) and does not
assert building assignment for units without verified evidence.

## 4. Recommendations

Each item: evidence / current state / exact URL or file / proposed
change / expected benefit / risk / validation / owner approval.
**Nothing below is approved by this document.** Production publish of
any item needs the owner's explicit gate after staging evidence.

### R1 — Internal-link weight for C10/C11 (and C7/C8/C13) — verified safe staging candidate

- Evidence: §3.7 inlink counts — C10/C11 15 inlinks vs C4 34, C1 32,
  identical pattern in FR and AR; 0 orphans, so this is weight, not
  discoverability.
- Current: unit pages linked mainly from collection/building contexts;
  C10/C11 excluded from building lists because their building assignment
  is unproven (must stay unasserted).
- Exact URLs: targets `https://centrico.ma/appartements/centrico-10`,
  `/appartements/centrico-11` (+ `/ar/…`, `/en/…`, `/es/…` equivalents,
  and secondarily centrico-7/8/13). Sources: existing landings/guides
  per language — `/appartements-famille-tanger`,
  `/appartements-centre-tanger`, `/guide-idrissia-bendiban`,
  `/guide-tanger` and their `/ar`, `/en`, `/es` versions.
- Proposed change (staging first): add 2–3 contextual in-content links
  per source page to the low-inlink units with descriptive anchors
  (unit name + verified attribute only — capacity/price as published;
  **no building claim for C10/C11**), mirrored in all 4 languages.
  No title/H1/price change, no new page.
- Benefit: more crawl/authority flow to the weakest unit pages;
  supports Arabic unit pages equally.
- Risk: low. Anchor text must not invent attributes (beds/balcony/
  building) — use only already-published facts.
- Validation: re-crawl staging sitemap set; inlink counts for
  C10/C11 ≥ ~22 in each language; 124/124 still 200, canonical/hreflang
  unchanged; owner phone check of one FR + one AR source page.
- Owner approval: **required** before staging implementation is
  promoted; staging build itself only on owner instruction.

### R2 — Arabic content-depth review (content lane, not technical)

- Evidence: §3.5 — AR median text ~5,965 chars vs FR ~7,631; sampled
  AR/FR ratios 0.74–0.81; Arabic absent in 2026-12-17 SERP samples
  while FR wins (evidence doc §2.1).
- Current: Arabic pages are technically indexable (§3.5); whether they
  are content-thinner or just script-denser is unproven.
- Exact URLs: `/ar`, `/ar/appartements-luxe-tanger`,
  `/ar/appartements-famille-tanger`, `/ar/sejour-romantique-tanger`,
  `/ar/guide-idrissia-bendiban`, `/ar/proprietes/centrico-1`,
  `/ar/proprietes/centrico-2`.
- Proposed change: Arabic-speaking review comparing AR vs FR section by
  section (FAQ count, price-per-night proof, pay-on-arrival wording,
  internal anchors in Arabic); fill only verified gaps on existing
  pages. No new Arabic pages, no machine-translated filler.
- Benefit: addresses the largest visibility gap at its likely layer
  (content/authority), not a technical layer that already passes.
- Risk: medium if copy invents facts — same fact cap as FR (prices
  exact, C10/C11 building unasserted, Lt 54/74 unresolved).
- Validation: Dec 19 + weekly GSC Arabic query impressions (evidence
  doc §5.2); phone re-check of Arabic priority queries.
- Owner approval: **required** for any copy change; review itself is
  docs-only.

### R3 — Measure real TTFB/field CWV before any caching change

- Evidence: §3.10 — proxy TTFB 0.80–1.93s on priority URLs, HTML
  `private, no-store` on 124/124 pages, homepage HTML 229–251 KB raw.
  Owner lab PageSpeed mobile 100/100/100/100 (evidence doc §2.2).
- Current: every HTML request is an origin render; no CDN HTML cache.
  This protects price/availability/settings freshness (admin-driven
  values render server-side) at a possible TTFB cost.
- Exact URLs/files: `https://centrico.ma/`, `/ar`, `/proprietes/centrico-1`
  (slowest sampled); code surface would be `next.config.mjs` headers /
  page cache settings — **not** to be touched on proxy timings.
- Proposed change: none yet. First measure properly: PageSpeed
  Insights on the exact URLs (median of 3, mobile), GSC Core Web
  Vitals field report on Dec 19, and origin timing from a non-proxy
  vantage if available. Only if field/lab data shows a TTFB problem,
  design a staging experiment (e.g. short `s-maxage` + stale-while-
  revalidate on static landings only, never on price/booking surfaces)
  with price-freshness tests.
- Benefit: avoids "optimising" against distorted numbers; protects
  published-price correctness, which outranks TTFB speculation.
- Risk of acting without measurement: stale prices/terms served from
  cache — a trust and revenue risk, not just SEO.
- Validation: PSI median-of-3 + GSC field data recorded with dates;
  any later cache change validated by price-change propagation test
  on staging.
- Owner approval: measurement is read-only; **any cache/header change
  requires owner approval** and staging evidence first.

### R4 — SERP truncation cosmetics (titles/descriptions) — optional, gated

- Evidence: §3.3 — ES C6 title 70 chars; homepage descriptions
  FR 175 / EN 171 / ES 186 chars.
- Current: 0 duplicate titles/descriptions; homepage FR result is
  currently winning phone queries (evidence doc §2).
- Exact URLs: `https://centrico.ma/es/appartements/centrico-6`;
  descriptions on `/`, `/en`, `/es`.
- Proposed change: none recommended now. If the owner ever wants it,
  trim ES C6 title and EN/ES homepage descriptions on staging first;
  leave FR homepage title/H1/description untouched while it wins.
- Benefit: marginal SERP display completeness.
- Risk: CTR change on winning pages; title/H1 preservation rule.
- Validation: GSC CTR per page before/after over ≥28 days — at current
  volume, likely "not measurable", which is itself the answer.
- Owner approval: **required**; default is do nothing.

### R5 — `/reservation` indexation — deliberate exclusion, owner decision only

- Evidence: §3.1 — 4 reservation pages `noindex, follow`, not in
  sitemap, linked 169× each, all 200.
- Current: conversion pages excluded from index by design; landings
  and homepages carry the ranking intent.
- Exact URLs: `https://centrico.ma/reservation` + `/ar/reservation`,
  `/en/reservation`, `/es/reservation`.
- Proposed change: none. Recorded so nobody "fixes" it by accident.
  Indexing them would add 4 thin transactional pages competing with
  landings; keeping noindex is defensible and current.
- Benefit/risk: status quo benefit is focus; risk of change is
  cannibalisation and thin-page signals.
- Validation: Dec 19 GSC — if reservation-intent queries show demand
  landing nowhere, revisit with data.
- Owner approval: **required** for any change; none proposed.

### R6 — `/admin` robots trade-off — accepted, monitor only

- Evidence: §3.1 — `/admin` disallowed in robots and serves
  `noindex, nofollow`; crawlers obeying robots never read the noindex.
- Current: standard setup; no external links to `/admin` known.
- Exact URL/file: `https://centrico.ma/admin`, `app/robots.ts`.
- Proposed change: none. Alternative (allow crawl so noindex is read)
  exposes admin surface to crawlers; current choice is the safer one.
- Benefit/risk: status quo; residual risk is bare-URL indexation only
  if someone links to `/admin` publicly.
- Validation: Dec 19 GSC Indexing report — check no `/admin` or
  `/api/` URLs indexed; if any appear, escalate then.
- Owner approval: **required** for any robots change; none proposed.

### R7 — FAQ schema expectations — no action

- Evidence: §3.6 — FAQPage on 96 pages, valid JSON-LD, 0 parse errors.
- Current: markup documents real Q&A; Google FAQ rich results are
  restricted (gov/health) since 2023.
- Proposed change: none. Keep markup for AI answer engines; never
  promise FAQ rich results to management.
- Owner approval: n/a (no change). Removing or expanding schema would
  need owner approval.

## 5. What was NOT found (checked, clean)

No 4xx/5xx in sitemap, no redirect chains, no duplicate titles or
descriptions, no missing/multiple H1s, no canonical mismatches, no
hreflang gaps or dangling alternates, no JSON-LD parse errors, no
noindex on any sitemap URL, no orphan pages, no internal links to
404s, no soft-404, no staging indexation leak, no JS-only content,
no missing viewport, no wrong lang/dir on any of the 124 pages,
no aggregateRating fabrication, no price mismatch in sampled schema
(C12 658 MAD). Secrets scan of both Phase 15 docs: see §6.

## 6. Secrets scan and preservation statement

Both Phase 15 documents were scanned after writing for credential
patterns (environment values, API keys/tokens, private keys, proxy
credentials) — no secrets are included; public site URLs, published
prices and the public Maps profile discrepancy are the only
identifiers named. Preserved untouched: all published prices, titles,
H1s; Lt 54/74 unresolved; C10/C11 building unproven and unasserted;
management GBP profiles never claimed or edited. Production and
staging were read only; the only files written by this lane are the
two Phase 15 documents named in the header.
