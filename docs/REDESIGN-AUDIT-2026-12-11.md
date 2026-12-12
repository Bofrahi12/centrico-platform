# CENTRICO HOSPITALITY — Luxury Redesign Audit (Phase 1, 2026-12-11)

Audit only. No app code was changed in this phase; no admin account was created;
Booking.com/Airbnb were not edited. Backup taken first:
`~/workspace/backups/centrico-pre-luxury-redesign-2026-12-11.tar.gz`
(29 MB, 334 entries listed/verified; excludes `node_modules`, `.next`, `.git`,
`.env*` — only `.env.example` exists locally — `data/` DB files, tsbuildinfo).

## 1. Evidence base (what was actually inspected)

- **Code**: full tree of `~/workspace/centrico-platform/` — `app/` (FR unprefixed,
  `/ar`, `/en`, `/admin`, `/api`), `components/` + `components/views/`, `lib/`
  (booking/db/auth/ical/notify/ratelimit/whatsapp/seed/i18n), `db/` schemas,
  `docs/` incl. `MASTER-V2-REPORT-2026-12-11.md` and all 11 `docs/units/centrico-<n>.md`.
- **Live** (`https://centrico-platform.onrender.com`, curl, 2026-12-11 ~23:20 UTC):
  29 routes probed — home FR/AR/EN, both building pages (+EN/AR variants), all 11
  unit pages, `/en`+`/ar` centrico-5, reservation ×3, contact, conditions,
  confidentialite, annulation, sitemap (54 URLs), robots — **all HTTP 200**,
  0.45–1.75 s warm. Staging correctly sends `X-Robots-Tag: noindex, nofollow`;
  canonicals/hreflang point to `https://centrico.ma` (placeholder domain).
- **Screenshots**: local production build (`.next` already present) served with a
  throwaway SQLite DB (`DATABASE_PATH=/tmp/...`, project DB untouched), headless
  Chromium 153: home 1440×900 + 390×844, centrico-5 1440 + 390, Bendiban 390,
  home AR 390. **Not** inspected: real devices, 360/430 widths, admin UI behind
  login, live booking submission (deliberately not created), `test:pg`
  (no `TEST_DATABASE_URL`).
- **API (local)**: `POST /api/availability` → 11 results with correct building
  assignment; unauthenticated `/api/admin/overview` → 401.

## 2. Verified current facts (brief vs reality)

| Claim | Verdict |
|---|---|
| Next.js 15 + TS | ✅ next 15.5.29, React 19.3.1, TS 5.9; libs: `pg`, `bcryptjs`, `ical-generator`, `zod` only — no UI/motion/image libs |
| Postgres | ✅ dual backend `lib/db.ts`: `DATABASE_URL`→Postgres (`pg`), unset→SQLite `node:sqlite` (local/tests). Free PG expires 2027-01-10 (decision due 2026-12-31) |
| Trilingual FR/AR/EN | ✅ FR `/`, AR `/ar` (RTL, IBM Plex Sans Arabic), EN `/en`; `lib/i18n/dict.ts` 1,350 lines; hreflang fr/ar/en + x-default live |
| Admin-approved booking, pay on arrival, WhatsApp, overlap prevention | ✅ `lib/booking.ts`: `PENDING_ADMIN_CONFIRMATION` + 24 h hold, `findConflicts` (confirmed/checked-in/unexpired pending/blocks/external), payment row `cash_at_arrival/due_at_arrival`, approval never touches payment; WhatsApp = prefilled `wa.me/+212660021117` links only (no auto-send claimed) |
| 11 units, Idrissia=1,2,3,4 / Bendiban=5,9,12,14,15,16,17 | ✅ seed `AUDIT_UNITS`, live availability, all 11 unit pages 200 |
| ~90 real photos | ✅ exactly 90 wired unit photos (C1=8, C2=12, C3=7, C4=7, rest 8), zero MD5 dupes; +18 building/hero media incl. `hero.mp4` 3.5 MB, `surprises.mp4` 5.0 MB |
| Docs MASTER-V2 + units | ✅ present; all 11 unit files flag conflicts «à confirmer» |
| Evening additions FAQ/benefits/lightbox/sticky bar | ✅ in code + live: `Sections.tsx` DirectBooking (4 cards + 3 steps) + FaqSection (7 Q, `<details>`, FAQPage JSON-LD), `Gallery.tsx` lightbox (Esc/arrows/swipe/counter), sticky mobile bar ≤960 px with rating/price + Reserve + WhatsApp, distance chips, Instagram footer link |

