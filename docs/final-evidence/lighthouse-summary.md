# CENTRICO — Lighthouse + security/a11y evidence (staging only)

- **Exact URL tested:** `http://127.0.0.1:3600/` (staging only; production /
  DNS / hosting untouched, server not rebuilt/restarted)
- **Date:** 2026-12-14, mobile runs 14:07–14:12 UTC, desktop 14:12–14:19 UTC,
  security/link checks ~14:20 UTC
- **Tooling:** Lighthouse 13.8.0 via `npx lighthouse`, Chromium from
  `~/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome`
  (`CHROME_PATH`), `--chrome-flags="--headless --no-sandbox
  --no-proxy-server --disable-dev-shm-usage"` (localhost — no proxy bridge
  needed or used), categories performance/accessibility/best-practices/SEO.
- **Raw JSON:** `lighthouse/mobile-run1.json`, `mobile-run2.json`,
  `mobile-run3.json`, `desktop-run1.json`, `desktop-run2.json` (this folder).

## Mobile — 3 runs, median

Default mobile emulation (Moto G Power class, 4× CPU slowdown, simulated
slow 4G: RTT 150 ms, ~1.6 Mbps).

| Run | Perf | A11y | Best practices | SEO | FCP | LCP | TBT | CLS | Speed Index | TTI |
|---|---|---|---|---|---|---|---|---|---|---|
| mobile-run1 (14:08:49Z) | 69 | 100 | 100 | 58 | 1,419 ms | 1,419 ms | 3,584 ms | 0 | 3,568 ms | 6,023 ms |
| mobile-run2 (14:10:19Z) | 70 | 100 | 100 | 58 | 1,379 ms | 1,379 ms | 2,961 ms | 0 | 3,348 ms | 5,085 ms |
| mobile-run3 (14:11:48Z) | 69 | 100 | 100 | 58 | 1,381 ms | 1,381 ms | 3,007 ms | 0 | 3,477 ms | 5,376 ms |
| **Median** | **69** | **100** | **100** | **58** | **1,381 ms** | **1,381 ms** | **3,007 ms** | **0** | **3,477 ms** | **5,376 ms** |

LCP = FCP in every mobile run (hero text paints first, no late hero-image
LCP). Server response time (TTFB audit) 77–87 ms on localhost.
**CLS = 0** in all three runs — the most trustworthy local metric here.

**TBT honesty note:** TBT ~3.0 s median is a local-lab number on a shared VM
(1.5 shared CPUs, other services running) under Lighthouse's 4× CPU
slowdown; it is heavily distorted and must not be compared with
PageSpeed Insights field/lab TBT on real hardware. The same applies to the
absolute performance score (69) and TTI: use them only for relative
before/after on this rig. LCP/FCP (~1.38 s simulated) and CLS (0) are the
meaningful signals; even they exclude real network/Render TTFB in
production.

## Desktop — 1 clean run (+1 crashed-screenshot attempt)

`--preset=desktop`. The first two desktop attempts crashed the browser tab
(`TARGET_CRASHED`, in the FullPageScreenshot artifact, after metrics were
gathered — that partial report is kept as `desktop-run1.json`:
performance 88, accessibility 100, FCP/LCP 817 ms, TBT 242 ms, CLS 0.0033,
performance+accessibility categories only). The clean desktop evidence is
`desktop-run2.json` (14:18:55Z, run with `--disable-full-page-screenshot`,
exit 0, no runtime error):

| Run | Perf | A11y | Best practices | SEO | FCP | LCP | TBT | CLS | Speed Index | TTI |
|---|---|---|---|---|---|---|---|---|---|---|
| desktop-run2 | **86** | **100** | **100** | **58** | 629 ms | 629 ms | 291 ms | 0.0033 | 1,442 ms | 1,484 ms |

Single desktop run (not a median); same shared-VM distortion caveat,
smaller in absolute terms because desktop has no CPU/network throttling.

## Accessibility / SEO audit detail

- **Accessibility 100** (mobile ×3 and desktop). One non-scoring audit
  fails: `label-content-name-mismatch` on the header brand link
  (`a.brand`, visible text "CENTRICO / HOSPITALITY · TANGER" vs
  `aria-label="Centrico Hospitality — accueil"`).
- **Best practices 100**, no failing audits.
- **SEO 58** on staging, two failing audits:
  1. `is-crawlable` — blocked by the staging response header
     `x-robots-tag: noindex, nofollow`. Expected and correct for staging;
     it says nothing about production indexability.
  2. `meta-description` — Lighthouse finds no meta description in `<head>`.
     The tag **exists** in the HTML
     (`<meta name="description" content="17 appartements meublés CENTRICO à
     Tanger, Idrissia et Bendiban. …">`, likewise `<title>` and
     `<meta name="robots" content="index, follow">`), but Next.js streams
     the metadata late in `<body>` (head ends at ~1.6 KB; title/description
     appear at ~108 KB into the 241 KB document), so the audit — and any
     crawler that only reads the initial head — does not see it there.
     Recorded as observed; whether production behaves identically was not
     tested in this staging-only lane.

## Security headers (staging, `/`, `/appartements/centrico-2`, `/reservation`)

All three pages returned 200 with the same header set:

```
X-Content-Type-Options: nosniff
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Frame-Options: SAMEORIGIN
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'
  https://www.googletagmanager.com; style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob: https:; media-src 'self'; font-src 'self' data:;
  connect-src 'self' https://www.google-analytics.com
  https://region1.google-analytics.com;
  frame-src https://maps.google.com https://www.google.com;
  frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'
x-robots-tag: noindex, nofollow        (staging)
X-Powered-By: Next.js                  (framework disclosure, minor)
Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate
Set-Cookie: <redacted>
```

## Admin API — unauthenticated = 401

| Request | Result |
|---|---|
| `GET /api/admin/overview` | 401 `{"error":"Non autorisé"}` |
| `GET /api/admin/reservations` | 401 |
| `GET /api/admin/notifications` | 401 |
| `GET /api/admin/units` | 401 |
| `GET /api/admin/clients` | 401 |
| `GET /api/admin/export` | 401 `Non autorisé` |
| `POST /api/admin/reservations` | 401 |

`GET /admin` and `GET /admin/reservations` return 200 with the client-side
admin shell ("Chargement…") and no data; the data APIs above are the gate
and they refuse unauthenticated access.

## Broken-link spot crawl

Seed pages fetched (all 200 except as noted): `/`, `/appartements/centrico-2`,
`/appartements/centrico-10`, `/reservation`, `/contact`, `/ar`, `/en`, `/es`.
All internal `href`s found across them were then fetched:
**209 internal links checked, 209 OK (<400), 0 broken.**
(For completeness: a guessed bare `/appartements` URL returns 404, but no
internal link points to it — it is not a broken link on the site.)

## Verdict

On this shared-VM lab rig: mobile median performance 69 with
FCP = LCP = 1.38 s and **CLS 0**; desktop 86 with FCP = LCP = 0.63 s and
CLS 0.0033; accessibility 100 and best-practices 100 on both. TBT
(mobile ~3.0 s) is shared-VM/4×-throttle distorted — not comparable to
PSI. SEO 58 is a staging artifact (`noindex` header) plus the streamed-
metadata `meta-description` audit failure documented above. Security
headers are present and consistent, admin APIs return 401
unauthenticated, and the 209-link spot crawl found no broken internal
links.
