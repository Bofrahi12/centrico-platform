# CENTRICO — Payment + Channel Sync Research (2026-12-12)

**Scope:** Moroccan merchant eligibility, currencies, settlement, fees, refunds,
security/webhooks for CMI, PayZone, PayPal, Stripe + other credible Morocco
options; channel managers for Booking.com/Airbnb for a small Moroccan
apparthôtel (11 units, 2 sites: Idrissia + Bendiban, per platform records).
**Method:** web search 2026-12-12. Official/vendor pages preferred; secondary
guides labelled as such. **Anything not confirmed on an official page is marked
⚠️ UNVERIFIED. Conflicting sources are shown, not averaged away.**
**Standing Centrico rules that gate everything below:** admin manually approves
every booking, pay on arrival, no online prepayment (current rule), verified
prices/inventory still pending management proof. Online payment therefore
needs an explicit management decision to change the pay-on-arrival rule —
it is NOT a purely technical switch.

---

## 1. Executive answer

| Question | Answer |
|---|---|
| Can Centrico open Stripe directly? | **No.** Morocco is not on Stripe's supported-countries list (checked against stripe.com/global by multiple 2026 sources). Stripe Atlas = foreign (US) company — not recommended here (tax, Office des Changes, substance; ⚠️ needs legal advice). |
| Can Centrico sign a new CMI merchant contract? | **No, not directly.** Since 1 Nov 2024 (Competition Council decision 152/D/2024) CMI signs no new merchant contracts; new merchants sign with a Bank Al-Maghrib-licensed **acquirer** (bank subsidiary or payment institution); CMI is now the technical processing platform behind them. |
| Realistic card options in MAD | **PayZone (VPS)**, **Naps ePay**, **ChariPay (Chari Money)**, or Centrico's own bank's acquirer subsidiary (e.g. Attijari Payment, CDM Pay, Saham Paiements, M2T/Chaabi, Damane Cash, Lana Cash, Al Filahi Cash — CMI partner list). All need a Moroccan legal entity + KYB dossier. |
| PayPal | Available in Morocco (personal + business), receive + withdraw to MAD now possible (bank partner; CashPlus app since Sep 2025), but expensive (~4.4% + fixed international commercial, ~3% FX) and funds must be withdrawn within 30 days. **Secondary option for foreign guests only, not the core gateway.** |
| Cheapest credible channel sync | **iCal now (free, dates only, up to ~3h delay)** → **Beds24** (pay-as-you-go, two-way API/XML to Booking/Airbnb) is the cheapest true API option at 11 units; **Smoobu** next; **Channex** is wholesale API ($130/mo platform fee) — only if building/keeping own PMS and Channex accepts the account; **Hostaway/Lodgify** materially more expensive at 11 units. |
| Biggest blockers | (1) Management approval to take online payment/deposits at all; (2) merchant KYB dossier + bank account in Centrico's legal name; (3) verified prices (cannot charge unconfirmed rates); (4) physical-unit map (which Booking/Airbnb listing = which real apartment) before any sync — syncing wrong mapping creates double-bookings, not prevents them. |

---

## 2. Morocco payment landscape — the 2024-2026 change (important)

- Competition Council decision **152/D/2024 (31 Oct 2024)**: CMI no longer signs
  new merchant contracts from **1 Nov 2024**; licensed payment institutions and
  bank subsidiaries sell acquiring from **1 May 2025**; CMI merchant portfolio
  transfer completed ~Apr 2026 (one source says contracts transferred by
  31 Jan 2026 — ⚠️ exact completion date differs by source); CMI = technical
  processor. Sources: vctrum, servorbit, rouguitech, nooralto (secondary guides
  citing the Council/Bank Al-Maghrib; ⚠️ primary decision text not opened).
- Domestic interchange capped at **0.50% HT from 1 Oct 2026** (Bank Al-Maghrib
  decision 265/W/2026 per vctrum/rouguitech) — that is only the issuer's slice,
  **not** the merchant's total commission. Merchant commission may not be
  surcharged to the payer (same sources).
- Dirham is not freely convertible; Bank Al-Maghrib + Office des Changes
  regulate cross-border flows. Practical consequence: settle in **MAD to a
  Moroccan account/RIB**; foreign-currency acquiring needs explicit acquirer +
  regulatory confirmation. ⚠️ Do not assume EUR/USD settlement is available.

## 3. Provider by provider

