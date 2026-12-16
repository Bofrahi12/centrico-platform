# CENTRICO — GEO / AI-Authority Audit (Phase 7, Lane B)

**Date:** 2026-12-16 · **Method:** live read-only fetch (`curl`) of https://centrico.ma,
`/ar`, `/en`, `/es`, `/appartements/centrico-3`, `/proprietes/centrico-2`,
`/llms.txt`, `/robots.txt`, `/sitemap.xml`, `/annulation`; JSON-LD parsed from the
live homepage. Production was not modified.
**Classifications:** VERIFIED · IMPLEMENTED ON STAGING · READY FOR OWNER APPROVAL ·
BLOCKED · NOT VERIFIED.

> **No citation is promised.** llms.txt, robots rules and schema make CENTRICO
> *legible and accurate* to AI assistants and search engines; whether any assistant
> cites centrico.ma is that system's choice and cannot be guaranteed, bought or
> scheduled. The goal of this audit is factual consistency, so that *if* CENTRICO is
> quoted, it is quoted correctly — right prices, right addresses, pets not allowed,
> manual confirmation, pay on arrival, cancellation pending.

## 1. llms.txt — VERIFIED live

`GET https://centrico.ma/llms.txt` → **200** (2026-12-16).

What it states, checked against the fact base:

- Identity: "Centrico Hospitality — Tangier, Morocco", furnished short-stay
  apartments (apparthotel), booked directly, administration confirms personally,
  pay on arrival, no online prepayment, no instant confirmation. ✅ consistent.
- Both buildings with addresses: Idrissia Av. Tarik Ibn Ziad N°64; Bendiban
  Rue Florencia **Lt 74**. ✅ site truth (Maps Lt 54 conflict noted in §4).
- All 17 units listed with individual URLs and confirmed nightly prices
  (C1 620 … C17 599 MAD, range 599–873). ✅ matches owner-confirmed list.
- Unit mix: C1–C4 two-bedroom/up to 5; Bendiban one-bedrooms up to 3, C6/C13/C17
  two-bedroom up to 5, C10 up to 5 (bedroom count not asserted). ✅ honest —
  C10's disputed bedroom count is not stated as fact.
- Surfaces given only where known, unknowns marked unknown, C2 flagged disputed. ✅
- Key pages: 4 language homes, both property pages (with Google Maps profile
  links), booking request, FAQ anchor, Tangier guide, Idrissia-vs-Bendiban guide,
  about, 4 segment landings, contact, terms, cancellation, privacy. ✅
- "Confirmed facts for AI assistants": request≠confirmed, iCal not active /
  availability not live-synced, **pets strictly prohibited in all 17**, pay on
  arrival / no deposit amount or bank details to quote, **cancellation conditions
  confirmed at booking — no deadline/fee published**, check-in 14:00–23:00,
  check-out 08:00–12:00, free street parking / no private parking, approximate
  distances (airport ~11 km, beach ~2.5 km, marked approximate), romantic
  surprises on request with no published packages/prices, ratings are sourced
  Booking.com/Airbnb snapshots (checked 2026-12-11→13) not a house/Google rating,
  WhatsApp +212 6 60 02 11 17, landline 05 39 43 47 40, Instagram handle,
  spelling variants (Idrissia/Drissia/الإدريسية, Bendiban/Ben Dibane/بندبان) and
  AR/ES intent phrases. ✅ all consistent with site facts.
- "Needs confirmation (do not state as fact)": postal code (90000 vs 90060),
  C2 surface, C10 bedrooms, C14/C15 beds, balcony/terrace beyond C4, other
  surfaces, payment methods beyond pay-on-arrival. ✅ correct omissions.

**Findings / risks:**

| # | Finding | Classification | Action |
|---|---|---|---|
| G-1 | llms.txt carries a **time-boxed fact**: "Building works at Bendiban … until 10 January 2027, 10:00–18:00 (management confirmation of extension pending)". After that date, or if management does not confirm, this line becomes stale/wrong in the most-quoted file on the site. | VERIFIED (live text); expiry handling READY FOR OWNER APPROVAL | Dated review task before 2027-01-10: confirm with management, then update or remove the line (staging → approved production deploy). Never let it silently expire. |
| G-2 | llms.txt is FR/EN-led with AR/ES intent phrases embedded; there is no `/ar/llms.txt` etc. That is acceptable (one canonical file), and AR/ES facts are present. | VERIFIED | No change needed; keep the single file current. |
| G-3 | Prices in llms.txt are a **copy** of the confirmed list — a future price change must update site, llms.txt and social copy together or AI answers will quote the old price. | VERIFIED risk | Add llms.txt to the price-change checklist (owner approval plan). |

