# CENTRICO — Phase 10 Owner Approval Checklist

**Status: DOCS ONLY. Nothing on this list has been done** — no edit,
message, publication, account creation, deploy or spend. Each item is a
**separate** approval: approving one approves nothing else. Management
ticks `- [x]` (or replies with item IDs, e.g. "P10-A1, P10-B2 approved")
and dates it in the decision log. **BLOCKED** items cannot be approved
into action until the named fact is supplied. **⛔ DO NOT** is not
approvable on this sheet.

**Standing truths every item respects:** manual confirmation by
administration (never instant), pay on arrival, no online prepayment,
prices 599–873 MAD/night as published, WhatsApp 0660021117, 17 units
Idrissia (C1–C4) / Bendiban (C5–C17), pets prohibited, free street
parking (not private), no fake reviews/scarcity/ratings.
Carries forward open items from `CENTRICO-OWNER-APPROVAL-CHECKLIST.md`
(Phase 5, IDs A-01…K-03) — this sheet is the Phase 10 gate list, not a
replacement for that record.

## A. Measurement

- [ ] **P10-A1 — GA4 `booking_confirmed` implementation** per
  `CENTRICO-GA4-GROWTH-DASHBOARD.md` §3: server-only, admin CONFIRMED
  transition only, exactly once per reservation, params unit/lang/
  nights/total + attribution, **no PII, no CTR- reference**.
  - Effect: closed-loop request→confirmed attribution by channel.
  - Risk: medium — new data flow; GA4 delivery via Measurement Protocol
    needs an API secret from management via secure channel (**BLOCKED**
    until provided) and fires only with guest consent; manual admin
    reconciliation is the no-code alternative at current volume.
  - Test: staging only (test request → confirm → one event → re-save →
    no second event). Never test-submit on production.
- [ ] **P10-A2 — GA4 Admin configuration:** mark `booking_request` +
  `whatsapp_click` as key events; custom definitions for unit/lang/
  location. Optional event renames (`unit_view`→`apartment_view`) in
  GA4 Admin only — code names stay.
  - Risk: low; no code change. Current GA4 Admin state NOT VERIFIED.
- [ ] **P10-A3 — Weekly dated metrics sharing:** management shares IG
  Insights (followers, profile visits, link taps, top reel plays, DMs)
  for the KPI dashboard. No credentials ever requested. **BLOCKED** on
  sharing until then (cells read UNAVAILABLE, never 0).

## B. Social — Instagram corrections + publishing

Baseline 2026-12-16: @centrico_hospitality_tanger, 6,504 followers,
49 posts, no website link, bio typo "Rue Flenrencia", business-info
phone +212655103556 conflicting with site WhatsApp 0660021117.

- [ ] **P10-B1 — Bio link** `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=phase10_direct_booking`
  (+ optional second link `https://wa.me/212660021117`, wording approved
  with this item). Tap-test immediately after saving.
