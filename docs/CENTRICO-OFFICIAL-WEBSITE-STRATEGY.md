# CENTRICO — Official Website Strategy (Phase 7, Lane B)

**Date:** 2026-12-16 · **Site:** https://centrico.ma · **Status:** strategy document only.
Nothing was published, deployed, messaged or spent to produce it. Production was read-only.
**Classifications used:** VERIFIED · IMPLEMENTED ON STAGING · READY FOR OWNER APPROVAL ·
BLOCKED · NOT VERIFIED.

## 1. Mission

Make centrico.ma the **official, trustworthy direct-booking home** for CENTRICO's
17 furnished short-stay apartments in Tangier, so a guest who finds CENTRICO anywhere —
Google, an OTA, Instagram, a creator reel, an AI assistant, word of mouth — can verify
the facts in one place and send a booking request directly, without a middleman
commission and without guessing.

The website's job is **not** to imitate an OTA. It does not promise instant
confirmation, live availability or online payment, because none of those exist.
Its job is to make the real model easy and credible:

> Choose an apartment → send a request → **the administration confirms personally** →
> **pay on arrival**.

## 2. Verified fact base (2026-12-16)

| Fact | Value | Classification |
|---|---|---|
| Inventory | 17 furnished apartments, C1–C17 | VERIFIED (live site + llms.txt, fetched 2026-12-16) |
| Buildings | CENTRICO 1 Idrissia, Av. Tarik Ibn Ziad N°64 (C1–C4); CENTRICO 2 Bendiban, Rue Florencia Lt 74 (C5–C17) | VERIFIED on site; Lt 74 vs Google Maps Lt 54 = BLOCKED pending management |
| Prices | 599–873 MAD/night, per unit: C1 620, C2–C4 735, C5 702, C6 873, C7 658, C8 661, C9 744, C10 700, C11 744, C12 658, C13 744, C14 744, C15 669, C16 669, C17 599 | VERIFIED (owner-confirmed list, live in llms.txt) |
| Booking model | Request → manual administration confirmation → pay on arrival; no online prepayment, no instant confirmation | VERIFIED |
| Cancellation | **Pending** — conditions confirmed by administration at booking; no deadline/fee published | VERIFIED as pending; final terms BLOCKED on management |
| Pets | Not allowed in any of the 17 units (`petsAllowed: false` in live schema) | VERIFIED |
| Parking | Free street parking; no private/on-site parking | VERIFIED |
| Check-in/out | 14:00–23:00 / 08:00–12:00 (schema: 14:00 / 12:00) | VERIFIED |
| Contact | WhatsApp/mobile 0660021117 (+212 6 60 02 11 17), landline 05 39 43 47 40 | VERIFIED live; third number +212655103556 on Instagram = BLOCKED (role unknown) |
| Languages | FR (default), AR `/ar`, EN `/en`, ES `/es`; 124 sitemap URLs (31 per language) | VERIFIED (sitemap fetched 2026-12-16: 124 `<loc>`) |
| Analytics | GA4 `G-X3RQ865EGC`, consent-gated, no data yet | VERIFIED (ID present in live HTML) |
| Search baseline | GSC: 36 clicks / 1,117 impressions / CTR 3.2% / avg. position ~5; mobile 29 of 36 clicks; US 51 impressions, 0 clicks; 5 priority pages indexed (`/ar`, `/en`, `/es`, C3 FR + AR) | VERIFIED baseline supplied 2026-12-16 (Phase 6) |
| Social | Instagram @centrico_hospitality_tanger, 6,504 followers / 49 posts, **no website link in bio** (2026-12-16 snapshot) | VERIFIED snapshot; fixes READY FOR OWNER APPROVAL |
| Google Maps profiles | Hôtel Centrico 1 / Hôtel Centrico 2 exist; management's — **do not claim or edit** (owner instruction 2026-12-16) | BLOCKED by instruction; website-side linking only, already live |

