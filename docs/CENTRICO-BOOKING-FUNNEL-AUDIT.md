# CENTRICO — Booking Funnel Audit (live, read-only)

Date: 2026-12-16 (checks ~17:48–17:55 UTC). Site: https://centrico.ma/
Method: `curl` GET only + code/CSS read + sample web searches. **No booking
submitted, no WhatsApp/message sent, nothing deployed or changed.**
Competitor appendix: `CENTRICO-COMPETITOR-AUDIT-APPENDIX.md` (same folder).
Classifications: VERIFIED / IMPLEMENTED / REQUIRES OWNER APPROVAL / BLOCKED /
NOT AVAILABLE / NOT MEASURABLE YET. Manual confirmation + pay-at-arrival are
kept throughout; no instant-confirmation promise is proposed anywhere.

## Verdict in one line

The funnel is honest and complete end-to-end (search → landing → apartment →
WhatsApp/form → manual confirmation → confirmed, pay at arrival), prices for
all 17 are clear and consistent; the remaining friction is (1) no response-time
expectation after sending a request, (2) cancellation terms still pending,
(3) a few omitted specs a guest must ask about, (4) heavy pages / slow TTFB
spikes, (5) small form-order and default-date quirks. No P0 breakage found.

## Stage 1 — Google Search → Landing — VERIFIED (sample only)

- Sample search (tool order only, **not** a Google ranking claim):
  «location appartement meublé Tanger nuit réservation directe» returned
  centrico.ma first in this tool, snippet showing direct booking, pay at
  arrival, sourced Booking/Airbnb notes, and prices (735/599/702/620 MAD).
  Arabic sample «شقق مفروشة طنجة للإيجار اليومي حجز» returned Mubawab listings
  only in the visible results — Centrico not seen there (NOT MEASURABLE YET
  for real Google AR position; GSC is the source of truth).
- Landing https://centrico.ma/ — 200. Hero states: two addresses, 17
  apartments, direct booking, pay at arrival. Availability search above the
  fold (arrival/departure/guests/property) labelled «Disponibilité sous
  réserve de confirmation manuelle par l'administration». Trust strip with
  sourced, dated notes (Booking.com relevées 11/12/2026, Airbnb 13/12/2026).
- «Comment ça marche» 3 steps on home: choose dates → administration confirms
  personally → pay at arrival. FAQ explicitly: «Ma réservation est-elle
  confirmée immédiatement ? Non — et c'est volontaire…» — exemplary honesty,
  keep verbatim.
- Friction F1 (low): hero has no price anchor («dès 599 MAD/nuit») before the
  search box; price range 599–873 appears only in FAQ/cards further down.
  Proposal (staging): add «599–873 MAD/nuit · paiement à l'arrivée» microcopy
  under hero CTAs. REQUIRES OWNER APPROVAL (copy change).

## Stage 2 — Landing → Apartment page — VERIFIED

- All 17 unit pages 200 (checked each `/appartements/centrico-1..17`),
  plus `/proprietes/centrico-1`, `/proprietes/centrico-2`, intent landings
  (e.g. `/appartements-luxe-tanger`), `/contact`, `/conditions`,
  `/annulation`, `/reservation`. Sitemap: 124 URLs; spread sample of 16
  sitemap URLs all 200; 40 unique internal hrefs from home+C1 all 200 —
  no broken links in sample. (Full 124 crawl already done Day 3: 124/124.)
- Note: FR is the root locale — `/fr`, `/fr/appartements` correctly 404;
  `/en`, `/ar`, `/es` 200. Not a bug; do not "fix" without hreflang review.

### Prices — VERIFIED, clear and consistent

Every card and unit page shows «X Dirham marocain (MAD) / nuit — tarif
confirmé par nuit». Live values match the owner-confirmed set exactly:

| Unit | MAD/night | Unit | MAD/night | Unit | MAD/night |
|---|---|---|---|---|---|
| C1 | 620 | C7 | 658 | C13 | 744 |
| C2 | 735 | C8 | 661 | C14 | 744 |
| C3 | 735 | C9 | 744 | C15 | 669 |
| C4 | 735 | C10 | 700 | C16 | 669 |
| C5 | 702 | C11 | 744 | C17 | 599 |
| C6 | 873 | C12 | 658 | | |

Range 599–873 MAD as stated in FAQ. No taxes/fees/cleaning/deposit amounts
are mentioned anywhere on home or unit pages (searched: taxe, frais, ménage,
caution, acompte — 0 hits). Friction F2 (medium): guest cannot tell whether
the nightly price is the *total* price. Proposal: one line near price —
«Total = tarif × nuits, confirmé par l'administration avant votre arrivée»
— only if management confirms no extra mandatory charges; otherwise list
them. REQUIRES OWNER APPROVAL (management fact).

### Missing / omitted apartment info — VERIFIED (honest omission, real friction)

Disputed specs are correctly omitted rather than guessed, but a guest
comparing units hits gaps:

- **C10**: no bedroom count, no surface (5 guests, 4 couchages shown).
  Title avoids «chambres». BLOCKED on management evidence.
- **C12, C13, C14, C15**: no couchages/bed count shown. BLOCKED.
- Surface also missing on C2, C7, C9, C11, C12, C14 (shown on 11/17).
- **C11 anomaly**: «Voyageurs 3 · Couchages 1» — reads as an error to a
  guest (sofa bed presumably uncounted). Verify with management; until then
  consider hiding couchages for C11 like C12–C15. REQUIRES OWNER APPROVAL.
- Friction F3 (medium): no «ask us» microcopy where a spec is omitted; guest
  must infer. Proposal (staging, no new facts): under Détails, «Un détail
  manque ? Demandez-nous sur WhatsApp, nous confirmons avant votre arrivée.»
  REQUIRES OWNER APPROVAL (copy).

## Stage 3 — Apartment page → WhatsApp / Booking form — VERIFIED

- Unit panel: price, dates (default today+7 → +9, e.g. 23→25 Dec 2026 on
  audit day), guests capped at capacity, «Vérifier la disponibilité»
  (real `/api/availability` check in code), «Demander cet appartement» →
  `/reservation?unit=…&checkIn=…&checkOut=…&guests=…`, «Réserver via
  WhatsApp» with prefilled unit+dates+guests. Copy: «Votre demande est
  confirmée personnellement par notre administration. Aucun prépaiement.»
- WhatsApp: every wa.me link uses **212660021117** (= +212 6 60 02 11 17,
  single source `lib/contact.ts`), prefilled FR message naming property/unit
  and asking to confirm availability — never claiming confirmation. Fixed
  line tel:+212539434740 also present. Link format valid; number ownership
  itself NOT re-verified by messaging (out of scope, no messages sent).
- Friction F4 (low): default dates (+7/+9) are silently prefilled — a guest
  tapping WhatsApp without touching dates sends 23–25 Dec dates they never
  chose. Proposal: keep defaults in panel (avoids empty fields) but WhatsApp
  message could add «(dates à confirmer)» when untouched — needs dirty-state
  tracking. Staging proposal, REQUIRES OWNER APPROVAL.
- Friction F5 (low): three competing CTAs in panel (check / request /
  WhatsApp) with similar weight. Proposal: primary = «Demander cet
  appartement», WhatsApp secondary outline, availability check as text link
  result area. Design change — REQUIRES OWNER APPROVAL (approved mobile
  design must be preserved).

## Stage 4 — Booking form (/reservation) — VERIFIED (not submitted)

- Fields: apartment select (17, capacity shown, **no price in options**),
  arrival/departure, adults/children (capacity-capped in code), full name,
  phone (WhatsApp, `type=tel`, autocomplete), optional email, optional
  special requests, optional promo code, consent checkbox (required),
  marketing consent (optional, separate — good). Submit: «Envoyer ma
  demande». Above and below: «Cette demande n'est pas encore une réservation
  confirmée… Paiement à l'arrivée.» / «Aucun paiement en ligne. Votre
  demande devient définitive après confirmation par l'administration.»