- [ ] **P10-B2 — Bio text + typo fix:** replace bio with approved FR or
  FR/AR draft (17 appartements · Idrissia · Bendiban · réservation
  directe · paiement à l'arrivée · WhatsApp); "Rue Flenrencia" →
  "Rue Florencia" even if full bio is deferred.
- [ ] **P10-B3 — Business-info phone** +212655103556 → +212660021117.
  **BLOCKED** until P10-G2 states the third phone's role — if it is a
  staffed reservations line, removing it cuts a live channel.
- [ ] **P10-B4 — Website field, category, description/city/address**
  (single displayed address Idrissia Av Tarik Ibn Ziad N°64; postal code
  excluded until settled, P10-G3).
- [ ] **P10-B5 — Publish the 30-day calendar**
  (`CENTRICO-PHASE-10-SOCIAL-CALENDAR-30D.md`): 12 reels / 8 story sets /
  4 carousels / 4 neighborhood / 2 educational, IG + WhatsApp Status.
  Requires filming permission for the batch shoot. Each item re-checked
  (unit price, lot-number status, WhatsApp number) before posting.
- [ ] **P10-B6 — Creator correction outreach** to @oulfaxoul,
  @mimih.officiel, @miss_mfk (689,954 measured plays tagged to wrong
  handle @centrico_tanger): ask-only, exact wording approved with this
  item, no fee/promise authorised; any payment demand returns as a new
  decision. Handle-ownership question (old handle?) answered first.
- [ ] **P10-B7 — Stale caption fixes** on own published posts (old
  phones, "à partir de 400 DHS" offer): management chooses edit/leave
  per post; +212655103556 posts wait for P10-G2.

## C. Facebook / other accounts

- [ ] **P10-C1 — Management confirms whether official Facebook/TikTok
  accounts already exist** (URLs if so). **BLOCKED gate:** nothing is
  created before this answer — duplicate Pages split audience/reviews.
- [ ] **P10-C2 — Create official Facebook Page** (only if P10-C1 = none):
  centrico.ma link, WhatsApp CTA, both addresses; admin access stays
  with management; username availability checked, not assumed.
  Calendar FB column posts only after this.
- [ ] **P10-C3 — Add verified social links to site footer + schema
  `sameAs`** — production deploy rules (§H) apply.

## D. Google Business Profile — ⛔ DO NOT

- ⛔ **P10-D1 — DO NOT claim, edit or verify the Google Maps/Business
  Profiles** (Hôtel Centrico 1 / 2). Owner decision 2026-12-16:
  **management-only**; website-side linking only (already live). Not
  approvable here; changes only if the owner explicitly reverses it in
  a new instruction. Lt 54 vs Lt 74 is reported, never "fixed" on Maps
  by us. Review requests (P10-I2) must not become a route into the
  profiles.

## E. Integrations — iCal / WhatsApp / SMTP

Baseline: Integration Center live, management had not filled
iCal/WhatsApp/SMTP (NOT CONFIGURED; saving never auto-activates).

- [ ] **P10-E1 — iCal feeds per unit** supplied by management, tested
  per unit before any sync claim. Until then: manual availability
  checks; never claim OTA sync works.
- [ ] **P10-E2 — WhatsApp integration** (API/number configuration as
  designed in Setup Center): credentials via secure channel only,
  activation is a separate explicit step after test.
- [ ] **P10-E3 — SMTP credentials** so contact@centrico.ma can send
  (admin alerts / confirmation emails): secure channel only, test send
  to management address first. No credential in docs/chat/code, ever.

## F. Booking terms

- [ ] **P10-F1 — Response-time SLA:** management commits staffed hours +
  maximum (e.g. same-day 9h–23h). **BLOCKED** until named from real
  operations — no number published before this box. Then copy ×4 on
  form + confirmation + FAQ (staging first).
- [ ] **P10-F2 — Final cancellation policy** for confirmed direct
  bookings (deadline, late/no-show charge, changes). **BLOCKED** until
  exact terms approved; the earlier 7-day formulation is not
  republished unless re-approved as final. Then publish ×4 everywhere
  in one release, pending wording removed.

## G. Address / phone facts

- [ ] **P10-G1 — Bendiban lot number:** management confirms Lt 74
  (site, management-confirmed) vs Lt 54 (Maps) for guest arrival.
  Verification only — site not changed to match Maps without evidence;
  social copy omits lot number until settled.
- [ ] **P10-G2 — Third phone role:** +212655103556 (staffed line / old
  number / other department). Unblocks P10-B3/B7. Same question, lower
  stakes: +212663004373, +212539426073 in old captions.
- [ ] **P10-G3 — Postal code** (90000 vs 90060) + exact public address
  writing. Until settled, postal code stays unpublished.

## H. Production deploys + hosting

- [ ] **P10-H1 — Each production deploy is its own approval** (booking-
  list price fix, conversion backlog P4–P10, social links, SLA/
  cancellation copy…): staging evidence first, backup taken, curated
  commit, secrets scan, rollback = previous commit, post-release check
  (17 prices, booking flow, Thierry record intact). Approving one
  release approves no bundled extra.
- [ ] **P10-H2 — Hosting/DB decision:** free Render Postgres expires
  2027-01-10; decision due by 2026-12-31 (owner/management account;
  hosting cost is Centrico's, website role only). No DNS/hosting change
  without explicit approval after a tested phase report.

## I. Ads + reviews

- [ ] **P10-I1 — Ads test budget** (none approved to date): ☐ 30 MAD/day
  ×14d · ☐ 50×30 · ☐ 100×30 · ☐ none. Account/campaign creation is a
  further item, gated on bio link + measurement + approved landings;
  ad copy mirrors site truth (manual confirmation, pay on arrival, no
  cheapest/guaranteed-savings claims).
- [ ] **P10-I2 — Genuine review requests** to past guests, sent by
  management with approved wording: requests only — no incentives, no
  pre-written text, no selective asking.

## Decision log

| Item IDs approved | Approved by (name/role) | Date | Exact wording/numbers approved |
|---|---|---|---|
|  |  |  |  |
|  |  |  |  |
|  |  |  |  |

**Explicitly not authorised by this checklist:** GBP claim/edit (P10-D1
⛔), publishing any calendar item before P10-B5, creating accounts
before P10-C1, messaging creators/guests before P10-B6/I2, spending
before P10-I1, deploying before the item's own §H approval, activating
iCal/WhatsApp/SMTP before §E tests, and publishing any SLA,
cancellation term, lot number, postal code or phone role management
has not supplied.
