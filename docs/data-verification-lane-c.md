# CENTRICO — Data Verification, Lane C: Website Baseline Inventory (17 units)

- **Audit date:** 2026-12-13 (live pages fetched 2026-12-13 22:48 UTC)
- **Scope:** AUDIT ONLY — no data, code, or site modifications were made.
- **Sources:** `lib/seed.ts` (`AUDIT_UNITS`, fresh-DB unit tuples, property tuples, settings), `lib/editorial.ts` (`UNIT_EDITORIAL`, `DISPUTED_SPECS`, `BALCONY_TO_CONFIRM`, `BUILDING_TO_CONFIRM`, `BUILDING_EDITORIAL`), `docs/units/centrico-1.md` … `centrico-17.md`, `lib/i18n/policy.ts`, `lib/i18n/dict.ts`, `app/sitemap.ts`, `components/views/ApartmentView.tsx`, `components/Sections.tsx`, `components/Collection.tsx`, `management-links-2026-12-13.md`, live https://centrico.ma (homepage + unit pages `centrico-6`, `centrico-12` spot-checked in full; all 17 cards read on the homepage).
- **Baseline rule:** what the website displays today is the baseline to verify against management truth. Per-unit facts that exist only in `docs/units/*.md` (from public Airbnb/Booking listings, 2026-12-11 / 2026-12-13) are listed separately and marked *(docs only — not displayed)*.
- **Global status:** **all 17 units are PROVISIONAL** (`verified=0`, `price_verified=0`, `min_stay=1`) in seed. Nothing below is management-confirmed unless explicitly stated.

---

## 1. Site structure / sitemap baseline

`app/sitemap.ts` generates **31 canonical paths × 4 languages (FR unprefixed, `/ar`, `/en`, `/es`) = 124 URLs**, no `lastModified`:

- 12 static: `/`, `/contact`, `/a-propos`, `/guide-tanger`, `/guide-idrissia-bendiban`, `/appartements-luxe-tanger`, `/appartements-famille-tanger`, `/sejour-romantique-tanger`, `/appartements-centre-tanger`, `/conditions`, `/annulation`, `/confidentialite`
- 2 properties: `/proprietes/centrico-1`, `/proprietes/centrico-2`
- 17 units: `/appartements/centrico-1` … `/appartements/centrico-17` (no `/appartements` index route; collection lives on the homepage)

Live homepage confirms: «Deux adresses, dix-sept appartements», collection counter «17 / 17 appartements», all 17 unit cards present with specs/ratings/prices matching seed (see §7 for the few display nuances). Unit URL pattern verified live: `https://centrico.ma/appartements/centrico-6`, `https://centrico.ma/appartements/centrico-12`.

### Properties (seed tuples, `verified=1` at property level only)

| Property slug | Name | District | Address shown | Postal (seed) | Facilities shown (building-level) | Units |
|---|---|---|---|---|---|---|
| `centrico-1` | CENTRICO 1 | Idrissia | Av Tarik Ibn Ziad N°64, Idrissia, Tanger | 90000 | Wi-Fi haut débit · Cuisine équipée · Climatisation | 1, 2, 3, 4 |
| `centrico-2` | CENTRICO 2 | Bendiban | Rue Florencia Lt 74, Bendiban, Tanger | 90000 | Wi-Fi haut débit · Cuisine équipée · Climatisation · Terrasse (certains appartements) | 5–17 (13) |

Address variants in sources — **official form «à confirmer»**: Idrissia also «64 Av. Tariq Ibn Ziad» with 90060; Bendiban also «4 Florencia» / «Florencia Street» with 90060. Seed uses 90000 for both.

---

## 2. Master table A — identity & specs (website baseline)

Display name = live card/page name (seed name minus « (à vérifier)» for C5–C17). Guests/bedrooms/beds/bathrooms/surface/floor = seed `AUDIT_UNITS` = live details grid, except disputed fields rendered «à confirmer» (marked ⚠).

