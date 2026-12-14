# CENTRICO — Phase 3 Expansion QA, ALL 17 (STAGING ONLY, 2026-12-14)

Production untouched: no deploy, no DNS/hosting change, no live data
modified. Staging = local production build of current source
(Phase 2B + LCP fix + Phase 3) on `http://127.0.0.1:3400` with a
**copied** SQLite DB (`/tmp/centrico-staging-qa.db`); the one test
booking row was deleted after verification.

## Smart Assistant — all 17 verified records

Rule-based over real DB (`listUnits`, 17 units) + verified
editorial/disclosure data; FR/AR/EN/ES, AR RTL verified in browser
(screenshot). Filters, compare ≤3, keyword intents, honest WhatsApp
fallback. Prices indicative Airbnb snapshot labelled «selon les
dates» (C10 none — never invented); availability only via existing
`POST /api/availability` (17 results verified); «à confirmer»
preserved (building 6/7/8/10/11, disputed specs). Booking
preselected/panel + WhatsApp handoff. Rollback `SMART_ASSISTANT=off`.
Assistant opened FR + AR in browser, 0 errors. Suite 9/9.

## Virtual tours — all 17, authentic photos only

Tour on all 17 (`IMMERSIVE_TOUR=top5|off` rollback kept). Room cards
only from each unit's real classified photos (147 wired); a room
with no real photo gets **no card**, never substituted, no fictional
rooms/facilities. Fullscreen viewer verified (desktop C2, dialog +
Esc). Every unit's CTA reads «Réserver Centrico N» for its own N and
the booking panel is present on the same page.

| Unit | HTTP | Room cards | Rooms present | Missing room photo | CTA | Overflow | Errors |
|---|---|---|---|---|---|---|---|
| C1 | 200 | 6 | Séjour, Chambre, Cuisine, SDB, Terrasse, Entrée | — | ✓ C1 | 0 | 0 |
| C2 | 200 | 7 | + Espace de vie | — | ✓ C2 | 0 | 0 |
| C3 | 200 | 5 | Séjour, Chambre, Cuisine, SDB, Entrée | Terrasse | ✓ C3 | 0 | 0 |
| C4 | 200 | 6 | Séjour, Chambre, Cuisine, SDB, Terrasse, Entrée | — | ✓ C4 | 0 | 0 |
| C5 | 200 | 5 | Séjour, Chambre, Cuisine, SDB, Terrasse | Entrée | ✓ C5 | 0 | 0 |
| C6 | 200 | 7 | all + Espace de vie | — | ✓ C6 | 0 | 0 |
| C7 | 200 | 6 | Séjour, Chambre, Cuisine, SDB, Terrasse, Espace | Entrée | ✓ C7 | 0 | 0 |
| C8 | 200 | 5 | Séjour, Chambre, Cuisine, SDB, Terrasse | Entrée | ✓ C8 | 0 | 0 |
| C9 | 200 | 6 | Séjour, Chambre, Cuisine, SDB, Entrée, Espace | Terrasse | ✓ C9 | 0 | 0 |
| C10 | 200 | 5 | Séjour, Chambre, Cuisine, SDB, Terrasse | Entrée | ✓ C10 | 0 | 0 |
| C11 | 200 | 7 | all + Espace de vie | — | ✓ C11 | 0 | 0 |
| C12 | 200 | 5 | Séjour, Chambre, Cuisine, SDB, Terrasse | Entrée | ✓ C12 | 0 | 0 |
| C13 | 200 | 7 | all + Espace de vie | — | ✓ C13 | 0 | 0 |
| C14 | 200 | 5 | Séjour, Chambre, Cuisine, SDB, Terrasse | Entrée | ✓ C14 | 0 | 0 |
| C15 | 200 | 5 | Séjour, Chambre, Cuisine, SDB, Entrée | Terrasse | ✓ C15 | 0 | 0 |
| C16 | 200 | 6 | Séjour, Chambre, Cuisine, SDB, Terrasse, Entrée | — | ✓ C16 | 0 | 0 |
| C17 | 200 | 6 | Séjour, Chambre, Cuisine, SDB, Terrasse, Entrée | — | ✓ C17 | 0 | 0 |

**17/17 PASS.** Broken images 0 on every unit page.

## Languages / mobile / booking

- FR/AR/EN/ES home 200; AR `dir=rtl lang=ar-MA`; assistant button
  present all four; overflow 0.
- Widths 320/360/375/390/430 × (home, C2, AR): overflow **0**
  everywhere.
- Availability API: 17 results, indicative quotes
  (`priceVerified=false`).
- Booking workflow: staging `POST /api/bookings` centrico-12
  2027-03-10→12 → reference `CTR-805F50189E69DF54`,
  `PENDING_ADMIN_CONFIRMATION`, quote 1,316 MAD/2 nights indicative;
  confirmation page retrieved the correct unit (Centrico 12);
  invalid reference returns honest 200 state; **test row deleted**.
- Suites: assistant 9/9, tour 23/23; `tsc --noEmit` clean;
  production build clean.

## Performance (Lighthouse mobile ×3, staging, identical conditions)

| Run | Score | FCP | LCP | TBT | CLS | SI |
|---|---|---|---|---|---|---|
| 1 | 69 | 1.39s | 1.39s | 3,161ms | 0 | 3.60s |
| 2 | 70 | 1.38s | 1.38s | 2,912ms | 0 | 2.95s |
| 3 | 70 | 1.37s | 1.37s | 2,550ms | 0 | 2.92s |
| **Median** | **70** | **1.38s** | **1.38s** | **2,912ms** | **0** | **2.95s** |

LCP = FCP (hero-text opacity gate gone). TBT remains simulated
shared-VM + 4× CPU distortion (live PSI field TBT was 130ms — not
comparable). Live LCP after any publish additionally carries Render
free-tier TTFB (~1.5s per user PSI).

## Missing information / photos (admin confirmation)

- Entrance photo missing: C5, C7, C8, C10, C12, C14 (no card;
  opener falls back to terrace/second living, captioned honestly).
- Terrace photo missing: C3, C9, C15.
- Beds conflict C12/C14/C15 (Airbnb vs Booking) — «à confirmer».
- Building assignment provisional: C6, C7, C8, C10, C11.
- C10: no Airbnb price/dates — «Selon les dates».
- C2: Airbnb listing publicly inaccessible; surface disputed.
- Bed types, most surfaces, elevator (except C9/C12/C14/C15
  attributed 2nd floor no elevator): unpublished.
- 4K originals: none (max real 1440px).

## Screenshots (`docs/phase3-17-screenshots/`, viewed)

`fr-390-tour-centrico-{2,5,12,17}.png`,
`fr-390-assistant-17.png`, `ar-390-assistant-17.png`,
`fr-desktop-tour-c2-17.png`, `fr-desktop-tour-c2-fullscreen.png`.

⏸️ STOP — explicit approval required before any production
deployment of Phase 2B + Phase 3 (assistant + 17-unit tours) + LCP fix.
