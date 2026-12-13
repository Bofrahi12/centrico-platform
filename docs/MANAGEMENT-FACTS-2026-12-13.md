# CENTRICO — Management-confirmed facts applied (2026-12-13)

Relayed by the user 2026-12-13: **(1) prices are the Airbnb prices,
(2) cancellation deadline one week before arrival, (3) parking free on
the street, not private to the building.**

## 1. Prices — Airbnb snapshot read live 2026-12-13
Method: each management Airbnb listing opened with dates, 2 guests,
currency=MAD; nightly = displayed 2-night total ÷ 2, rounded.
Totals may include Airbnb fees/discounts → stored indicative
(`price_verified=0`, «tarif indicatif, selon les dates»).

| Unit | MAD/night | Airbnb 2-night total | Stay dates |
|---|---|---|---|
| C1 | 688 | 1,376 (discounted, orig. 1,866) | 2027-01-12→14 |
| C2 | 669 | 1,338 | 2027-01-12→14 |
| C3 | 616 | 1,232 | 2027-01-12→14 |
| C4 | 569 | 1,138 | 2027-01-12→14 |
| C5 | 540 | 1,079 | 2027-01-12→14 |
| C6 | 669 | 1,338 | 2027-01-12→14 |
| C7 | 658 | 1,315 | 2027-01-19→21 |
| C8 | 513 | 1,026 (orig. 1,355) | 2027-01-12→14 |
| C9 | 474 | 947 (orig. 1,242) | 2027-01-12→14 |
| C10 | — «Selon les dates» | dates unavailable on every sampled range (Jan–Jun 2027) | — |
| C11 | 508 | 1,015 | 2027-01-19→21 |
| C12 | 658 | 1,315 | 2027-01-12→14 |
| C13 | 669 | 1,338 | 2027-01-12→14 |
| C14 | 658 | 1,315 | 2027-01-19→21 |
| C15 | 488 | 975 | 2027-01-12→14 |
| C16 | 578 | 1,155 | 2027-01-12→14 |
| C17 | 620 | 1,240 | 2027-03-09→11 |

Applied via `AIRBNB_PRICE_SNAPSHOT` + `applyManagementFacts()` in
`lib/seed.ts` (unverified units only; admin-verified rows untouched).
**Admin question:** confirm a direct nightly rate per unit (snapshot
totals may embed Airbnb fees/discounts) and C10's price.

## 2. Cancellation — free until 7 days before arrival
Copy updated FR/AR/EN/ES: Conditions §7, Annulation page, FAQ,
booking-flow arrival box (`freeCancellation` dict key). Settings:
`cancellation_policy` text + `cancellation_free_days=7` (only replaces
placeholder/unset values). **Refund % / fees after the deadline remain
unspecified** — late/no-show fees stay unconfigured, so the platform
charges nothing. **Admin question:** late-cancellation and no-show terms.

## 3. Parking — free on the street, not private
All «no on-site parking» copy replaced FR/AR/EN/ES (dict, policy,
about, guide, landings, notifications, SEO FAQ): free street parking,
no private parking at the building. No on-site parking schema claim
existed. Corroborated on Bendiban Airbnb listings («Free overnight
street parking available 2–3 minutes' walk away»).

## Verification
`tests/management-facts.ts` 19/19; full suites green; build clean.
Backup: `~/workspace/backups/centrico-mgmt-facts-2026-12-13/files/`
(modified-files checkpoint; full-tree tar hit disk quota).

## Late-cancellation terms (user decision 2026-12-13, standard hotel practice)
Free cancellation until 7 days before arrival; late cancellation or no-show = first night due. Payment is at arrival (no online prepayment), so the amount remains due and is confirmed by administration — recorded in history, never auto-charged. Implemented as setting `cancellation_late_fee_mode=first_night`; fee = total ÷ nights. Copy updated FR/AR/EN/ES (Conditions §7, Annulation, FAQ, booking flow).