### 3.1 CMI (Centre Monétique Interbancaire) — via an acquirer
- **Eligibility:** Moroccan-headquartered business or self-employed
  (personne physique); hotels explicitly in CMI's merchant programme.
  Dossier typically: RC, patente, ICE, CIN of manager, articles/signatory
  powers (company), specimen cheque, professional bank account, live functional
  website with mentions légales / CGV / refund policy. Site is reviewed before
  approval (servorbit). Auto-entrepreneur acceptance: sources conflict
  (amine.ma: yes since 2022/2024; sentinelstudio: may face rejection) —
  ⚠️ UNVERIFIED; Centrico should apply as its company entity anyway.
- **Currencies/cards:** MAD native; Moroccan Visa/Mastercard/cmi cards;
  international cards accepted depending on acquirer contract (CMI PayByMail
  material says Moroccan + international cards 24/7). Multi-currency
  ("Paiement Multidevises") exists on CMI site — ⚠️ terms/settlement currency
  UNVERIFIED, ask acquirer in writing.
- **Settlement:** CMI merchant page: settlements ordered **next business day**
  to the merchant's chosen bank account (legacy CMI wording); secondary guides
  say D+1 to D+3 depending on acquirer. ⚠️ Confirm per-acquirer in contract.
- **Fees:** **Not published by CMI.** Secondary ranges: setup 1,500–5,000 MAD,
  commission 1.5–2.5% local / 2.5–3.5% international, monthly 0–1,500 MAD —
  ⚠️ UNVERIFIED ranges, negotiable by volume/bank. Chargeback fee 200–350 MAD
  (amine.ma only, ⚠️).
- **Refunds:** Online cancellation/refund incl. partial from merchant space
  (CMI PayByMail doc; nooralto). Timing 5–7 business days + 0.5 MAD/refund
  (amine.ma only, ⚠️ UNVERIFIED).
- **Security/webhooks:** Hosted payment page, 3-D Secure (reported mandatory
  >100 MAD, amine.ma ⚠️), PCI-DSS, server notification/webhook after payment,
  test kit/sandbox then production after test validation.
- **Verdict for Centrico:** The *rail* is right; the *contract* is with an
  acquirer. Ask Centrico's bank first (relationship + existing account), and
  benchmark against PayZone/Naps/ChariPay written quotes.

### 3.2 PayZone (VPS — Vantage Payment Systems)
- **Eligibility:** VPS is a Bank Al-Maghrib-licensed payment institution
  (official payzone.ma "À propos", since 2024 end-to-end acquiring). Explicit
  **Hôtellerie & Tourisme** offer: remote payment + automatic debits for
  deposits/acomptes (official homepage) — directly relevant to no-show/deposit
  use. PCI DSS certified + HPSS homologated (consonews launch report).
  Visa + Mastercard (MPGS) partnerships, Amex announced (official news pages).
- **Currencies:** MAD native. One integration doc (Manava) says payments
  accepted in MAD only, EUR amounts converted to MAD by PayZone; Wix provider
  listing claims MAD/EUR/USD/GBP/etc. ⚠️ CONFLICT — confirm presentment vs
  settlement currency in writing. Assume MAD settlement.
- **Settlement:** Secondary: D+2 to D+5 (azulwebagency); NOWPayments claims
  same-day. ⚠️ UNVERIFIED — get contractual payout delay.
- **Fees:** Not published on official site found. Secondary ranges: setup
  1,000–3,000 MAD, commission 1.8–3.5%, monthly 300–800 MAD. ⚠️ UNVERIFIED.
- **Refunds:** ⚠️ Not confirmed on official pages found — ask (full/partial,
  API vs dashboard, delay, fee, refund-to-original-card rule).
- **Security/webhooks:** Hosted page, REST API, plugins (WooCommerce/
  PrestaShop/Magento per secondary), HTTPS, anti-fraud (official), webhook
  handling reported better documented than CMI (secondary). ⚠️ Pre-authorisation,
  incremental auth, tokenisation for no-show charges: NOT confirmed — this is
  the key hospitality question to put to PayZone sales (sales@payzone.ma per
  LinkedIn listing).
- **Onboarding:** Secondary: 1–3 weeks, faster than legacy CMI.
- **Verdict:** Strong candidate #1 to quote — hospitality positioning +
  licensed acquirer + local support FR/AR.

