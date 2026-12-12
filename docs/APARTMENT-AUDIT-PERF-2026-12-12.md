# Centrico — Apartment audit fixes, performance & design excellence (2026-12-12)

Scope: fix the existing implementation (no rebuild, no apartment deleted,
nothing invented). Admin account untouched, staging `noindex` kept,
Booking.com/Airbnb untouched. Backup before work:
`~/workspace/backups/centrico-pre-apartment-audit-2026-12-12.tar.gz`.

Live: https://centrico-platform.onrender.com — deployed commit: **0b554be** (this report landed in a follow-up docs commit)
(public repo `Bofrahi12/centrico-platform`, branch `main`, curated push +
secrets scan; note DEPLOYMENT.md's "private repo" line is outdated — the
repo is public).

## Root cause of "some apartments don't work" — fixed

Runtime AVIF/WebP transcoding in `next/image` on the Render free instance:
each cold image cost 8–20 s of CPU, a unit page fired 5–25 of them, and the
instance 502'd/restarted (observed all-URL 502 window, hero slides 502,
C4 22/25 images 502).

**Fix (P0):** all 106 public photos now have **pre-generated static WebP
variants** (widths 480/828/1280/1600, quality 72, `scripts/gen-webp.mjs`,
424 files committed under `public/media/**`). `LuxImage` serves them via a
plain `<img srcset/sizes>`; the Next image optimizer is disabled
(`images.unoptimized`), so the server never transcodes at runtime again.
Media cache headers: `max-age=604800, stale-while-revalidate=2592000`.
Admin-uploaded photos (`/api/photos/…`) keep their existing path.

Also: hero `sizes` 170vw → 100vw (phones no longer fetch w=1280 for a
390 px screen); hero slideshow mounts slide 1 first and lazy-mounts the
rest after idle (crossfade/Ken Burns identity unchanged), slide 1
`fetchPriority=high`; gallery neighbour preloads capped at 780 px desktop
(1280 px in lightbox); gallery auto-advance is IntersectionObserver-gated
(pauses offscreen); gallery counter starts at 1/N; hooks moved above the
early return; room chips now truly filter next/prev/auto-advance
navigation; Arabic font and Cormorant italic are `preload:false` (FR/EN no
longer download ~103 KB of Arabic font); favicon added (`/favicon.ico`,
`/icon.svg`, apple icon — was 404); mobile ≤700 px drops `backdrop-filter`
(17 blurred surfaces) for solid higher-opacity fills, visually
near-identical, desktop keeps the glass blur.

## Per-apartment audit table

All 11 unit pages verified: correct name/building/address, real photos
90/90 wired, zero duplicates, specs/ratings/prices honest (only C1 685 /
C2 629 / C4 679 MAD indicative), WhatsApp messages name the right unit,
related rail same-building first.

| Unit | Building | Photos | Price | Ratings shown | Corrections in this pass |
|---|---|---|---|---|---|
| Centrico 1 | Idrissia | 8 | 685 indicative | 9,1/10 Booking · 4,97★ Airbnb | «Sécurité 24h/24» chip removed |
| Centrico 2 | Idrissia | 12 | 629 indicative | none (honest) | Amenity chips gated (unconfirmed), surface 70 m² → «à confirmer» (45 m² on grouped page), story/intro surface claims removed, security chip removed |
| Centrico 3 | Idrissia | 7 | selon les dates | 8,8/10 · 4,94★ | Security chip removed |
| Centrico 4 | Idrissia | 7 | 679 indicative | 9,5/10 · 4,93★ | Security chip removed |
| Centrico 5 | Bendiban | 8 | selon les dates | 9,2/10 · 4,94★ | — |
| Centrico 9 | Bendiban | 8 | selon les dates | 4,8★ Airbnb | — |
| Centrico 12 | Bendiban | 8 | selon les dates | 4,94★ Airbnb | Bedrooms/beds already «à confirmer» (kept) |
| Centrico 14 | Bendiban | 8 | selon les dates | 4,93★ Airbnb | Beds already «à confirmer» (kept) |
| Centrico 15 | Bendiban | 8 | selon les dates | 9,7/10 · 4,82★ | Beds=3 → «à confirmer» (2 + sofa-bed disputed); character/story bed claims removed |
| Centrico 16 | Bendiban | 8 | selon les dates | 9,4/10 · 4,94★ | Air-conditioning chip withheld (unconfirmed), incl. collection filter |
| Centrico 17 | Bendiban | 8 | selon les dates | 9,8/10 · 4,8★ | — |

