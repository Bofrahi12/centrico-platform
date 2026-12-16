# CENTRICO — Booking Funnel Optimization (Phase 5)

Date: 2026-12-16. Scope: mobile journey, booking-list prices, response-time
options, cancellation state, unverified specs, WhatsApp inventory, brand
consistency. Method: code verification against
`CENTRICO-BOOKING-FUNNEL-AUDIT.md` (live audit, same day) +
`components/ReservationForm.tsx`, `components/AvailabilitySearch.tsx`,
`components/format.tsx`, `components/UnitBookingPanel.tsx`,
`lib/contact.ts`, `lib/whatsapp.ts`, `lib/i18n/dict.ts`,
`components/views/ApartmentView.tsx`, `lib/editorial.ts`.
**No message sent, no booking submitted, nothing deployed by this document.**
Manual confirmation + pay at arrival are preserved throughout; no
instant-confirmation promise is proposed anywhere.

Classifications: **VERIFIED** (checked in code / live audit) ·
**IMPLEMENTED ON STAGING** (code present, awaiting production release) ·
**READY FOR OWNER APPROVAL** (proposal complete, owner/management decides) ·
**BLOCKED** (needs management fact/evidence) · **NOT VERIFIED** (not checked
here).

## Verdict in one line

The funnel is honest and complete; Phase 5 closes the one real price-display
defect (booking-list options carried no price and were scrambled — a design
omission, now fixed on staging), and everything else that remains is a
management decision (response-time SLA, cancellation policy, missing specs),
not a code defect.

## 1. Mobile journey — VERIFIED (code + live audit)

| Step | What the guest sees (mobile) | Evidence | Class |
|---|---|---|---|
| Google / Instagram → landing | Home (FR root; `/en` `/ar` `/es`), hero: 2 addresses, 17 apartments, direct booking, pay at arrival; availability search above the fold; sourced/dated trust notes; IG `@centrico_hospitality_tanger` linked | Funnel audit Stage 1; sample search returned centrico.ma first in-tool (not a ranking claim; AR position NOT VERIFIED — GSC is source of truth) | VERIFIED (sample) |
| Home → listing | Availability search (dates/guests/property) → results sorted available-first, each with **stay total** + «tarif confirmé par nuit», Discover / Request actions carrying unit+dates+guests into `/reservation` | `AvailabilitySearch.tsx`: `quote.totalMad` rendered as total; request href `?unit=&checkIn=&checkOut=&guests=` | VERIFIED |
| Listing → unit | All 17 `/appartements/centrico-1..17` 200; card + unit price «X Dirham marocain (MAD) / nuit — tarif confirmé par nuit»; sticky bottom bar ≤960px (price + Request + WhatsApp, safe-area padding, float hidden to avoid overlap) | Funnel audit Stage 2 + Mobile section (code/CSS review; real 360px device pass NOT VERIFIED — owner phone verdict final) | VERIFIED in code |
| Unit → form / WhatsApp | Booking panel: price, dates (default +7/+9), guests capped at capacity, real `/api/availability` check showing estimated total, «Demander cet appartement» → prefilled `/reservation`, WhatsApp with unit+dates+guests prefilled. Copy: confirmed personally by administration, no prepayment | `UnitBookingPanel.tsx` (`reserveHref`, `waHref` rebuilt client-side with chosen dates/guests) | VERIFIED |
| Form → request | `/reservation`: apartment select (see §2), dates, adults/children capacity-capped, name, WhatsApp phone, optional email/notes/promo, required consent + separate optional marketing consent; summary card auto-quotes via `/api/availability` (~350 ms debounce); submit «Envoyer ma demande»; «not yet a confirmed reservation… pay at arrival» above and below | `ReservationForm.tsx` | VERIFIED (not submitted) |
| Request → WhatsApp handoff | Confirmation page renders only DB-record facts (reference, unit, dates, guests, total); WhatsApp button prefilled with property+unit+dates+guests+total+reference; fixed line also offered | `ReservationViews.tsx` ConfirmationView (URL params never trusted for display) | VERIFIED in code |
| Admin confirmation | Administration validates personally (phone/WhatsApp); request becomes definitive only then; CTR- reference kept; a WhatsApp message alone is not confirmation; pay at arrival | `/conditions` copy per funnel audit Stage 5; live end-to-end NOT VERIFIED in this phase (would create a real request) | VERIFIED (copy/code) |

Known residual frictions from the audit that Phase 5 does **not** change
(each READY FOR OWNER APPROVAL, none implemented here): hero has no price
anchor (F1); whether nightly price is the total price needs a management
fact before copy (F2); silent default dates can ride into a WhatsApp message
(F4); three equal-weight CTAs in the panel (F5 — approved mobile design must
be preserved); summary total is a dash until JS quote returns (F6);
promo field invites a code hunt (F8); heavy HTML/JS + TTFB spikes (F10).

