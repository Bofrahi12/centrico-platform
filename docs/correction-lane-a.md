# CENTRICO correction lane A — C12, C14, C15, C6 (2026-12-13)

**READ-ONLY audit. No website/data changes made.** Checked 2026-12-13 23:53 UTC
(crawl stamps on Airbnb + centrico.ma: "less than a minute ago").
Management-confirmed live facts taken as given: free street parking, not private;
prices = Airbnb snapshot, indicative; cancellation free until 7 days before
arrival, then first night due (late/no-show).

## Access honesty

- **Airbnb:** all 4 exact listings fetched live by ID (URLs below). Bed **types**
  not extractable — "Where you'll sleep" returned empty for all 4. No check-in/out,
  cancellation, pets, or surface in the Airbnb extract. No Airbnb photo URLs were
  returned, so **photo-to-photo identity matching was not possible**; identity rests
  on exact listing ID + title "Centrico N: Comfort & Luxury in the Center" + host
  Jalal (Superhost, 722 host reviews, 4.92 host average — not a unit score) +
  matching specs/description (mosque next door, busy avenue, works notice).
- **Booking.com direct: inaccessible.** `site:booking.com Centrico 14 Tanger
  Bendiban` returned "No results found" on 2026-12-13, same as prior audits.
  No Booking URL was invented from hotel_ids. Booking column = dated partner
  syndication mirrors, labelled with crawl age. Management hotel_ids (account
  15750609): C12 **NONE**, C14 13071981, C15 13224464, C6 12903070 — identity of
  partner pages vs these IDs cannot be proven publicly; extranet check required.
- **centrico.ma live** fetched same minute; it is **ahead of the prior docs**
  (`DATA-VERIFICATION-2026-12-13.md`, `data-verification-lane-a.md`, earlier
  2026-12-13): parking wording, house rule, works-to-31-Dec, detector disclosure,
  indicative prices and 13/12/2026 Airbnb rating dates are already live. Prior-doc
  statements "website omits house rules/works", "no on-site parking", "prices
  selon les dates / none", "cancellation à confirmer" are now **outdated**.

## Summary table

| Unit | centrico.ma live | Airbnb live 2026-12-13 | Booking (mgmt id / partner mirror) | Verdict |
|---|---|---|---|---|
| C12 | Bendiban, 3g, br/beds/floor/surface/balcony à confirmer, 1ba, 658 MAD dès, Airbnb 4.94/51 (13/12) | 3g/1br/1bed/1ba, 2nd fl no elevator, private balcony, 4.94/51 | NONE; partner page still circulates (LetsBookHotel, crawl 4d: balcony, free WiFi, 4 Florencia area); old Booking 2br/3beds renumbered → C17 (prior doc) | CONFLICT beds/br vs old Booking; keep à confirmer |
| C14 | Bendiban, 3g/1br, beds/floor/surface/balcony à confirmer, 1ba, 658 MAD dès, Airbnb 4.93/30 (13/12) | 3g/1br/2beds/1ba, 2nd fl no elevator, balcony+kitchenette+Nespresso, wifi 88 Mbps, 4.93/30 | 13071981; partner: 1br+sofa bed, **3 beds**, pets allowed, 4 Florencia 90060, terrace/balcony, fireplace/template extras; gites snippet 50 m² (crawl 2d) | CONFLICT beds 2 vs 3, pets; surface partner-only |
| C15 | Bendiban, 3g/1br, beds à confirmer, 1ba, 40 m², floor 2, 488 MAD dès, Booking 9.7 (11/12, no count), Airbnb 4.82/22 (13/12) | 3g/1br/3beds/1ba, 2nd fl no elevator, patio/balcony, wifi 93 Mbps, 4.82/22 | 13224464; partner: 1br/1ba/40 m², **2 beds**, check-in 14:00–00:00, **check-out 00:00**, pets not allowed, 9.7 no count (LateRooms crawl 1d); stale 9.5/27 (127d) | CONFLICT beds 3 vs 2, check-out 00:00 public error |
| C6 | Bendiban (à confirmer), 5g/2br/4beds/1ba, surface/balcony à confirmer, floor 2 no elevator, 669 MAD dès, Airbnb 4.96/46 (13/12) | 5g/2br/4beds/1ba, 2nd fl no elevator, private balcony, central AC, wifi 81 Mbps, 4.96/46, Guest favorite | 12903070; partner: 2br+living, 4 Florencia 90060, check-in **15:00**–23:00, out 08:00–12:00, pets not allowed, parking public nearby free; 70 m² partner-only (prior doc, gites) | PARTIALLY: building/check-in/surface need admin |

All 4 Airbnb: works 1 Nov–31 Dec 10:00–18:00; families/married couples/same-gender
friends only; free overnight street parking 2–3 min, none in front, **yet amenity
"Free parking on premises"** (internal Airbnb contradiction); kitchen, wifi,
dedicated workspace, TV, washer, AC, exterior cameras; smoke + CO alarms
unavailable; "Add your travel dates for exact pricing" (no Airbnb price to verify
the snapshot against). C12 amenity list shows no patio/balcony/luggage line
(private balcony is in highlights); C14 (ar. locale) list likewise truncated —
treat as extraction truncation, not absence.

