# CENTRICO 2026 Luxury Interactive Redesign — Report (2026-12-12)

Staging: https://centrico-platform.onrender.com (noindex, unchanged).
Backup before work: `~/workspace/backups/centrico-pre-redesign2026-2026-12-12.tar.gz`.
Audits followed: `docs/REDESIGN-2026-AUDIT-FRONTEND.md`,
`docs/REDESIGN-2026-AUDIT-CONTENT.md`, `docs/REDESIGN-2026-AUDIT-PERF-DEPLOY.md`.
No new dependencies, no WebGL, no scroll hijacking, admin untouched,
booking logic / manual confirmation / pay-on-arrival / flags OFF preserved,
images still unoptimized + pre-generated WebP srcset.

## Hero

- H1 is now **THE ART / OF STAYING** (two lines, `OF STAYING` italic
  champagne), word-mask stagger reusing `HeroWords`, `aria-label` on the H1,
  exactly one H1 per page (verified in browser).
- Localized supporting line in serif italic directly under the H1:
  FR «Découvrez un séjour *plus raffiné à Tanger*»,
  EN "Discover a More *Refined Stay in Tangier*",
  AR «اكتشفوا إقامة *أرقى في طنجة*»,
  ES «Descubra una estancia *más refinada en Tánger*».
- Animated CENTRICO wordmark (letter-spacing settle + hairline rules),
  Explore Apartments CTA (magnetic on desktop, animated arrow),
  scroll indicator kept, full-screen cinematic real-photo slideshow with
  slow Ken Burns zoom + strengthened subtle overlay + text-shadow.
- Staggered entrance via explicit `--hero-i` per child (DOM-order-proof,
  replaces fragile nth-child coupling).
- Slogan line removed from the title stack (still in JSON-LD/footer).
- Mobile: cinematic `100svh` title block at 360/390/430, booking bar
  docked below the hero fold in flow; zero horizontal overflow
  (scrollWidth == innerWidth measured at 360/390/430/768/1024/1440 ×
  FR/AR/EN/ES home + building + unit = 36/36 OK).

## Animations / motion implemented

- Mask/text reveals distributed: all 13 home H2s use `Reveal variant="text"`;
  building cards, intro collage, guide cards and featured chapter media use
  `Reveal variant="image"` (clip wipe + inner settle, RTL mirrored).
- Parallax editorial kept (hero, silence manifesto, building/unit heroes).
- Magnetic desktop: header Réserver (existing) + both hero CTAs.
- Premium card hover + new subtle 3D tilt (`components/Tilt.tsx`, modelled
  on Magnetic; ±4°, fine-pointer/hover only, rAF, inert on touch and
  reduced-motion) on collection card media and building cards.
- New horizontal editorial rail (`components/EditorialRail.tsx`) replacing
  the home gallery mosaic: native overflow-x + scroll-snap, arch media,
  captioned real photos, hairline progress (rAF scaleX), prev/next buttons
  ≥48px, keyboard-focusable track (ArrowRight verified 0 → 558px),
  RTL-signed button deltas, no wheel interception.
- Compact-on-scroll header: rAF-throttled handler, `setScrolled` only on
  boolean change; brand sub-line collapses, brand 26→22px (18px mobile),
  padding 16→8px.
- Page transitions: existing cross-document view transitions kept.
- Counters: verified values only (2 addresses / 11 apartments /
  9,1 Booking.com now labelled «Exemple · … · Centrico 1»).
- Gold quieting: infinite pulses killed (`mxArchGlow`, `mxRulePulse`,
  `mxStatRule`, collage float), WA pulse slowed 3.4s → 5s, nav-indicator
  glow removed, eyebrows/rules back to bronze (unit accents second).
- Contrast fixes: `--muted #7d7263 → #6f6350` (4.22 → 5.27:1 on ivory),
  `--bronze #9a7b4f → #85683f` (3.54 → 4.65:1); champagne decorative /
  large-on-dark only.
