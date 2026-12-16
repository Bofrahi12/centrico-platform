# Indexing Exclusion Analysis — Phase 6
## Why only 1 indexed?
VERIFIED facts: GSC property verified + sitemap submitted only 2026-12-16; baseline indexing report (last update 2026-12-11) showed 1 indexed + 1 duplicate-without-user-canonical. The 124-URL multilingual site structure is recent; Google had only discovered/indexed homepage before sitemap submission. Crawl today: 124/124 200, self-canonical, index,follow, hreflang x5, no noindex, robots allows all public + AI crawlers, internal inbound >=14 for every non-home URL. Therefore exclusion is discovery/crawl-budget/time, NOT a technical block — classification per URL in inventory CSV is Not verified until URL Inspection evidence.
## Exact reasons others not indexed
NOT VERIFIED per URL (no inspection evidence yet). Known: sitemap submitted today; request indexing done home+/ar only (mass requests forbidden). Duplicate reason in old report = 1 URL, identity NOT VERIFIED — check GSC Pages > Duplicate without user-selected canonical.
## Technical blockers
VERIFIED: none found in crawl (no 4xx/5xx, no canonical mismatch, no hreflang missing, no duplicate title/desc, 1 H1 each). Minor: 28 titles >60 chars, 3 home descriptions >160 (truncation only). Staging noindex via X-Robots-Tag is correct and does not affect production (production X-Robots empty in crawl).
## Safest recovery
Keep sitemap as-is (124, hreflang alternates, no fabricated lastmod); internal linking already dense; manually request indexing for P1 sample only (AR home done, Idrissia/Bendiban FR+AR, family AR, 2-3 apartments), then wait 7-14 days and re-read Pages report. IndexNow already accepted for Bing.