«Sécurité 24h/24» (unattested) and «Surprises romantiques» (an on-request
service, not a building facility) were stripped from the seed **and** from
the live DB by an idempotent boot migration (`applyTruthFixes` in
`lib/seed.ts`, runs every boot, touches only `properties.facilities` —
bookings/guests/admin untouched). Romantic surprises remain presented as
the on-request experience section, which is their correct scope.

## Booking fixes

- **P1 language switcher** on /reservation and confirmation now preserves
  the query string (unit/dates/guests, ref) — no more silent fallback to
  Centrico 1.
- **P1 confirmation page** renders unit/dates/guests/nights/total **only
  from the DB record** found by reference
  (`getPublicReservationByReference`); unknown/fabricated references show
  the honest no-reference state. URL params are ignored for display.
- Form adult/children selectors capped by unit capacity (clamped on unit
  change); submit disabled while the quote is unavailable; 409
  `CAPACITY`/`MIN_STAY` mapped to localized messages (FR/AR/EN, with the
  real capacity/min-stay numbers from the server).
- `errEmail` string added FR/AR/EN (was reusing the send-failure text).
- Server phone validation parity with the client: 9–15 digits.
- Availability API errors localized (rate limit, invalid dates, conflict
  label) by payload `lang` / Accept-Language.
- Duplicate guard compares digit-normalized phones (+212… / 00212… / 06…
  match) and returns the existing record's **real status and total**
  (was hardcoded PENDING).
- Booking-panel WhatsApp now carries the chosen dates/guests; panel and
  reservation form render server-side default dates (today+7/+9,
  Casablanca) instead of empty fields; a direct reservation link is
  always visible on desktop, not only after a successful check.
- Collection price-sort note counts the **filtered** units.
- Availability wording softened FR/AR/EN: «Libre au calendrier — à
  confirmer» (iCal is not connected; admin confirmation decides).
- Admin approval, pay-on-arrival, consent and overlap logic preserved.
  Test submission was local-only, marked, and deleted afterwards;
  production was not polluted.

## Performance before / after

Before (audit lanes, live, proxy-distorted Lighthouse mobile — CLS the
trustworthy metric): home 68 (hero never loaded), centrico-4 **27**
(LCP 17.5 s), centrico-12 **25** (LCP 17 s), reservation 72; CLS 0–0.042;
fonts 206 KB = 51 % of transfer; hero images 502/timeout.

After (Lighthouse mobile, local production build on this VM — shared
1.5 CPU, simulated throttling, so TBT/score are pessimistic and not
directly comparable; LCP/CLS/weight are the meaningful signals):

| Page | Score | LCP | CLS | TBT | Weight |
|---|---|---|---|---|---|
| Home (incl. collection) | 63 | 1.2 s | 0 | 10,360 ms* | 515 KiB |
| Centrico 4 | 54 | 3.5 s | 0 | 6,970 ms* | 920 KiB |
| Centrico 12 | 63 | 2.1 s | 0 | 7,280 ms* | 559 KiB |
| Reservation | 68 | 1.2 s | 0 | 4,440 ms* | 388 KiB |

