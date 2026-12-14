# CENTRICO — Booking evidence (staging only)

- **Scope:** staging server `http://127.0.0.1:3600` only, copied DB
  `/tmp/centrico-evidence/evidence.db`. Production / DNS / hosting were not
  touched; the server was not rebuilt or restarted.
- **Run:** 2026-12-14 14:06 UTC (evidence run 2, the run quoted below; an
  identical first run at 14:06:08 UTC produced reference
  `CTR-8268A4292635A1D8` and was likewise fully deleted — residual 0).
- **Test guest (created for this test, deleted after):** "Evidence Test
  Guest", `+212600000000`, `evidence-test@example.invalid`. No other guest
  data appears in this file.
- **Flags in copied DB:** `instant_booking_enabled=0`,
  `online_payment_enabled=0`, `deposit_enabled=0` — manual-confirmation path.

## 1. Create booking request — 201 + unique reference

`POST /api/bookings`

```json
{"unitSlug":"centrico-2","checkIn":"2027-03-10","checkOut":"2027-03-12",
 "lang":"en","adults":2,"children":0,"fullName":"Evidence Test Guest",
 "phone":"+212600000000","email":"evidence-test@example.invalid",
 "specialRequests":"STAGING EVIDENCE TEST - delete after verification",
 "consent":true,"marketingConsent":false}
```

Response **201**:

```json
{"reference":"CTR-62689621CD2D9D9C","duplicate":false,
 "status":"PENDING_ADMIN_CONFIRMATION","statusLabel":"Pending",
 "bookingMode":"request",
 "message":"Request received — awaiting confirmation by our team. Payment on arrival.",
 "quote":{"nights":2,"totalMad":1338,"priceVerified":false,
          "discountMad":0,"promoCode":null,"addonsTotalMad":0},
 "payment":null}
```

Reference format verified: `CTR-` + 16 uppercase hex (64-bit).
Status is honestly **pending admin confirmation** — not confirmed — and the
quote is labelled `priceVerified:false` (2 nights × 669 MAD indicative
snapshot = 1,338 MAD). No payment intent (`payment:null`).

## 2. Duplicate resubmit — same reference, no second booking

Identical payload re-POSTed → **200** (not 201):

```json
{"reference":"CTR-62689621CD2D9D9C","duplicate":true,
 "status":"PENDING_ADMIN_CONFIRMATION","statusLabel":"Pending",
 "bookingMode":"request",
 "message":"Request received — awaiting confirmation by our team. Payment on arrival.",
 "quote":{"nights":2,"totalMad":1338,"priceVerified":false,
          "discountMad":0,"promoCode":null,"addonsTotalMad":0},
 "payment":null}
```

Same reference, `duplicate:true`, real stored status/total returned.

## 3. Confirmation retrieval — correct unit

`GET /api/confirmation?reference=CTR-62689621CD2D9D9C` → **200**:

```json
{"reservation":{"reference":"CTR-62689621CD2D9D9C",
 "status":"PENDING_ADMIN_CONFIRMATION","checkIn":"2027-03-10",
 "checkOut":"2027-03-12","guests":2,"nights":2,"totalMad":1338,
 "unitSlug":"centrico-2",
 "unitName":"Centrico 2 — Confort & Luxe au Centre",
 "propertySlug":"centrico-1","propertyName":"CENTRICO 1",
 "bookingMode":"request","paymentStatus":"unpaid",
 "depositDueMad":null,"alternativeOffer":null}}
```

No guest PII in the public payload.

Confirmation **page** `GET /reservation/confirmation?ref=CTR-62689621CD2D9D9C`
→ **200**, rendered from the DB record (verbatim extract):

> Votre demande a bien été enregistrée. Elle est en attente de confirmation
> par notre administration : elle n’est pas encore définitive. En attente de
> confirmation — Votre référence de demande **CTR-62689621CD2D9D9C** —
> **Centrico 2 — Confort & Luxe au Centre — CENTRICO 1** — Du mer. 10 mars
> 2027 au ven. 12 mars 2027 · 2 nuits · 2 voyageurs — Total estimé :
> 1 338 MAD (tarif indicatif, selon les dates)