### Discrepancies / notes
1. **Reference unit**: brief says `/appartements/centrico-5`; `ApartmentView.tsx`
   comment says "centrico-15 must stay accurate". Both work live; pick one
   canonical reference for redesign QA (recommend centrico-5: priced «selon les
   dates», no bathroom photo — the hardest case).
2. **Prices**: only C1/C2/C4 have indicative prices (685/629/679 MAD,
   `price_verified=0`); 8/11 show «Selon les dates». Any luxury redesign must
   make unpriced units feel intentional, never invent prices.
3. **All 11 units `verified=0`**; descriptions are one generic template sentence
   (identical on every unit page — confirmed live on centrico-5); facilities are
   property-level, not unit-level; seeded `amenities` table is unused by the UI.
4. **Slug collision**: buildings are `centrico-1`/`centrico-2`, same slugs as
   units 1/2 (`/proprietes/centrico-1` vs `/appartements/centrico-1`) — confusing
   for guests, SEO and analytics. Renaming = redirect plan, management decision.
5. **Hero ratings** (`components/format.tsx` RATINGS) are hard-coded snapshots
   (Booking 9,1/43, Google 4,8/28, Airbnb 4,97/98 + 4,94/109) — not DB-driven,
   no date shown in hero; unit badges do show "relevé le 11/12/2026" in body.
6. **Admin owner account still unclaimed** (`/admin/setup` first-visitor-wins) —
   top operational risk, unchanged by redesign; user must claim before sharing.
7. Conflicts already documented (do not resolve in design): Booking↔Airbnb
   renumbering (Bendiban +5), C12 rooms/beds, C14 beds/pets, C2 double identity +
   no Airbnb, C15 00:00 checkout, parking/pets/payment contradictions, Bendiban
   construction notice to 15/12/2026, extra live units 6/7/8=13/10/11 not in
   inventory, C5 no bathroom photo, no smoke/CO detectors listed anywhere.
8. No git repo in the project dir — the tarball above is the rollback point.

## 3. Problems (design/UX), causes, affected files

**P1 — Hero sells the street, not the stay.** Screenshot evidence: `hero.mp4`
frame = ordinary building façade with shop signage («Centrico» sign, neighbouring
shops, parked-street feel) behind a 132 px headline. First impression is
"apartment block", not luxury hospitality. Cause: media choice + headline scale
(`clamp(52px,10.5vw,132px)`, max 11ch) + 4 rating chips + full search card all
competing in one viewport; on 390 px the search card is cut below the fold and
the WhatsApp float overlaps it. Files: `components/views/HomeView.tsx`,
`app/globals.css` (.hero*), `public/media/hero.mp4`, `lib/i18n/dict.ts` hero keys.

**P2 — Every unit page is the same page.** Identical template, identical generic
description, identical "good to know" list; only specs/badges/photos differ.
No unit personality, no reason to choose C5 over C9. Cause: one
`ApartmentView` + template seed description + no per-unit editorial data model
(only `docs/units/*.md` hold distinguishing facts, unused by the app).
Files: `components/views/ApartmentView.tsx`, `lib/seed.ts`, `lib/i18n/*`.