## 2. A — Booking-list prices: diagnosis and staging fix

### Diagnosis — VERIFIED: design omission, not missing data

The price data was already flowing to the form end-to-end:

- `ReservationViews.tsx` maps `listUnits()` rows into `ResaUnit` including
  `basePriceMad: u.base_price_mad` for every unit.
- `ReservationForm.tsx` declares `basePriceMad: number | null` on
  `ResaUnit` — and, before the fix, **never rendered it** in the apartment
  `<option>` label (name + property + capacity only).
- The option order was the raw `listUnits()` house order
  (1,2,3,4,5,9,12,14,15,16,17,6,7,8,10,11,13 per live audit F7) — no sort
  was applied at render.

So a guest arriving at `/reservation` without `?unit=` had to hunt through a
scrambled list with no price to compare, even though every price was
already in the page payload. Availability-search results never had this
defect: they already show the stay total (`quote.totalMad`) per result —
VERIFIED in `AvailabilitySearch.tsx`, unchanged.

### Fix — IMPLEMENTED ON STAGING (by parent; verified in code here)

In `ReservationForm.tsx` (apartment `<select>` render):

1. **Sorted 1–17**: `[...units].sort(...)` by the numeric part of the slug
   (`parseInt(slug.replace(/\D/g,''))`), so CENTRICO 1…17 render in numeric
   order regardless of DB house order. The copy is spread first — the
   `units` prop is not mutated, and the preselected `initial.unit` logic is
   untouched.
2. **Price in the label, all 4 languages**: the option now renders
   `tpl(t.reservation.apartmentOption, { name, property, guests, price })`
   where `price = formatMadLang(lang, basePriceMad) + ' · ' + priceNote`,
   falling back to `—` only if a unit ever has no price. Templates verified
   in `lib/i18n/dict.ts`:
   - FR: `{name} — {property} · {price} (jusqu'à {guests})`,
     priceNote «tarif confirmé par nuit»
   - EN: `{name} — {property} · {price} (sleeps up to {guests})`,
     «confirmed rate per night»
   - AR: `{name} — {property} · {price} (تتسع لما يصل إلى {guests})`,
     «سعر مؤكد لليلة»
   - ES: `{name} — {property} · {price} (hasta {guests})`,
     «tarifa confirmada por noche»

### Before / after (FR example)

| | Before (live audit) | After (staging) |
|---|---|---|
| Order | 1,2,3,4,5,9,12,14,15,16,17,6,7,8,10,11,13 | 1 → 17 numeric |
| Option label | «Centrico 17 — CENTRICO 2 (jusqu'à 5 voyageurs)» — no price | «Centrico 17 — CENTRICO 2 · 599 Dirham marocain (MAD) · tarif confirmé par nuit (jusqu'à 5 voyageurs)» |
| Price source | `basePriceMad` present in payload, unused | Same `basePriceMad`, now rendered; no new data, no price change |
| Languages | — | FR/EN/AR/ES templates + priceNote all present |

Prices themselves are unchanged and remain the owner-confirmed set
(599–873 MAD/night, per funnel audit price table). Classification:
**IMPLEMENTED ON STAGING**; production release = owner's publish order.
Post-release check: open `/reservation` in FR/EN/AR/ES, confirm order 1–17
and a price in every option, confirm a `?unit=` deep link still preselects.

## 3. B — Response-time expectation: proposal options

