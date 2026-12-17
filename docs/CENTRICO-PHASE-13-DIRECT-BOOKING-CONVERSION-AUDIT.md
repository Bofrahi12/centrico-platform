# CENTRICO Phase 13 — Direct-Booking Conversion Audit (Lane C)

Date: 2026-12-16 · **AUDIT / DOCS ONLY — no code changes in this lane**
(parent handles staging implementation). Production read-only; no GBP
claim/edit/access, no social edit/publishing, no spend, no fake
reviews/scarcity/urgency. Journey audited:
**Google / Instagram → centrico.ma → apartment → request (form or
WhatsApp) → management confirmation → pay on arrival.**

Evidence base: Phase 5 final report + booking-funnel optimisation
(2026-12-16), Phase 8 final report (availability speed, GA4), Phase 10
conversion backlog (friction F1–F10) + 72h analytics baseline, Phase 11
mobile conversion report + Instagram package, and a live public fetch of
https://centrico.ma/ on 2026-12-16 23:56 UTC (read-only). Where Phase 10
friction has since shipped, status is updated and dated; nothing is
claimed live on staging evidence alone.

**Preserved model (non-negotiable in every proposal):** manual
confirmation by the administration (never instant), pay on arrival (no
online prepayment), published prices 599–873 MAD/night exact per unit,
existing booking records untouched (incl. first direct booking,
1,470 MAD confirmed/unpaid), WhatsApp 0660021117 as the single official
number, approved mobile design (floating assistant, WhatsApp button,
black-gold, cards). Request ≠ confirmed, WhatsApp click ≠ booking,
everywhere.

Classification: **READY** (staging-safe, no missing fact) · **OWNER
APPROVAL** (decision/copy/release gate) · **BLOCKED** (missing management
fact/access/measurement) · **NOT RECOMMENDED**. Expected impacts are
labelled **estimate** — hypotheses, not promises; no booking-count or
revenue figure is forecast from a 36-click/3-month baseline.

---

## 1. Baseline — how much traffic the funnel actually has

- GSC (3 months to 2026-12-14, frozen baseline): **36 clicks / 1,117
  impressions / CTR 3.2% / avg position ~5; mobile 29 of 36 clicks (81%)**;
  countries MA 17, ES 7, FR 5, NL 2, DE 2; US 51 impressions / 0 clicks.
  Top queries branded: `centrico tanger` 150 imp/3 clicks,
  `centrico 2 tanger` 87/2, `centrico` 22/0, `hotel centrico` 13/0.
- GA4 `G-X3RQ865EGC` live 2026-12-16, consent-gated: `unit_view`,
  `whatsapp_click` (with `location`), `booking_form_start`,
  `booking_request` implemented; **`booking_confirmed` NOT implemented**
  (design exists, Phase 8/10) — confirmed counts are admin-only.
  First-party funnel counts exist as cross-check. 72h baseline read is due
  2026-12-19 (Phase 10 sheet); until then every conversion rate is
  **NOT MEASURABLE YET**, and 72h is a smoke test, not a trend.
- Instagram @centrico_hospitality_tanger: 6,504 followers / 49 posts
  (2026-12-16), **no website link** — the social stage of the journey
  currently dead-ends. Old captions carry stale price («à partir de
  400 DH», 2025-01-04), third phone +212655103556, and creator content
  tagging wrong handle @centrico_tanger (689,954 measured plays, Phase 5).
- Funnel proof, not baseline: first direct booking arrived from organic
  Google and was manually confirmed at 1,470 MAD unpaid — the model works
  end-to-end at least once; volume is the constraint, not proof of concept.

Implication: at ~12 organic clicks/month run-rate, conversion work is
about **not losing the few high-intent guests who arrive** (branded
searchers, Maps callers, IG followers) and about measurement honesty —
not about A/B tests, which have no statistical power here.

## 2. Journey audit, stage by stage

### Stage A — Google / Maps → site

- Branded intent dominates; `centrico 2 tanger` landing on the correct
  building page was an open risk in the baseline doc — verify in the
  Dec 19 GSC pages export before assuming. **BLOCKED** (measurement).
- Maps 2 profile links to centrico.ma ✓; **Maps 1 website field NOT
  AVAILABLE** (see Phase 13 GBP audit G-3) — Idrissia Maps guests may have
  no direct route. **BLOCKED** (management screenshot/hands).
- Google Hotels/OTA entities show USD OTA prices beside the direct MAD
  price; site cannot control that shelf. Counterweight already live:
  exact MAD, «tarif confirmé par nuit», pay-on-arrival, no-prepayment in
  hero. **READY** (already live, keep).
