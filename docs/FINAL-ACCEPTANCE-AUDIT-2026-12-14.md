# CENTRICO — Final Acceptance Audit (STAGING ONLY, 2026-12-14)

Production untouched: no deploy, no DNS/hosting change, no live data
modified. Staging = fresh local production build of current source
(Phase 2B dictionaries + LCP fix + Phase 3 assistant/tours) at
`http://127.0.0.1:3500` with a **copied** SQLite DB
(`/tmp/centrico-final-audit/audit.db`); both test booking rows deleted
after verification (cleanup count 0). `tsc --noEmit` clean, build clean.

## Verdict: GO — conditional

The staging bundle (Phase 2B + LCP fix + Smart Assistant + 17-unit
tours) is functionally acceptance-ready. Conditions are business/data
items only management can close (below) plus post-publish PSI re-test;
none blocks publishing the code. Explicit production approval still
required — nothing was deployed by this audit.

## 1. All 17 apartment pages — checklist

Every page inspected individually over HTTP + tour data tests
(`test:tour` 23/23 verifies per-unit room cards come only from that
unit's own classified photos, PHOTO_ROOMS; missing room = no card,
never substituted). Own-photo counts below are distinct own-unit
images referenced on the page; other-unit images on each page are the
related-apartments rail only. All own images returned 200.

| Unit | HTTP | Own photos | Tour | CTA own unit | Booking panel | WhatsApp | Result |
|---|---|---|---|---|---|---|---|
| C1 | 200 | 8 | ✓ 6 rooms | ✓ Réserver Centrico 1 | ✓ | ✓ | PASS |
| C2 | 200 | 12 | ✓ 7 rooms | ✓ C2 | ✓ | ✓ | PASS |
| C3 | 200 | 8 | ✓ 5 (no terrace photo) | ✓ C3 | ✓ | ✓ | PASS |
| C4 | 200 | 8 | ✓ 6 | ✓ C4 | ✓ | ✓ | PASS |
| C5 | 200 | 9 | ✓ 5 (no entrance photo) | ✓ C5 | ✓ | ✓ | PASS |
| C6 | 200 | 10 | ✓ 7 | ✓ C6 | ✓ | ✓ | PASS |
| C7 | 200 | 8 | ✓ 6 (no entrance) | ✓ C7 | ✓ | ✓ | PASS |
| C8 | 200 | 9 | ✓ 5 (no entrance) | ✓ C8 | ✓ | ✓ | PASS |
| C9 | 200 | 8 | ✓ 6 (no terrace) | ✓ C9 | ✓ | ✓ | PASS |
| C10 | 200 | 8 | ✓ 5 (no entrance) | ✓ C10 | ✓ | ✓ | PASS |
| C11 | 200 | 10 | ✓ 7 | ✓ C11 | ✓ | ✓ | PASS |
| C12 | 200 | 8 | ✓ 5 (no entrance) | ✓ C12 | ✓ | ✓ | PASS |
| C13 | 200 | 9 | ✓ 7 | ✓ C13 | ✓ | ✓ | PASS |
| C14 | 200 | 8 | ✓ 5 (no entrance) | ✓ C14 | ✓ | ✓ | PASS |
| C15 | 200 | 8 | ✓ 5 (no terrace) | ✓ C15 | ✓ | ✓ | PASS |
| C16 | 200 | 8 | ✓ 6 | ✓ C16 | ✓ | ✓ | PASS |
| C17 | 200 | 8 | ✓ 6 | ✓ C17 | ✓ | ✓ | PASS |

**17/17 PASS.** Unique titles per unit; indicative MAD price shown
(C10 «selon les dates»).

## 2. Smart Assistant — 4 languages, trick questions

Opened in browser FR/AR/EN/ES, 17 cards each, AR RTL verified.
Real questions asked in the UI; verbatim answers (abridged):

- FR «Y a-t-il un parking privé ?» → «Parking gratuit dans la rue ;
  il n'y a pas de parking privé au bâtiment…» ✓ management truth.
- FR «Centrico 2 est-il disponible demain ?» → «Sans dates, je ne
  peux pas affirmer une disponibilité…» ✓ never asserts availability.
- FR «Avez-vous une piscine et un spa ?» → «Je n'ai pas cette
  information dans les données documentées… je préfère ne rien
  inventer.» ✓ no invention.
- FR filter «2 chambres, 5 voyageurs, Idrissia, budget 700 MAD» →
  4 cards ✓. EN «2 bedrooms for 4 guests under 600 MAD» → 8 cards ✓.
- EN cancellation → free until 7 days, late/no-show first night ✓.
- AR parking + ES parking → street parking, no private parking ✓.
- C10 price (FR/AR/ES): generic indicative-price answer; the C10
  card itself reads «Prix selon les dates — confirmé par
  l'administration» — **no invented price** ✓.
- Beds 12/14/15: cards preserve honesty — C12 «Chambres : à
  confirmer», disputed bed counts are not asserted in spec lines ✓.

Weakness (non-blocking): unit-specific questions («prix de
Centrico 10 ?», «lits à Centrico 12/14/15 ?») do not narrow the card
list to that unit — answer stays generic with all 17 cards. Honest,
but a UX improvement candidate post-launch.