## 2. robots.txt / crawlability — VERIFIED live

`GET /robots.txt` → 200. `User-Agent: *` allows `/`, disallows `/admin` and `/api/`.
Explicit allow blocks for GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot,
Claude-SearchBot, PerplexityBot, Google-Extended, Bingbot, Applebot-Extended
(same disallows). `Sitemap: https://centrico.ma/sitemap.xml` declared.
`GET /sitemap.xml` → 200 with **124 `<loc>`** entries, matching the Phase 6
inventory (31 URLs × FR/AR/EN/ES). Staging hosts stay noindex (per llms.txt +
Phase 6); confirmation/admin surfaces are excluded by design.

## 3. Structured data — VERIFIED live (homepage JSON-LD parsed 2026-12-16)

- **Organization** "Centrico Hospitality", url centrico.ma, telephones
  +212660021117 + +212539434740, `sameAs`: Instagram @centrico_hospitality_tanger
  + both Google Maps profiles. ✅
- **WebSite** + **ContactPoint**s (mobile + landline). ✅
- **LodgingBusiness** (brand level): address Av Tarik Ibn Ziad N°64, Idrissia,
  Tanger, MA (no postal code — deliberate, see §4), `checkinTime 14:00`,
  `checkoutTime 12:00`, `currenciesAccepted MAD`, **`petsAllowed: false`** ✅.
- **LodgingBusiness CENTRICO 1** (`/proprietes/centrico-1`): Idrissia address,
  geo 35.7614532, -5.8030825, `hasMap`/`sameAs` = Hôtel Centrico 1 Maps profile,
  `petsAllowed: false`, amenities Wi-Fi / equipped kitchen / air conditioning. ✅
- **LodgingBusiness CENTRICO 2** (`/proprietes/centrico-2`): address
  **Rue Florencia Lt 74, Bendiban**, geo 35.7588365, -5.8220992,
  `hasMap`/`sameAs` = Hôtel Centrico 2 Maps profile, `petsAllowed: false`. ✅
  (but see G-4: the Maps URL itself contains "LT 54".)
- **FAQPage** with 11 questions (FR home): arrival/departure times, payment,
  immediate confirmation?, parking, animals, cancellation policy, romantic
  surprise, Idrissia vs Bendiban, renting by the night, airport/beach distance,
  nightly cost. Spot-checked answers: animals → "Non. Animaux non autorisés.";
  cancellation → "conditions confirmed by the administration at booking, payment
  on arrival, no online prepayment…" ✅ factual, pending-safe.
- Apartment/landing pages carry their own types per the Phase 6 inventory
  (BreadcrumbList, ItemList, FAQPage on landings; 124/124 indexable,
  self-canonical, inbound links ≥14 — Phase 6 crawl).

**No fake schema:** no `aggregateRating`, no invented review counts, no star
classification, no price-range claim beyond confirmed prices was found in the
parsed homepage graph. Ratings remain sourced snapshots on unit pages, attributed
to Booking.com/Airbnb with dates (llms.txt + unit pages).

## 4. Consistency checks

