# CENTRICO Phase 15 — Test Report (2026-12-17)

## Code tests (local staging codebase, after R1 Arabic anchor change)

| Check | Result |
|---|---|
| `npx tsc --noEmit` | PASS (clean) |
| `npx tsx tests/phase15-2026-12-17.ts` | **18/18 PASS** — AR Idrissia/Bendiban anchors present, inside `!BUILDING_TO_CONFIRM` gate (C10/C11 excluded), non-AR anchor unchanged, href unchanged, AR home title preserved, Lt 74 + cancellation-pending in llms, all 10 distinct prices present |
| `npm run test:seo` | **42 passed, 0 failed** |
| `npm run build` | PASS (Next.js build complete, all routes) |

## Live read-only verification

| Check | Result |
|---|---|
| Production crawl, all 124 sitemap URLs | 124/124 HTTP 200, 0 redirects, 0 duplicate titles/descriptions, 1 H1/page, self-canonical 124/124, reciprocal hreflang fr/ar/en/es/x-default, 452 JSON-LD blocks 0 parse errors, 0 orphans, no internal 404 links |
| Arabic priority URLs | index,follow, ar-MA, dir=rtl, self-canonical — no technical block |
| robots.txt | AI crawlers allowed; only /admin + /api/ disallowed |
| llms.txt | 200, matches public/llms.txt |
| Staging | X-Robots-Tag noindex verified; cold-start timeout then 200 |
| Production untouched by R1 | `centrico.ma/ar/appartements/centrico-3` contains 0 matches of new anchor; `/ar` 200 |
| Performance | Owner PageSpeed mobile 100/100/100/100 recorded as owner observation only; independent curl TTFB 0.80–1.93s via egress proxy (distorted) — no PageSpeed claim made |
| Keyword CSV | 31 rows (AR10/FR11/EN5/ES5), all cells non-empty, evidence split owner_phone 1 / gsc 1 / tool_sample 21 / seed_unvalidated 8 |
| Secrets scan | All 9 Phase 15 docs + changed code: no hits |

## Not verified (honest limits)

- Real-device RTL screenshot of R1 anchor (code-level only; owner phone verdict final).
- Field Core Web Vitals (needs GSC/GA4 data accumulation; Dec 19 measurement).
- Google indexation per Arabic URL beyond sampled inspections (Dec 19 GSC check).
- AI Overview persistence (dated observation 2026-12-17 only).
- Maps profile fields beyond public sample (dashboard-only, management account).
