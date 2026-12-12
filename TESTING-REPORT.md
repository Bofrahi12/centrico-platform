# CENTRICO Platform — Testing Report (Phase 2, 2026-12-11)

Worker E final wave. Method: automated suites + a local E2E harness against
the production build (`next start`, fresh temp SQLite DB, local admin created
**only** in that temp DB — staging admin setup was never touched) + live
verification on staging after deploy. Sample `.ics` files were served from a
local HTTP server; no real Booking/Airbnb account was connected.

## Pre-deploy checks (all green)
| Check | Result |
|---|---|
| `npx tsc --noEmit` | exit 0 |
| `npm test` (tests/run.ts) | **19/19 passed** |
| `npm run test:phase2` (tests/phase2-backend.ts) | **48/48 passed** |
| `npm run build` (next build) | success, all routes compiled |
| tests/phase2-pg.ts (PGlite, Wave 2) | 9/9 (recorded by Worker D; not re-run — VM egress blocks direct Render Postgres) |

## Security regression (local E2E harness, 58/58 checks passed)
- **No public leak:** guest name/phone/email, internal note, iCal export
  token and reservation reference absent from `/`, `/ar`, `/en`,
  `/appartements/centrico-1`, `/appartements/centrico-15`,
  `/proprietes/centrico-1`, `/reservation`, `/sitemap.xml`, `/robots.txt`
  and the public availability API response (conflicts sanitized to
  «Non disponible sur ces dates»). Confirmation page shows only the
  reference supplied in its own URL, no PII/note.
- **Rate limiting:** burst of 12 booking POSTs from one IP → first 10
  processed, then **429** (limit 10/hour/IP on `/api/bookings`).
- **Security headers present:** X-Content-Type-Options, X-Frame-Options,
  Referrer-Policy, Permissions-Policy, Content-Security-Policy.
- **Unauthorized admin blocked:** `/api/admin/reservations`,
  `/notifications`, `/overview`, `/sync`, `/settings`, `/units`, `/export`
  all **401** without a session. Admin page shells render with **no data**
  (API 401 → client redirects to `/admin/login`); no guest data in shell HTML.

## The 12 E2E tests
| # | Test | Method | Result | Evidence |
|---|---|---|---|---|
| 1 | Guest submits booking request → pending + reference | Local API | ✅ PASS | 201, reference `CTR-226F59`, status `PENDING_ADMIN_CONFIRMATION` (Pending), 2 nights, indicative total 1,370 MAD (685×2, priceVerified=false); pending hold blocks availability |
| 2 | Admin receives it | Local API | ✅ PASS | Present in admin reservations list (Pending); notification center: `new_request` alert, pendingCount=1 |
| 3 | Admin approves → dates locked | Local API | ✅ PASS | Status CONFIRMED (Approved); availability for those dates = unavailable |
| 4 | Approval notification, honest status | Local API | ✅ PASS | `approved` recorded (admin dashboard + email); email status **`logged_only`**, smtpConfigured=false, sent=0 — never claimed sent |
| 5 | Pay at arrival recorded | Local API | ✅ PASS | record_payment 1,370 MAD cash → `payment_status=paid_at_arrival`, balanceDueMad=0 |
| 6 | Two overlapping requests cannot both be approved (incl. concurrent) | Local API, parallel | ✅ PASS | Overlapping request vs confirmed → 409; 4 concurrent overlapping submits → exactly one 201, three 409; 2 concurrent approvals of same reference → exactly one 200, one 409 (invalid transition) |
| 7 | Booking.com-format sample .ics import blocks dates | Local sample server + admin sync | ✅ PASS | Sync honestly `connected={booking_com:false, airbnb:false}` before URLs; after setting sample URL on centrico-3: imported=1, 2027-05-10→12 unavailable, guest booking on those dates → 409 |
| 8 | Airbnb-format sample .ics import blocks dates | Local sample server + admin sync | ✅ PASS | Same on centrico-4: imported=1, 2027-06-10→12 unavailable, guest booking → 409 |
| 9 | Availability updates after admin cancels | Local API | ✅ PASS | Cancel pending → dates free; rebook → approve → cancel confirmed → dates free again |
| 10 | Mobile layouts 390px + 393px, FR + AR RTL | Headless Chromium screenshots, viewed | ✅ PASS | Home FR 390, home AR 390 (rtl), apartment centrico-15 FR 390 + AR 393, booking FR 393 + AR 390, admin login/setup 390 + 393: `overflowX=false` everywhere (docScrollW = viewport), 0 console errors, 0 broken images; screenshots visually inspected. Note: Google Maps iframe failed to load in the local sandbox (proxy), not an app error |
| 11 | Unauthorized admin access blocked | Local API/pages | ✅ PASS | All `/api/admin/*` tested → 401; admin shells contain no data, client redirects to login. Also verified live (see below) |
| 12 | Persistence live after restart (Postgres) | Staging, guest-only, admin setup untouched | ✅ PASS (see Live section) | Test booking `CTR-C8B13A` pending, hold blocks dates, survives service restart, setup still needed=true |

