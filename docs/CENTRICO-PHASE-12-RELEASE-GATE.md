# CENTRICO Phase 12 — Production release gate (2026-12-16)

**STOP before production. Owner approval required.**

## Package
- Phase 11 commit bd0ab68 (+2bce86f) and Phase 12 commit
  485418be74397e415f2b78ff98217803367b35d6 on centrico-final-staging
  (14 curated files, secrets scan clean), staging live-verified.
- Contents: H1 ×4, summary loading state, C8/C11/C13 claim
  neutralization, evidence matrix/registry/investigations/docs.
- No price/booking/payment/cancellation/DB/DNS/hosting/integration
  change. Thierry CONFIRMED 1,470 MAD unpaid untouched.

## Release procedure (on approval)
1. Fresh DB + code backup, verify restore.
2. Deploy pinned 485418b; no other change.
3. Live verify home ×4 H1 + one H1/page, C8/C13 titles neutral,
   17 prices + two-night totals, availability accuracy,
   double-booking protection, Thierry intact, GA4 consent,
   sitemap 124, llms.txt, admin 401 unauthenticated.
4. IndexNow resubmit key pages.
Rollback: CENTRICO-PHASE-12-ROLLBACK.md.