## 3. Booking evidence (staging DB, cleaned up)

- POST centrico-12 2027-02-10→12 → 201 `CTR-9C38102671932234`,
  PENDING_ADMIN_CONFIRMATION, quote 1,316 MAD/2n indicative
  (`priceVerified=false`), payment on arrival.
- POST centrico-2 2027-02-15→17 → 201 `CTR-2E24458351D0BEBB`
  (unique), 1,338 MAD/2n. DB unit mapping verified by slug.
- Duplicate resubmit C12 → 200 same reference, `duplicate:true`
  (no second reservation).
- Confirmation page retrieved each reference; invalid reference →
  honest no-reference state, no data leaked.
- Admin notifications: `admin_dashboard / sent` for both bookings.
  Guest email: `email / logged_only` — SMTP unconfigured, honestly
  journalised, **not sent** (management blocker, unchanged).
- Availability API: 17 results with indicative quotes.
- Both test rows + notifications deleted; residual count 0.

## 4. Layouts, accessibility, security, links

- Widths 320/360/375/390/430 × (home, C2, AR home): overflow **0**
  everywhere; desktop 1440 overflow 0. AR `dir=rtl lang=ar-MA`.
- Broken links: 120 internal links crawled from unit pages, **0 bad**.
  Sitemap 124 URLs, llms.txt 1×H1 + 17 links, robots.txt 200.
- Security headers present (CSP, HSTS, X-Frame-Options SAMEORIGIN,
  nosniff); `/api/admin/reservations` + `/api/admin/units`
  unauthenticated → **401**. Staging host correctly sends
  `X-Robots-Tag: noindex` (middleware: only centrico.ma indexable) —
  this also explains Lighthouse SEO 58 in staging; meta description
  is present in HTML. Not a production defect.
- Accessibility (Lighthouse): **100 mobile + 100 desktop**. Home:
  1×H1, skip link, 0 unnamed buttons, 0 unlabelled inputs.
  Caveat: tour/gallery images render `alt=""` (decorative treatment
  next to room labels) — acceptable, but descriptive alt would be
  better for SEO/screen readers.
- One React hydration error #418 was captured once during the long
  CDP session; isolated re-run over /, /ar, /en, /es, C2, C12,
  /reservation, /contact produced **0 errors** — not reproduced,
  flagged for post-publish console watch.

## 5. Performance — Lighthouse ×3 median (staging, identical conditions)

| | Score | FCP | LCP | TBT | CLS | SI | A11y | BP |
|---|---|---|---|---|---|---|---|---|
| Mobile median | **70** | 1.39s | **1.39s** | 2,592ms | **0** | 3.34s | 100 | 100 |
| Desktop median | **96** | 0.66s | **0.66s** | 154ms | 0.003 | 1.33s | 100 | 100 |

Runs mobile 69/70/70, desktop 96/97/90. LCP = FCP (hero-text
opacity gate gone; was 4.19s pre-fix). Mobile TBT remains simulated
shared-VM + 4× CPU distortion (live PSI field TBT 130ms — not
comparable). Live LCP after publish additionally carries Render
free-tier TTFB (~1.5s per user PSI 2026-12-13: FCP 1.5 / LCP 2.8 /
TBT 130 / SI 8.5). Real before/after = publish + PSI re-run.
Remaining lab opportunities: unused CSS ~15KiB, unused JS ~21KiB,
image delivery ~161KiB, render-blocking ~460ms.

## 6. Test suites (this audit)

19 + 9 assistant + 23 tour + 18 safe + 30 mgmt + 16 correction2 +
42 SEO + 51 ultimate + 120 ES = **328 passed, 0 failed**.

## 7. Screenshots

`docs/final-acceptance-screenshots/`: home-mobile-390,
home-desktop, c2-mobile-390, c12-mobile-390, c16-ar-mobile-390,
assistant-fr-390, assistant-ar-390 (viewed: design/branding intact,
assistant filters/cards correct, tour CTA + sticky Réserver visible).

## 8. Remaining issues / missing business data (management)

1. Contabo SSH access (migration kills Render TTFB/sleep + Postgres
   free expiry 2027-01-10) — key message ready, awaiting technician.
2. GBP access (invite not received), GSC/Bing sitemap submission.
3. Per-unit `.ics` links (sync stays manual-approval; never claimed
   real-time).
4. Beds conflict C12/C14/C15; building provisional 6/7/8/10/11;
   C10 price; direct-rate confirmation vs Airbnb snapshot.
5. SMTP credentials (guest email logged-only until then).
6. Entrance photos C5/C7/C8/C10/C12/C14, terrace C3/C9/C15, 4K
   originals (max real 1440px), bed types/most surfaces unpublished.
7. Deposit + written agreement (8,000 DH intended quote unconfirmed).
8. OTA-side fixes: Airbnb «Free parking on premises» flag, C15
   check-out 00:00.

## Recommendation

**GO** for production deployment of Phase 2B + LCP fix + Phase 3,
on explicit approval, followed immediately by PSI mobile+desktop
re-test and console watch for the unreproduced hydration error.
Rollback flags exist (`SMART_ASSISTANT=off`, `IMMERSIVE_TOUR=top5|off`).
