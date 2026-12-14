# CENTRICO — Missing photos from Booking + beds verification (2026-12-13)

User: «صور نقصا غتلقاها في بوكينغ» + «اسرة تهما فبوكينغ».

## Method / identity safety

Booking.com direct pages are not publicly findable (no direct URL ever
returned by search; hotel_ids never turned into guessed URLs). Photos were
taken from each unit's OWN Booking listing as republished by Booking
partner mirrors (allhotelsmorocco per-unit galleries; LateRooms for C13,
whose HTML carries the full bstatic.com Booking gallery). Unit identity
verified per gallery by multiple details: ex-name («Centrico N Tanger
Idrissia/Bendiban»), address (Av. Tariq Ibn Ziad 64 / 4 Florencia St),
Booking rating+review count where present (C3 8.8/68, C4 9.5/44, C6
9.0/16 — exact match with stored Booking values), surface/bedrooms, and
perceptual-hash match of gallery photos against the unit's existing
own-listing photos (distance 0–12 = same photo). MD5 dedupe vs the 138
existing files: 0 duplicates (different encoding); perceptual dedupe used
to avoid re-adding the same shot. Every added photo visually verified on
labelled contact sheets. Shared building-lobby/exterior shots that appear
in several units' galleries were NOT duplicated across units (zero-
duplicate rule). Renumbering traps avoided: LateRooms slug
centrico-8-tanger-bendiban = current C13 (used, title-verified);
centrico-12 slug = current C17 (NOT used for C12); a-hotel
13224464-…-centrico-10 = current C15 (not used).

## Photos added (9) → 147 wired

| Unit | Room | New file | Source gallery photo | Size |
|---|---|---|---|---|
| C3 | entrance (own door «CENTRICO 3») | centrico-3-9.jpg | allhotelsmorocco casa2mares img-03 | 1500×2000 |
| C4 | entrance (own door «CENTRICO 4») | centrico-4-9.jpg | casadosmares2 img-08 | 1500×2000 |
| C5 | bathroom | centrico-5-9.jpg | centrico5bendiban img-16 | 1335×900 |
| C6 | bathroom | centrico-6-9.jpg | centricotanger6 img-21 | 1200×1600 |
| C6 | kitchen | centrico-6-10.jpg | centricotanger6 img-09 | 1200×1600 |
| C8 | bathroom | centrico-8-9.jpg | centrico8bendiban img-18 | 1280×900 |
| C11 | bathroom | centrico-11-9.jpg | centrico11bendibane img-17 | 1307×900 |
| C11 | entrance (own door «CENTRICO 11») | centrico-11-10.jpg | centrico11bendibane img-13 | 962×1456 |
| C13 | bathroom | centrico-13-9.jpg | LateRooms/bstatic gallery | 1280×863 |

WebP variants 480/828/1280/1600 generated for all 9 (36 files).
PHOTO_ROOMS classified; UNIT_PHOTO_FILES updated (applyUnitPhotos
re-wires the live DB on boot; admin uploads still win). Tour stays the
user-chosen top 5 (C1/C2/C15/C16/C17) — eligibility unchanged; the
completed units (now C3/C4/C5/C6/C8/C11/C13 have bathroom+kitchen, most
also entrance) are candidates if the user widens the tour.

## Still missing (honest)

- Entrance/exterior: C5, C8 (own galleries contain no door/exterior
  shot), C10, C14 (no accessible own gallery found — partner pages
  expose no gallery), C7, C12 (no Booking hotel_id at all; C12's old
  Booking page now belongs to C17).
- Bathroom/kitchen: none missing anymore.

## Beds verification (Booking-partner vs Airbnb vs site)

Sources read 2026-12-13; partner crawl dates noted. Bed TYPES remain
essentially unpublished everywhere (only sofa-bed mentions).

| Unit | Site | Airbnb | Booking-partner | Verdict |
|---|---|---|---|---|
| C12 | 1BR/1 bed | 1BR/1 bed (some snippets 2 beds) | no Booking listing; old partner page 2BR (renumbered, ~281d crawl) | CONFLICT — keep «à confirmer», no change |
| C14 | 1BR/2 beds | 1BR/2 beds/3 guests | 1BR, «unit has 3 beds», sofa bed (hotel-menara BG.501238, crawl 2026-08-23; LateRooms same) | CONFLICT 3 vs 2 (sofa-bed counting) — no change |
| C15 | 1BR/3 beds | 1BR/3 beds | 1BR, «unit has 2 beds», sofa bed (hotel-menara, crawl ~140d ago) | CONFLICT 2 vs 3 — no change |
| C3 | 2BR/4 | 2BR/4 | 2BR/70 m² (allhotels) | agree |
| C4 | 2BR/4 | 2BR/4 | 2BR/70 m² | agree |
| C5 | 1BR/2 | 1BR/2 | 1BR/50 m²/3 guests | agree |
| C6 | 2BR/4 | 2BR/4 | 2BR/70 m²/5 guests | agree (surface 70 partner-only, not applied) |
| C7 | 1BR/2 | 1BR/2/3 guests | no Booking | agree |
| C8 | 1BR/2 | 1BR/2 | 1BR/45 m² (allhotels; older partner pages said 2BR) | bedrooms agree now; surface partner-only, not applied |
| C10 | 2BR/4 | 2BR/4 | 1BR (hotel-menara, crawl ~101d ago) | CONFLICT known — no change |
| C11 | 1BR/1 | 1BR/1 | 1BR/45 m²/3 guests | agree (surface not applied) |
| C13 | 2BR/3 | 2BR/3 | 2BR, sofa bed (LateRooms/bookables, crawl 1d ago) | agree |

No bed/bedroom values changed: every disagreement is a genuine
source conflict, flagged for management. Visual bed counts in the new
galleries corroborate site values for C5 (double+sofa), C6
(double+2 singles+sofa), C11 (double only), C13 (double+2 singles).