\* TBT is dominated by the VM's shared CPU under Lighthouse's 4× CPU
throttle; it does not reflect a real phone. Live image/TTFB verification:
all 11 unit pages 200 live (0.7–1.8 s from this VM), gallery counter
1/N on every unit, 90/90 unit WebP variants (828w) 200 live, hero WebP
TTFB 0.73 s / total 0.82 s (31 KB), C4 480w TTFB 1.07 s, home TTFB 1.14 s,
`Cache-Control: public, max-age=604800, stale-while-revalidate=2592000`
on media, favicon 200, admin API 401, setup closed (307 → login),
availability API sane, fabricated confirmation reference shows the
no-reference state, and «Sécurité 24h/24» no longer appears in live HTML
(boot migration cleaned the live DB). No 502s observed in verification.

Deferred explicitly: ISR / removing `force-dynamic` and i18n bundle
splitting — not provably safe in this pass (pages read live DB state:
prices, availability-adjacent copy, admin edits; splitting the dictionary
touches every client island). Revisit with a dedicated test pass.

## Design verdicts (screenshots actually viewed)

Viewed: home 360/390/430/1440, collection 390, Centrico 4 + 12 mobile and
desktop, reservation 390, Arabic RTL 390, building pages 390/1440. No
horizontal overflow anywhere, no broken images, no console errors.

- **Phone verdict: classy and coherent.** Cinematic hero with arch frame,
  serif italic champagne accents, rating proof line, marquee, room chips,
  sticky price/WhatsApp bar. One defect found and fixed during this pass:
  the mobile backdrop-filter fallback had turned the hero proof line into
  a black slab — now transparent. The mobile hero photo crop is soft
  (bright window area, 480w variant at DPR 1 in the test rig; real phones
  at DPR 2–3 fetch the 828/1280w variant). Reservation unit `<select>`
  truncates long option text natively — usable, could shorten labels.
- **Desktop verdict: classy, editorial, animated identity intact.**
  Full nav + language pill + Réservation/Réserver, hero slideshow with
  caption/bars, booking panel with SSR dates and always-visible direct
  reservation link, gallery mosaic + room tour. Motion (slideshow,
  marquee, reveals, counters) kept; only its cost was cut.

The user's phone verdict remains final over these local checks.

## Tests

- `npm test` — 19/19 pass. `npm run test:phase2` — 63/63 pass.
- `npx tsc --noEmit` — clean. `npm run build` — green.
- Local prod server: all checked pages 200, gallery counter 1/7, no
  «Sécurité 24h» in HTML, no `/_next/image` URLs, WebP srcset served,
  favicon 200; availability API sane + localized errors; CAPACITY 409
  localized; weak phone rejected; duplicate guard matched +212 vs 06
  formats; confirmation rendered the DB record (Centrico 5) while ignoring
  fabricated `unit`/`total` params, and a fabricated reference showed the
  no-reference state. Test booking deleted after verification.

## Management-confirmation fields (still open)

Prices for the 8 «selon les dates» units + confirmation of C1/C2/C4
indicative prices; C2 surface (70 vs 45 m²) and amenities; C12
bedrooms/beds/capacity; C14 beds; C15 beds (2 + sofa-bed?) and 00:00
checkout on Booking; C16 air conditioning; whether «Sécurité 24h/24»
exists at all; physical-unit map before any iCal linking (Booking/Airbnb
numbering conflicts, C2 duplicated on Booking, units 6/7/10/11 detected
but not in inventory); parking/pets/payment contradictions; smoke
detectors; deposit, domain access, Google Business manager access,
Booking/Airbnb iCal or channel-manager access.

## Remaining blockers

- Render free plan: cold starts (~1 min wake) remain; image collapse is
  fixed, instance sleep is not. Paid plan or accept.
- Canonical domain centrico.ma pending (site still on
  centrico-platform.onrender.com, staging noindex).
- iCal sync not connected — availability is calendar-only until
  management provides links/access and the unit map.
- Prices unconfirmed (above).
- C12 capacity/bedrooms conflict (above).
- **PostgreSQL decision by 2026-12-31**: free Render Postgres expires
  2027-01-10 (data deleted ~2027-01-24) — upgrade ($6/mo) or migrate to
  Neon free before then. See docs/persistence-options.md.
