# CENTRICO PageSpeed Phase 2 + 2b — staging report 2026-12-14

## Production status (exact)
- Phase 2 (tour CSS split, globals trim, hero delay trim) WAS deployed to
  centrico.ma before the staging-only override arrived: commit `50c4ff6`
  (parent `67ede1a`), live home 200 verified.
- Phase 2b below is LOCAL/STAGING ONLY. Nothing pushed, no DNS/hosting
  change, production stays on Render. Awaiting explicit approval to publish.

## Disk cleanup
pip + npm caches removed (rebuildable): free space 37G → 40G (~3G freed).
No project files touched. Backup: `~/workspace/backups/centrico-phase2b-staging-2026-12-14/`
(local DB copy + source tarball, media excluded).

## Phase 2b change
Client components no longer import the four dictionaries (107KB source).
New `lib/i18n/client.ts` (pure helpers, tiny guest/night tables) and
`lib/editorial-client.ts` (room labels + 10 LUX keys). Chrome, SmartCta,
Gallery, UnitBookingPanel, ReservationForm, ContactForm, AvailabilitySearch
receive server-passed string slices as props. Copy/languages/RTL unchanged.
tsconfig now excludes docs/backups (stale backup copies broke tsc).

## Bundle before/after (production build, First Load JS)
- Home: 159 kB → 136 kB
- Apartment: 157 kB → 134 kB
- Reservation: 140 kB → 116 kB
- Contact: → 128 kB
- Dictionary chunk (122,866 B) gone from client chunks; total static
  chunks 1,320,071 → 1,226,278 B.

## Staging tests (local prod build, http://127.0.0.1:3100 — local lab only)
- Home FR/AR/EN/ES, contact FR/AR, reservation FR/EN, confirmation
  (invalid ref honest state): all 200, overflow 0.
- All 17 apartment pages: 200, overflow 0 (390px); AR C16 + home at
  320px overflow 0; C2 desktop 1440 overflow 0.
- Availability API: 200, 17 results. Booking create (local DB):
  reference issued, confirmation page shows it, test row deleted.
- Console/page/HTTP errors: none.
- Suites: 19+17+25+42+51+120+21+18+30+16 passed; phase2 suite
  64 passed / 2 failed — stale expectations unrelated to 2b
  (photo total expects 138, now 147 after Booking photos; insert-missing).

## Lighthouse (local lab, shared VM — NOT PageSpeed Insights)
- Mobile: score 57, FCP 1.4s, LCP 4.1s, TBT 2,580ms, CLS 0, SI 3.6s.
  TBT is CPU-throttle/shared-VM distorted; do not compare to PSI.
- Desktop: score 93, FCP 0.7s, LCP 1.0s, TBT 160ms, CLS 0, SI 1.5s.
- PSI API re-test: 429 quota exceeded. Baseline (user PSI mobile):
  FCP 1.5s, LCP 2.8s, TBT 130ms, SI 8.5s. Real before/after needs
  approved publish + PSI re-run on phone.

## Changed files (staging, uncommitted)
lib/i18n/client.ts (new), lib/editorial-client.ts (new),
components/{Chrome,SmartCta,Gallery,UnitBookingPanel,ReservationForm,
ContactForm,AvailabilitySearch,PolicyPage}.tsx,
components/views/{Home,Landing,Property,Apartment,Contact,Reservation}View(s).tsx,
tsconfig.json, this doc.

## Approval needed
Publish Phase 2b to centrico.ma? (Phase 2 already live, see above.)