### 3.3 Naps ePay (credible alternative, published prices)
- Bank Al-Maghrib-listed payment institution (vctrum); requires company or
  auto-entrepreneur status.
- **Published (Nov 2026, HT, excl. authentication fees, conditions apply):**
  e-Go: setup **6,900 MAD HT**, annual 2,900 MAD HT (free year 1),
  commission **1.68%** Moroccan cards (one guide says 1.65% + 1 MAD; another
  1.68–1.98% — ⚠️ small conflict, confirm), **3%** international/premium
  (rhillane: 3.2% + 1 MAD ⚠️). e-Premium: setup 29,900 MAD HT, annual
  5,900 MAD HT. Degressive above 250,000 MAD/month (rouguitech).
- Features: gateway, payment links (ePay Link), card tokenisation/recurring,
  capture above authorised amount (official naps.ma page — relevant to hotels),
  dashboard incl. refunds tracking. Activation claimed 24h–48h working
  (brochure vs subscription page differ; dossier acceptance gates it).
- **Verdict:** Transparent but setup fee is heavy for 11 units unless volume
  justifies it. Use as price benchmark in negotiations.

### 3.4 ChariPay (Chari Money) — credible newer alternative, published prices
- Operated by Chari Money, stated Bank Al-Maghrib-licensed payment institution,
  PCI DSS Level 1 (official charipay.ma). ⚠️ One secondary source could not
  verify licence on Bank Al-Maghrib's official list — verify before signing.
- **Published:** free sandbox, no activation/integration fee; **1.5% TTC**
  Moroccan cards, **3.5% TTC** international; go-live fraud deposit
  **5,000–15,000 MAD** + **5,000 MAD** commission advance (refunded if
  commissions ≥5,000 MAD in 3 months); **free full/partial refunds** (portal
  or API); instant availability in payment account with RIB in company name,
  nightly auto-payout or instant transfer (fee quoted before confirm);
  signed webhooks incl. payment.failed on request; hosted checkout (card never
  on merchant site); cash-at-agency option (Damane/Chaabi/Tasshilat/Barid/Chari).
- ⚠️ Hospitality specifics (pre-auth, no-show, tokenisation, delayed capture)
  NOT confirmed. Newer entrant — counterparty/longevity risk vs bank acquirers.
- **Verdict:** Best published economics + developer experience; quote it, verify
  licence + hospitality features + deposit terms in writing.

### 3.5 PayPal (Morocco)
- Available: personal + business accounts (official Moroccan site per charipay
  analysis of paypal.com, Oct 2026). Receive: yes. Withdraw: **outdated
  "cannot withdraw" claims in older guides are superseded** — PayPal Morocco
  fee schedule lists bank withdrawal free >2,000 MAD, 30 MAD below, 48 MAD to
  eligible card; ~3% currency conversion; CashPlus app instant MAD withdrawal
  since **Sep 2025** (joint announcement; fees/limits unpublished ⚠️);
  Attijariwafa merchant withdrawal reported Nov 2024 (trade press ⚠️).
- **Morocco clause:** received funds must be withdrawn to a Moroccan bank
  account within **30 days** (PayPal User Agreement Morocco clause, via
  secondary reading ⚠️ — confirm in current agreement before relying).
- **Fees:** international commercial receiving ~**4.4% + fixed** (amine.ma,
  alidropship); other sources cite 2.99% + 1.5% international + 3–4% FX.
  ⚠️ Exact merchant rate depends on transaction type — confirm on PayPal
  Morocco merchant fees page. Either way: most expensive option here.
- **Refunds/disputes:** PayPal buyer-protection/dispute regime applies;
  ⚠️ hospitality service-dispute handling + refund fee retention UNVERIFIED.
- **Verdict:** Optional add-on for foreign guests who insist on PayPal.
  Never the only method; never price in EUR/USD assuming MAD settlement
  without checking conversion cost. Moroccan guests' local cards are better
  served by a local acquirer.

### 3.6 Stripe
- **Not available to Moroccan-established businesses** (not on stripe.com/global;
  confirmed by WorldFirst, remotebuilders, founderpayouts, charipay checks
  Oct–Nov 2026). No MAD acquiring, no Moroccan bank payout.
- Stripe Atlas (US company, $500 setup + $100/yr per remotebuilders) is a
  foreign-entity workaround: creates US tax/reporting, Office des Changes
  repatriation, and substance questions for a Tangier apparthôtel collecting
  for stays in Morocco. **Not recommended** without written legal/tax advice.
  ⚠️ Any "Stripe via intermediary/Connect" pitch to a Moroccan merchant should
  be treated as a compliance red flag until proven otherwise.
