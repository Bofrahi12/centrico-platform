# Admin Integration & Property Setup Center — 2026-12-16 (staging only)

Route: `/admin/integrations` (sidebar: « Intégration & configuration »),
owner/admin only. Extends the existing Integration Center; nothing was
activated, published, sent, or changed in production. Latest prior
staging fix d98eaa8 (calendar honesty + cancellation pending) untouched.

## Files changed

- `lib/setup-center.ts` (new) — C7/C12 no-Booking-listing rule, last-test
  recording, apartment evidence store + approval gate, cancellation
  draft/approve+publish/unpublish, pending public cancellation text.
- `app/api/admin/integrations/route.ts` — GET adds slug, hasBookingListing,
  per-feed last test, evidence, cancellation state, module last tests;
  POST adds save_evidence, set_evidence_status, save_cancellation_draft,
  approve_publish_cancellation, unpublish_cancellation; records test
  results; rejects Booking iCal saves for C7/C12.
- `app/admin/integrations/page.tsx` — unified setup center, 7 steps:
  overview, iCal, WhatsApp, E-mail/Gmail SMTP, cancellation, evidence,
  report (FR/AR).
- `components/admin/Sidebar.tsx` — nav label.
- `tests/setup-center-2026-12-16.ts` + `package.json` (`test:setup-center`).
- This doc.

## How each requirement is met

1. **iCal per apartment** — Airbnb URL for C1–C17; Booking.com URL only
   where a listing exists. C7 and C12 have no individual Booking listing:
   the Booking field is hidden in the UI with an explanatory note, and
   the API rejects a Booking iCal save for them. Each feed shows
   Configured/Not configured, Active/Inactive, last sync (sync_logs),
   last test time + result, and validation errors. Test = dry-run
   fetch/parse, writes nothing. Activation remains the separate explicit
   module toggle; saving never activates.
2. **WhatsApp + Gmail SMTP** — separate Save / Test / Activate steps.
   WhatsApp test is a read-only Meta phone-number lookup (no message
   sent); template validation is read-only. SMTP test is a bounded
   greeting check only (no mail sent). Secrets are write-only in the UI,
   returned only as masked set/not-set status, AES-256-GCM encrypted at
   rest, and secret saving is refused without INTEGRATIONS_ENCRYPTION_KEY.
   Note: the domain mailbox is contact@centrico.ma on mail.centrico.ma;
   Gmail SMTP fields work the same way if management chooses Gmail.
3. **Cancellation approval** — admin enters management-approved terms
   (free-cancel days, late/no-show fee mode percent or first night) as a
   draft (separate settings, no public effect), then explicit
   « Approuver et publier » copies them to the live rule settings and
   flips publication status; unpublish returns to pending. Empty draft
   is refused. Nothing was approved/published in this work: public copy
   stays neutral/pending in FR/EN/AR/ES, and
   `publicCancellationText()` returns the pending wording until status
   is approved_published.
4. **Apartment evidence** — per unit: bedroom count, bed count, bed
   types, verification source, date verified, approval status
   (pending/approved/rejected) with Approve/Reject actions. Any edit
   resets status to pending. Stored in additive `apartment_evidence`
   table (CREATE TABLE IF NOT EXISTS, SQLite/Postgres compatible via the
   existing db translation layer; no production migration run).
   Evidence is admin-side only: disputed specs (C10 bedrooms,
   C12/C13/C14/C15 beds) remain omitted publicly via DISPUTED_SPECS;
   `evidencePublishable()` gates any future public wiring on approved
   status, and approving evidence alone changes no public page.
5. **Overview** — per-module configured/active, conflicts, last WhatsApp
   and email test times, cancellation status, evidence counts; per-feed
   last sync/test in the iCal step.

## Release gate (tests)

- `test:setup-center` 42/42 — 17 prices unchanged
  (620,735,735,735,702,873,658,661,744,700,744,658,744,744,669,669,599),
  pets prohibited x4, both addresses, manual confirmation, pay at
  arrival/no prepayment, honest calendar wording, cancellation pending,
  C7/C12 no Booking field + API rejection, secrets masked/encrypted,
  unauthenticated API 401 (GET+POST), evidence unapproved unpublished,
  test actions send nothing.
- `test:final-staging` 25/25, `test:seo` 42/42, `test:assistant` 9/9.
- `tsc --noEmit` clean; production build OK.
- No real booking data changed; no integration activated; no messages sent.

## Live staging verification

- https://centrico-staging.onrender.com/admin/login — login page.
- https://centrico-staging.onrender.com/admin/integrations — setup center
  (auth required; unauthenticated API returns 401).
- Public home + /annulation invariants re-checked after deploy.
- Screenshots of the authenticated setup UI were not captured: no real
  credentials are entered on staging. Use the route above after login.

## Still required from management

1. Airbnb iCal export URL for each of C1–C17.
2. Booking.com iCal export URL for the 15 units with a Booking listing
   (not C7/C12 — Airbnb only).
3. WhatsApp Business: WABA ID, Phone Number ID, permanent access token,
   webhook verify token, approved template names.
4. SMTP/Gmail: host, port, encryption, username, sender, password
   (entered only in the admin UI, never in chat).
5. Cancellation policy: explicit management approval of free-cancel
   days and late/no-show fee terms before approve+publish.
6. Extranet bed/bedroom evidence for C10, C13, C14, C15 (C12 Airbnb-only)
   to fill the evidence form and approve.
7. Explicit approval before any production deployment or integration
   activation.