**P3 — Buildings have no distinct experience.** Idrissia (4 larger 2-bed units,
70 m², terrace C4) vs Bendiban (7 mostly 1-bed units) render through the same
`PropertyView` with near-identical copy ("Résidence moderne…" / "Appart-hôtel de
luxe…"), same facilities grid repeated twice on the page (intro + practical).
Screenshot: Bendiban mobile hero is a dark terrace-night shot, headline = raw
address repeated. Files: `components/views/PropertyView.tsx`, `Sections.tsx`.

**P4 — Gallery is functional, not premium.** Main image + 4-col thumbs (8–12
thumbs = long grid on mobile), lightbox has no zoom/pinch, no filmstrip, no
caption/room labels (alt text is generic "photo réelle"), no fullscreen API,
focus not trapped/returned in dialog. Cause: `Gallery.tsx` minimal state machine;
photo metadata (room classification exists in `docs/units/`) not in DB.
Files: `components/Gallery.tsx`, `app/globals.css` (.gallery/.lightbox).

**P5 — Motion is one trick.** `Reveal` fade-up everywhere + hero load stagger +
image hover scale. No parallax, no scroll-linked depth, no page transitions;
`prefers-reduced-motion` respected for reveal/hero (good) but hover transforms
and smooth-scroll anchors are only partly covered. Files: `Reveal.tsx`,
`globals.css`.

**P6 — Performance debt.** Zero `next/image` (plain `<img>`, no srcset/sizes —
live HTML confirms), 90 unit JPEGs served full-size as thumbs, two autoplay
videos (3.5 + 5.0 MB, `preload="metadata"` but autoplay pulls data; no
reduced-motion/data-saver gating, no pause off-screen), Google Maps iframes ×2
on home, 3 font families × 4–5 weights, home HTML ~113 KB. Media cache header
exists (1 day + SWR). Files: all views, `next.config.mjs`, `app/layout.tsx`.

**P7 — Conversion friction.** Search results render below the hero card (guest
must scroll after searching); unpriced units show no total and a weaker CTA;
reservation is a separate page with re-entry of context (unit/dates/guests do
pass via query — preserve); WhatsApp float + sticky bar + header CTA + in-page
CTAs = 4 competing actions on unit pages. Files: `AvailabilitySearch.tsx`,
`UnitBookingPanel.tsx`, `ReservationViews.tsx`, `Chrome.tsx`.

**P8 — Design system is a monolith.** `globals.css` 474 dense lines, tokens
exist (ivory/bronze/champagne, Cormorant + Manrope) but components are global
classes + inline styles in views (`style={{...}}` throughout); evening polish
was appended as override blocks (hero gradient redefined, header fix at end).
Redesigning in place will compound cascade debt. Files: `app/globals.css`,
all views.

**P9 — Trust/SEO surface.** Canonicals to unlaunched `centrico.ma` + staging
noindex (correct now, must flip at domain launch); JSON-LD `LodgingBusiness`
present but no `aggregateRating` (correct — don't fabricate), no per-unit
`offers` (correct while prices unverified); OG image = drone poster for home,
cover photo per unit (good); sitemap 54 URLs; no HSTS (Render-level).

**P10 — Accessibility gaps.** Lightbox dialog lacks focus trap/return; gallery
thumbs `aria-pressed` ok; date inputs show MM/DD/YYYY in FR UI (browser locale,
screenshot) — confusing for MA/FR guests; contrast of champagne-on-video
eyebrow/slogan is marginal on bright frames (evening fix darkened gradient —
verify at 360 px).

## 4. Functions to preserve (do not break)

1. Booking engine semantics: PENDING + admin approval, 24 h hold + expiry sweep,
   overlap prevention incl. blocks/external iCal, duplicate-request idempotency,
   date validation (past/invalid/>90 nights rejected, trilingual errors),
   capacity guard, seasonal/weekend/discount quoting, min-stay.
2. Pay on arrival, no online prepayment, no auto-confirmation — copy + logic.
3. WhatsApp deep links with prefilled trilingual messages (unit/building/dates/
   reference), number from settings; phone links; TrackLink dataLayer events.
4. Availability search (building filter, guests ≤5, sanitized conflicts — never
   leak other guests' references) + query-param handoff to `/reservation`.
5. Trilingual routing: FR unprefixed, `/ar` RTL, `/en`; middleware lang stamp +
   cookie; hreflang/canonical/OG per page; Arabic typography rules (no
   letter-spacing/uppercase on Arabic).
6. Admin (11 sections + 18 API routes, bcrypt, 401 unauthenticated), iCal
   import/export, notifications log, photo upload (admin uploads win over seed).
7. Data integrity: `verified=0` handling, «à confirmer»/«selon les dates»
   treatments, ratings with source + count + date, real photos only (90, no
   cross-unit reuse), conflicts flagged never silently resolved.
8. Security headers/CSP, rate limits (last-hop XFF), staging noindex until
   `centrico.ma` serves the platform, media cache headers.
9. Evening additions: FAQ + FAQPage schema, direct-booking benefits + 3 steps,
   lightbox basics, sticky mobile bar, distance chips (airport 11 km / sea
   2.5 km, labelled approximate), Instagram footer.

## 5. Design opportunities (world-class luxury direction)

- **Cinematic home hero**: full-bleed interior-led media (best real living-room
  shots / re-cut hero from real footage — never AI/stock), slow Ken-Burns or
  muted loop with poster-first LCP, headline **"Discover a More Refined Stay in
  Tangier"** — FR «Découvrez un séjour plus raffiné à Tanger», AR «اكتشفوا إقامة
  أرقى في طنجة» (proposals for user approval; keep "Luxury fit into your stay"
  as brand slogan, demoted to eyebrow/footer). One primary CTA (Check
  availability) + quiet WhatsApp; ratings reduced to one elegant proof line
  with source/date; search becomes a slim glass bar docked at hero bottom
  (desktop) / first card after hero (mobile), fully visible at 360×640.
- **Two building experiences, one system**: Idrissia = "the residence" (larger
  2-bed, 70 m², terrace, family/long-stay tone, warmer palette accent);
  Bendiban = "the pied-à-terre collection" (1-bed, couples/business, cooler
  accent). Distinct hero media, intro narrative, unit ordering logic — same
  tokens/components. Facts only from seed/docs; no invented amenities.
- **Unit personalities within the system**: per-unit editorial layer sourced
  from `docs/units/*.md` verified facts only (floor, terrace C4, surface where
  known, capacity, rating snapshot) — e.g. a one-line character statement +
  "best for" derived strictly from specs (2-bed/5 guests vs 1-bed/3 guests),
  photo order curated cover→living→bedroom→bathroom where classification
  exists; unknown = omitted, conflict = «à confirmer» in admin/docs, never
  guest-facing invention. Requires a small per-unit content model (DB fields or
  typed content file keyed by slug, trilingual).
- **Premium gallery**: editorial mosaic (1 large + 2 stacked, "+N photos"),
  fullscreen lightbox with pinch/double-tap zoom, filmstrip, room captions
  (from docs classification), keyboard + swipe, focus trap/return, counter;
  `next/image` with sizes/srcset everywhere (thumbs ≠ full-size downloads).
- **Motion**: CSS/IntersectionObserver only (no new heavy lib): staggered
  reveals with varied direction, subtle parallax on hero/building media
  (transform, rAF-throttled, disabled on reduced-motion + touch), image
  scale-on-scroll, header solidify (exists), accordion FAQ animation,
  `prefers-reduced-motion` kill-switch for all of it incl. video autoplay.
- **Mobile-first**: design at 360/390/430 first; sticky bar kept but refined
  (price/«selon les dates» + Reserve + WhatsApp, safe-area); search results as
  swipeable cards with photo; tap targets ≥44 px; no horizontal overflow
  (header regression at 390 already fixed once — add 360 check).
- **SEO/perf**: keep canonical/hreflang/JSON-LD, add `BreadcrumbList`, per-unit
  OG from cover, font subsetting/weight trim, video poster + lazy-load below
  fold, maps click-to-load facade, image CDN-style resizing via `next/image`,
  target LCP < 2.5 s on 4G, CLS ~0 (aspect-ratio boxes everywhere).

## 6. Prioritized execution plan

**Phase 2a — Foundations (no visual risk)**: design tokens + component CSS
split from monolith; `next/image` migration; per-unit content model populated
only from `docs/units/` + seed; gallery v2 (mosaic + zoom lightbox + a11y).
**Phase 2b — Home**: cinematic hero (new headline trilingual, media re-cut from
real assets, slim search bar, single proof line), building chapters, collection
editorial index, keep FAQ/benefits/distances/ratings sections restyled.
**Phase 2c — Buildings**: distinct Idrissia/Bendiban experiences, dedupe
facilities, unit lists with personality lines.
**Phase 2d — Units**: personality header, mosaic gallery, specs/ratings/price
treatment for unpriced units, booking panel + sticky bar refinement, related
rail same-building first (exists).
**Phase 2e — Flow polish**: search results inline + scroll-into-view, reservation
summary continuity, confirmation page; contact/policies restyle.
**Phase 2f — QA gate**: 360/390/430 + 1280/1440 screenshots FR/AR/EN, reduced-
motion pass, Lighthouse (local rig, relative), `npm test` + `test:phase2` +
tsc + build, live smoke (all routes 200, availability, WhatsApp links),
secrets scan before any push, user phone verdict before showing Centrico.
**Blocked on management (not design)**: claim admin owner account, verified
prices for 8 units, physical-unit map for iCal/channel sync, conflict
resolutions (C12/C14/C2/C15…), `centrico.ma` domain + GBP, PG expiry decision.

## 7. Tests run (Phase 1)

- `npm test` — **19/19 pass** (overlap, holds, approve/reject/cancel, WhatsApp
  link, iCal in/out, pricing, min-stay, bcrypt, notifications, capacity).
- `npm run test:phase2` — **63/63 pass** (incl. XFF rate-limit, date validation,
  photo delete, sync conflicts, SMTP logging, legacy migration).
- `npx tsc --noEmit` — **clean**. Build not re-run (existing `.next` served for
  screenshots; MASTER-V2 reported build clean same day).
- `test:pg` — not run (no `TEST_DATABASE_URL`); PG path is what staging runs.
- No pre-existing failures found.