- CLS fixes: date-readback always rendered in reserved 24px space
  (`v3-date-readback` class now applied), search-note min-height,
  counter min-width, featured chapter `sizes="220px"` bug fixed to
  `(max-width:860px) 100vw, 720px`, availability thumbnail now uses the
  API `photo` cover (WebP variant) instead of a hardcoded slug pattern.
- Reduced-motion + no-JS safe (verified by emulated screenshots):
  hero static, wordmark/tilt/rail snap softened, nothing hidden.

## Apartments / cards / detail / booking bar

Editorial cards kept and polished (tilt media, hover shadow, arch);
rating pills now always carry review count **or** checked date
(C15 9,7 / C16 9,4 no longer naked — «relevé le 11/12/2026»);
Airbnb scores formatted to 2 decimals (4,80), Booking to 1;
honest prices unchanged (C1/C2/C4 indicative only, others «Selon les
dates»); CENTRICO 1 (Idrissia) vs CENTRICO 2 (Bendiban) kept distinct
(district labels, character lines, arch vs square treatments);
booking bar mobile-easy (52px inputs, 16px font, reserved readbacks).

## Content fixes (audit B)

- **P0 fixed:** Booking 9,5 (Centrico 4) was labelled «Note moyenne des
  avis Google» in all 4 languages. `ratings.notes` is now keyed by
  `noteKey` on each rating object (decoupled from array index), notes
  realigned to Booking/Airbnb, duplicate in-note dates removed (single
  checked-date line per card). Regression test added to
  `tests/organic.ts` (every note names its own source, none says Google).
- C2 70 m² claim removed from family landing (4 languages; surface
  «à confirmer» stated).
- C12 no longer presented as one-bedroom (about, editorial intro,
  PropertyView practicals — bedrooms «à confirmer»).
- «Sept pieds-à-terre» → «six pieds-à-terre et un grand familial»
  (home-sections, editorial character, 4 languages).
- «Capacités vérifiées» → capacities stated, confirmed on request
  (landings + seo FAQ, 4 languages).
- Rating pills count/date (above); home 9,1 stat labelled as example.
- Guest emails/WhatsApp templates: unit name cleaned + localized via new
  `guestUnitName()` (no more «Centrico 5 (à vérifier)» to guests) in
  `lib/booking.ts` + `lib/notify.ts`.
- Legal identity placeholders added to Conditions §10 in 4 languages
  (raison sociale/forme, RC, ICE, identifiant fiscal, capital, directeur
  de la publication, email, hébergeur — all «à confirmer», nothing invented).
- ES defect fixed: `/es/guide-tanger`, `/es/guide-idrissia-bendiban`,
  `/es/a-propos` now serve `.es` metadata **and** document (verified live
  title «Guía de Tánger…»).
- Also: AR/ES «most reviewed» mistranslation fixed (الأكثر تعليقًا /
  el más comentado), AR email placeholder neutralised, FacilitiesGrid
  now filters unattested security/surprises like every other surface.

## Modified files

- New: `components/Tilt.tsx`, `components/EditorialRail.tsx`,
  this report, `docs/redesign-2026-screenshots/` (17 PNG, local only).
- `app/globals.css` (one append-only REDESIGN-2026 stratum, +184 lines),
  `app/es/guide-tanger/page.tsx`, `app/es/guide-idrissia-bendiban/page.tsx`,
  `app/es/a-propos/page.tsx`
- `components/views/HomeView.tsx`, `ApartmentView.tsx`, `PropertyView.tsx`,
  `components/Sections.tsx`, `Collection.tsx`, `Chrome.tsx`,
  `AvailabilitySearch.tsx`, `format.tsx`
- `lib/i18n/dict.ts`, `lib/i18n/index.ts`, `lib/i18n/about.ts`,
  `lib/i18n/landings.ts`, `lib/i18n/home-sections.ts`, `lib/i18n/policy.ts`,
  `lib/editorial.ts`, `lib/seo.ts`, `lib/booking.ts`, `lib/notify.ts`
