# CENTRICO HOSPITALITY — Luxury Redesign Report (2026-12-11)

QA + deploy lead report. The redesign is **live** on staging:
https://centrico-platform.onrender.com (staging `noindex`, canonicals to
`centrico.ma`). No admin account was created by this work; Booking.com/Airbnb
were not edited; no booking was submitted during verification
(availability-only checks, so the live DB was not polluted).

## 1. Pre-redesign audit summary

Full audit: [`docs/REDESIGN-AUDIT-2026-12-11.md`](REDESIGN-AUDIT-2026-12-11.md).
Headline findings: hero sold the street façade, not the stay (autoplay
`hero.mp4`, oversized headline, search cut below the fold on mobile,
WhatsApp float overlapping it); all 11 unit pages were one identical
template with one generic description; the two buildings had no distinct
experience and repeated the facilities grid; gallery had no zoom/pinch,
captions, fullscreen or focus trap; motion was a single fade-up; zero
`next/image` (90 full-size JPEGs as thumbnails), two autoplay videos
(3.5 + 5.0 MB), two eager Google Maps iframes, home HTML ~113 KB;
conversion friction from competing CTAs; `globals.css` monolith with
appended override blocks; lightbox accessibility gaps. Verified facts held:
Next.js 15.5 / React 19 / TS, dual Postgres/SQLite backend, FR/AR(RTL)/EN,
admin-approved PENDING booking + pay on arrival, 11 units
(Idrissia 1,2,3,4 / Bendiban 5,9,12,14,15,16,17), 90 real photos, only
C1/C2/C4 indicative prices (685/629/679 MAD, `price_verified=0`), all units
`verified=0`. Backup before any change:
`~/workspace/backups/centrico-pre-luxury-redesign-2026-12-11.tar.gz` (29 MB).

## 2. Design plan

From the audit's prioritized plan (foundations → home → buildings → units →
flow polish → QA gate), implemented as documented in
[`docs/REDESIGN-IMPLEMENTATION-2026-12-11.md`](REDESIGN-IMPLEMENTATION-2026-12-11.md):
cinematic real-photo hero (Centrico 16 living room, parallax, no autoplay),
headline EN “Discover a More Refined Stay in Tangier” / FR «Découvrez un
séjour plus raffiné à Tanger» / AR «اكتشفوا إقامة أرقى في طنجة», one sourced
proof line with check date, docked search; Idrissia “the residence” vs
Bendiban “the pied-à-terre collection”; per-unit character/story/best-for
from `docs/units/*.md` documented facts only, mood accents and data-driven
layout variants; gallery v2 (mosaic, room captions, fullscreen, zoom/pinch/
pan, keyboard, focus trap + return, filmstrip); `next/image` AVIF/WebP
everywhere, click-to-play film, click-to-load maps; CSS/IntersectionObserver
motion only, `prefers-reduced-motion` safe; WhatsApp float hides over
search/booking/sticky bar. No new heavy libraries (dependencies unchanged:
`pg`, `bcryptjs`, `ical-generator`, `zod`).

## 3. Files changed

Versus the pre-redesign backup tarball (hash comparison, excluding
`node_modules`/`.next`/`data`/screenshots; `.env.example` was excluded from
the backup, not new):

- **Added (6):** `lib/editorial.ts`, `components/LuxImage.tsx`,
  `components/LazyVideo.tsx`, `components/MapFacade.tsx`,
  `docs/REDESIGN-AUDIT-2026-12-11.md`,
  `docs/REDESIGN-IMPLEMENTATION-2026-12-11.md`
  (plus this report).
- **Changed (13):** `app/globals.css`, `app/layout.tsx`,
  `components/AvailabilitySearch.tsx`, `components/Chrome.tsx`,
  `components/Gallery.tsx`, `components/ReservationForm.tsx`,
  `components/Reveal.tsx`, `components/Sections.tsx`,
  `components/views/ApartmentView.tsx`, `components/views/HomeView.tsx`,
  `components/views/PropertyView.tsx`, `lib/i18n/dict.ts`,
  `next.config.mjs`.
- **Removed:** none. Booking/admin/iCal/notify/WhatsApp/data code paths
  (`lib/booking.ts`, `lib/db.ts`, `lib/auth.ts`, `lib/ical.ts`,
  `lib/notify.ts`, `lib/whatsapp.ts`, `lib/seed.ts`, all `/api` routes)
  are byte-identical to the backup.

Independent-QA fixes applied in this phase (on top of the implementation):
hero `sizes="(max-width:700px) 170vw, 100vw"` in the three hero views
(mobile tall crop was stretching a 100vw image → blurred hero); WhatsApp
float hide threshold `0.08 → 0` in `components/Chrome.tsx` (float overlapped
the proof-line date at 360 px); page-hero overlay/character contrast and
360–430 px proof-line clearance in `app/globals.css` (“QA iteration 3”).