- Note: Channex/Beds24 etc. may offer Stripe tokenisation for OTA virtual
  cards — that does **not** make Centrico a Stripe merchant.

### 3.7 Others checked
- **YouCan Pay:** official FAQ still lists 3.9% + 2 MAD local / 4.9% + 2 MAD
  international, 30% rolling hold 30 days, withdrawal >500 MAD in 4–10 business
  days — BUT one 2026 source says YouCan Pay **ceased operations Jan 2024**.
  ⚠️ CONFLICT — do not plan on it without direct confirmation it operates.
- **CashPlus:** cash network + PayPal withdrawal; not a card gateway for the
  website. Possible cash-deposit complement, ⚠️ merchant terms unverified.
- **HyperPay / Tap Payments:** mentioned in secondary comparisons;
  Tap not confirmed licensed/operating in Morocco (makeness, Sep 2026).
  ⚠️ Not recommended without licence proof.
- **Crypto (NOWPayments etc.):** not legal for Moroccan merchants per
  amine.ma (Bank Al-Maghrib position) — excluded.
- **Payoneer:** freelancer payout tool, not a guest checkout gateway — excluded.

### 3.8 Payment comparison (only published/credible figures; ⚠️ = unverified)
| Provider | New MA merchant? | MAD settle | Published commission | Setup | Refunds | Hospitality pre-auth |
|---|---|---|---|---|---|---|
| CMI via acquirer | Via acquirer only | Yes | Not published (⚠️ 1.5–2.5% local) | ⚠️ 1.5–5k MAD | Yes, partial (official doc) | ⚠️ ask |
| PayZone (VPS) | Yes, licensed | Yes | Not published (⚠️ 1.8–3.5%) | ⚠️ 1–3k MAD | ⚠️ ask | ⚠️ ask (acomptes marketed) |
| Naps ePay | Yes | Yes | 1.68% / 3% HT | 6,900 MAD HT | Dashboard (official) | Capture>auth marketed |
| ChariPay | Yes (verify licence) | Yes, RIB account | 1.5% / 3.5% TTC | 0 + 5–15k deposit + 5k advance | Free, API (official) | ⚠️ ask |
| PayPal MA | Yes | MAD withdrawal | ⚠️ ~4.4% + fixed intl | 0 | Dispute regime ⚠️ | No |
| Stripe | **No** | No | — | — | — | — |

**Worked example (illustrative only, 1,000 MAD direct booking, Moroccan card):**
ChariPay 15 MAD; Naps ~16.8 MAD + auth fees + amortised setup; PayZone/CMI
unknown until quoted; PayPal international ~44 MAD + fixed + ~3% FX if foreign
currency. Direct-booking saving vs OTA commission still dwarfs gateway fees —
but only with verified prices and management-approved prepayment/deposit policy.

### 3.9 Security / webhook requirements (build spec, provider-agnostic)
1. Hosted payment page / hosted fields only — **never collect, transmit or store
   PAN/CVV** on Centrico servers (keeps PCI scope minimal; provider is PCI DSS).
2. 3-D Secure on every card payment; treat non-3DS as decline for direct bookings.
3. Server-to-server webhook/notification is the source of truth (never the
   browser return URL): verify signature/HMAC, check amount + currency +
   order/booking ID server-side, idempotent processing (duplicate webhook =
   no double-confirm), log raw payloads, return 200 only after persisting.
4. Booking state machine: `pending_payment → paid/deposit_paid → admin_approved`
   (keep manual approval rule) ; payment expiry releases held dates;
   refund/cancel flows update both booking + payment records; refunds only to
   original payment method, full/partial per cancellation policy.
5. Reconciliation: daily acquirer settlement report vs bookings; chargeback
   evidence pack (booking confirmation, guest ID/policy acceptance, stay proof).
6. Secrets (API keys, webhook secret, merchant ID) in env/secret store only,
   never in repo/deploy; test/sandbox keys separate from production.
7. Guest-facing: CGV, cancellation/refund policy, mentions légales, prices TTC,
   no card surcharge to payer.

---

## 4. Channel sync: Booking.com + Airbnb