| Unit (slug) | Display name | Property / address shown | Guests | Bedrooms | Beds | Bathrooms | Surface | Floor | Elevator | Balcony/terrace shown |
|---|---|---|---|---|---|---|---|---|---|---|
| Centrico 1 (`centrico-1`) | Centrico 1 — Confort & Luxe au Centre | CENTRICO 1, Idrissia — Av Tarik Ibn Ziad N°64 | 5 | 2 | 4 | 1 | 70 m² | 2 | No (Airbnb, docs) | ⚠ à confirmer (photo + Booking «terrasse»; `has_terrace=false`) |
| Centrico 2 (`centrico-2`) | Centrico 2 — Confort & Luxe au Centre | CENTRICO 1, Idrissia — Av Tarik Ibn Ziad N°64 | 5 | 2 | 4 | 1 | ⚠ omitted/à confirmer (70 m² individual page vs 45 m² grouped page) | 3 | No (stale Airbnb crawl, docs) | ⚠ à confirmer (balcony photos; `has_terrace=false`) |
| Centrico 3 (`centrico-3`) | Centrico 3 — Idrissia | CENTRICO 1, Idrissia — Av Tarik Ibn Ziad N°64 | 5 | 2 | 4 | 1 | 70 m² | 4 | No (Airbnb; stair complaints in reviews) | Not mentioned, no photo — à confirmer if exists |
| Centrico 4 (`centrico-4`) | Centrico 4 — Terrasse | CENTRICO 1, Idrissia — Av Tarik Ibn Ziad N°64 | 5 | 2 | 4 | 1 | 70 m² | 5 | No (Airbnb) | **Yes — terrace** (only confirmed `has_terrace=true`) |
| Centrico 5 (`centrico-5`) | Centrico 5 | CENTRICO 2, Bendiban — Rue Florencia Lt 74 | 3 | 1 | 2 | 1 | 50 m² | 2 (was 1 in older snapshot ⚠) | No (Airbnb) | ⚠ à confirmer (Airbnb balcony + patio photo; `has_terrace=false`) |
| Centrico 6 (`centrico-6`) | Centrico 6 | CENTRICO 2, Bendiban **(à confirmer)** — Rue Florencia Lt 74 (à confirmer) | 5 | 2 | 4 | 1 | ⚠ à confirmer (null) | 2 | No («WITHOUT ELEVATOR ACCESS», Airbnb) | ⚠ à confirmer (mirror-only mention) |
| Centrico 7 (`centrico-7`) | Centrico 7 | CENTRICO 2, Bendiban **(à confirmer)** — Rue Florencia Lt 74 (à confirmer) | 3 | 1 | 2 | 1 | ⚠ à confirmer (null) | 2 (old snapshot 3 ⚠) | No (Airbnb) | ⚠ à confirmer (balcony photo) |
| Centrico 8 (`centrico-8`) | Centrico 8 | CENTRICO 2, Bendiban **(à confirmer)** — Rue Florencia Lt 74 (à confirmer) | 3 | 1 | 2 | 1 | ⚠ à confirmer (null) | 2 | No (Airbnb) | ⚠ à confirmer (patio/balcon listed) |
| Centrico 9 (`centrico-9`) | Centrico 9 | CENTRICO 2, Bendiban — Rue Florencia Lt 74 | 3 | 1 | 2 | 1 | ⚠ à confirmer (null) | 2 | No (Airbnb) | Not mentioned, no photo — à confirmer |
| Centrico 10 (`centrico-10`) | Centrico 10 | CENTRICO 2, Bendiban **(à confirmer)** — Rue Florencia Lt 74 (à confirmer) | 5 | 2 | 4 | 1 | ⚠ à confirmer (null) | 2 | No (Airbnb) | ⚠ à confirmer (patio/balcon listed) |
| Centrico 11 (`centrico-11`) | Centrico 11 | CENTRICO 2, Bendiban **(à confirmer)** — Rue Florencia Lt 74 (à confirmer) | 3 | 1 | 1 | 1 | ⚠ à confirmer (null) | 2 | No (Airbnb) | ⚠ à confirmer (patio/balcon listed) |
| Centrico 12 (`centrico-12`) | Centrico 12 | CENTRICO 2, Bendiban — Rue Florencia Lt 74 | 3 | ⚠ à confirmer (seed 1 Airbnb vs 2 old Booking) | ⚠ à confirmer (seed 1 Airbnb vs 3 old Booking; older Airbnb 2) | 1 | ⚠ à confirmer (null) | ⚠ à confirmer (seed null; docs: 2 now, 3 before) | No (Airbnb, docs) | ⚠ à confirmer (old Booking terrace + balcony photo) |
| Centrico 13 (`centrico-13`) | Centrico 13 | CENTRICO 2, Bendiban — Rue Florencia Lt 74 (Bendiban confirmed on Airbnb page; still `verified=0`) | 5 | 2 | 3 | 1 | ⚠ à confirmer (null) | 2 | No (Airbnb) | ⚠ à confirmer (private balcony listed) |
| Centrico 14 (`centrico-14`) | Centrico 14 | CENTRICO 2, Bendiban — Rue Florencia Lt 74 | 3 | 1 | ⚠ à confirmer (seed 2 Airbnb vs 3 Booking) | 1 | ⚠ à confirmer (null) | ⚠ à confirmer (seed null; docs: 2 now, 3 before) | No (Airbnb, docs) | ⚠ à confirmer (Booking terrace/balcony + photo) |
| Centrico 15 (`centrico-15`) | Centrico 15 | CENTRICO 2, Bendiban — Rue Florencia Lt 74 | 3 | 1 | ⚠ à confirmer (seed 3 Airbnb; Booking: 2 + sofa-bed) | 1 | 40 m² | 2 (older version 3 ⚠) | No (Airbnb) | Not mentioned, no photo — à confirmer |
| Centrico 16 (`centrico-16`) | Centrico 16 | CENTRICO 2, Bendiban — Rue Florencia Lt 74 | 3 | 1 | 2 | 1 | ⚠ à confirmer (null) | 2 (was 3 ⚠) | No (Airbnb) | ⚠ à confirmer (Booking sun terrace + balcony photo) |
| Centrico 17 (`centrico-17`) | Centrico 17 | CENTRICO 2, Bendiban — Rue Florencia Lt 74 | 5 | 2 | 4 | 1 | 65 m² | 2 | No (Airbnb) | ⚠ à confirmer (Booking private terrace + balcony photo) |

