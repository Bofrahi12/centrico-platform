# CENTRICO Phase 12 — Rollback instructions

Phase 11+12 are copy/set/docs changes only; no migration to undo.
- Production rollback: redeploy previous production snapshot
  (Phase 5+7+8 release) via existing mechanism, or revert commits
  485418b and bd0ab68 on centrico-final-staging and redeploy.
- Files: lib/seo-keywords.ts, lib/editorial.ts, lib/i18n/landings.ts,
  components/views/ApartmentView.tsx, components/views/HomeView.tsx,
  lib/i18n/dict.ts, components/ReservationForm.tsx.
- After rollback re-verify: home ×4 200, 17 prices exact, Thierry
  CONFIRMED 1,470 MAD unpaid, availability totals, sitemap 124.
- Staging rollback: revert 485418b; auto-redeploy; C8 title returns
  to previous wording (known unverified claim — staging only).