### 4.1 iCal (free, available today)
- Syncs **booked/blocked dates only** — no rates, min-stay, restrictions,
  guest details, messages. Each unit needs its own feed pair (export+import
  both directions).
- Delay: Airbnb re-reads imported calendars **every ~3 hours**; Booking.com
  states not real-time (interval unpublished; one source claims ~2h ⚠️).
  Double-booking window = hours, worst on high-demand/last-minute dates.
- Requirements: management gives extranet/host access (or pastes feeds);
  correct unit↔listing mapping; manual rate parity checks.
- **Verdict:** Correct Phase 1. Zero cost, reduces (not eliminates) risk.
  Keep manual approval + same-day availability double-check until API sync.

### 4.2 Beds24 — cheapest true API option
- Two-way XML/API connections: Airbnb, Booking.com, Expedia, Vrbo, Agoda,
  Hostelworld + iCal for others; syncs bookings, availability, prices,
  min-stay (vendor pages via stayshelf/practicalpicks, Dec/Nov 2026).
  Airbnb Preferred+ / Booking Premier partner badges claimed (review source ⚠️).
- **Pricing (published, EUR):** account €14.90/mo + €3.00/room/mo +
  €0.65/channel-link/mo; no commission, no contract; PMS + booking engine +
  inbox included. Extra users ~€2.30, private label €19.
- **Centrico estimate (11 units × 2 channels):** 14.90 + 33.00 + 14.30 =
  **~€62/mo** if each apartment = 1 room type. ⚠️ If units group into fewer
  room types with quantity, cost drops; confirm room-type model with Beds24
  calculator before budgeting. Interface is dated/technical (reviews) —
  setup patience required; who operates it daily is a management decision.
- Payment processing included claim ⚠️ — does it support Moroccan acquirer/
  MAD? UNVERIFIED; do not assume it replaces §3 gateway.

### 4.3 Smoobu
- Direct connections Airbnb/Booking/Expedia + 100+ portals, unified inbox,
  booking website on Prepaid/Teams (vendor pricing via pmsoftwarepicks/
  hellohosty, Oct–Nov 2026).
- **Pricing:** Professional Prepaid **€35/mo 1 unit, €143/mo 10 units,
  €263/mo 20 units** (monthly billing; yearly −10%, 2-yr −20%); Flex €6 less
  + 0.9% booking fee. Extras: dynamic pricing €7.99–12.99/unit, extra team
  login €15, smart locks €4. 30-day cancellation notice.
- **Centrico estimate:** ~€155/mo at 11 units Prepaid (interpolated ⚠️).
- **Verdict:** Friendlier than Beds24, ~2.5× the price. Good if staff usability
  matters more than cost.

### 4.4 Lodgify
- Unified calendar Airbnb/Vrbo/Booking + iCal others; website builder from
  Starter. Pricing: Basic $14/mo yearly ($18 monthly, 1 property, calendar
  only), Starter $26 ($33); at 10 properties Professional $231/mo,
  Ultimate $307/mo; 1% on online guest payments (hellohosty/pmsoftwarepicks).
- **Centrico estimate:** ~$250/mo at 11 (⚠️ interpolated) + 1% guest payments.
- **Verdict:** Paying for a website builder Centrico already has. Not recommended.

### 4.5 Hostaway
- Direct two-way Airbnb/Vrbo/Booking/Expedia/Google, unified inbox, PMS;
  Preferred+ Airbnb / Premier Booking partner (secondary). **No public
  pricing** — quote only, starts at 2 listings; third-party estimates
  $25–40/unit/mo at small scale + $300–800 setup (⚠️ estimates, not quotes).
- **Centrico estimate:** ~$275–440/mo at 11 units (⚠️). Built for managers
  10–100+ units. **Verdict:** Overkill/overpriced for 11 units today.

### 4.6 Channex (wholesale API — build-your-own-PMS route)
- White-label channel manager **API for PMS vendors / in-house systems**;
  explicitly **wholesale only, never direct to hotels**; own pricing page says
  a single hotel should buy a channel manager directly instead. REST +
  webhooks, 79 OTAs incl. Booking/Airbnb/Expedia, availability/rates/
  restrictions out, reservations/modifications/cancellations in, staging sandbox.
- **Pricing (official):** **$130/mo platform + $7/hotel or $0.50/vacation-rental
  unit**, excl. VAT, no setup, monthly, 30-day cancel; chat/reviews add-on
  same per-property rate; duplicate channel $1; Stripe tokenisation $0.02/txn.