Notes:
- `DISPUTED_SPECS` (editorial.ts): C12 bedrooms+beds, C14 beds, C15 beds, C2 surface → rendered «à confirmer» / omitted on cards, excluded from bedroom filter.
- `BALCONY_TO_CONFIRM`: C1, C2, C5, C12, C14, C16, C17, C6, C7, C8, C10, C11, C13 (13 units) → «Balcon / terrasse : visible sur les photos, à confirmer par l'administration». Only C4 shows terrace as fact; C3, C9, C15 show nothing.
- `BUILDING_TO_CONFIRM`: C6, C7, C8, C10, C11 → provisional Bendiban; editorial copy avoids claiming a district, but the live card/page still prints the Bendiban address with «(à confirmer)» appended.
- Bathrooms = 1 for all 17 in seed; docs note older DB had `bathrooms=null` for C5, C9, C12, C14, C15, C16, C17 (Airbnb/Booking say 1).
- Elevator is **not a structured field** on the website; «sans ascenseur» appears in editorial story copy (C3, C6, C7, C8, C10, C11, C13) and a generic upper-floor note. Docs say no elevator for every unit.

---

## 3. Master table B — amenities, kitchen, parking, rules, pets

**Website display (all units):** only *building-level* facility chips — Wi-Fi haut débit · Cuisine équipée · Climatisation (+ Terrasse chip only where `has_terrace`, i.e. C4) — with qualifier «Services de l'établissement … ils ne sont pas nécessairement tous dans cet appartement. Détails confirmés par l'administration selon l'appartement choisi.» Exceptions in code: **C2 shows no facility chips** (amenities unconfirmed), **C16 AC chip withheld** (AC unconfirmed). There are **no per-unit amenities in the website data model** (`Collection.tsx` states this explicitly).