## Live verification (staging, https://centrico-platform.onrender.com)
Deploy: commit `a795b71` on branch `centrico-staging` (140 curated files,
secrets scan clean, tree verified via GitHub API), Render deploy
`dep-dce39pbncjis73bo2rj0` live 2026-12-11 17:39 UTC (~100 s). Boot log:
«Seeded 2 properties, 11 provisional units», no DB-init errors. This was the
first Postgres boot (fresh DB): admin setup reopened, as expected.

- Home FR 200 (`lang=fr-MA dir=ltr`), AR 200 (`lang=ar-MA dir=rtl`),
  EN 200; WhatsApp prefilled link `wa.me/212660021117` present.
- `/appartements/centrico-15` + `/ar` + `/en` variants 200;
  `/proprietes/centrico-1|2` (+AR/EN) 200; reservation + contact
  FR/AR/EN 200.
- Sitemap: **54 URLs** with fr/ar/en hreflang alternates; robots.txt
  disallows /admin, /api/, confirmation pages.
- Security headers present live (CSP, X-Content-Type-Options,
  X-Frame-Options, Referrer-Policy, Permissions-Policy).
- Availability search: 11 units, real indicative quotes (C1 2 nights =
  1,370 MAD, priceVerified=false; C15 no price → null/«Selon les dates»).
- `/api/admin/setup` → `{"needed":true}` — **admin account NOT created by
  the agent**; `/admin` shows first-run setup. Unauthorized
  `/api/admin/*` → 401 live.
- **Performance note (honest):** pages ~1–2.5 s; availability search and
  booking submit ~7–17 s warm on the free Postgres (many small queries,
  throttled free DB), first call after idle up to ~60 s; one booking POST
  timed out client-side at 90 s and did not land, retry succeeded in
  8.3 s. Pool raised to 10 / idle 60 s in the follow-up commit; warm availability then measured 1.25–1.4 s, though the first call right after a deploy still timed out once at 90 s before succeeding — cold-pool behaviour on the free tier. Free web
  service also spins down after ~15 min idle (~1 min cold start).

### Test 12 — persistence (guest-only, admin setup untouched)
1. Submitted clearly-marked test booking on staging: centrico-15,
   2027-08-10 → 2027-08-12, «TEST Persistence Phase2» →
   **201, reference `CTR-C8B13A`, Pending**.
2. Availability for those dates: centrico-15 **unavailable** (hold blocks);
   confirmation page `/reservation/confirmation?ref=CTR-C8B13A` resolves
   with the reference; `/api/admin/setup` still `needed=true`.
3. Follow-up commit `acf377a` redeployed live 18:01 UTC — booking still
   blocked the dates, confirmation still resolved, setup still needed.
4. **Explicit restart via Render API 18:07 UTC** (new process, boot log
   «Database already seeded, skipping»): after return,
   `/api/admin/setup` → `needed=true`, confirmation `CTR-C8B13A` → 200 with
   reference, availability centrico-15 2027-08-10→12 → **unavailable**
   (1.4 s), unauthorized admin APIs → 401. **Postgres persistence proven
   without touching admin setup.** The test booking expires automatically
   in 24 h; it cannot be deleted without admin access, by design.
- Live mobile screenshots (home FR 390 + home AR 390 RTL) taken and
  visually inspected: no overflow, 0 console errors, 0 failed requests.

## Honest limitations
- Booking.com / Airbnb are **NOT connected** (no iCal export URLs provided);
  tests 7–8 used local sample files in each platform's format.
- Email is **log-only** until SMTP is configured; nothing was sent.
- Inventory (11 units) and prices remain provisional/indicative.
- Free Render Postgres expires **2027-01-10**; decision deadline
  **2026-12-31** (upgrade $6/mo or migrate to Neon free).