- Hero price anchor (Phase 10 F1) is **now live**: homepage first screen
  states «dix-sept appartements de 599 à 873 MAD la nuit : réservation
  directe, confirmation par l'administration, paiement à l'arrivée»
  (verified live fetch 2026-12-16), with sourced/dated Booking/Airbnb
  ratings and check-in 14:00–23:00 / out 08:00–12:00. F1 closed.

### Stage B — Instagram → site

- No bio link = zero measurable social→site path despite 6,504 followers.
  Phase 11 package is paste-ready (FR bio, UTM website link first,
  WhatsApp link second, name field, highlights, 3 pinned reels) and
  nothing has been applied. **OWNER APPROVAL** (account holder's hands;
  this lane does not edit social).
- Address/phone drift in bio/business info («Rue Flenrencia», «Lt 64»,
  +212655103556, postal 90060) sends copy-paste guests to a wrong Maps
  search. Fixes prepared Phase 11 §7–§8. **OWNER APPROVAL / BLOCKED**
  (third-phone role).
- Wrong-handle tagging (@centrico_tanger) leaks creator reach; correction
  is outreach, separately approved, never bundled with bio fix.
  **OWNER APPROVAL**.

### Stage C — Landing → apartment

- Live homepage: availability search in hero, both buildings with exact
  addresses (Idrissia N°64; Bendiban Rue Florencia Lt 74), all 17 cards
  with real photo, capacity, district, exact nightly MAD «tarif confirmé
  par nuit», sourced rating pills where they exist, «Demander» CTA
  (request wording, not «Réserver» — honest to manual confirmation).
  Verified live 2026-12-16. Mobile sticky bar / smart CTA de-duplication /
  floating WhatsApp fade verified in code Phase 11.
- **C10/C11 cards publish no address/district** (building unproven) —
  honest, but a comparing guest sees two units floating in «Tanger» with
  no location cue and no «ask us» prompt (Phase 10 F3). Same for omitted
  specs (C10 bedrooms, C12–C15 beds, C2 surface — Phase 12 evidence work
  in progress). **BLOCKED** (management facts) for the data;
  «ask us» microcopy is **READY/OWNER APPROVAL** (proposal P-4).
- Availability results: available-first, stay total in MAD, unavailable
  units visible and badged, no fake scarcity (Phase 11 §2). Speed:
  Phase 8 cut availability to one DB round-trip; VM-measured POST latency
  remained seconds-scale on the hosting path, real-phone timing
  **NOT VERIFIED** — owner phone test still owed. **BLOCKED**
  (device/field data) before any speed claim.
- Heavy HTML/JS + TTFB spikes (Phase 10 F10) with 81% mobile clicks:
  staging performance pass with before/after on same URLs, no design
  change. **READY** (staging) / **OWNER APPROVAL** (production release).

### Stage D — Apartment → request (form)

- Phase 5 price list is **live** (Phase 11 brief): selector sorted
  C1–C17, every option labelled with confirmed price/night ×4 languages;
  prefill via `?unit=&checkIn=&checkOut=&guests=`; capacity-capped
  guests; live quote ~350 ms debounce, sequence-guarded; unavailable
  quote blocks submit with reason, unknown quote does not block (server
  re-prices/re-checks); minimal required fields (unit, dates, name,
  phone, consent; email optional); correct input types/autocomplete;
  16px inputs (no iOS zoom); localized specific validation; form data
  survives failed submit; «not yet confirmed… pay at arrival» above and
  below submit. Phase 10 P1/F7 closed.
- Remaining form friction: summary total is a dash until the quote
  returns (F6 — reads as «no price» on slow mobile); promo-code field
  invites code-hunting/off-site search if no real promo exists (F8);
  three equal-weight CTAs (F5 — approved mobile design, preserve, do not
  «fix» by hierarchy redesign). **READY** (P-5 placeholder), **BLOCKED**
  (P-6 promo fact), **NOT RECOMMENDED** (F5 redesign).
- Cancellation wording at form/FAQ is neutral-pending live («conditions
  confirmées par l'administration lors de la réservation», verified in
  live FAQ 2026-12-16) — honest, but a known hesitation vs OTA clear
  policy. Final terms need management approval of exact deadline and
  late/no-show charge; one override hook then replaces pending copy ×4.
  **BLOCKED** (management terms). Publishing the earlier 7-day wording
  without that approval: **NOT RECOMMENDED**.

### Stage E — Apartment → WhatsApp (parallel path)

- One official number everywhere; prefilled localized messages carry unit,
  property, chosen dates/guests, and reference on confirmation; tracked
  by `location`; de-duplicated on screen so it never covers the form
  (Phase 11 §6). Nothing is sent by the site; guest presses send.