Unknowns stay unpublished: postal code (90000 vs 90060), C2 surface, C10 bedroom
count, C14/C15 beds, balcony/terrace beyond C4, legal identity (RC/ICE), response-time
SLA. See `CENTRICO-OWNER-APPROVAL-PLAN.md`.

## 3. Positioning

**"17 real furnished apartments in two Tangier buildings — book direct, pay on arrival."**

- **Against hotels:** space, kitchens and family capacity (seven 2-bedroom units for
  up to 5 guests: C1, C2, C3, C4, C6, C13, C17) at a published nightly price, in
  Idrissia and Bendiban — not a hotel room.
- **Against OTAs:** the same apartments, booked directly with the administration,
  confirmed by a person, paid on arrival, in FR/AR/EN/ES, with the price stated
  before the request. No claim is made that direct is cheaper than any OTA on any
  given date — prices are simply published and confirmed.
- **Against informal daily-rental ads:** a named business, two fixed addresses, real
  labelled photos per unit, a written request flow and a reference number — the
  opposite of an anonymous classified.
- **Tone:** "The Art of Staying" (existing H1) with factual copy underneath. Luxury
  language never invents amenities, views, distances or ratings.

## 4. Trust principles (non-negotiable)

1. **Request ≠ confirmed.** Every surface says the administration confirms
   personally. No "instant confirmation", no "available now", no fake scarcity.
2. **Published prices only.** 599–873 MAD/night, per-unit price shown before the
   request; total = nightly price × nights. No stale prices (the old Instagram
   "à partir de 400 DHS" caption is a correction item, not a price).
3. **Real media, labelled.** Each unit shown as itself (C1–C17); never borrow shots
   from another unit; no AI/stock interiors.
4. **Sourced ratings only.** Booking.com/Airbnb snapshots carry platform + check
   date; never presented as a house or Google rating; no invented reviews.
5. **Unknown = omitted.** Unverified specs, postal code, cancellation terms and
   deposit/bank details are left out or marked pending — never guessed.
6. **One contact truth.** WhatsApp 0660021117 everywhere; conflicting numbers are
   resolved by management, not silently deleted or silently kept.
7. **Privacy-respecting measurement.** GA4 loads only after consent; first-party
   funnel counts carry no PII (see `CENTRICO-GA4-GROWTH-DASHBOARD.md`).

## 5. Channels and their roles

| Channel | Role | State 2026-12-16 | Classification |
|---|---|---|---|
| Google organic (GSC) | Branded capture ("centrico tanger", "centrico 2 tanger") + non-branded FR/AR/EN/ES discovery as 124 URLs index | 36 clicks / 1,117 imp baseline; 5 priority pages indexed | VERIFIED baseline; growth = `CENTRICO-30-DAY-SEO-GROWTH-PLAN.md` |
| AI assistants / GEO | Accurate answers about prices, addresses, pets, payment, cancellation-pending | llms.txt + robots AI-bot allowlist + schema live | VERIFIED live; audit = `CENTRICO-GEO-AUTHORITY-AUDIT.md`; **no citation promised** |
| Instagram @centrico_hospitality_tanger | Demand creation → bio link + WhatsApp → site | 6,504 followers, **no bio link**, wrong-handle creator tags leaking ~689,954 measured plays | Fixes READY FOR OWNER APPROVAL (Phase 5 docs) |
| Creator content | Reach; must tag the official handle + centrico.ma | High-reach reels tag dead/wrong @centrico_tanger | Outreach READY FOR OWNER APPROVAL; outcome BLOCKED on creators |
| Google Maps profiles | Local discovery; website links to them (`hasMap`/`sameAs`) | Management-owned; Lt 54 vs site Lt 74 conflict | BLOCKED — do not claim/edit |
| OTAs (Booking.com/Airbnb) | Existing demand + sourced rating snapshots; not the direct channel | Listings exist; iCal sync not active, availability not live-synced | VERIFIED; sync BLOCKED on management inputs |
| WhatsApp 0660021117 | Human confirmation + questions; the closing channel | `wa.me/212660021117` live site-wide | VERIFIED |
| Citations / editorial / partnerships | Legitimate authority + referral (Bing/Apple/Foursquare/OSM, Petit Futé, CRT…) | Audited Day 4; nothing submitted | READY FOR OWNER APPROVAL per item; no outreach done |
| Paid ads | Not part of this strategy until organic funnel is measurable | No budget approved | **NOT APPROVED** — separate decision, see approval plan |

