# CENTRICO Phase 15 — Staging Changelog (2026-12-17)

Status: **READY FOR OWNER REVIEW** — production untouched, nothing deployed anywhere in this phase.

## Implemented (local staging codebase only)

| # | Change | Evidence | Current state before | Exact file | Benefit | Risk | Validation | Approval |
|---|---|---|---|---|---|---|---|---|
| R1 | Arabic contextual property anchor on apartment pages: «شقق مفروشة في الإدريسية، طنجة» (centrico-1) / «شقق مفروشة في بندبان، طنجة» (centrico-2), replacing generic `CENTRICO 1/2` anchor text in Arabic only | Arabic 0/6 in 2026-12-17 tool sample; AR on-page copy already strong, gap is anchors/authority (Arabic plan R1) | Anchor was just property name in all languages | `components/views/ApartmentView.tsx` ~line 680, inside existing `!BUILDING_TO_CONFIRM` gate | Descriptive Arabic internal links to the two property pages from 15 unit pages | Minimal: text-only, hrefs/titles/H1/prices/FR-EN-ES unchanged; C10/C11 never render the section, so no building assertion | tsc clean, phase15 test 18/18, SEO test 42/42, build OK; production AR C3 page verified anchor absent (0 matches), /ar 200 | Owner approval required before any staging deploy, and again before production |

## Not implemented (documented, gated)

- Family navLabel lengthening, للإيجار اليومي synonym sentence, FR family anchor: deferred per Arabic plan R2/R4/R5 (need GSC evidence / separate approval).
- C10/C11 contextual inlinks (technical audit R1): valid candidate, deferred to keep Phase 15 to one minimal change; no building assertion allowed.
- llms.txt grouping/cache/rating-date fixes (GEO G-recs): documented only, owner approval required.
- All Maps/GBP corrections: PENDING OWNER ACTION, management hands only.
- No titles/H1/meta rewrites, no new pages, no price/policy/DB/DNS/hosting changes.

## Rollback

- Backup: `backups/phase15-2026-12-17/ApartmentView.tsx.before` (sha256 30bb2b0f…50433, matches pre-edit file).
- Rollback = restore that file (or revert the 5-line anchor block) and rebuild. No data migration, no config change.
- Test file added: `tests/phase15-2026-12-17.ts` (removable with rollback).

## Git / deploy note

Local project folder is not a git repository (`git status`: fatal, not a git repository), so no commit hash exists for Phase 15. Files are curated in place; committing to `centrico-final-staging` must go through the usual GitHub channel with owner approval. Staging URL was read-only checked (noindex verified); the R1 change is **not** live on staging or production.