- **Centrico estimate:** $137/mo (1 hotel property) or $135.50 (11 VR units)
  + development + certification effort. ⚠️ Eligibility: does an 11-unit
  apparthôtel with its own platform qualify as "in-house PMS" customer?
  UNVERIFIED — must ask Channex before designing around it. Also ⚠️ whether
  Idrissia+Bendiban = 1 or 2 properties, hotel vs VR classification.
- **Verdict:** Technically the cleanest fit *if* Centrico platform remains the
  PMS of record and Channex accepts the account; otherwise Beds24/Smoobu.
  Budget dev time for mapping, certification, error handling, OTA content rules.

### 4.7 Channel comparison at 11 units (estimates marked)
| Option | Booking+Airbnb API | Rates sync | ~Monthly at 11 units | Notes |
|---|---|---|---|---|
| iCal | No (dates only) | No | €0 | ≤3h delay, double-booking risk |
| Beds24 | Yes, two-way | Yes | ~€62 ⚠️ model-dependent | Cheapest, technical UI |
| Smoobu | Yes, direct | Yes | ~€155 ⚠️ interpolated | Staff-friendly |
| Channex | Yes, via own PMS | Yes | $135.50–137 + dev | Wholesale eligibility ⚠️ |
| Lodgify | Yes | Yes | ~$250 ⚠️ + 1% | Website builder bundled |
| Hostaway | Yes | Yes | ~$275–440 ⚠️ quote only | Manager-scale product |

All channel managers still leave Booking/Airbnb commissions, content, photos,
policies and guest messaging rules on the OTAs. None fixes wrong unit mapping
or unverified prices — sync amplifies whatever data it is fed.

---

## 5. Recommendation (phased, approval-gated)

**Phase 0 — decisions before any spend (management):**
1. Approve/refuse online deposit or prepayment (changes pay-on-arrival rule);
   set deposit %, cancellation/refund policy, no-show policy.
2. Confirm legal entity, ICE/RC/patente, professional bank account/RIB for KYB.
3. Confirm verified prices per unit + physical-unit ↔ listing map (Idrissia
   1,2,3,4; Bendiban 5,9,12,14,15,16,17 per platform records — re-confirm).
4. Grant extranet/host access route for Booking/Airbnb (never share passwords
   in chat; use platform user-invite/roles where available).

**Phase 1 — free/cheap risk reduction (now):**
- iCal both directions per unit between Booking, Airbnb and Centrico platform;
  daily manual availability check; keep manual booking approval.
- Payment links (acquirer PayByMail/ePay Link style) for deposits by WhatsApp
  once a merchant account exists — no full checkout build needed first.

**Phase 2 — merchant account (quote in parallel, written terms):**
- Quote **PayZone**, **ChariPay**, and **Centrico's bank acquirer**; benchmark
  vs Naps published grid. Written answers required: commission local/intl +
  fixed + auth fees, setup/annual, deposit/reserve, settlement delay + currency,
  refund (full/partial/API/delay/fee), chargeback fee/process, pre-auth/
  tokenisation/no-show, webhook signing + sandbox, contract term/exit.
- Build hosted-checkout + signed-webhook flow per §3.9 only after signed terms.

**Phase 3 — API channel sync:**
- Default: **Beds24** trial with real unit mapping (cheapest, no contract);
  evaluate staff usability. If Centrico platform must stay PMS of record and
  Channex confirms eligibility in writing, Channex API is the strategic route.
- Go-live checklist: mapping audit, rate/restriction parity, test booking +
  modification + cancellation on each OTA, failure alerts, rollback to iCal.

**Explicitly not recommended:** Stripe direct/Atlas workaround, crypto,
YouCan Pay (status conflict), PayPal as sole gateway, Hostaway/Lodgify at
current scale, any sync before unit mapping is proven.

## 6. Blockers & open questions
- [ ] Management approval: online payment/deposit policy (BLOCKER)
- [ ] Verified prices + unit map + inventory completeness (BLOCKER for charging/sync)
- [ ] Merchant KYB dossier + bank account in legal entity name (BLOCKER)
- [ ] Written acquirer quotes (PayZone / ChariPay / bank) incl. pre-auth (BLOCKER for build)
- [ ] Chari Money licence verification on Bank Al-Maghrib list
- [ ] PayPal current Morocco merchant fee + 30-day clause confirmation (if used)
- [ ] Channex eligibility for Centrico in-house PMS (if that route chosen)
- [ ] Beds24 room-type pricing model for 11 units / 2 sites; MAD payment support
- [ ] Booking/Airbnb account access via roles; who operates channel manager daily
- [ ] Domain + CGV/refund policy pages live before acquirer site review