Current state — VERIFIED: no response-time expectation anywhere in the
funnel (home, unit, form, conditions, confirmation). Manual confirmation is
stated honestly, but «when will I hear back?» is unanswered (audit F9,
medium — the #1 anxiety vs instant OTA booking).

**Rule: no response-time promise may be published without a management
SLA.** An invented «reply within 1 hour» that the desk cannot keep converts
worse than silence: it manufactures a broken promise on the first slow
evening. Options for management to choose from (READY FOR OWNER APPROVAL;
publishing any of them is BLOCKED until management commits):

| Option | Wording shape (FR example) | Commitment management takes | Where it would show |
|---|---|---|---|
| B1 — Same-day window | «Réponse de l'administration le jour même, entre 9h et 23h.» | Every request answered same calendar day inside stated hours; next morning outside them | Form intro + confirmation page + FAQ |
| B2 — Bounded hours | «Réponse sous X h pendant nos horaires (9h–23h).» | X is a real, staffed maximum (e.g. 2 h), including weekends | Same three places |
| B3 — Soft expectation, no SLA | «Nous confirmons personnellement chaque demande — généralement dans la journée.» | «Generally» must still be true in practice; weakest promise, least conversion lift | Confirmation page + FAQ only |
| B4 — Status quo | (nothing) | None | — |

Recommendation: B1 if the desk can truly cover 9h–23h daily, else B3.
Whichever is chosen, wording must keep the existing honesty line intact
(request ≠ confirmed reservation) and be translated FR/EN/AR/ES in the same
change. Implementation once approved is copy-only (`lib/i18n/dict.ts` +
confirmation/FAQ render points) — no code risk.

## 4. C — Cancellation: pending, neutral — VERIFIED

- Published copy does **not** promise free cancellation until 7 days (that
  promise was removed 2026-12-16 pending management approval). Current
  neutral line, `common.freeCancellation` in `lib/i18n/dict.ts` (FR):
  «Conditions d'annulation confirmées par l'administration lors de la
  réservation — paiement à l'arrivée», with matching FAQ answer and
  `/annulation` page (pending request cancellable free anytime via
  WhatsApp/phone with reference; confirmed-booking changes subject to
  availability; OTA bookings follow OTA terms — per funnel audit Stage 5).
- The confirmation page and Smart Assistant read the same pending text,
  with an override hook (`cancellationApproval()` /
  `overridePendingCancellation`) so an approved policy can replace the
  pending line everywhere in one change — VERIFIED in
  `ReservationViews.tsx` and `app/api/assistant/route.ts`.
- Classification: **VERIFIED** (neutral pending state published);
  final policy **BLOCKED** on management approval. A clear published
  policy is a conversion asset competitors show — publish it the day it is
  approved, in all 4 languages, and remove the pending wording everywhere
  in the same release.

## 5. D — Unverified specs stay unpublished — VERIFIED

Disputed/unknown specs are omitted from public copy, detail rows, FAQ and
JSON-LD — never guessed, never shown as internal «à confirmer» notes:

- Mechanism: `DISPUTED_SPECS` in `lib/editorial.ts` +
  `ApartmentView.tsx` detail rows / schema conditionals
  (`unit.bedrooms != null && !disputed.includes('bedrooms')`, same for
  `beds`, `surface`; `numberOfBedrooms`/`floorSize` omitted from schema
  when disputed).
- Currently unpublished: **C10 bedrooms** (Booking mirrors say 1BR vs
  Airbnb/site 2BR), **C12/C13/C14/C15 beds** (C15: 3 vs 2 + sofa-bed in
  sources), **C2 surface** (70 vs 45 m²). C12's bedroom count and C8's
  specs were resolved 2026-12-15 and are published; beds for C12 remain
  disputed.
- Guest-facing consequence (audit F3): a comparing guest hits gaps with no
  «ask us» cue. Proposal (READY FOR OWNER APPROVAL, copy-only, no new
  facts): under Détails, «Un détail manque ? Demandez-nous sur WhatsApp,
  nous confirmons avant votre arrivée.» ×4 languages.
- Classification: omission **VERIFIED**; publishing any disputed spec
  **BLOCKED** on management evidence (exact matching listing or direct
  management confirmation). Do not fill from a similar unit.

## 6. E — WhatsApp buttons inventory — VERIFIED in code

Single number everywhere: **`wa.me/212660021117`** (+212 6 60 02 11 17),
single source `WHATSAPP_DIGITS` in `lib/contact.ts`; `lib/whatsapp.ts`
derives every link from it and ignores the legacy DB setting, so display
and link cannot diverge. Fixed line `tel:+212539434740` is separate and
never used for WhatsApp. Standard `https://wa.me/<digits>?text=<encoded>`
format — the official click-to-chat scheme: opens the WhatsApp app on
Android/iOS, WhatsApp Web/Desktop on desktop; no `api.whatsapp.com`, no
custom scheme, no Business API, **no message is sent by the site** — the
guest reviews the prefilled text and presses send themselves. Number
ownership was NOT re-verified by messaging (out of scope).

Context preserved per surface (message built by
`bookingWhatsappMessageLang` ×4 languages unless noted):

| Surface | Location param (analytics) | Prefilled context |
|---|---|---|
| Unit booking panel + mobile sticky bar | `unit_panel`, `sticky_bar` | Unit name + chosen check-in/check-out + guests (rebuilt client-side from panel state; **no total** — see note) |
| Confirmation page | `confirmation` | Property + unit + dates + guests + **total** + **CTR- reference** (from DB record) |
| Unit page bottom CTA / surprises | `unit_bottom`, `unit_surprises` | Property + unit (bottom); unit-named surprises text |
| Property hero, home property cards, map cards, contact property cards | `property_hero`, `property_card`, `map` | Property name |
| Home CTA band, surprises, landing pages (×2), contact hero/page/CTA, mobile menu, footer, floating button, SmartCta | `cta_band`, `surprises`, `landing_<slug>`, `contact_*`, `mobile_menu`, `footer`, `floating_button`, `smart_cta_<loc>` | Generic booking intro (guest adds details); surprises variant where labelled |
| Contact form | `contact_form` | Guest name + subject + chosen apartment/property + occasion + preferred date + free message |
| Smart Assistant answer / unit card | `assistant_answer`, `assistant_card` | Generic question (answer); unit name (card) — dates/total shown on card are **not** carried into the message |

Notes / honest gaps:

- **Panel total not carried**: after a successful availability check the
  panel shows the estimated total on screen, but its WhatsApp message
  carries unit+dates+guests only. Adding `totalMad` when a check has
  succeeded is a small staging change — READY FOR OWNER APPROVAL.
- **Assistant card** similarly drops its displayed dates/total. Same class.
- Default panel dates (+7/+9) ride into the message if untouched (audit
  F4) — «dates à confirmer» marker needs dirty-state tracking; READY FOR
  OWNER APPROVAL.
- Every surface above fires `whatsapp_click` with its location (see
  `CENTRICO-GA4-CONVERSION-READINESS.md`); a click is an intent signal,
  never reported as a booking.

## 7. Brand consistency — VERIFIED in code

| Element | Canonical form | Where verified | Consistent? |
|---|---|---|---|
| Business name (prose/titles) | Centrico Hospitality | `dict.ts` siteTitle, meta, footer, FAQ ×4 | Yes |
| Business name (WhatsApp greeting) | CENTRICO HOSPITALITY (caps) | `whatsapp.bookingIntro` ×4 («Bonjour CENTRICO HOSPITALITY, je souhaite réserver :» / EN / AR / ES) | Yes — deliberate caps greeting, same in all 4 |
| Buildings | CENTRICO 1 — Idrissia · CENTRICO 2 — Bendiban | Search property select, contact meta, property cards | Yes |
| Units | Centrico 1 … Centrico 17 (localized name via `localizeUnitName`) | Cards, panel, form select (now sorted 1–17), confirmation | Yes |
| WhatsApp number | +212 6 60 02 11 17 / wa.me/212660021117 | `lib/contact.ts` single source; display, tel:, wa.me, JSON-LD all derive | Yes |
| Fixed line | 05 39 43 47 40 | `FIXED_DISPLAY` from same module | Yes |
| Price format | «X Dirham marocain (MAD)» + «tarif confirmé par nuit» (localized) | `formatMad`/`formatMadLang`, `priceNote` ×4, form options now included | Yes |
| Confirmation honesty | «Demander» not «Réserver» for the request CTA; request ≠ confirmed; pay at arrival | Panel/sticky-bar comments + copy, form intro/submit note, FAQ | Yes |
| Cancellation | Neutral pending line (see §4) | `freeCancellation` + FAQ + `/annulation` + assistant | Yes |
| Ratings | Sourced + dated per unit (Booking 11/12/2026, Airbnb 13/12/2026); no invented aggregate; C2 honestly «no public rating yet» | `RATINGS` in `format.tsx`, funnel audit trust section | Yes |
| Check-in/out, pets, parking | 14:00–23:00 / 08:00–12:00; pets prohibited; free street parking, not private | `CHECKIN`/`CHECKOUT` constants, unit/confirmation copy | Yes |

No brand drift found in the verified surfaces. GBP profiles remain
management's — owner forbade claiming/editing them; website-side linking
only (already live). Legal identity/postal code: NOT VERIFIED / not
published (known gap, management fact).

## 8. Phase 5 classification summary

| Item | Class |
|---|---|
| Mobile journey Google/IG → home → listing → unit → form → WhatsApp → admin confirmation | VERIFIED (code + live audit; device pass NOT VERIFIED) |
| A. Booking-list diagnosis (design omission; price already in payload) | VERIFIED |
| A. Fix: sorted 1–17 + price in option label ×4 languages | IMPLEMENTED ON STAGING |
| A. Availability search already shows stay totals | VERIFIED |
| B. Response-time options B1–B4 | READY FOR OWNER APPROVAL (publish BLOCKED without management SLA) |
| C. Cancellation pending neutral copy | VERIFIED (final policy BLOCKED on management) |
| D. C10 bedrooms / C12–C15 beds / C2 surface unpublished | VERIFIED (publish BLOCKED on evidence) |
| D. «Ask us» microcopy for omitted specs | READY FOR OWNER APPROVAL |
| E. WhatsApp inventory: one number, context preserved, standard wa.me, nothing sent | VERIFIED in code |
| E. Panel/assistant total into WhatsApp message; default-date marker | READY FOR OWNER APPROVAL |
| Brand consistency table | VERIFIED in code |
