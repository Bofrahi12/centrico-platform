# Phase 6 Final Report — Indexing Recovery & 30-Day Growth, 2026-12-16
## Answers
1. Why 1 indexed? Property verified + sitemap submitted only today; prior report 2026-12-11 predates multilingual structure discovery. Homepage was the known URL.
2. Exact reasons others not indexed? NOT VERIFIED per URL — no inspection evidence; crawl proves no technical block (124/124 200, self-canonical, index,follow, hreflang, inbound>=14). Discovery/time is the evidenced explanation; 1 duplicate exclusion identity to check in GSC.
3. Top 5 priority: /ar home (done), Idrissia FR+AR property, Bendiban FR+AR property, AR family landing, centre/direct landing FR+AR — then C1-C17 sample.
4. Technical blockers: none verified. Minor title/description length only.
5. Ranking potential from real queries: branded centrico tanger/centrico 2 tanger (home/Bendiban), ES hotel barato/hoteles en tánger (ES home), EN availability query + US 51 imp (EN home).
6. Pages not to index: /admin, /api/, confirmation pages (noindex by design), staging host. All 124 sitemap URLs should index.
7. Safest sitemap/linking: keep 124 + alternates, no fake lastmod; natural anchors to P1, no stuffing; manual indexing requests P1 sample only.
8. Measure 30 days: dashboard metrics weekly vs baseline.
9. Immediate staging: none required — no verified defect; internal-link strengthening plan ready.
10. Owner approval: production deploy of any future fix, GA4 booking_confirmed event, manual indexing request batch, social/GBP (forbidden to claim/edit), ads/backlinks (none).
## Deliverables & tests
Inventory CSV 124 rows, keyword map CSV, 8 reports. Tests run in session: tsc/build/SEO suites (see commit). Production read-only, bookings/prices unchanged, Thierry preserved. Statuses per finding in each doc.
