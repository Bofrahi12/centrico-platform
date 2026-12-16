# CENTRICO — Phase 10 Conversion Backlog

**Status: DOCS ONLY. Staging-only fixes; nothing deployed, sent or
published by this document.** Evidence base:
`CENTRICO-BOOKING-FUNNEL-OPTIMIZATION.md` (Phase 5, code-verified
2026-12-16), `CENTRICO-BOOKING-FUNNEL-AUDIT.md` (live audit, friction
IDs F1–F10), `CENTRICO-GA4-GROWTH-DASHBOARD.md` (event inventory).
Standing truths: manual confirmation, pay on arrival, prices
599–873 MAD/night, WhatsApp 0660021117, 17 units Idrissia/Bendiban,
no fake reviews/scarcity/ratings, no instant-confirmation promise.

## The journey (verified in code + live audit)

| Stage | Guest experience | Evidence | Known friction |
|---|---|---|---|
| 1. Google → landing | Home FR root, `/ar` `/en` `/es`; hero: 2 addresses, 17 apartments, direct booking, pay at arrival; availability search above fold. GSC baseline 36 clicks / 1,117 impressions / CTR 3.2% / pos ~5, mobile 29/36 | Funnel opt. §1; GSC baseline | F1 hero has no price anchor; only 5/124 priority URLs verified indexed |
| 2. Landing → apartment | Availability search → results available-first with stay total; all 17 `/appartements/centrico-1..17` 200; card/unit price «X MAD / nuit — tarif confirmé par nuit»; mobile sticky bar ≤960px (price + Request + WhatsApp) | `AvailabilitySearch.tsx`, funnel audit Stage 2 | F2 is nightly price the total? (needs management fact); F10 heavy HTML/JS + TTFB spikes |
| 3a. Apartment → WhatsApp | Panel: price, dates (default +7/+9), guests capped, real `/api/availability` total; WhatsApp prefilled unit+dates+guests via wa.me/212660021117; nothing sent by site | `UnitBookingPanel.tsx`, `lib/whatsapp.ts` | F4 silent default dates ride into message; panel total not carried into message; assistant card drops dates/total |
| 3b. Apartment → form | `/reservation` prefilled via `?unit=&checkIn=&checkOut=&guests=`; summary auto-quotes (~350ms debounce); «not yet confirmed… pay at arrival» above and below submit | `ReservationForm.tsx` | F6 summary total is a dash until JS quote returns; F8 promo field invites code hunt; F5 three equal-weight CTAs (approved mobile design — preserve) |
| 4. Form → request | Submit «Envoyer ma demande» → server record + reference; `booking_request` fires only after 200/201, deduped, no PII | GA4 dashboard §2 | Booking-list defect (scrambled order, no prices) **fixed on staging**, awaiting production release |
| 5. Request → confirmation | Confirmation page renders DB facts only; WhatsApp handoff prefilled with total + CTR- reference; administration validates personally; pay on arrival | `ReservationViews.tsx`, `/conditions` | F9 no response-time expectation anywhere — #1 anxiety vs instant OTA; cancellation policy pending (neutral copy live) |
| Trust layer (all stages) | Sourced/dated ratings per unit, C2 honestly unrated; disputed specs omitted (C10 bedrooms, C12–C15 beds, C2 surface); pets prohibited; free street parking | Funnel opt. §5, §7 | F3 omitted specs have no «ask us» cue; legal identity/postal code unpublished |

Measurement honesty: `unit_view`, `whatsapp_click`,
`booking_form_start`, `booking_request` implemented live (consent-gated
GA4 + complete first-party funnel). `booking_confirmed` **not
implemented** — confirmed counts come from admin only. A WhatsApp click
is intent, never a booking. Request ≠ confirmed, everywhere.

## Prioritized backlog

Priority = booking impact × evidence strength ÷ risk. **Actual** column
is filled only from dated measurement — "not measured yet" is the honest
value until the Dec 19 72h baseline exists (see KPI dashboard doc).