- Summary card auto-quotes via `/api/availability` ~350 ms after load/change
  (code-verified; SSR first paint shows «Durée — / Total estimé —», so on
  slow connections/no-JS the total is a dash — friction F6, low).
- Friction F7 (medium): apartment select order is scrambled
  (1,2,3,4,5,9,12,14,15,16,17,6,7,8,10,11,13 — house order) and options
  carry no price; a guest arriving without `?unit=` must hunt. Proposal
  (staging): sort 1–17 or group by property with price in label
  («Centrico 17 — CENTRICO 2 · 599 MAD/nuit · jusqu'à 5»). REQUIRES OWNER
  APPROVAL (house order may be intentional).
- Friction F8 (low): promo-code field with no public promo invites
  abandonment-to-search-for-code. Proposal: collapse behind «J'ai un code
  promo» toggle. Staging, REQUIRES OWNER APPROVAL.
- Friction F9 (medium): **no response-time expectation anywhere** in the
  funnel (home, unit, form, conditions). Manual confirmation is honest, but
  «when will I hear back?» is unanswered — the #1 anxiety vs instant OTA
  booking. Proposal: management-approved line, e.g. «Réponse de
  l'administration sous X h (9h–23h)» on form + confirmation screen.
  BLOCKED until management commits to a real SLA — do not invent one.

## Stage 5 — Manual confirmation → Confirmed — VERIFIED (copy/code), NOT live-tested

- `/conditions`: form = request, not definitive; confirmed only after
  administration validation by phone/WhatsApp; keep CTR- reference; a
  WhatsApp message alone is not confirmation. `/annulation`: pending request
  cancellable free anytime via WhatsApp/phone with reference; confirmed
  booking changes subject to availability; OTA bookings follow OTA terms.
- Cancellation honesty — VERIFIED: site does **not** promise free
  cancellation until 7 days; it says «Les conditions d'annulation sont
  confirmées par l'administration lors de la réservation.» Correct pending
  state. BLOCKED on management approving final policy (then publish it —
  a clear policy is a conversion asset competitors show).
- Pay at arrival repeated at every stage; no online payment, no deposit
  amount promised. Deposit/RIB still management-pending (known blocker).
- Not tested: actual submit → admin approve → confirmation message (would
  create a real request; excluded by task). Prior QA 2026-12-15 covered
  staging logic. Classification: IMPLEMENTED, live end-to-end NOT
  MEASURABLE YET in this audit.

## Trust signals — VERIFIED

- Reviews sourced + dated + per-unit (Booking 11/12/2026, Airbnb 13/12/2026
  on home; unit pages «relevé le 16/12/2026»); C2 honestly «Pas encore de
  note publique — et nous le disons». No invented aggregate rating.
- Addresses public (Idrissia Av Tarik Ibn Ziad N°64; Bendiban Rue Florencia
  Lt 74), Google Maps links, Instagram @centrico_hospitality_tanger linked,
  check-in 14:00–23:00 / check-out 08:00–12:00, pets prohibited, street
  parking (not private) — all stated plainly. Occupancy rule (families /
  married couples / same-sex friends) and no smoke/CO detector disclosed
  per Airbnb listing on unit pages — honest, may cost some conversions but
  prevents arrival conflict. Keep.
- Gaps: legal identity/postal code NOT AVAILABLE (known), no response-time
  SLA (F9), cancellation pending (above). GBP profiles exist but owner
  forbade claiming/editing — BLOCKED by owner decision, website linking
  only (already IMPLEMENTED).

## Mobile 360px — code/CSS review (no device test) — VERIFIED in code

- Viewport meta correct; `overflow-x:hidden`; breakpoints at 380/460/480/
  520/540/560/640/700/860/900/960/1020px. At ≤960px: sticky bottom booking
  bar on unit pages (price + CTA, safe-area padding, WhatsApp float hidden
  to avoid overlap, footer padded). At ≤560px: header CTA hidden, brand/
  lang-switch shrunk (390px overflow fix in CSS comments), form grid 1 col,
  WhatsApp float icon-only. At ≤460px search grid 1 col; hero CTAs stack
  ≤380px; inputs 16px/52px min-height ≤700px (no iOS zoom); buttons ≥44–50px.
- Risks at 360px (NOT MEASURABLE YET without device/browser): hero H1
  clamp min 40px with 11.5vw — long FR words; date inputs side-by-side in
  unit panel stack ≤480px (`.bp-dates`) — ok in code; sticky bar price
  ellipsis may truncate «Dirham marocain (MAD) / nuit». Recommend one real
  360px pass (owner phone verdict is final) before any redesign.

## Page speed signals — VERIFIED (curl, this VM, not field data)

Compressed (brotli) HTML + timing, 3 runs each, 2026-12-16 ~17:51 UTC:

| Page | HTML (br) | TTFB range | Total range |
|---|---|---|---|
| / | 51 KB (233 KB raw) | 0.74–2.44 s | 1.00–2.75 s |
| /appartements/centrico-10 | ~30 KB (116 KB raw) | 0.77–1.13 s | 0.87–1.29 s |
| /reservation | 12 KB (38 KB raw) | 0.62–1.45 s | 0.64–1.59 s |

- HTML is heavy (home 233 KB raw, unit ~116–124 KB) and CSS+JS referenced
  on home ≈ 738 KB uncompressed (13 files; largest chunks 174 KB + 173 KB,
  CSS 139 KB + 20 KB). 38 `<img>` on home (37 lazy, hero preloaded
  fetchPriority=high, responsive webp srcset 480–1600w — good practice).
  Cache-Control: private/no-store on HTML (dynamic SSR via Render proxy);
  TTFB spikes >1.4 s seen. Classification: friction F10 (medium) —
  proposals (staging, measure before/after): audit JS bundle for
  assistant/tour code on landing, consider ISR/static for unit+landing
  pages (prices change rarely), keep hero preload. Any caching change =
  REQUIRES OWNER APPROVAL + price-freshness check. Real-user LCP/CWV:
  NOT MEASURABLE YET here (needs PSI/field data; do not quote these curl
  numbers as Core Web Vitals).

## Friction register (severity → staging proposal → class)

| # | Friction | Sev | Proposal | Class |
|---|---|---|---|---|
| F9 | No response-time expectation | Med | Publish management SLA line | BLOCKED (mgmt) |
| F2 | Is nightly price the total? | Med | «Total = tarif × nuits» line if true | REQUIRES OWNER APPROVAL |
| F3 | Omitted specs, no «ask us» cue | Med | Microcopy under Détails | REQUIRES OWNER APPROVAL |
| F7 | Select order scrambled, no prices | Med | Sort/group + price in label | REQUIRES OWNER APPROVAL |
| F10 | Heavy HTML/JS, TTFB spikes | Med | Bundle audit, ISR evaluation | REQUIRES OWNER APPROVAL |
| — | Cancellation policy pending | Med | Publish once approved | BLOCKED (mgmt) |
| F1 | No price anchor in hero | Low | 599–873 microcopy | REQUIRES OWNER APPROVAL |
| F4 | Silent default dates into WhatsApp | Low | «dates à confirmer» if untouched | REQUIRES OWNER APPROVAL |
| F5 | Three equal CTAs in panel | Low | Visual hierarchy | REQUIRES OWNER APPROVAL |
| F6 | Summary dash before JS quote | Low | SSR initial quote | REQUIRES OWNER APPROVAL |
| F8 | Promo field invites code hunt | Low | Collapse behind toggle | REQUIRES OWNER APPROVAL |
| — | C10 bedrooms / C12–C15 beds | Med | Management evidence, then publish | BLOCKED |
| — | C11 couchages=1 vs 3 guests | Low | Verify or hide | REQUIRES OWNER APPROVAL |

Nothing was implemented or deployed in this audit (document-only, per task).
All proposals preserve manual confirmation + pay at arrival.