**Kitchen (website):** «Cuisine équipée» claimed at building level for both properties (except C2 chips suppressed). Per-unit kitchen documented in docs/photos for all except C2 (à confirmer).

**Parking (website, all units):** «Pas de parking sur place» + «Écrivez-nous sur WhatsApp pour les options à proximité.» ⚠ Conflicts with «free parking on site / on premises» on most Airbnb/Booking listings; Airbnb Bendiban text says night street parking 2–3 min away, no parking in front of building.

**Pets (website, all units):** «Animaux sur demande (à confirmer)». ⚠ Booking says pets not allowed on most units, **allowed on C14 only**.

**House rules (website, all units — `policy.ts` §5):** guests must not exceed stated capacity; respect apartment/furniture/neighbours; damage may be charged; deposit/inventory arrangements «à confirmer»; ID documents required at arrival «à confirmer». No smoking/party/children rule found in website copy.

Per-unit platform facts *(docs only — not displayed on website)*:

| Unit | Amenities (Airbnb/Booking via docs/units) | Platform house rules / notes (docs only) |
|---|---|---|
| C1 | City view, kitchen, WiFi 89 Mbps, desk, free parking claim ⚠, HDTV 50" Netflix, washer, exterior cameras; no smoke/CO detector declared | Families / married couples / non-mixed friends only (Airbnb); not stated on Booking |
| C2 | ⚠ à confirmer — no live Airbnb amenity list (listing unconfirmed 2026-12-11); only generic building WiFi/kitchen/AC | Families / married couples / non-mixed friends (stale crawl) |
| C3 | View, kitchen, WiFi 50 Mbps, desk, parking claim ⚠, HDTV Netflix, washer, central AC, luggage storage, cameras; no smoke/CO declared | Families / married couples / non-mixed friends; review complaints: stairs, street noise, unguaranteed street parking, entry via clothing shop |
| C4 | View, kitchen, WiFi 87 Mbps, desk, parking claim ⚠, HDTV Netflix, washer + dryer, central AC, cameras, terrace; no smoke/CO declared | Families / married couples only (narrower — no «friends») |
| C5 | Kitchen, WiFi 74 Mbps, desk, parking «on premises» ⚠, TV, washer, AC, balcony, cameras; children welcome, extra bed on request (Booking/gites); no smoke/CO declared | Families / couples / same-sex friends; mosque next door, busy street start, night parking 2–3 min; construction works 01/11–15/12/2026 10:00–18:00 (Airbnb) |
| C6 | Kitchen, WiFi, desk, TV, washer, AC, exterior cameras (list may be truncated ⚠); no smoke/CO declared | Families / couples / same-sex friends; works 01/11–31/12 10:00–18:00; night parking 2–3 min |
| C7 | Same template as C6 ⚠ | Same template as C6 |
| C8 | Same template as C6 ⚠ | Same template as C6 |
| C9 | Kitchen, WiFi (no speed), desk, parking claim ⚠, TV, washer, AC, cameras; no smoke/CO declared | Families / couples / non-mixed friends; works 01/11–15/12/2026 |
| C10 | Same template as C6 ⚠ | Same template as C6 |
| C11 | Same template as C6 ⚠ | Same template as C6 |
| C12 | Kitchen, WiFi, desk, parking claim ⚠, TV, washer, AC, cameras; no smoke/CO declared | Families / couples / non-mixed friends; mosque next door, busy street, night parking 2–3 min; works 01/11–15/12/2026 |
| C13 | Same template as C6 ⚠ | Same template as C6 |
| C14 | Equipped kitchen, WiFi 88 Mbps, desk, parking claim ⚠, TV, washer, AC, cameras, fireplace (Booking); no smoke/CO declared | Families / couples / non-mixed friends; mosque next door, busy street; works 01/11–15/12/2026; **pets allowed on Booking (only unit)** ⚠ |
| C15 | Kitchen, WiFi 93 Mbps, desk, parking claim ⚠, TV, washer, AC, cameras; no smoke/CO declared | Families / couples / non-mixed friends; mosque, busy street; works dates contradictory in older version ⚠ |
| C16 | Kitchen, WiFi 86 Mbps, desk, parking claim ⚠, TV, washer + dryer, cameras; **AC not mentioned ⚠**; no smoke/CO declared | Families / couples / non-mixed friends; mosque, busy street; works 01/11–15/12/2026 |
| C17 | Kitchen, WiFi 82 Mbps, desk, parking claim ⚠, HDTV 50" Netflix, washer, AC, cameras, city view (Booking); no smoke/CO declared | Families / couples / non-mixed friends; mosque, busy street; works 01/11–15/12/2026 |

