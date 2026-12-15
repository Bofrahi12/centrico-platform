# CENTRICO — Final Staging Quality Gate (2026-12-15)

Scope: STAGING ONLY (branch `centrico-final-staging`). Production
read-only, untouched, no DNS change, no Gmail SMTP / WhatsApp Business
API / iCal activation, no production deployment, no invented facts.

## Verdict: READY FOR OWNER REVIEW

Staging verified live after deploy; production release still requires
explicit owner approval (see decision sheet).

## Fixes implemented (staging)

1. **H1 duplicate/weak** — unit H1 now `Centrico N — <verified
   differentiator>` from `lib/seo-keywords.ts` (unique per unit, ×4
   languages). Live staging C13: «Centrico 13 — deux chambres
   familiales, lits jumeaux»; C10: «Centrico 10 — grand séjour, deux
   chambres».
2. **C13 meta duplication** — differentiator no longer ends «à
   Bendiban»; live meta: «…deux chambres familiales, lits jumeaux à
   Bendiban, Tanger…» (single Bendiban).
3. **C6/C12 capacity repetition** — differentiators no longer repeat
   guest count already appended by the meta template (C6 «deux chambres
   familiales», C12 «séjour avec terrasse photographiée»).
4. **Generic photo alt** — seed alt is now room-specific from the
   documented classification (`<Room FR> — Centrico N, photo réelle`),
   with idempotent refresh of existing generic alts; gallery already
   renders room captions. Live staging alts verified (Séjour/Chambre/
   Entrée & bâtiment — Centrico 13).
5. **Duplicate bestFor** — every unit's bestFor is now unique in all
   4 languages, suffixed only with documented traits (terrace, patio,
   twin beds, 40 m², 65 m², floor…).
6. **Related rail imbalance / near-orphans** — rail is now next 3
   same-property units cyclically (numeric order) + 1 cross-property
   unit. Live staging C13 rail: C14, C15, C16 + C1 (was C5, C6, C7, C8
   pattern that starved C10–C15).
7. **Unique content** — differentiator/bestFor/H1 uniqueness enforced
   by test; no new claims added, verified facts only.
8. **C10 price preserved** — 700 MAD/night staging (management rate),
   live verified «environ 700 MAD»; no other price changed.
9. **Assistant lazy-load + kill switch** — launcher-only First Load,
   dialog+DTOs on intent via `/api/assistant` (live staging 200);
   `SMART_ASSISTANT=off` verified in tests (assistant suite 9/9,
   quality-gate kill-switch assertions).

## Commits / files (staging branch)

- Base `89fab5064461434177e51cf30c16e7f0c384a586`
- `e5f15862dcb5c0772d1cb6c1ae66210e475fd3ac` — lib/seo-keywords.ts,
  lib/editorial.ts, lib/seed.ts, components/views/ApartmentView.tsx,
  tests/quality-gate.ts
- `fd5c23001b2c1125fa2598805225a7bb705c009d` — related-rail
  next-units rotation fix (ApartmentView + test)
- This report pushed as a follow-up curated commit.
- Secrets scan clean on changed files (no AIza/sk-/ghp_/github_pat_/
  service_role/private-key hits).

## Test evidence

- `npx tsc --noEmit` clean; `npm run build` clean.
- quality-gate 18/18, npm test 19/19, phase2 66/66, es 120/120,
  seo 42/42, management-facts 31/31, assistant 9/9,
  lane-a-perf-seo 64/64, pricing-integrity 17/17 (incl. C10 2n=1,400).
- Post-deploy staging verification: home 200, C13/C10 200 with new
  H1/meta/rail/alt, C10 700 MAD, `/api/assistant` 200; production
  home 200 read-only check only.

## Owner decision sheet (unresolved)

| # | Decision needed | Owner/management input |
|---|---|---|
| 1 | Production release approval | Explicit go/no-go to deploy staging → centrico.ma (incl. C10 700) |
| 2 | Unverified prices C6/C7/C12 | Booking price evidence or management rate (C6 Booking from 714 May/Jun; C7/C12 no Booking listing) |
| 3 | Seasonal rate grid | Summer/high-season rates per unit (not invented) |
| 4 | Deposit/payment policy + RIB | Amount/% + payment method for guest deposits |
| 5 | Property facts | Beds C12/C14/C15, building C6–C11, balcony à confirmer, surfaces, NAP/postal code, legal identity |
| 6 | Hosting/Postgres | Decision by 2026-12-31 (free PG expires 2027-01-10): upgrade / Neon / Contabo SSH |
| 7 | Final-phase integrations | SMTP credentials (secure entry), WhatsApp Business API provider/token, iCal .ics links — not activated |
| 8 | Google access | GBP manager invite + GSC/Bing sitemap submission |
| 9 | Missing media | Entrance/terrace photos C5/C7/C8/C10/C12/C14, C3/C9/C15 terrace; 4K originals if any |

## Remaining blockers

All items above are management/owner inputs; no technical blocker
remains on staging. PSI medians still quota-blocked (no key) — phone
PSI or API key needed for defensible CWV numbers.