## 6. Audience priorities

1. **Moroccan / Arabic-speaking guests** (شقق مفروشة للكراء اليومي في طنجة) — mobile-first
   (29/36 GSC clicks are mobile), WhatsApp-native, pay-on-arrival matters. AR pages
   and Arabic social content are under-weighted today (Arabic in only 2/42 past
   captions) — correcting that is a Phase 5/7 priority.
2. **French-speaking guests** — default language, branded + "appartement meublé
   Tanger" intent.
3. **Spanish guests** — real GSC signal already ("hotel barato tanger",
   "hoteles en tánger"); ES home is the target page.
4. **English/international guests** — US 51 impressions / 0 clicks and an EN
   availability query show demand the EN home must answer better (CTR, not volume,
   is the first fix).

## 7. Success metrics — what counts, what does not

**Primary (business truth, in order):**
1. **Confirmed bookings** (admin-confirmed, from admin statistiques — the number of
   record; GA4 `booking_confirmed` does not exist yet).
2. **Booking requests received** (server-side `booking_request`, duplicate-skipped).
3. **Qualified visitors** — sessions that view an apartment (`unit_view`), start the
   form (`booking_form_start`) or click WhatsApp (`whatsapp_click`), by channel and
   language. A visitor who does none of these is traffic, not qualification.
4. **Request → confirmed rate** and WhatsApp-click → request rate (funnel quality,
   response handling), once volume makes rates meaningful.

**Secondary (leading indicators):** GSC clicks/impressions/CTR/position by language
and page type; indexed count out of 124; Instagram link taps (only measurable after
the bio link exists); citation/mention count from legitimate listings.

**Explicitly not promised and not a KPI:** any ranking position, any AI-assistant
citation, any number of bookings, follower counts as a business result. Targets in
the 30-day plan are directional (more indexed pages, better CTR on existing
impressions, measurable social→site flow), never guarantees.

Baseline to beat (2026-12-16): 36 GSC clicks, CTR 3.2%, 5/124 priority pages
verified indexed, GA4 no data yet, social→site clicks **NOT MEASURABLE YET** (no bio
link/UTM live). Dashboard spec: `CENTRICO-GA4-GROWTH-DASHBOARD.md`.

## 8. Operating rules for the next 30 days

- Staging first, production only on explicit owner approval per release; back up
  before code/DB changes; prices/listings unchanged without management approval.
- Every external action (social edit, outreach, citation submission, indexing
  request batch, review request, ad spend) is a separate checkbox in
  `CENTRICO-OWNER-APPROVAL-PLAN.md` — approval of one approves none of the others.
- Measure weekly against the baseline; report request vs confirmed separately,
  always; GA4 (consent-sampled) and first-party counts reported side by side,
  never blended into one invented total.
- Content and copy in FR/AR/EN/ES from verified facts only; Arabic strengthened,
  not machine-appended.

## 9. Companion documents (Phase 7, Lane B)

- `CENTRICO-30-DAY-SEO-GROWTH-PLAN.md` — keyword themes, one target page each,
  indexing monitoring, authority opportunities, day-block schedule.
- `CENTRICO-GEO-AUTHORITY-AUDIT.md` — llms.txt/schema/FAQ factuality, live-verified.
- `CENTRICO-GA4-GROWTH-DASHBOARD.md` — events, `booking_confirmed` proposal, dashboard.
- `CENTRICO-OWNER-APPROVAL-PLAN.md` — every external/production decision as a
  separate checkbox, social-to-website copy-ready proposals, UTM scheme.
- Prior: Phase 5 social/funnel docs, Phase 6 indexing inventory + keyword map,
  Day 4 backlink audit (all in `docs/`).