---

## 4. Site-wide policies shown (identical for all 17 units)

| Item | Website baseline | Provisional flag |
|---|---|---|
| Check-in | 14:00–23:00 (`checkin_window`) | Platform variants conflict: C2 grouped 14:00–23:30, C5/C15 14:00–00:00, C17 14:00–23:30 — official times à confirmer |
| Check-out | 08:00–12:00 (`checkout_window`) | C2 grouped 05:00–12:00; **C15 Booking displays 00:00 (explicit error to fix)** — à confirmer |
| Cancellation | Unconfirmed request: cancel anytime free via WhatsApp/phone with reference (CTR-XXXXXX). Confirmed booking: contact ASAP, subject to availability. Third-party bookings: platform terms apply | **Free-cancellation deadline, late fees, no-show terms: «à confirmer par l'administration»**, stated at confirmation. Seed setting: «À confirmer par l'administration.» |
| Payment | No online prepayment; pay on arrival; admin confirms personally (never automatic) | Accepted payment methods on site «à confirmer»; platforms conflict (cash only / cash+online / «cash not accepted» on grouped-page partner); city tax 33 MAD seen on C2 grouped partners ⚠ |
| Prices display | Indicative, vary by date; final price confirmed by admin before arrival | All `price_verified=0`; official MAD price list not yet supplied |
| Pets | On prior request | Conditions «à confirmer» (see §3 conflict) |
| Parking | No on-site parking | See §3 conflict with platform «free parking» claims |
| Deposit / damage / ID | Damage may be charged | Caution, inventory, ID documents all «à confirmer» |
| Romantic surprises | On request via WhatsApp | Content, availability, price «à confirmer» |
| Legal identity (conditions page) | — | Raison sociale, RC, ICE, identifiant fiscal, capital, publication director, contact email, host: **all «à confirmer»** |
| Contact shown | WhatsApp/mobile +212 6 60 02 11 17, fixed 05 39 43 47 40, Instagram @centrico_hospitality_tanger | Seed settings `whatsapp_number=+212660021117`, `phone_fixed=0539434740` |

---

## 5. Master table C — price display & ratings shown (platform + date)

Price display live = seed `base_price_mad`. Only C1/C2/C4 carry a number («dès … MAD / nuit, tarif indicatif, selon les dates»); the other 14 show «Selon les dates — tarif confirmé par l'administration» (price NULL). Ratings render from DB with platform, review count (or check date when count is null), and check date on the unit page («relevé le …»). `ratingsCheckedAt`: 2026-12-11 for C1–C5, C9, C12, C14–C17; 2026-12-13 for C6, C7, C8, C10, C11, C13.