## Per-unit fields

### C12 — Airbnb https://www.airbnb.com/rooms/1274098224862567787 · site https://centrico.ma/appartements/centrico-12
- Bedrooms/beds/types: site à confirmer/à confirmer; Airbnb 1/1, types unknown;
  stale Airbnb 1br/2beds + 3rd floor (230–298d, prior doc); old Booking 2br/3beds.
- Guests/bathrooms: 3/1 everywhere current. Floor/elevator: site à confirmer;
  Airbnb 2nd, no elevator. Balcony: site photo+à confirmer; Airbnb private balcony.
- Amenities site: Wi-Fi/kitchen/AC (building level, caveated). Airbnb adds
  workspace, TV, washer, cameras; no detectors (site now discloses this).
- Parking: site "Parking gratuit dans la rue (pas de parking privé)" = management
  truth = Airbnb description; contradicts Airbnb amenity flag. Pets: site on
  request (à confirmer); Airbnb/partner silent. Check-in/out site 14–23/08–12;
  Airbnb extract silent (stale snippet: after 14:00 / before 12:00, crawl 24d).
- Rating: 4.94/51 Airbnb, live = site, dated 13/12/2026. No Booking score shown,
  none retrieved — correct given NONE. Price 658 MAD dès indicative (snapshot).

### C14 — Airbnb https://ar.airbnb.com/rooms/1285649449462996365 · site https://centrico.ma/appartements/centrico-14
- Bedrooms 1 verified (site=Airbnb=partner). Beds: site à confirmer; Airbnb 2;
  partner 3 incl. living-room sofa bed; types otherwise unknown.
- Guests/bathrooms 3/1. Floor: site à confirmer; Airbnb 2nd no elevator
  (stale 3rd floor, crawl 125d). Surface: site à confirmer; Airbnb silent;
  gites partner snippet 50 m² (crawl 2d) — new vs prior doc "missing", unproven.
- Balcony: site photo+à confirmer; Airbnb balcony w/ outdoor seating; partner
  terrace+garden views+balcony. Kitchenette+Nespresso (Airbnb highlight/partner)
  vs site "cuisine équipée" building-level. Partner extras fireplace, coffee shop,
  24h security, parking on site = template/unverified, do not copy.
- Pets: site on request; partner **allowed** (LateRooms crawl 1d) — conflict.
  Parking as C12. Rating 4.93/30 Airbnb live = site 13/12/2026; no Booking score
  shown/retrieved. Price 658 MAD dès indicative.

### C15 — Airbnb https://www.airbnb.com/rooms/1306692174033122560 · site https://centrico.ma/appartements/centrico-15
- Bedrooms 1 verified. Beds: site à confirmer; Airbnb 3; partner 2 (sofa bed in
  description); types unknown. Guests/bathrooms 3/1 (partner: shower, hairdryer;
  stale aggregator: separate toilet).
- Surface 40 m² site = partner (Airbnb silent). Floor 2 site = Airbnb; site does
  not state no-elevator. Balcony: site "Aucune terrasse confirmée" vs Airbnb
  "Patio or balcony" amenity — under-claim/conflict, keep unconfirmed.
- Check-in/out: site 14–23/08–12; partner 14:00–00:00 / **00:00** (bedandbreakfast
  + gites crawl 2d, LateRooms 1d) — live public error to fix in Booking extranet.
- Pets: site on request vs partner not allowed. Parking: site street/not private;
  partner "parking available/free parking" + Airbnb amenity flag contradict it.
- Ratings: Airbnb 4.82/22 live = site 13/12/2026; Booking 9.7/10 site dated
  11/12/2026, no count, LateRooms crawl 1d still 9.7 no count; never pair with
  stale 9.5/27 (127d) or 9.4 (hotel-menara 140d). Price 488 MAD dès indicative;
  stale partner "from US$69" (127d, undated) excluded.

### C6 — Airbnb https://www.airbnb.com/rooms/1261691898657848181 · site https://centrico.ma/appartements/centrico-6
- Bedrooms/beds/guests/bathrooms 2/4/5/1 verified site=Airbnb (partner 2br+living,
  beds unstated, no extra bed/cot). Types unknown. Floor 2 no elevator site=Airbnb.
- Building: site Bendiban (à confirmer); Airbnb "Tangier" only; partner
  4 Florencia St 90060 + slug bendibane — Bendiban supported, not proven.
  Address form site Rue Florencia Lt 74 vs partner 4 Florencia Street 90060.
- Surface: site à confirmer; partner 70 m² only. Balcony: site photo+à confirmer;
  Airbnb private balcony + private patio/balcony; partner patio.