## 7. Sources (accessed 2026-12-12)
**Official / vendor:**
- CMI merchants: https://www.cmi.co.ma/fr/commercants
- CMI home/solutions: https://www.cmi.co.ma/ ; PayByMail doc: https://www.cmi.co.ma/sites/default/files/cmi_solutions_livret_pm_pf.pdf
- PayZone: https://payzone.ma/?panel=our-success-2 ; https://payzone.ma/a-propos/ ; Visa: https://payzone.ma/payzone-et-visa-sassocient-pour-revolutionner-lacceptation-des-paiements-au-maroc/ ; Mastercard: https://payzone.ma/payzone-integre-mastercard-payment-gateway-services-une-nouvelle-ere-pour-les-paiements-digitaux-au-maroc/
- Naps ePay: https://naps.ma/entreprises/accepter-les-paiements/paiements-en-ligne/
- ChariPay: https://charipay.ma/en ; https://charipay.ma/en/blog/paiement-en-ligne-au-maroc ; https://charipay.ma/en/blog/choisir-son-psp-au-maroc ; Stripe analysis: https://charipay.ma/en/blog/stripe-au-maroc ; PayPal analysis: https://charipay.ma/en/blog/paypal-au-maroc
- YouCan Pay FAQ: https://youcanpay.com/faq
- Channex: https://Channex.io/ ; pricing: https://Channex.io/pricing ; https://Channex.io/llms.txt
- Hostaway iCal vs API: https://www.hostaway.com/blog/manage-airbnb-vrbo-booking-com-from-one-place/

**Secondary (labelled ⚠️ in text where relied on):**
- https://vctrum.com/en/cmi-online-payment-morocco ; https://vctrum.com/paiement-en-ligne-cmi-maroc
- https://servorbit.com/ae-en/blog/cmi-integration-dirham-payments-on-your-e-commerce-site
- https://rouguitech.com/blog/paiement-en-ligne-maroc-cmi
- https://www.nooralto.com/blog/paiement-en-ligne-maroc.html
- https://www.sentinelstudio.ma/journal/cmi-vs-payzone-vs-stripe-morocco ; https://www.sentinelstudio.ma/journal/payment-gateway-morocco-cmi-stripe-paypal
- https://amine.ma/en/articles/the-best-moroccan-online-payment-gateways-for-seamless-transactions ; https://amine.ma/en/articles/stripe-vs-paypal-morocco-international-payments-2026
- https://clarodigi.com/blog/online-payment-morocco-comparison/
- https://azulwebagency.com/en/accept-online-payments-morocco/
- https://rhillane.com/en/blog/payment-gateway-morocco/
- https://makeness.dev/blan/06-morocco-specific/payment-infrastructure/
- https://www.worldfirst.com/af/blog/business-banking-insights/stripe-review-africa/
- https://remotebuilders.io/payments/morocco/ ; https://founderpayouts.com/country/morocco/
- https://grey.co/blog/how-to-withdraw-paypal-funds-in-morocco ; https://grey.co/blog/wise-vs-paypal-vs-payoneer-which-works-better-for-moroccans
- https://www.theafrica.co.za/africanews/cashplus-and-paypal-partner-to-enable-instant-digital-withdrawals-in-morocco-459162391
- https://consonews.ma/lancements/vps-change-didentite-et-lance-payzone-sa-plateforme-de-paiement-omnicanale
- https://stayshelf.com/guides/best-channel-manager-airbnb-vrbo-booking-com/
- https://pmsoftwarepicks.com/directory/best-pm-software-for-short-term-vacation-rentals/
- https://hellohosty.com/news-insights/smoobu-alternatives/
- https://www.nowistay.com/hostaway-alternatives-2026
- https://iquota.io/ical-calendar-sync-airbnb-booking-vrbo-double-bookings-2026
- https://www.calensi.com/blog/ical-sync-vs-channel-manager-which-one-do-you-actually-need/

*No provider was contacted, no account opened, no prices/inventory assumed
for Centrico. All fees marked ⚠️ must be confirmed in a written quote before
any commitment.*