Correct unit, dates, guests, indicative-total labelling, and explicit
"not yet definitive / awaiting admin confirmation" wording.

## 4. Invalid / unknown references — honest, nothing fabricated

| Request | Result |
|---|---|
| `GET /api/confirmation?reference=CTR-0000000000000000` (well-formed, unknown) | **404** `{"error":"Réservation introuvable"}` |
| `GET /api/confirmation?reference=CTR-INVALID` | **400** `{"error":"Référence invalide"}` |
| `GET /api/confirmation?reference=not-a-ref` | **400** `{"error":"Référence invalide"}` |
| `GET /reservation/confirmation?ref=CTR-0000000000000000` | **200** honest no-reference state ("Si vous venez d’envoyer une demande, conservez la référence affichée à l’envoi…"); the fabricated reference, unit and total are **not** echoed |
| `GET /reservation/confirmation?ref=CTR-INVALID` / `?ref=not-a-ref` | **200**, same honest no-reference state, nothing echoed |

## 5. Rows in the copied DB

Reservation row: `id=2, reference=CTR-62689621CD2D9D9C, slug=centrico-2,
2027-03-10 → 2027-03-12, adults=2, children=0, nights=2, total_mad=1338,
status=PENDING_ADMIN_CONFIRMATION, source=website, booking_mode=request,
payment_status=unpaid, lang=en`.

Notification rows (`notification_logs`, reservation_id=2):

| channel | event | recipient | subject | status | detail |
|---|---|---|---|---|---|
| `admin_dashboard` | `new_request` | `admin` | `Nouvelle demande CTR-62689621CD2D9D9C` | **`sent`** | `Alerte visible dans le centre de notifications admin.` |
| `email` | `new_request` | `evidence-test@example.invalid` (test) | `Your request CTR-62689621CD2D9D9C is awaiting confirmation` | **`logged_only`** | `SMTP non configuré … : e-mail NON envoyé, seulement journalisé.` |

Admin alert is real (`admin_dashboard`/`sent`); the guest e-mail is honestly
`logged_only` — **not sent**, because SMTP is not configured in staging. No
claim of e-mail delivery is made anywhere in the flow.

Also created: status-history row
`NULL → PENDING_ADMIN_CONFIRMATION, actor=customer, "Demande reçue via website"`,
and a payment **due marker only**:
`amount_mad=1338, kind=due, method=cash_at_arrival, status=due_at_arrival`
(no money recorded as received).

Counts after create: reservations 1, guests 1, notification_logs 2,
payments 1, reservation_status_history 1, analytics_events 168 (before: 167),
crm_profiles 0, automation_jobs 0.

## 6. Cleanup — residual 0

Deleted, in FK order: notification_logs (2), payments (1),
reservation_status_history (1), reservation_addons (0), automation_jobs (0),
payment_intents (0), receipts (0), reservations (1), guests (1), and the
`booking_request` analytics event created by this test (1).

After delete: reservations 0, guests 0, notification_logs 0, payments 0,
reservation_status_history 0, analytics_events 167, crm_profiles 0,
automation_jobs 0 — **residual diff vs. before = 0 on every table**;
rows for the reference = 0, notification rows for the reservation = 0.

Post-delete check: `GET /api/confirmation?reference=CTR-62689621CD2D9D9C`
→ **404** `{"error":"Réservation introuvable"}`.

## Verdict

Booking request path works end-to-end on staging: 201 + unique 64-bit
`CTR-` reference, pending-admin status (never auto-confirmed), duplicate
guard returns the same reference with 200, confirmation API + page show the
correct unit/dates from the DB, invalid references fail honestly, admin
notification is `sent`, guest e-mail is `logged_only` (SMTP unconfigured —
disclosed, not faked), payment is a due-at-arrival marker only, and all test
rows were removed (residual 0).
