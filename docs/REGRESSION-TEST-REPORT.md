# REGRESSION-TEST-REPORT — 2026-12-15
Staging only; production read-only. All run 2026-12-15 ~03:10 UTC.
| Suite | Result |
|---|---|
| npx tsc --noEmit | PASS |
| npm run build | PASS |
| pricing-integrity | 24/24 |
| source-reconciliation | 30/30 |
| p0-booking | 23/23 |
| quality-gate | 18/18 |
| p1-tech (new) | 31/31 |
| p2p3-hardening (new) | 10/10 |
| npm test | 19/19 |
| management-facts | 31/31 |
| assistant | 9/9 |
| seo | 42/42 |
| es-seo | 120/120 |
| phase2 | 66/66 |
| vision5 | 17/17 (stale funnel test updated to trusted server events) |
Previous fixes preserved: C10 qualifier, C6 Bendiban removal, llms, booking hold, assistant stale availability, WhatsApp normalization, 'pour 5', event allowlist+server-only, C2 policy, management specs, currency MAD. Prices unchanged C10 700, C6/C7/C12 unverified.
