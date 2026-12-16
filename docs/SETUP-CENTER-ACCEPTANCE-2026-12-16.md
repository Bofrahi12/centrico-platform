# Admin Setup Center — acceptance test 2026-12-16

Scope: deployed staging route
https://centrico-staging.onrender.com/admin/integrations (commit
a2e0290) + full authenticated flow on a LOCAL synthetic server/DB.
Staging only; production untouched; nothing activated; no real
credentials, messages, emails, bookings, prices, DNS or hosting
changed. No code deployed (report-only + new acceptance test file).

## Blocker: no authorized staging test account

`GET /api/admin/demo-access` on staging returns **403
`{"enabled":false}`** — demo access is disabled and no staging test
account is available. Real admin credentials were not requested or
used. Authenticated acceptance therefore ran against a local
production build (`next start`) with a fresh synthetic SQLite DB,
synthetic owner (`owner@accept.local`) and synthetic values only.
Deployed staging was tested unauthenticated + via its JS chunk.

## Results

### Deployed staging (unauthenticated)
- PASS `/admin/integrations` 200, `/admin/login` 200.
- PASS `GET /api/admin/integrations` unauthenticated → 401.
- PASS `POST /api/admin/integrations` unauthenticated → 401.
- PASS deployed page chunk contains all 7 section labels FR
  (Vue d'ensemble, iCal, WhatsApp, Gmail SMTP, Annulation, Preuves
  appartements, Rapport) and AR strings (نظرة عامة، الإلغاء، أدلة
  الشقق، تقرير), « Approuver et publier », « aucune URL iCal Booking
  requise ».
- PASS staging home 200, honest manual-confirmation wording,
  0 × « calendrier central ».

### Authenticated flow (local synthetic, `tests/setup-center-acceptance-2026-12-16.ts`)
**40/40 PASS.** Command: `npx tsx tests/setup-center-acceptance-2026-12-16.ts`

- Auth: synthetic owner login 200; unauthenticated GET/POST 401;
  marketing role GET/POST 401; cross-origin POST 403 (CSRF).
- iCal: synthetic Airbnb URL saved for C10, persists after re-GET,
  module remains inactive. Booking iCal save rejected 400 for C7
  and C12; `hasBookingListing=false` for C7/C12, true for C10.
  GET returns 17 units; all modules inactive at start and end.
- Secrets: synthetic WhatsApp/SMTP secrets saved encrypted; absent
  from GET response, rendered admin HTML and server logs; masked
  `set=true` status only. Without `INTEGRATIONS_ENCRYPTION_KEY`,
  secret save → 503, `encryptionReady=false`, nothing stored.
- WhatsApp test with synthetic phone ID/token: read-only Meta
  lookup fails as expected, no message sent (no `/messages` path).
- SMTP test against a local 127.0.0.1 listener: greeting 220 OK and
  the client sent **zero bytes** (no EHLO/MAIL FROM) — no email.
- Cancellation (synthetic DB only): public copy pending before;
  draft saved with status still pending and no public change;
  approve+publish flips status to `approved_published`; unpublish
  returns to pending. See defect D1 for public-copy wiring.
- Evidence: save → pending; approve → approved; approval alone does
  not publish public apartment data; edit resets to pending;
  reject → rejected.

### Layout (local synthetic session, headless Chromium CDP)
Screenshots in `docs/screenshots-setup-acceptance-2026-12-16/`:
`setup-desktop-fr.png`, `setup-desktop-ar.png`,
`setup-mobile360-fr.png`, `setup-mobile360-ar.png`.
- PASS desktop 1280px and mobile 360px: horizontal overflow 0px,
  no console errors, all 7 sections reachable in FR and AR.
- PASS Arabic content renders RTL (inner container `dir=rtl`);
  admin sidebar remains French/LTR in AR mode (cosmetic, D2).
- Mobile nav wraps without overlap; step buttons wrap cleanly.

### Invariants
- PASS production centrico.ma 200 and unchanged by this test
  (still shows old « calendrier central » ×2 — production deploy of
  staging fixes still awaits explicit approval).
- PASS existing gate `tests/setup-center-2026-12-16.ts` 42/42
  (17 prices, pets, addresses, manual confirmation, pay at
  arrival, honest calendar, cancellation pending, C7/C12 rule).
- PASS `npx tsc --noEmit` clean.
- No integration activated; no booking/price/DNS/hosting change.

## Defects / unresolved

- **D1 FIXED 2026-12-16 (staging):** approved+published terms now
  render from settings on home FAQ (+JSON-LD), `/annulation` and
  `/conditions` x4 languages (force-dynamic), apartment/confirmation
  bullets, Smart Assistant (via `/api/assistant` cancellationText)
  and `/llms.txt` (dynamic route via middleware rewrite; static file
  is the pending-state source). Pending/unpublished restores the exact
  neutral wording. Verified on local synthetic DB: acceptance suite
  now 49/49 incl. D1 checks FR/EN/AR/ES + llms + assistant +
  unpublish-restore. Nothing approved on deployed staging.
- **D2 FIXED 2026-12-16 (staging):** setup-center language switch
  syncs to the admin sidebar (localStorage + `centrico-admin-lang`
  event); sidebar renders `dir=rtl lang=ar` in Arabic mode.
- **D3 (low, documented):** SMTP test is greeting-only (no AUTH),
  so a wrong password still passes the test; UI note says so.
- **Blocked:** authenticated acceptance on deployed staging itself
  (no test account; demo-access disabled). Re-run the same script
  against staging once a staging-only test account exists.
- Evidence approval intentionally does not publish public specs
  (by design); wiring approved evidence to public pages is future
  work gated on management approval.