| Unit | Price shown | Booking.com rating shown | Airbnb rating shown | Rating check date |
|---|---|---|---|---|
| C1 | dès 685 MAD/nuit (indicative ⚠) | 9.1/10 · 43 avis | 4.97★ · 98 avis | 2026-12-11 |
| C2 | dès 629 MAD/nuit (indicative ⚠) | — none shown (seed null; docs: 9.0/17 individual + 9.0/64 grouped via partners, not displayed) | — none shown (seed null; docs: ~4.90–4.91★/101–107 stale crawl, not displayed) | 2026-12-11 (no rating) |
| C3 | Selon les dates | 8.8/10 · 68 avis (was 9.3 in older sources) | 4.94★ · 109 avis | 2026-12-11 |
| C4 | dès 679 MAD/nuit (indicative ⚠) | 9.5/10 · 44 avis | 4.93★ · 106 avis | 2026-12-11 |
| C5 | Selon les dates | 9.2/10 · 24 avis | 4.94★ · 16 avis | 2026-12-11 |
| C6 | Selon les dates | — none captured ⚠ | 4.96★ · 46 avis | 2026-12-13 |
| C7 | Selon les dates | — none (no Booking hotel_id) | 5.00★ · 4 avis | 2026-12-13 |
| C8 | Selon les dates | — none captured ⚠ | 4.80★ · 5 avis | 2026-12-13 |
| C9 | Selon les dates | — none (Booking slug centrico-9 now shows C14 ⚠) | 4.80★ · 15 avis | 2026-12-11 |
| C10 | Selon les dates | — none captured ⚠ | 4.92★ · 12 avis | 2026-12-13 |
| C11 | Selon les dates | — none captured ⚠ | 4.80★ · 5 avis | 2026-12-13 |
| C12 | Selon les dates | — none current (old «12» page: 9.7, 2BR description, now shows C17 ⚠) | 4.94★ · 51 avis | 2026-12-11 |
| C13 | Selon les dates | — none captured ⚠ | 4.87★ · 38 avis | 2026-12-13 |
| C14 | Selon les dates | — none shown (no rating in 2026-12-11 fetch ⚠) | 4.93★ · 30 avis | 2026-12-11 |
| C15 | Selon les dates | 9.7/10 · count not shown → «relevé le 11/12/2026» (older: 9.5/27, 9.4/25) | 4.82★ · 22 avis | 2026-12-11 |
| C16 | Selon les dates | 9.4/10 · count not shown → «relevé le 11/12/2026» (via partner, crawl 2026-08-20 — oldest evidence ⚠) | 4.94★ · 17 avis | 2026-12-11 |
| C17 | Selon les dates | 9.8/10 · 4 avis | 4.80★ · 25 avis | 2026-12-11 |

Observed platform prices *(docs only, dated, never adopted as site price)*: C1 avg $51 (range $51–71), C2 $56 individual / from $52 grouped, C3 $59, C4 $65–87, C5 from $65, C15 from $69 (stale crawl) — all Booking-partner snapshots 2026-12-11 without stay dates. C6/C7/C8/C10/C11/C13: price not published on Airbnb («selon les dates»).

Homepage hero/proof strip shows only four ratings (Booking C1 9,1/43, Booking C4 9,5/44, Airbnb C1 4,97/98, Airbnb C3 4,94/109) dated «Notes publiques relevées le 11/12/2026» — correct for those four; unit pages carry their own per-unit date (incl. 13/12/2026).

---

## 6. Airbnb + Booking link/ID list (management file 2026-12-13 + seed)

Source: `management-links-2026-12-13.md` (from `CENTRICO_LINKS.xlsx`, received via WhatsApp 2026-12-13 17:26 after the technician meeting), cross-checked against `AUDIT_UNITS` in seed — **IDs match exactly for all 17 units**. ⚠ These are **not iCal links**: Airbnb links were host multicalendar pages (login required), Booking links were extranet session (`ses`) URLs — session tokens deliberately not stored. Real sync still needs per-unit `.ics` export links from both platforms. Public Airbnb URLs below are constructed from the listing IDs as recorded in `docs/units/*.md`.