- Check-in: site 14:00 vs partner 15:00–23:00 (crawls 1–2d); check-out 08–12 both.
  Pets on request vs partner not allowed. Bathroom not photographed (site states
  this honestly). Rating 4.96/46 Airbnb live = site 13/12/2026; no Booking score
  shown; partner snippets 9.7/9.8 are stale (206–290d) — do not publish.
  Price 669 MAD dès indicative.

## Proposed corrections, classified

### SAFE (evidence-consistent; still apply only on approval)
1. Keep as-is: all Airbnb ratings/counts + 13/12/2026 dates; C15 Booking 9.7
   count-less dated 11/12/2026; parking "free street, not private"; house rule,
   works-to-31-Dec and detector disclosures; indicative snapshot prices labelled
   "dès … selon les dates"; à confirmer on C12 br/beds, C14/C15 beds, C6 building.
2. Add cancellation line (free 7d, then first night) to each unit page "Bon à
   savoir" — already live on homepage FAQ (https://centrico.ma), absent from the
   4 unit pages extracted. Wording must match homepage exactly.
3. Add "2e étage sans ascenseur" to C15 (floor 2 already shown; Airbnb live, no
   contradiction). C6 already states it.
4. OTA-side (management accounts, not centrico.ma): remove/correct Airbnb
   "Free parking on premises" amenity on all 4 (description + management say
   street parking 2–3 min); fix C15 Booking check-out 00:00 → 12:00 in extranet.

### CONFLICT (sources disagree — do not resolve by editing one side blindly)
- Beds C12 (Airbnb 1 vs old Booking 3, stale Airbnb 2), C14 (2 vs partner 3),
  C15 (3 vs partner 2); bed types unknown all 4.
- Pets: site on-request vs C14 partner allowed, C15/C6 partner not allowed.
- Check-in start C6 14:00 site vs 15:00 partner; C15 partner check-out 00:00.
- Floor C12/C14: Airbnb live 2nd vs stale 3rd-floor snapshots.
- Balcony/terrace wording C12/C14/C6 (photo+Airbnb vs à confirmer) and C15
  (Airbnb patio/balcony vs site none confirmed).
- Address/postal: Rue Florencia Lt 74 (site, no postal shown) vs 4 Florencia
  Street 90060 (partners). Kitchen vs kitchenette (C14/C15).

### NEEDS ADMIN (only management map/extranet can settle)
- Physical sleeping layout (count + types + sofa bed?) C12/C14/C15; C12 bedrooms.
- C6 building assignment + official check-in; surfaces C6 70 m²?, C14 50 m²?,
  C12 unknown; floor confirmation C12/C14.
- Booking identity: C12 partner page despite NONE (close/renumbering residue?);
  confirm partner pages = hotel_ids 13071981/13224464/12903070 in extranet
  (account 15750609) before any iCal/sync claim.
- Official pets policy, then align site + Airbnb + Booking; detector installation
  decision; missing bathroom photo C6.

## Source URLs
- Airbnb: https://www.airbnb.com/rooms/1274098224862567787 ·
  https://ar.airbnb.com/rooms/1285649449462996365 ·
  https://www.airbnb.com/rooms/1306692174033122560 ·
  https://www.airbnb.com/rooms/1261691898657848181 (all crawled 2026-12-13 23:53 UTC)
- Site: https://centrico.ma · https://centrico.ma/appartements/centrico-12 ·
  https://centrico.ma/appartements/centrico-14 ·
  https://centrico.ma/appartements/centrico-15 ·
  https://centrico.ma/appartements/centrico-6 (same crawl)
- Partner mirrors (Booking-content syndication, crawl ages in text):
  C14 https://www.laterooms.com/hotel/tangier/centrico-9-tanger-bendiban/ ·
  https://hotel-menara.com/accommodation/tanger2/centrico-14-tanger-bendiban/501238
  C15 https://www.bedandbreakfast.eu/en/a/Ta4dN73nxPOI/centrico-15-confort-luxe-au-centre ·
  https://www.gites.fr/gites_centrico-15-confort--luxe-au-centre_tanger_h9099934_en.htm ·
  https://www.laterooms.com/hotel/tangier/centrico-10-bendiban-tanger/ ·
  https://hotel-menara.com/accommodation/tanger2/centrico-15-bendiban-tanger/537289
  C6 https://www.bedandbreakfast.eu/en/a/6Eu3ZE1b5N4t/centrico-6-confort-luxe-au-centre ·
  https://www.gites.fr/gites_centrico-6-confort--luxe-au-centre_tanger_h8797181_en.htm ·
  https://www.laterooms.com/hotel/tangier/centrico-6-tanger-bendibane/
  C12 https://www.letsbookhotel.com/en/morocco/tanger/hotels-accommodation.aspx?ord=1;fac=28,64
  (listing snippet only) · https://www.laterooms.com/hotel/tangier/centrico-12-tanger-bendiban/
  (search-result URL, content not fetched — identity unverified)
- Prior docs: `docs/DATA-VERIFICATION-2026-12-13.md`,
  `docs/data-verification-lane-a.md` (partly outdated, see Access honesty).
