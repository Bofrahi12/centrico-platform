# CENTRICO — Deployed staging acceptance 2026-12-16

Scope: deployed staging https://centrico-staging.onrender.com/admin/integrations
Branch `centrico-final-staging`, commit `081b0f8956efffbe2aa576e9bf351e4852b8d9af`
(Render deploy dep-dchai7jl550s739jf2c0 live 2026-12-16T15:09:03Z).
Synthetic values only. Nothing activated. No real messages/emails/bookings.
**Production untouched** — live check after the run: centrico.ma 200, old
wording unchanged (« calendrier central » ×2, « 7 jours » ×5 on home).

## Task 1 — Isolated staging test access (provisioned)

Env-gated staging-only test admin in `lib/auth.ts`
(`stagingTestAdminConfig` / `ensureStagingTestAdmin`, boot via
`instrumentation.ts`). Armed ONLY when all are set in the host secret store:

- `SETUP_DISABLED=1` (staging marker; production never sets it)
- `STAGING_TEST_ADMIN_ENABLED=1`
- `STAGING_TEST_ADMIN_EMAIL` (must end `@staging-test.local`)
- `STAGING_TEST_ADMIN_PASSWORD_HASH` (bcrypt hash only, never plaintext)

Hard refusals regardless of flags: production hostnames
(centrico.ma / www.centrico.ma) and Postgres `DATABASE_URL`.
Account role `admin`, upserted at boot, synthetic data only, separate
staging DB — no production access. Public demo access was NOT enabled
(`GET /api/admin/demo-access` → 403 throughout).

Provisioned on the Render staging service only (env vars set via Render
API; strong random password generated in-process, only its bcrypt hash
stored in env; plaintext never written to source, logs, or this report).
Verified: login 200 as `acceptance@staging-test.local`, role `admin`;
unauthenticated integrations API 401.

Disable/delete: remove the `STAGING_TEST_ADMIN_*` env vars on the staging
service and restart/redeploy — login and existing sessions for the
reserved domain are then refused immediately; the row vanishes with the
ephemeral staging DB or can be deleted from `admin_users` by the owner.
Rotate by setting a new hash and redeploying.

## Task 2 — Authenticated acceptance on DEPLOYED staging: 38/38 PASS

Run against the deployed staging API with the test account, synthetic
values only, cleanup in `finally` (unpublish, synthetic iCal removed,
synthetic config cleared, modules verified inactive):

- GET integrations 200; 17 units; C7/C12 `hasBookingListing=false`;
  all modules inactive; encryption ready; cancellation pending at start.
- Synthetic secret saved; absent from GET response; masked `set=true`.
- Synthetic iCal URL saved for C10, persisted after reload, dry-run test
  responded, module stayed inactive; C7 and C12 Booking iCal saves
  rejected 400.
- WhatsApp test with synthetic phone ID/token: read-only lookup failed as
  expected, no message sent.
- SMTP test with synthetic config: connection refused, no email sent;
  secret absent from GET.
- Evidence: save → pending; approve; approved evidence NOT published on
  the public C10 page; edit resets to pending; reject.
- Cancellation: draft saved with no public change; approve+publish showed
  the synthetic 5-day terms on `/`, `/annulation`, `/en/annulation`,
  `/ar/annulation`, `/es/annulation`, `/llms.txt`, and `/api/assistant`;
  unpublish restored pending wording everywhere checked.
- Cleanup verified: pending restored, modules inactive, synthetic iCal
  removed. Leftovers in the ephemeral staging DB: synthetic secret values
  (write-only, encrypted, invalid), one rejected synthetic evidence row
  for C10, audit/test-result rows. No integration was activated.

UI/layout (headless Chromium, deployed UI, test-account session):
desktop 1280 + mobile 360, FR + AR — all 7 sections present, 0px
horizontal overflow, 0 console errors, Arabic sidebar `dir=rtl`.
Screenshots: `docs/screenshots-deployed-acceptance-2026-12-16/`
(deployed-desktop-fr.png, deployed-desktop-ar.png,
deployed-mobile360-fr.png, deployed-mobile360-ar.png).

Note: first authenticated GET timed out once (90 s, staging cold start);
the identical rerun passed 38/38.

## Task 3 — SMTP test honesty (option A)

UI label FR: « Test de connexion uniquement — authentification non
vérifiée. Aucun e-mail n'est envoyé par ce test. » AR equivalent added.
API success note now reads « Test de connexion SMTP uniquement (bannière
220) — authentification NON vérifiée. Aucun e-mail envoyé. »
Verified present in the deployed JS chunk (FR escaped form + AR string)
and rendered in the AR desktop screenshot flow. No claim of SMTP
authentication verification anywhere; no real email sent.

## Task 4 — Evidence publishing gate

Approved evidence remains admin-only: no public surface reads
`apartment_evidence` (grep: only admin API, setup-center lib, admin UI).
Deployed check confirmed approval alone publishes nothing publicly.
Future authorized path: management explicitly approves public
publication, then wire only verified fields per unit with source mapping
preserved, gated on `evidencePublishable()` + a separate publish flag.

## Local suites

- `tests/staging-test-admin-2026-12-16.ts` 15/15 (env gating refusals,
  SMTP labels, evidence gate)
- setup-center 42/42, final-staging 25/25, assistant 9/9, seo 42/42
- `tsc --noEmit` clean; production build OK

## Remaining blockers

1. Production deploy of staging-ahead fixes still needs explicit owner
   approval (production still shows old calendar/cancellation wording).
2. Management inputs still required: iCal URLs (Airbnb ×17, Booking ×15),
   WhatsApp WABA/token/templates, SMTP credentials, cancellation terms
   approval, Extranet bed evidence C10/C13/C14/C15.
3. SMTP authentication remains unverified by design (option A label);
   authenticated test needs a dedicated test mailbox + authorization.
4. Staging test account stays armed until owner removes the env vars
   (see disable steps above); synthetic secret leftovers in ephemeral DB.
