# CENTRICO — Mobile performance verification (STAGING ONLY) 2026-12-14

No deploy, no DNS/hosting change. Production centrico.ma untouched.
Staging = local production build (Phase 2 + 2b) at http://127.0.0.1:3100
(local lab URL only — not publicly reachable).

## 1. PageSpeed Insights
PSI cannot test the staging URL: it is localhost, Google's servers cannot
reach it, and creating a public staging URL would require a deploy (not
authorized). PSI API for the LIVE baseline was attempted
(https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=https://centrico.ma/&strategy=mobile)
→ HTTP 429 quota exceeded (no API key). Live baseline remains the user's
PSI mobile run 2026-12-13: FCP 1.5s, LCP 2.8s, TBT 130ms, CLS green,
SI 8.5s, server ~1.5s. Real PSI before/after requires approved publish +
PSI re-run.

## 2. Lighthouse mobile ×3 (consistent conditions)
Lighthouse 13.8.0, headless Chromium 153, form-factor=mobile, simulated
throttling, URL http://127.0.0.1:3100/ , runs 01:20:55–01:21:40 UTC.

| Run | Score | FCP | LCP | TBT | CLS | SI | TTI | TTFB |
|---|---|---|---|---|---|---|---|---|
| 1 | 56 | 1.41s | 4.29s | 2,467ms | 0 | 3.08s | 4.90s | 70ms |
| 2 | 57 | 1.38s | 4.15s | 2,343ms | 0 | 3.06s | 4.66s | 36ms |
| 3 | 57 | 1.37s | 3.97s | 2,776ms | 0 | 3.21s | 5.01s | 35ms |
| **Median** | **57** | **1.38s** | **4.15s** | **2,467ms** | **0** | **3.08s** | **4.90s** | **36ms** |

INP: not measurable in lab navigation runs (field metric); TBT is the lab
proxy. Desktop same build/URL: score 96, FCP 0.61s, LCP 0.95s,
TBT 130ms, CLS 0, SI 1.27s.

## 3. Shared-CPU distortion — confirmed
- VM load during runs 1.44–2.76 on 4 shared vCPUs (other agents/services
  running); main-thread work median 7,983ms mobile vs 1,861ms desktop;
  13 long tasks, worst 1,348ms.
- TBT median 2,467ms local vs 130ms on user's real PSI and 130ms local
  desktop — the mobile CPU throttle (4×) multiplies an already-contended
  shared CPU. Scores/LCP/TBT here are upper-bound lab numbers, NOT
  comparable to PSI. CLS 0 and FCP/SI are the trustworthy local signals.
- TTFB local 35–70ms proves server code is fast; live PSI server ~1.5s is
  Render free-tier, not the app.

## 4. Resource investigation (median run)
25 requests, 653KB transfer: Images 317KB (7, WebP 828w, largest 110KB
centrico-4 hero slide), Scripts 146KB (9; First Load JS 136KB after 2b),
Fonts 105KB (3 woff2, 2 preloaded), CSS 29KB (2 sheets; tour CSS split
out), Document 49KB gzip. Audits: unused CSS est. 15KiB, unused JS est.
21KiB, 2 non-composited animations, no image-format/responsive/offscreen
failures flagged, font-display ok. LCP element = hero text (Phase 1
finding); hero image preloaded fetchpriority=high, right-sized.

## 5. Before / after
- Bundle: home First Load JS 159→136KB, apartment 157→134KB,
  reservation 140→116KB (Phase 2b); main CSS 147,037→138,583B (Phase 2).
- Local Lighthouse mobile before 2b (single run): 57 / FCP 1.4 / LCP 4.1 /
  TBT 2,580 / CLS 0 / SI 3.6 → median after: 57 / 1.38 / 4.15 / 2,467 /
  0 / 3.08. No score claim — CPU noise dominates; payload reduction is
  the measured win.
- Live PSI baseline (user, pre-Phase2): FCP 1.5 LCP 2.8 TBT 130 SI 8.5.
  Post-publish PSI re-run needed for the real comparison.

## 6. Functional retest (staging, Playwright Chromium)
- Widths 320/360/375/390/430 × (/, /ar, /appartements/centrico-2):
  all 200, horizontal overflow 0, burger 44×44 fully visible (AR mirrored).
- All 17 apartments /appartements/centrico-1…17 at 390px: 200,
  overflow 0, booking panel present.
- Languages: / FR, /ar RTL, /en, /es, /reservation, /ar/reservation,
  /contact: 200, correct dir/titles.
- Availability API 2027-01-12→14: 200, 17 results. Booking create
  (local DB): 201, reference CTR-… issued, confirmation page shows it,
  test row deleted. Invalid-ref confirmation: honest state.
- Console/page/HTTP errors across all checks: 0.

## Exact test URLs
Staging base http://127.0.0.1:3100 — /, /ar, /en, /es,
/appartements/centrico-{1..17}, /reservation, /ar/reservation,
/en/reservation/confirmation?ref=INVALID, /contact.
Lighthouse JSON: /tmp/centrico-lh/mobile-{1,2,3}.json, desktop.json.

## Verdict / next
Staging build is functionally clean; mobile lab score is CPU-distorted,
payload wins are real and measured. Waiting explicit approval before
publishing Phase 2b and before Phase 3 (Smart Assistant). No deploy done.