- `tests/organic.ts` (+4 rating-honesty checks)

## Performance / responsive results

- Per-route JS gzip (build manifest): home 151.3 KB (audit baseline
  ~150 KB; +1.3 KB for Tilt+Rail), unit 146.9 KB, reservation 135.3 KB.
  CSS 24.3 KB gzip (baseline 23.6 KB). No material regression.
- Overflow sweep 36/36 OK (above). One H1 per page verified.
  Keyboard rail scroll + compact header verified in Chromium.
  Reduced-motion and no-JS home screenshots verified visually.
- Screenshots viewed and iterated: desktop hero title reduced
  148 → 128px cap so proof + booking bar enter the first viewport;
  overlay strengthened for AR support-line contrast; rating pill date
  shortened so C15 pill fits one line on mobile.

## Screenshots (`docs/redesign-2026-screenshots/`, not deployed)

home-desktop-1440, home-mobile-390, home-mobile-360, home-mobile-430,
home-ar-mobile-390, home-es-desktop-1440, collection-desktop-1440,
collection-mobile-390, gallery-rail-desktop-1440, gallery-rail-mobile-390,
unit-desktop-1440, unit-mobile-390, building-desktop-1440,
building-mobile-390, home-reduced-motion-390, home-nojs-390,
header-compact-desktop.

## Tests

- `npx tsc --noEmit` clean; `npm run build` clean (home First Load 155 kB).
- Suites: test 19, test:phase2 63, test:vision5 17, test:organic 25,
  test:seo 42, test:ultimate 51, test:es 120 → **337 passed, 0 failed**.
- Local server smoke: FR/AR/EN/ES home, unit, building, reservation,
  ES guide/about, conditions all 200; hero headline + support present;
  sitemap 100 URLs; availability API 11 units; admin API 401;
  staging `x-robots-tag: noindex, nofollow` present.

## Deploy

- Curated staging allowlist (app/components/lib/public/db/scripts/tests/
  prisma + docs/*.md + docs/units/*.md + root config/docs): **810 files**,
  excluding `.next`, `node_modules`, `data`, `backups`, `*.db`, `.env*`
  (except `.env.example`, placeholders only), screenshots, `tsbuildinfo`.
  Filename blocklist scan clean; content secrets scan clean (only
  placeholder/test assignments and the audit's own pattern list matched).
  Project root was never pushed directly.
- Push: `gh-push-dir.py push-dir centrico-platform <staged-dir>` →
  commit **`fe49f7e`**, 810 files, repo `Bofrahi12/centrico-platform`.
  Remote tree verified via GitHub API: 810 blobs, 0 blocklisted paths,
  report + Tilt + EditorialRail present. (The repo copy of this report
  predates this Deploy section; the local copy is the complete one —
  a second 810-blob push for one docs section was not feasible.)
- Render auto-deploy live by 22:52 UTC. Live-verified:
  FR/AR/EN/ES home 200 with `r26-hero-title` present and zero
  Google-note text; unit/building/reservation/ES-guide/conditions 200;
  ES guide title in Spanish; sitemap **100** URLs; availability API
  **11** units; admin API **401**; staging `x-robots-tag: noindex,
  nofollow` present.

## Remaining management-approval items (only where necessary)

- Legal identity values (RC/ICE/fiscal/capital/director/email/host) —
  placeholders live, values needed from management.
- Verified inventory/prices, unit map + iCal, domain/DNS, GBP/Ads access,
  cancellation/payment/deposit policies — unchanged, for the technician
  meeting; instant-booking/online-payment flags remain OFF and copy must
  be re-approved before any flip.
- Free PostgreSQL expiry decision before 2026-12-31 (unchanged).
- Owner phone verdict on the new hero/rail before calling it final.