| # | Action (staging-only unless noted) | Friction / evidence | Expected effect (hypothesis, not promise) | Actual (dated) | Approval needed |
|---|---|---|---|---|---|
| P1 | Release booking-list fix to production: options sorted 1–17 with price in label ×4 languages (already implemented on staging, verified in code) | F7: scrambled order 1,2,3,4,5,9… + no price in select; price data was in payload, never rendered | Fewer abandoned `/reservation` visits from guests arriving without `?unit=`; price comparison at choice point | Not released yet; post-release check = 17 labels + deep-link preselect ×4 langs | Owner publish order (checklist J-02 equivalent) |
| P2 | Response-time expectation copy (form intro + confirmation + FAQ ×4) — wording only after management commits a staffed SLA (options B1 same-day 9h–23h / B2 bounded hours / B3 soft / B4 status quo) | F9: «when will I hear back?» unanswered anywhere in funnel | Less request anxiety, fewer duplicate WhatsApp chases, higher form completion | Not measured; baseline form-start→request rate pending Dec 19 | Management SLA fact first — publishing an invented SLA is forbidden |
| P3 | Publish final cancellation terms (`/annulation`, conditions, booking flow, assistant — one override hook replaces pending line everywhere ×4) | Neutral pending copy live since 2026-12-16; competitors show clear policy | Removes a known hesitation at form stage | Pending copy verified live; no rate yet | Management approves exact terms (deadline, late/no-show charge) |
| P4 | WhatsApp message completeness: carry panel/assistant estimated total into prefilled message when availability check succeeded; mark untouched default dates «dates à confirmer» (dirty-state) | Funnel opt. §6 honest gaps; F4 default +7/+9 dates ride silently | Fewer wrong-date/wrong-price first messages; faster admin confirmation | Not implemented | Owner approval (staging change, then prod release) |
| P5 | «Ask us» microcopy under Détails where specs are omitted: «Un détail manque ? Demandez-nous sur WhatsApp…» ×4, no new facts | F3: comparing guest hits gaps (C10/C12–C15/C2) with no cue | Converts spec-gap exits into WhatsApp intent instead of silent bounce | Not implemented | Owner approval (copy-only) |
| P6 | Hero price anchor: «599–873 MAD/night» in hero trust line ×4 (range only, re-checked against published set) | F1: hero has no price anchor; range already published elsewhere | Price-qualified clicks; fewer "prix ?" exits | Not implemented | Owner approval; approved mobile design preserved |
| P7 | Form-abandonment instrumentation review: confirm `booking_form_start` → `booking_request` readable per lang/unit in first-party funnel; add nothing until Dec 19 baseline shows where drop-off is | Events verified in code; zero volume read yet | Evidence before redesign; avoids fixing the wrong stage | NOT MEASURABLE YET (GA4 live 2026-12-16, consent-gated) | None for read-only review; new events need approval (checklist I-01) |
| P8 | Summary-total placeholder: replace dash with «calcul…» state ×4 while quote loads (~350ms debounce) | F6: dash reads as "no price" on slow mobile | Less form hesitation on mobile (29/36 clicks are mobile) | Not implemented | Owner approval (staging) |
| P9 | Promo-field decision: hide behind «J'ai un code» toggle, or remove until a real promo exists | F8: field invites code hunt / off-site search | Fewer form exits at last step | Not implemented | Management: does any promo exist? Fact first |
| P10 | Mobile performance pass on staging: HTML/JS weight + TTFB spikes, measured before/after on same URLs; no design change | F10; mobile is 29/36 baseline clicks | Faster landing→apartment on real phones | Not measured in this lane | Owner approval for prod release; staging free |
| P11 | Instagram bio link + corrections (A-01…A-04) so social stage of journey exists at all: 6,504 followers, 49 posts, no website link, typo "Rue Flenrencia", conflicting phone | Social audit 2026-12-16; bio link clicks currently impossible | First measurable social → site → request path (UTM) | Not done | Management account action (checklist §A) |
| P12 | `booking_confirmed` event per GA4 dashboard §3 design (admin transition, server-only, no PII; Measurement Protocol only with consent + secret, else manual reconciliation) | Confirmed currently admin-only; funnel rate request→confirmed not in GA4 | Closed-loop attribution by channel | NOT IMPLEMENTED by design | Owner approval + management API secret via secure channel |

## Explicitly not in this backlog

- Instant confirmation, online prepayment, scarcity counters, fake or
  incentivised reviews, copied Maps ratings — forbidden, not deferred.
- Claiming/editing Google Business Profiles — management-only (owner
  decision 2026-12-16); website-side linking already live.
- Publishing disputed specs, Lt 54, postal code, or the third phone's
  role — blocked on management facts, not copy decisions.
- Any production deploy bundled silently with another: each release is
  its own approval, staging evidence first, backup + rollback ready,
  Thierry booking and 17 prices re-verified after release.
