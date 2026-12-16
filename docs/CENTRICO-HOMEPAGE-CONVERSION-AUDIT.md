# CENTRICO — Homepage + Brand/Trust Conversion Audit (Phase 7, lane A)

Date: 2026-12-16 · Production read-only crawl (curl) + code inspection ·
Staging code fixes only · No deploy/commit/push by this lane (parent handles) ·
No price/booking/policy/DNS/hosting/DB/social/GBP change, no messages/spend.

## 1. Brand/trust consistency — VERIFIED

Checked: home FR/AR/EN/ES, footer, /contact, apartment pages C1–C17,
metadata, JSON-LD, public/llms.txt, Phase 5 social proposals
(docs/CENTRICO-INSTAGRAM-BIO-FR-AR-EN-ES.md, CENTRICO-SOCIAL-MEDIA-AUDIT.md).

| Fact | Evidence | Status |
|---|---|---|
| 17 apartments, 2 locations | Home meta/hero/stats/collection; llms.txt lists all 17 + prices; schema LodgingBusiness with 2 departments | VERIFIED |
| Idrissia Av Tarik Ibn Ziad N°64; Bendiban Rue Florencia Lt 74 | Footer building cards, contact, property cards, schema PostalAddress (postal code deliberately omitted — disputed) | VERIFIED |
| Transparent prices 599–873 MAD, per-unit confirmed | Collection cards, apartment panels, llms.txt, FAQ; prod crawl: all 17 pages 200 with own price present | VERIFIED |
| Real photos | 147 wired unit photos (UNIT_PHOTO_FILES, lib/seed.ts), captioned by room; hero slideshow labelled real photos | VERIFIED |
| Manual confirmation, no instant confirmation | Search notes, reservation form intro («pas encore une réservation confirmée»), llms.txt, assistant | VERIFIED |
| Pay on arrival, no online prepayment | Hero, trust strip, footer hours, contact, FAQ, schema copy | VERIFIED |
| Pets not allowed (all 17) | Practical cards, FAQ, good-to-know, schema petsAllowed:false, llms.txt; prod crawl 17/17 | VERIFIED |
| Phone/WhatsApp | Single source lib/contact.ts: WhatsApp +212660021117 (0660021117 national), landline 05 39 43 47 40; header/footer/contact/schema/wa.me all derive from it | VERIFIED |
| Cancellation | Neutral pending wording everywhere («conditions confirmées par l’administration lors de la réservation»); no deadline/fee published | VERIFIED |
| Ratings | Sourced + dated (Booking/Airbnb snapshots 2026-12-11/13), never presented as house/Google rating | VERIFIED |
| Social (Phase 5 proposals) | Bio proposals carry centrico.ma + verified WhatsApp + 17 + both addresses; live IG still has no website link, third phone +212655103556, «Rue Flenrencia» typo — fixes remain proposals | READY FOR OWNER APPROVAL (unchanged by this lane) |
| GBP | Maps profiles linked website-side only (sameAs/hasMap); no claim/edit | VERIFIED (boundary respected) |

Gaps found (all fixed on staging, §3): first screen did not state districts,
price range, manual confirmation, or official-site status; C10/C11 asserted
the Bendiban address on some surfaces despite building-to-confirm gating
elsewhere; contact practical note had a double period (FR/EN/ES).

## 2. Homepage first-screen audit (before fix)

| Question | Before | Evidence |
|---|---|---|
| What? | Yes — eyebrow «Apparthôtel de luxe · Tanger», support headline, heroSub 17 apartments | components/views/HomeView.tsx, lib/i18n/dict.ts |
| Where? | Partial — «Deux adresses» only; Idrissia/Bendiban first named in search select / section 02 | dict heroSub |
| Prices? | No — 599–873 only in FAQ + collection cards far below | prod home text order |
| How to book? | Yes — Explore CTA → #collection, Discover CTA, docked availability search (dates/guests/property) | HomeView hero |
| Official site? | No — word «officiel/official» nowhere on public surfaces | code grep |
| Confirmation + payment? | Payment yes (heroSub + trust strip); manual confirmation only in search-card notes under the form | dict search.notes |
| Trust | Sourced hero ratings with dates; real-photo slideshow; black-gold design preserved | HomeView hero-proof |
| WhatsApp | Floating button + header phone; property-card WhatsApp CTAs | components/Chrome.tsx |
| Mobile-first | Hero min-height auto ≤700px, CTAs full-width ≤380px, search 2-col → 1-col ≤460px (code/CSS; real device NOT VERIFIED) | app/globals.css |

Headline x4: H1 is the brand line «THE ART OF STAYING» (aria-label) in all
four languages with a localized support headline («Découvrez un séjour plus
raffiné à Tanger» / EN / AR / ES). Kept as-is: it is the approved brand
design; the descriptive facts now sit in eyebrow + heroSub directly under it.
Changing the H1 itself is READY FOR OWNER APPROVAL, not done here.

## 3. Implemented on staging (verified defects only)

Files: lib/i18n/dict.ts, components/views/ApartmentView.tsx,
components/views/HomeView.tsx, app/globals.css,
tests/phase7-lane-a-2026-12-16.ts (new, 14/14 PASS; tsc clean; phase5 15/15;
assistant 9/9).

1. Hero facts x4 — IMPLEMENTED ON STAGING.
   Before FR: «Deux adresses, dix-sept appartements, une même exigence…»
   After FR: «Deux adresses à Idrissia et Bendiban, dix-sept appartements de
   599 à 873 MAD la nuit : réservation directe, confirmation par
   l’administration, paiement à l’arrivée.» (EN/AR/ES equivalents.)
   Eyebrow gains official marker x4: «Site officiel · Apparthôtel de luxe ·
   Tanger» / Official site / الموقع الرسمي / Sitio oficial.
   No urgency/scarcity/instant-confirmation/availability claim added.
2. C10/C11 building gating — IMPLEMENTED ON STAGING. Metadata, schema,
   hero district, assistant and PropertyView already gated
   BUILDING_TO_CONFIRM; the apartment «located» paragraph, the map/location
   section, and the home collection card label/address did not (prod C10
   asserted «Situé à CENTRICO 2, Rue Florencia Lt 74, Bendiban» + Bendiban
   map). Now gated the same way. Remaining operational grouping (breadcrumb
   CENTRICO 2, booking-list property name, collection building filter) is
   left for owner/management decision — see approval list.
3. Contact practical-note double period «autorisés..» → «autorisés.»
   (FR/EN/ES) — IMPLEMENTED ON STAGING.
4. Mobile textarea 16px (iOS focus-zoom) joining inputs/selects ≤700px —
   IMPLEMENTED ON STAGING.

Rollback: revert the four files above (copy/CSS/gating only; no data,
price, booking or policy change). Phase 5 booking-list price fix untouched
and re-verified on staging /reservation (C1–C17 sorted, price/night in every
option); production still shows the pre-Phase-5 list until an approved deploy.

## 4. Approval / blocked / not verified

- READY FOR OWNER APPROVAL: deploy of §3 + Phase 5 price fix to production;
  H1 brand-line vs descriptive-headline decision; C10/C11 remaining grouping
  surfaces; Phase 5 social fixes (IG link/phone/typo); Lt 74 vs Maps Lt 54.
- BLOCKED: nothing in this lane.
- NOT VERIFIED: real-device first-screen rendering (360/390px) — code/CSS
  audit only; staging live render of §3 (parent deploys staging).