## 4. Components / pages developed

- **Home** (FR `/`, AR `/ar`, EN `/en`): cinematic hero + docked search,
  brand intro collage, two distinct building cards, selected apartments
  (C4/C17/C5/C1) + collection index, surprises (click-to-play), captioned
  real-photo gallery, direct-booking benefits, verified facilities, sourced
  ratings with date, location/distances, FAQ, booking CTA.
- **Buildings** (`/proprietes/centrico-1|2` + AR/EN): own hero from own
  units, accent/character/intro/stats, captioned gallery of own units only,
  facilities once, unit chapters/index, click-to-load map, other address,
  `BreadcrumbList` JSON-LD.
- **Units** (all 11 + AR/EN): cinematic hero, specs, sourced rating badges,
  indicative price / «selon les dates», gallery v2, story, details grid
  (unknowns «à confirmer»), property-level facility chips (labelled),
  rating cards, good-to-know, booking panel, sticky mobile bar, related
  same-building first, `BreadcrumbList`, per-unit OG from ordered cover.
- **New components:** `LuxImage` (next/image + admin-photo fallback),
  `LazyVideo`, `MapFacade`; reworked `Gallery`, `Reveal` (variants +
  parallax), `Chrome` (float visibility), `AvailabilitySearch`
  (results scroll into view), `Sections`, `ReservationForm` (restyle).

## 5. Functions preserved (verified)

Booking semantics (PENDING + admin approval, 24 h hold + expiry, overlap
prevention incl. blocks/external iCal, duplicate idempotency, strict date
validation, capacity guard, seasonal/weekend/discount quoting, min-stay);
pay on arrival, no auto-confirmation, no online prepayment; WhatsApp
trilingual deep links to +212660021117 + tracking; availability search with
sanitized conflicts + reservation query handoff; FR/AR(RTL)/EN routing,
hreflang/canonical/OG, Arabic typography rules; admin (401 unauthenticated),
iCal import/export, notifications log, photo upload; data integrity
(`verified=0`, «à confirmer»/«selon les dates», sourced ratings, 90 real
photos, no cross-unit reuse, conflicts flagged not resolved); security
headers/CSP, rate limits, staging `X-Robots-Tag: noindex, nofollow`; FAQ +
FAQPage schema, direct-booking benefits, sticky mobile bar, distance chips,
Instagram footer.

## 6. Bugs fixed

From the audit: street-façade autoplay hero → real interior photo, zero
autoplay; search below fold / float overlap → docked search + float hides;
identical unit/building templates → editorial personalities; gallery
zoom/captions/focus → gallery v2; full-size thumbnails + eager iframes →
next/image + click-to-load; facilities duplicated on building pages →
shown once; header fit at 1440; clip-reveal invisibility; prop-card
contrast. From independent QA (this phase): blurred mobile hero
(`sizes` 100vw → 170vw on ≤700 px), WhatsApp float overlapping proof date
at 360 px (threshold + clearance), Bendiban mobile character line contrast
over bright window (stronger page-hero overlay + lighter champagne +
shadow). All three re-screenshotted and viewed after the fix.

## 7. Mobile / desktop test results

Independent QA gate (local production build, throwaway SQLite DB):
`npm test` **19/19**, `npm run test:phase2` **63/63**, `npx tsc --noEmit`
clean, production build clean (First Load JS shared 103 kB; home 140 kB,
unit 142 kB) — run before and again after the QA fixes. Local prod server:
**29 routes HTTP 200** (home FR/AR/EN, both buildings + variants, all 11
units, AR/EN centrico-5, reservation ×3, contact, conditions,
confidentialite, annulation, sitemap, robots), 0.01–0.10 s warm;
availability API 11 results with correct building assignment;
unauthenticated `/api/admin/overview` → 401; zero autoplay, zero initial
iframes; canonicals `https://centrico.ma…`; staging noindex header present.
All `/media/…` references on key pages resolve to real files (0 missing).
Fresh headless-Chromium screenshots **viewed**: home 360/390/430 + 1440,
home AR 390, centrico-5 390 + 1440, Bendiban 390, Idrissia 1440, plus
post-fix home 360 and Bendiban 390, plus live home 390. No horizontal
overflow, overlap or clipping found after fixes. Console-error capture was
limited to headless Chromium stderr (only dbus/component noise, no page
errors surfaced); no Playwright/puppeteer in this environment, so no
scripted console/broken-image DOM probe — broken images were checked by
media-reference resolution instead. Real-device verdict still pending
(see §9).

## 8. Performance results

