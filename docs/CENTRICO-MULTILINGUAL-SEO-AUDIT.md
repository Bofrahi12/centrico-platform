# CENTRICO Multilingual SEO Audit — Day 3, 2026-12-16
Method: crawl of 124 sitemap URLs on production (read-only) + SERP sample 15 queries.
## Verified
- VERIFIED: 124/124 URLs 200, 0 duplicate titles, 0 duplicate descriptions, exactly 1 H1 each, canonical self-match 124/124, hreflang fr/ar/en/es/x-default present (hrefLang camelCase in HTML, valid), no thin pages (<300 words: none), sitemap 124 locs.
- VERIFIED: 28 titles >60 chars (mostly apartment pages, acceptable), 3 descriptions >160 chars (FR/EN/ES home, minor truncation risk).
- VERIFIED: empty alt="" images are preloads/thumbs with aria-hidden or labelled buttons; main gallery images carry localized room-caption alt. Not a defect.
- VERIFIED intent coverage: AR home شقق مفروشة في طنجة للكراء باليوم; property titles الإدريسية/بندبان; FR appartement meublé Idrissia/Bendiban (SERP 1st); EN short stay/direct booking; ES amueblados/por días/reserva directa.
## Fixed on staging
- FIXED ON STAGING: price FAQ x4 + variants/disambiguation (see GEO audit). Files: lib/i18n/dict.ts, lib/i18n/guide-compare.ts, public/llms.txt, tests/day3-geo-2026-12-16.ts.
- Before: no direct price-per-night Q&A on home FAQ. After AR: «كم ثمن كراء شقة مفروشة باليوم في طنجة؟ … 599 و873 درهمًا لليلة … الدفع عند الوصول بلا دفع مسبق.»
## Competitor findings (measured sample, no volumes invented)
- AR: Avito/Mubawab price-first classifieds; staytanger FAQ wins pay-on-arrival intent; Veluxa Idrissia rival. FR generic à la nuit = classifieds; direct rivals Location du Nord/Houzii. EN: City Housing/EdenStay direct operators. ES: saqf.ma + Airbnb; Idrissia+Bendiban query conflates Casablanca/Fnideq.
- NOT SUPPORTED BY EVIDENCE: keyword volumes, traffic, exact Google positions.
- REQUIRES OWNER APPROVAL: production deploy.

## Phase 6 update — 2026-12-16
- VERIFIED re-crawl: 124/124 200, canonical self-match, hreflang fr/ar/en/es/x-default reciprocal present 124/124, html lang correct, AR RTL, 0 duplicate titles/descriptions, 1 H1 each, no mixed-language H1 found in sample titles, internal inbound >=14 all URLs.
- NOT VERIFIED: per-URL Google indexing status beyond homepage (inventory CSV), CWV field data.
- Baseline GSC: 36 clicks / 1,117 impressions / CTR 3.2% / position 5 (3mo to 2026-12-14); AR opportunity biggest (SERP absence Day3), ES existing clicks, US 51 imp 0 clicks.
