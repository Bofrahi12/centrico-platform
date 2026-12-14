# CENTRICO 17 — Pilot Page Audit & Optimization (2026-12-14)

Staging only: https://centrico-staging.onrender.com/appartements/centrico-17
(branch `centrico-final-staging`). Production centrico.ma / main untouched.
Backup before edits: `~/workspace/backups/centrico17-pilot-2026-12-14/source-pre.tar.gz`.
Lane audits: `docs/centrico17-lane-a.md` (content/SEO/trust),
`docs/centrico17-lane-b.md` (booking/WhatsApp/languages/gallery/perf/a11y).

## A. Audit — original state
Working (proven): specs 65 m²/2BR/5 guests/4 sleeping/1 bath/floor 2,
Rue Florencia Lt 74 Bendiban consistent page/FAQ/meta/schema; ratings
sourced+dated (Booking 9,8/10 · 4 avis 11/12/2026, Airbnb 4,80★ · 25 avis
13/12/2026, excluded from schema); cancellation free ≤7 days then first
night, payment on arrival, check-in 14–23 / check-out 08–12, free street
parking; works to 31 Dec 2026 auto-expiring, no-alarm + house-rule
disclosures; SEO unique titles, canonical centrico.ma, hreflang ×4 +
x-default, OG/Twitter, FAQ+breadcrumb schema matching visible, no
price/rating schema; booking capacity 5 enforced UI+API (409 CAPACITY),
invalid dates 400 localized ×4, estimate 620×nights, no false
Available/Confirmed («à confirmer par l'administration»), duplicate guard;
WhatsApp wa.me/212660021117 correct encoding, panel/sticky carry dates+
guests; dict 415/415 keys ×4, RTL clean; gallery 8 real photos, 7 room
chips, lightbox focus-trap/Esc/arrows, tour 6 room cards; responsive
360/390/430/768/1280 overflow 0, console 0, internal links 16/16 200,
Lighthouse a11y 100, CLS 0 (perf median 51 via proxy — distorted, remeasure
PSI/phone; earlier staging median 70/LCP 1.38s local lab).

Problems by severity:
- HIGH: balcony sold as fact in hero/story/schema/landings vs «à confirmer»
  in details/FAQ (BALCONY_TO_CONFIRM includes C17, terrace=false).
- MEDIUM: C17 Wi-Fi/kitchen/AC documented on own listing but shown as
  building services "not necessarily in this apartment"; exterior cameras
  undisclosed; assistant filter excluded C17. Floor 2 without no-lift.
  House rule/works/safety buried. «dès 620 MAD» floor unproven (Airbnb
  snapshot 1240/2, Mar 2027). Confirmation page status (already fixed in
  staging branch: real DB status rendered ×4 languages). Availability N+1
  latency under burst. Gallery auto-advance aria-live announcements.
- LOW: duplicate generic alts, og:image size, distances unsourced,
  landings superlative unproven, touch targets <44px some, srcset 1600w
  label vs 1440px file.

## B. Changes (this pilot)
- `lib/editorial.ts`: C17 character+story balcony hedged «(à confirmer)»
  FR/EN/AR/ES — hero, signature, schema description inherit.
- `lib/i18n/landings.ts`: superlative removed, balcony hedged.
- `lib/disclosures.ts`: C17 added to AMENITIES_UNITS (own-listing:
  kitchen, Wi-Fi, workspace, TV, washer, AC, exterior cameras; no
  Nespresso claim) + FLOOR_ELEVATOR_UNITS (2nd floor, no lift, attributed).
  Assistant amenity filter picks C17 up automatically.
- `lib/i18n/index.ts`: price label dès/from/desde/ابتداءً → environ/about/
  unos/حوالي (indicative snapshot, not a proven floor) — all units, honest.
- `components/Gallery.tsx`: counter aria-live removed (no SR loop).
- `tests/centrico17-pilot.ts`: 16 assertions. `tests/assistant.ts`
  expectation updated for C17 amenities. `tests/p0-email-confirmation.ts`
  NODE_ENV cast (build blocker).

## C. Tests
| # | Test | Result |
|---|------|--------|
| 1 | Page loads FR/AR/EN/ES + C2/C12 regression | PASS (200 local build) |
| 2 | Gallery images load | PASS (lane B, 0 broken) |
| 3 | Gallery filters | PASS (lane B) |
| 4 | Fullscreen gallery | PASS (lane B lightbox) |
| 5 | Prev/next navigation | PASS (lane B) |
| 6 | Language switching | PASS (lane B) |
| 7 | Arabic RTL | PASS (lane B + local 200) |
| 8 | Booking rejects invalid dates | PASS (lane B API 400 ×4) |
| 9 | Guest capacity validation | PASS (409 CAPACITY) |
| 10 | WhatsApp CTA | PASS (encoding/dates/guests lane B) |
| 11 | No false confirmation | PASS (status-aware page) |
| 12 | Broken internal links | PASS (16/16) |
| 13 | JS console errors | PASS (0 lane B) |
| 14 | Mobile layout defects | PASS (overflow 0) |
| 15 | SEO metadata | PASS (audit A) |
| 16 | Structured data valid | PASS (matches visible, hedged) |
| 17 | Other apartments unbroken | PASS (C2/C12 200, suites green) |
Suites: centrico17-pilot 16, tour 23, assistant 9, seo 42, core 19 — 0 failed.
tsc clean, production build clean. Local render verified hedged balcony ×5,
«environ 620 MAD / nuit», sans ascenseur, caméras extérieures.
NOT TESTED: real touch swipe/pinch, PSI on staging (quota), production perf.

## D. Remaining blockers (business confirmation)
Balcony/terrace confirmation; official direct price + fees/taxes/min-stay;
Booking identity mapping ex-12 (9,8 on 4 reviews); postal code; payment
methods; iCal sync not connected (manual confirmation preserved); SMTP
guest email logged_only; Contabo SSH; GBP/GSC; deposit/written agreement.

## E. Production readiness
BLOCKED BY BUSINESS CONFIRMATIONS