- Gaps (Phase 10 F4): untouched default dates (+7/+9) ride silently into
  the message as if chosen; panel estimated total is not carried into the
  message; assistant card drops dates/total. Result: wrong-date first
  messages and price re-asking — admin time, confirmation delay.
  **READY** (staging, P-3) / **OWNER APPROVAL** (release).
- No response-time expectation anywhere in the funnel (F9) — the #1
  anxiety vs instant OTA confirmation, on both form and WhatsApp paths.
  Copy is easy; the staffed SLA fact behind it is management's to commit
  (same-day window / bounded hours / soft wording). Publishing an invented
  SLA: **NOT RECOMMENDED**. With a committed SLA: **OWNER APPROVAL**.

### Stage F — Request → management confirmation → arrival

- Confirmation page renders real DB status by reference (pending/
  approved/rejected/expired/cancelled), never URL-param claims; pending
  state explains next steps, repeats no-prepayment, offers WhatsApp CTA
  quoting the reference + total (Phase 11 §7). Admin manually approves
  every booking; double-booking protection = transaction + unit row lock
  + conflict recheck at creation and approval (Phase 8); availability
  never cached.
- Operational gaps behind the page (not copy): iCal/WhatsApp-API/SMTP not
  configured by management (Integration Center live, inputs pending) —
  confirmation email/alerts and OTA calendar sync depend on those inputs;
  deposit amount/RIB for confirmed guests still management-owed on the
  first booking. These are **BLOCKED** (management inputs), and no
  proposal here may promise sync/alerts until per-unit iCal is supplied
  and tested.
- `booking_confirmed` analytics absent by design: request→confirmed rate
  by channel cannot be read in GA4; admin records are the source.
  Server-side deduped design exists (Phase 8). **OWNER APPROVAL**
  (+ secret via secure channel if Measurement Protocol is used).

## 3. Prioritised staging-safe proposals

Priority = guest impact × evidence strength ÷ risk, at current volume.
Parent implements on staging; each production release is its own owner
approval with backup/rollback and post-release re-verification (17 prices,
existing records, cancellation-pending state, Thierry record intact).

| # | Proposal (staging-safe) | Friction / evidence | Expected impact (**estimate**) | Measurement | Class |
|---|---|---|---|---|---|
| P-1 | Instagram bio link + NAP fixes applied by account holder (Phase 11 package verbatim: UTM website link, WhatsApp link, «Florencia», «N°64», business-info phone after third-phone decision) | Stage B: 6,504 followers, no link, drift | First measurable social→site→request path; estimate: removes a total dead-end rather than a % lift — any click volume is new | UTM sessions in GA4/first-party; `whatsapp_click` location=bio-adjacent; compare 28d before (zero link clicks possible) vs after | OWNER APPROVAL (BLOCKED on third phone for that field only) |
| P-2 | Response-time expectation copy ×4 (form intro, confirmation pending state, FAQ, WhatsApp prefill unchanged) using only a management-committed SLA | F9, Stage E/F | Estimate: fewer duplicate WhatsApp chases + higher form completion among hesitant guests; magnitude unknown at this volume | `booking_form_start`→`booking_request` rate; duplicate-message count reported by admin; 28d windows | BLOCKED (SLA fact) → OWNER APPROVAL |
| P-3 | WhatsApp message completeness: carry panel/assistant estimated total when availability check succeeded; mark untouched default dates «dates à confirmer» (dirty-state) ×4 | F4, Stage E | Estimate: fewer wrong-date/wrong-price first messages, faster admin confirmation | Admin-reported wrong-date share of first messages; time request→confirmation in admin records | READY (staging) / OWNER APPROVAL (release) |
| P-4 | «Ask us» microcopy under Détails where specs/address are omitted (C10/C11, C12–C15, C2): «Un détail manque ? Demandez-nous sur WhatsApp…» ×4, no new facts | F3, Stage C | Estimate: converts spec-gap exits into WhatsApp intent instead of silent bounce | `whatsapp_click` location=unit_details; unit_view→whatsapp rate on affected units vs others | READY (copy) / OWNER APPROVAL |
| P-5 | Summary-total loading state: replace dash with «calcul…» ×4 while quote loads | F6, Stage D | Estimate: less form hesitation on slow mobile (81% of clicks) | Form-start→request rate mobile vs desktop, 28d | READY (staging) / OWNER APPROVAL |
| P-6 | Promo field: hide behind «J'ai un code» toggle or remove until a real promo exists | F8, Stage D | Estimate: fewer last-step exits to code-hunt | Form abandonment at last step (first-party); promo usage = 0 check | BLOCKED (does any promo exist?) |
| P-7 | Publish final cancellation terms everywhere via existing override hook ×4 | Stage D/F, pending copy live | Estimate: removes a known hesitation at form stage; also fewer post-request drop-offs when terms are stated | Form-start→request rate; request→confirmed rate (admin) | BLOCKED (management terms) |
| P-8 | Mobile performance pass on staging (HTML/JS weight, TTFB), measured before/after same URLs, approved design preserved; owner-phone journey pass 360–390px + real-network availability timing | F10, Stage C; Phase 8 latency caveat | Estimate: faster landing→apartment on real phones; no figure claimed from VM timings | PSI/Lighthouse median-of-3 same conditions + owner phone verdict (final); availability timing on device | READY (staging) / OWNER APPROVAL (release) |
| P-9 | Dec 19 72h baseline read (GSC pages/queries incl. `centrico 2 tanger` landing check; GA4/first-party funnel by lang/unit/location) before any new instrumentation | §1; Phase 10 sheet | Estimate: prevents fixing the wrong stage; establishes the only honest denominators | Filled baseline sheet; zero vs not-processed distinguished | READY (read-only) |
| P-10 | `booking_confirmed` server-side event per Phase 8 design (admin transition, dedupe `confirmed:<reference>`, no PII, consent-gated surfacing) | Stage F | Estimate: closed-loop request→confirmed by channel; no direct guest impact | GA4 confirmed vs admin confirmed reconciliation, weekly | OWNER APPROVAL (+ secure secret if MP) |
| P-11 | Maps 1 website route + NAP corrections via management hands (Phase 13 GBP audit G-1…G-14) | Stage A | Estimate: Idrissia Maps guests gain direct route; fewer wrong-door/number arrivals | GBP Insights website clicks/calls/directions before/after 28d (management export) | BLOCKED / OWNER APPROVAL |
| P-12 | Creator wrong-handle correction outreach (@centrico_tanger → @centrico_hospitality_tanger) | Stage B, 689,954 plays | Estimate: recovers leaked profile visits; conversion unproven | Profile visits/follows after correction; UTM only if link added | OWNER APPROVAL (separate outreach) |