| Unit | Airbnb listing ID | Public Airbnb URL (per docs/units) | Booking hotel_id (account 15750609) | Booking ref observed (partner, unverified) |
|---|---|---|---|---|
| C1 | 1030220269655303619 | https://www.airbnb.co.uk/rooms/1030220269655303619 | 11110013 | — |
| C2 | 1047717781784594152 | (ID supplied by management 2026-12-13; no public link confirmed in 2026-12-11 audit ⚠) | 11236947 | — (dual identity: individual Idrissia + grouped Bendiban page ⚠) |
| C3 | 821472724532405067 | https://www.airbnb.co.in/rooms/821472724532405067 | 9592037 | — |
| C4 | 871619374408040223 | https://www.airbnb.co.uk/rooms/871619374408040223 | 9918367 | — |
| C5 | 1303694838290505055 | https://www.airbnb.com/rooms/1303694838290505055 | 13201492 | BG.532233 (docs only; seed `booking_ref=null` ⚠) |
| C6 | 1261691898657848181 | https://www.airbnb.com/rooms/1261691898657848181 | 12903070 | — |
| C7 | 1581268771725546611 | https://www.airbnb.com/rooms/1581268771725546611 | **NONE** | — |
| C8 | 1581251805480374149 | https://www.airbnb.com/rooms/1581251805480374149 | 15494163 | — |
| C9 | 1589380787070976491 | https://www.airbnb.com/rooms/1589380787070976491 | 17251971 | — (public Booking slug centrico-9 displays C14 ⚠) |
| C10 | 1589363304488283977 | https://www.airbnb.com/rooms/1589363304488283977 | 15650107 | — |
| C11 | 1589385052289211556 | https://www.airbnb.com/rooms/1589385052289211556 | 15650866 | — |
| C12 | 1274098224862567787 | https://www.airbnb.fr/rooms/1274098224862567787 | **NONE** | — (public Booking slug centrico-12 displays C17 ⚠) |
| C13 | 1260911509077691156 | https://www.airbnb.com/rooms/1260911509077691156 | 12898028 | — |
| C14 | 1285649449462996365 | https://www.airbnb.ca/rooms/1285649449462996365 | 13071981 | BG.501238 (seed, unverified) |
| C15 | 1306692174033122560 | https://www.airbnb.co.in/rooms/1306692174033122560 | 13224464 | BG.537289 (seed, unverified) |
| C16 | 1315921820051083140 | https://www.airbnb.com/rooms/1315921820051083140 | 13294618 | BG.562265 (docs only; seed `booking_ref=null` ⚠) |
| C17 | 1313221951507494549 | https://www.airbnb.com.sg/rooms/1313221951507494549 | 13272016 | — |

Open items from the management file itself:
- ⚠ Extra unassigned Booking link: `hotel_id=12990362` — unknown which unit.
- ⚠ Unlabelled list at end of file: C7, C8, C11, C12, C16, C17 — meaning unknown.
- ⚠ C7 and C12 have no Booking hotel_id (NONE), yet C12 had a public Booking page historically (now renumbered to C17) — confirm whether C7/C12 are truly absent from Booking.
- ⚠ Old conflict: C2 was recorded duplicated on Booking and absent on Airbnb; management file shows C2 on both — confirm.
- ⚠ Booking renumbering (+5): public slugs centrico-9→C14, centrico-10→C15, centrico-12→C17, while Airbnb keeps 9/14, 12/17 as distinct listings — physical-unit correspondence must be confirmed before any iCal linking.
- The management file's own note («platform has 11 provisional units; 6,7,8,10,11,13 not in platform») is **stale**: seed + live site now carry all 17 (added 2026-12-13), with building of 6/7/8/10/11 provisional.

---

## 7. Live-vs-seed check (2026-12-13 22:48 UTC)

- Homepage: 17/17 cards, specs, ratings, and price display **match seed exactly**, including disputed «Chambres/Couchages : à confirmer» (C12, C14, C15), C2 surface omitted, «Bendiban (à confirmer)» + address «(à confirmer)» on C6/C7/C8/C10/C11, and only C1 685 / C2 629 / C4 679 MAD priced.
- Unit page C6: details grid shows Surface «à confirmer», Balcon/terrasse «à confirmer», Airbnb 4,96★/46 «relevé le 13/12/2026», building facilities only, check-in/out, pets-on-request, no-parking, «Selon les dates». Matches seed/editorial.
- Unit page C12: Chambres/Couchages/Surface/Étage/Balcon all «à confirmer», Airbnb 4,94★/51 «relevé le 11/12/2026». Matches seed/editorial.
- No live value was found that contradicts seed. (Full text of all 17 unit pages was not fetched; homepage cards for all 17 + 2 full unit pages were.)