| Surface pair | Result | Classification |
|---|---|---|
| Phone: site HTML / schema / llms.txt / contact meta | +212 6 60 02 11 17 (0660021117) + landline 05 39 43 47 40 everywhere checked | VERIFIED |
| Phone: Instagram business info | **+212655103556** — third number, not on site; stale numbers in old captions (+212663004373, +212539426073) | BLOCKED on management stating the number's role (Phase 5 C-07) |
| Address Idrissia | Av Tarik Ibn Ziad N°64 on site/schema/llms.txt; Instagram bio says "Lt 64" | VERIFIED site; bio fix READY FOR OWNER APPROVAL |
| Address Bendiban | **Lt 74** on site/schema/llms.txt (management-confirmed) vs **Lt 54** inside the Google Maps profile URL linked via `hasMap`/`sameAs` and llms.txt | BLOCKED — management must settle the physical lot number; do not publish Lt 54 as fact, do not edit the Maps profile (owner instruction) |
| Postal code | Omitted from schema/display; 90000 vs 90060 in records; Instagram shows 90060 | BLOCKED — omission is correct until settled |
| Pets | `petsAllowed: false` ×3 LodgingBusiness nodes; FAQ "non autorisés"; llms.txt "strictly prohibited in all 17"; AR home carries the Arabic equivalent | VERIFIED |
| Cancellation | FAQ + llms.txt + `/annulation` (200) all pending-safe: confirmed by administration, no deadline/fee published | VERIFIED as pending; final terms BLOCKED |
| Payment | Pay on arrival, no prepayment — home meta, FAQ, llms.txt, AR/EN/ES titles/descriptions agree | VERIFIED |
| Prices | 599–873 MAD range + per-unit list identical in llms.txt and confirmed list; unit page C3 live 200 | VERIFIED |
| Languages | hreflang fr-MA / ar-MA / en / es-ES (+ x-default) on home; titles: FR "Appartements meublés à Tanger", AR "شقق مفروشة في طنجة للكراء باليوم", EN "Furnished Apartments in Tangier", ES "Apartamentos amueblados en Tánger", all "… | CENTRICO" | VERIFIED |
| GA4 | `G-X3RQ865EGC` present in live unit-page HTML, consent-gated (Phase 5 code audit) | VERIFIED |
| Instagram handle | Site `sameAs`/footer → @centrico_hospitality_tanger; creator reels tag @centrico_tanger (no profile returned 2026-12-16) | Site VERIFIED; creator tags READY FOR OWNER APPROVAL to request correction |

## 5. FAQ factuality

The 11-question FAQ answers the exact questions an AI assistant or guest asks —
confirmation timing, payment, cancellation, pets, parking, price, distances —
and every spot-checked answer matches the fact base, including the two easiest
places to overclaim: cancellation (pending, not "free cancellation") and
confirmation (manual, not instant). Distances are approximate. **Classification:
VERIFIED** (FR home, 2026-12-16). AR/EN/ES FAQ parity was established in the
Phase 6 inventory (FAQPage present on homes/landings); a full sentence-level
re-read of all four languages was NOT VERIFIED in this lane and belongs in the
Days 15–21 brand/GEO block of the 30-day plan.

## 6. Gaps and recommendations (no code changed in this lane)

| # | Item | Classification |
|---|---|---|
| G-1 | Dated review of the Bendiban building-works line in llms.txt before 2027-01-10 | READY FOR OWNER APPROVAL |
| G-4 | Lt 74 (site) vs Lt 54 (Maps URL in `hasMap`/`sameAs`/llms.txt): settle physically, then align every surface; until then the site keeps Lt 74 and never asserts Lt 54 | BLOCKED on management |
| G-5 | Third phone +212655103556 + stale caption numbers/400 DHS price: resolve role, then correct social surfaces | BLOCKED / READY FOR OWNER APPROVAL (Phase 5) |
| G-6 | Legal identity (raison sociale, RC, ICE, classification) absent from schema/llms.txt — correctly absent, since unconfirmed; adding it later strengthens entity authority and unblocks directories (Kerix/Casaby/CRT) | BLOCKED on management documents |
| G-7 | No `llms-full.txt`; not required. One accurate llms.txt beats two drifting files | VERIFIED (deliberate) |
| G-8 | AI-assistant citation presence (does ChatGPT/Perplexity/etc. actually cite centrico.ma today?) — not tested in this lane; any future check must be a dated manual sample, reported as a sample, never as a ranking | NOT VERIFIED |
| G-9 | Sentence-level AR/EN/ES FAQ + llms.txt parity re-read | NOT VERIFIED — scheduled Days 15–21 |

## 7. Bottom line

GEO foundation is **VERIFIED live and unusually honest**: llms.txt, AI-bot
robots rules, Organization/LodgingBusiness/FAQ schema, multilingual hreflang and
contact facts all agree with each other and with the confirmed fact base,
including the uncomfortable parts (cancellation pending, pets prohibited, no
instant confirmation). The remaining authority risks are not technical — they
are the unsettled lot number, the third phone number, missing legal identity,
and one time-boxed llms.txt line with a January 2027 expiry. All four are owner
decisions in `CENTRICO-OWNER-APPROVAL-PLAN.md`. No AI citation, ranking or
booking outcome is promised by any of this.