## 4. Explicitly not recommended

- Instant-confirmation wording, online prepayment pressure, scarcity
  counters («only X left»), countdowns, fake live-viewer counts,
  incentivised/fake reviews, copied Maps/aggregator ratings or prices
  ($45/night, 400 DH stale post, Agoda star claim) — **NOT RECOMMENDED**,
  forbidden by the preserved model, not deferred.
- Publishing Lt 54, a postal code, the third phone's role, 24h reception,
  pets-allowed, private parking, disputed specs (C10 bedrooms, C12–C15
  beds, C8/C11 balcony, C2 surface), or an SLA/cancellation term before
  management verification — **NOT RECOMMENDED** (blocked facts, not copy
  choices).
- Claiming/editing GBP, editing Instagram from this lane, A/B testing at
  current volume, redesigning the approved mobile CTA hierarchy (F5),
  bundling a production release silently with another change —
  **NOT RECOMMENDED**.
- Reporting WhatsApp clicks as bookings, requests as confirmations, or
  72h numbers as trends — **NOT RECOMMENDED** (measurement honesty, §5).

## 5. Measurement plan (honest denominators)

1. **Dec 19:** fill Phase 10 72h sheet (GSC exact ranges, queries/pages,
   devices; GA4 + first-party `unit_view` / `whatsapp_click` by location /
   `booking_form_start` / `booking_request`; admin requests + confirmed).
   Distinguish zero-recorded from not-yet-processed (GSC 2–3 day lag,
   GA4 24–48h, consent gating). **READY.**
2. **Weekly thereafter:** funnel rates with denominators stated
   (sessions → unit views → form starts → requests → admin-confirmed),
   split mobile/desktop and FR/AR/EN/ES; WhatsApp clicks per 100 organic
   sessions by `location`, never as bookings. 28-day windows for any
   before/after claim; annotate deploy dates; single-digit counts are
   reported as counts, not percentages with false precision.
3. **Per proposal:** P-1 UTM sessions; P-2/P-5/P-7 form-start→request;
   P-3 admin wrong-date share + request→confirmation time; P-4
   unit_details WhatsApp clicks; P-8 median-of-3 performance + owner
   phone verdict; P-10 GA4-vs-admin confirmed reconciliation; P-11 GBP
   Insights export. No impact is claimed before its window closes.
4. **Guardrails on every release:** 17 published prices re-verified live,
   existing booking records intact, manual-confirmation + pay-on-arrival
   copy ×4, cancellation state as approved, WhatsApp number single-source
   (`lib/contact.ts`), rollback ready. Owner phone verdict outranks local
   QA.