Local (this VM, warm): home HTML 158,719 B (22,229 B gzip), unit HTML
79,201 B (12,942 B gzip), building HTML 85,644 B (13,676 B gzip) — HTML
grew vs pre-redesign (~113 KB home) because of richer server-rendered
content/srcsets, but gzip stays ~22 KB. JS+CSS referenced by home:
~192 KB gzip total incl. polyfills chunk (build-reported First Load JS
140 kB home / 142 kB unit, shared 103 kB; CSS 54,125 + 18,572 B raw).
Hero image via optimizer (AVIF): 640w 11,794 B, 828w 17,884 B,
1080w 28,022 B, 1920w 48,715 B (source JPEG 149 KB) — first generation
~0.4–1.0 s locally, cached hits ~3 ms. Local TTFB-ish full response
0.03–0.10 s. No heavy libraries added.
Live (Render free, Frankfurt): pre-deploy cold start measured **28.7 s**
(first hit after idle); warm pages 0.67–1.69 s. First-hit image-optimizer
generation on the free tier is slow (hero 1080w first hit 9.0 s, 1920w
10.5 s, 640w 2.7 s, 828w 3.8 s) then cached (0.5–1.2 s via proxy); hero
sizes 640/828/1080/1920 were warmed during verification, other units'
sizes will generate on first view. Lighthouse was **not** run: no
Lighthouse binary in this environment and local scores through the egress
proxy are distorted (per workspace notes) — treat the numbers above as
page-weight/TTFB evidence, not a Lighthouse score. `hero.mp4` (3.5 MB) is
no longer referenced by the hero; `surprises.mp4` (5.0 MB) loads only on
click.

## 9. Remaining problems / management blockers

- **⚠️ Admin state changed vs docs:** live `/admin/setup` now
  307-redirects to `/admin/login`, which in code happens only when an admin
  account already exists (`adminCount() > 0`). Docs/memory said the owner
  account was still unclaimed. This QA/deploy work did **not** create an
  admin (GET only). The user must confirm he claimed it himself; if not,
  treat as urgent (unknown first entrant) and rotate via DB/Render access.
- **Prices:** `price_verified=0` for all; only C1/C2/C4 indicative
  (685/629/679 MAD), 8 units «selon les dates». Verified prices needed
  from management.
- **Conflicts unresolved (by design, flagged «à confirmer»):**
  Booking↔Airbnb renumbering, C12 rooms/beds, C14 beds/pets, C2 double
  identity + no Airbnb, C15 00:00 checkout, parking/pets/payment
  contradictions, Bendiban construction notice to 15/12/2026, extra live
  units 6/7/8=13/10/11 not in inventory, C5 no bathroom photo, no
  smoke/CO detectors listed; building/unit slug collision
  (`centrico-1|2`); hard-coded rating snapshots with check date.
- **iCal/channel sync:** not connected; needs management's physical-unit
  map + per-unit iCal URLs before linking (double-booking risk).
- **Domain last:** `centrico.ma` not yet serving the platform; staging
  stays noindex with canonicals to centrico.ma until domain + GBP +
  deposit + verified inventory/prices. Do not flip noindex before that.
- **Postgres expiry:** free Render Postgres expires **2027-01-10**
  (deleted ~2027-01-24); decision due **2026-12-31** — upgrade
  ($6/mo basic-256mb) or migrate to Neon free. Free web service cold
  starts (~29 s measured) remain until a paid plan.
- **User phone verdict pending** (360/390/430 real device) before showing
  Centrico. Date inputs show browser-locale format in headless Chromium;
  real FR/MA devices localize natively.

## 10. Final live URL + commit / deploy id

- **Live:** https://centrico-platform.onrender.com
- **Repo/branch:** `Bofrahi12/GO-drive-`, branch `centrico-staging`
  (Render service `centrico-platform`, `srv-dce29159el5s738houl0`,
  Frankfurt, free, autoDeploy on new commit).
- **Redesign commit:** `eb11934213b19241d23f1b5c93a8c5ed73b9d325`
  (curated push: previous 234-file tree + 6 new files = 240 files,
  secrets scan clean, branch tree verified via API — only intended paths;
  no `node_modules`/`.next`/`data`/backups/screenshots).
- **Render deploy:** `dep-dce8lqou01pc73d00k3g`, trigger `new_commit`,
  created 2026-12-11T23:44:43Z, **live** 2026-12-11T23:46:17Z.
- **Live verification after deploy:** home FR/AR/EN 200 with new headline,
  both buildings 200, centrico-5 + centrico-1/17 + AR centrico-5 200,
  reservation/contact/conditions/sitemap/robots 200, availability API
  11/11 available for a +30-day 2-guest probe, WhatsApp +212660021117
  present, canonical `https://centrico.ma`, `X-Robots-Tag: noindex,
  nofollow`, zero autoplay/iframes, hero optimizer AVIF 200, unit photo
  200, unauthenticated admin API 401, live mobile (390) screenshot viewed
  and correct. No booking submitted.