---

## 8. Provisional / «à confirmer» register (complete)

**Global:** all 17 units `verified=0`; all prices `price_verified=0` (C1/C2/C4 indicative numbers, 14 units unpriced); official MAD price list not supplied; cancellation deadlines/fees/no-show à confirmer; payment methods à confirmer; deposit/inventory/ID à confirmer; pets conditions à confirmer; legal identity block (RC/ICE/etc.) à confirmer; address/postal-code official form à confirmer (90000 vs 90060 both buildings); generic unit description in seed («Appartement de luxe à Tanger — photos réelles. Informations à confirmer…») — no verified per-unit description text; min stay = 1 unverified; no smoke/CO detector declared on any checked Airbnb listing.

**Per unit:**
- C1: balcony/terrace terminology conflict; parking claim conflict.
- C2: surface 70 vs 45 m²; dual Booking identity (double-sale risk); amenities à confirmer (chips suppressed); no rating displayed; Airbnb presence only via management-supplied ID; payment/city-tax conflicts; grouped-page check-in/out differ.
- C3: balcony existence unknown.
- C4: (cleanest unit) terrace confirmed; house-rule variant (families/married only) not on website.
- C5: floor 2 vs 1; balcony conflict; Booking check-in to 00:00; no bathroom photo; partner ref BG.532233 not in seed.
- C6: building à confirmer; surface unknown; balcony mirror-only; Booking rating not captured; amenity list possibly truncated.
- C7: building à confirmer (old title said Bendiban); floor 2 vs 3; surface unknown; no Booking presence (NONE); rating based on 4 reviews.
- C8: building à confirmer; surface unknown; balcony à confirmer; Booking rating not captured.
- C9: surface unknown; balcony unknown; Booking correspondence (slug shows C14) à confirmer before iCal.
- C10: building à confirmer; surface unknown; balcony à confirmer; Booking rating not captured.
- C11: building à confirmer («Florencia» external snippets only); surface unknown; balcony à confirmer; beds=1 for 3 guests; Booking rating not captured.
- C12: bedrooms 1 vs 2; beds 1 vs 2 vs 3; floor 2 vs 3 (seed null); surface unknown; balcony à confirmer; no Booking hotel_id (NONE) despite historical Booking page; two bedroom photos — same room or two rooms unknown.
- C13: surface unknown; balcony à confirmer; Booking rating not captured. (Building Bendiban is the only management-file-era fact confirmed on the Airbnb page itself.)
- C14: beds 2 vs 3; floor 2 vs 3 (seed null); surface unknown; balcony à confirmer; pets-allowed outlier; Booking rating missing; partner ref unverified.
- C15: beds wording 3 vs 2+sofa-bed; floor 2 vs 3; balcony unknown; Booking check-out 00:00 error; works dates contradictory; partner ref unverified.
- C16: surface unknown; floor 2 vs 3; balcony/terrace conflict; AC unconfirmed (chip withheld); Booking evidence oldest (2026-08-20 crawl); partner ref BG.562265 not in seed.
- C17: balcony/terrace conflict; Booking check-in to 23:30; renumbering correspondence à confirmer.

**Cross-cutting conflicts to resolve with management:** parking (site: none on site vs platforms: free on premises), pets (site: on request vs Booking: no, except C14 yes), payment methods, check-in/out windows, Booking renumbering vs Airbnb numbering, unassigned hotel_id 12990362, unlabelled C7/C8/C11/C12/C16/C17 list, C2 dual identity.

---

*Lane C baseline only. No modifications made. Next step (outside this lane): management confirms/corrects each ⚠ field, supplies official prices, per-unit `.ics` links, and the physical-unit map.*
