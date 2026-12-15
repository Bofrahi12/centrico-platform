# CENTRICO — Airbnb & Booking Source-of-Truth Reconciliation (2026-12-15)

Staging fixes only; production untouched pending review. Booking.com =
authoritative pricing; C10 management 700 MAD preserved; C6/C7/C12
unverified. No photo inference, no invented facts, safety warnings kept.

## Access honesty
- Airbnb: 16/17 fetched live 2026-12-15 by exact management ID;
  C2 (1047717781784594152) inaccessible again.
- Booking.com direct: inaccessible via public search for all units
  (no booking.com URL returned; none constructed from hotel_ids).
  Booking column = dated partner mirrors (bedandbreakfast.eu, gites.fr,
  LateRooms, hotel-menara, pilotplans, ViaMichelin), labelled partner.
  Template claims (24h desk/concierge/coffee shop/security) never copied.
- Renumber traps verified: LateRooms centrico-9=C14, centrico-10=C15,
  centrico-12=C17, centrico-8=C13. Nothing transferred across units.
- Bed types, OTA cancellation, exact address: not publicly extractable.

## Decisions
VERIFIED = site=Airbnb=partner · SOURCE-VERIFIED = one source states,
other silent · CONFLICT = sources disagree · OWNER CONFIRMATION =
management/extranet only. All units verified=0, prices indicative.

## Table (condensed; field detail in lane evidence below)
| Unit | Website | Booking (partner, dated) | Airbnb live 2026-12-15 | Evidence | Decision | Action |
|---|---|---|---|---|---|---|
| C1 | Idrissia 5g/2BR/4bd/70m² fl2 620 | 64 Av Tariq Ibn Ziad 90060, 70m², terrace, parking on site, in 14–00 | 5/2/4, fl2 no lift, private balcony, parking on premises, AC listed, 4.97/98 | airbnb.com/rooms/1030220269655303619 | CONFLICT parking/postal/check-in end | Fix OTA parking flag; owner NAP |
| C2 | Idrissia 5/2/4/70 hidden fl3 735, no rating/rules | individual Idrissia 70m² + grouped Bendiban 45m², parking on site | inaccessible | hotel_id 11236947 | OWNER CONFIRMATION dual identity | Host/extranet identity before iCal |
| C3 | Idrissia 5/2/4/70 fl4 735 | 64 3, 90060, 70m², parking on site, 8.8/68 | 5/2/4 fl4 no lift, AC absent today, 4.94/109 | airbnb.com/rooms/821472724532405067 | CONFLICT AC/parking/postal | Verify AC physically |
| C4 | Idrissia 5/2/4/70 fl5 terrace 735 | 90060 70m² terrace parking on site 9.5/44 | 5/2/4 fl5 no lift, families/married only, 4.93/106 | airbnb.com/rooms/871619374408040223 | SOURCE-VERIFIED (parking conflict) | Keep narrower rule |
| C5 | Bendiban 3/1/2/50 fl2 702 | 4 Florencia 90060 terrace parking | 3/1/2 fl2, works to 31/12, parking flag vs street text, 4.94/16 | airbnb.com/rooms/1303694838290505055 | CONFLICT parking/balcony/postal | OTA flag fix |
| C6 | Bendiban prov. 5/2/4 size— fl2 669 unverified | 4 Florencia 90060, 70m² partner-only, in 15:00, terrace | 5/2/4 fl2, private balcony, works, 4.96/46 | airbnb.com/rooms/1261691898657848181 | OWNER CONFIRMATION building/surface/check-in | Physical map |
| C7 | Bendiban prov. 3/1/2 fl2 658 unverified, no Booking | none | 3/1/2 fl2, patio/balcony listed, works, 5.0/4 | airbnb.com/rooms/1581268771725546611 | SOURCE-VERIFIED specs; building OWNER | Confirm building |
| C8 | Bendiban prov. 3/1/2 fl2 661 | partner 2BR vs partner 1BR, 4 Florencia 90000/90060 | 3/1/2 fl2, works, 4.8/5 | airbnb.com/rooms/1581251805480374149 | CONFLICT bedrooms | Now à confirmer on site |
| C9 | Bendiban 3/1/2 fl2 744 | no public page; hotel_id 17251971 | 3/1/2 fl2, no balcony, works, 4.8/15 | airbnb.com/rooms/1589380787070976491 | SOURCE-VERIFIED; Booking identity OWNER | Extranet identity |
| C10 | Bendiban prov. 5/2/4 size— fl2 **700 mgmt** | 1BR+living, terrace/balcony, 4 Florencia fl2; **70m² uncorroborated**; from 893 Sep | 5g/2BR/4bd fl2, patio/balcony, works, eligibility families/married/same-gender, parking flag vs street, 4.92/12 | airbnb.com/rooms/1589363304488283977 | **CONFLICT bedrooms** | Bedrooms à confirmer; do not publish 70m²; owner layout + hotel_id 15650107 pairing |
| C11 | Bendiban prov. 3/1/1 fl2 744 | 1BR terrace 4 Florencia, 45m² partner-only | 3/1/1 fl2 patio/balcony, works, 4.8/5 | airbnb.com/rooms/1589385052289211556 | SOURCE-VERIFIED; sleeping layout OWNER | 3 guests/1 bed explain |
| C12 | Bendiban 3/1/1 disputed fl2 658 unverified, no Booking | old 2BR/3bd now C17; partner page still circulates | 3/1/1, private balcony, no parking in front, works, 4.94/51 | airbnb.com/rooms/1274098224862567787 | CONFLICT BR/beds | Keep à confirmer |
| C13 | Bendiban 5/2/3 size— fl2 744 | 4 Florencia 90060, 75m² partner, in 15:00, rating 8 vs 10/7 | 5/2/3 fl2 no lift, private balcony, works, 4.87/38 | airbnb.com/rooms/1260911509077691156 | CONFLICT check-in/rating/postal | Keep rating unpublished |
| C14 | Bendiban 3/1/2 beds disputed fl2 744 | 3 beds incl sofa, pets allowed | 3/1/2 fl2, patio/balcony, works, 4.93/30 | airbnb.com/rooms/1285649449462996365 | CONFLICT beds/pets | Keep à confirmer |
| C15 | Bendiban 3/1/3 beds disputed 40m² fl2 669 | 2 beds+sofa, out 00:00 error, pets no, rating stale | 3/1/3 fl2, patio/balcony, works, 4.82/22 | airbnb.com/rooms/1306692174033122560 | CONFLICT beds/check-out/rating | Extranet fix 00:00 |
| C16 | Bendiban 3/1/2 size— fl2 669 | 50m² partner, in to 00:00, pets no | 3/1/2 fl2, patio/balcony, AC, works, 4.94/17 | airbnb.com/rooms/1315921820051083140 | SOURCE-VERIFIED; surface OWNER | Do not publish 50m² yet |
| C17 | Bendiban 5/2/4/65 fl2 599 | 65m², terrace, in to 23:30, pets no | 5/2/4 fl2, patio highlight, works, 4.8/25 | airbnb.com/rooms/1313221951507494549 | SOURCE-VERIFIED; check-in conflict | Owner windows |

Common: eligibility families/married/same-gender (C4 narrower) and
no smoke/CO alarm on all 16 accessible Airbnb listings — disclosures
current FR/AR/EN/ES, C2 excluded. Construction Bendiban 5–17
1 Nov–31 Dec 10:00–18:00 (Airbnb no year; extended 15→20→31,
recheck late Dec; auto-hides 2027-01-01). Parking: management free
street/no private is site truth; OTA “on premises/on site” flags are
errors. Pets site on-request vs partner mostly not allowed (C14
allowed) = CONFLICT. Check-in site 14–23/out 08–12 vs partner ends
00:00/23:30 and starts 15:00 (C6/C13). Address/postal Idrissia
90000 vs 90060; Bendiban Rue Florencia Lt 74/90000 vs 4 Florencia
St/90060. Cancellation direct free-7d/first-night is management
policy; OTA terms unextracted.

## Conflicts count
17/17 units have ≥1 CONFLICT or OWNER CONFIRMATION item.
Core spec conflicts: C2 identity/surface, C3 AC, C8 bedrooms,
C10 bedrooms, C12 BR/beds, C14 beds, C15 beds (7 units).
Cross-cutting: parking 16, pets 16, postal/address 17,
check-in/out ≥10, building provisional 5, bed types 17 unknown,
surfaces unpublished 11, balcony term 13 à confirmer.

## Staging corrections applied (evidence-backed only)
- DISPUTED_SPECS += C10 bedrooms, C8 bedrooms (à confirmer rendering).
- Removed unsupported editorial: C7 “40 m²”, C8 “cuisine rouge”,
  C13 “65 m²”; C11 balcony bestFor now qualified à confirmer;
  C10 character qualified. FR/AR/EN/ES consistent.
- Seed floor C12/C14 null→2 (Airbnb live, aligns disclosure).
- Disclosures: floor/elevator += C13/C16; amenities += C1/C5/C13/C16
  (Airbnb-attributed; C3 withheld, AC conflict).
- No price changed. C10 700, C6/C7/C12 unverified preserved.

## Translation consistency
Disclosures/editorial fixes are quad-lingual tri() entries; existing
house-rule/construction/safety/amenities copy verified FR/AR/EN/ES.

## Management decisions required
Physical map/building 6/7/8/10/11; C2 identity; C8/C10/C12 layout;
C11 sleeping; C14/C15 beds; surfaces C6/C13/C16 candidates;
balcony terms; NAP/postal; pets; check-in/out; OTA cancellation;
detectors; Booking ratings extranet; seasonal grid; iCal pairing
all units (renumbered slugs).

## Tests
tests/source-reconciliation.ts (new) + pricing/management/assistant/
quality suites + tsc. Results in final report.

## Expanded acceptance (2026-12-15)
### Photo audit
147 wired own-listing photos, 0 missing files, 0 MD5 duplicates,
room captions via PHOTO_ROOMS/ROOM_LABELS (alt refreshed staging).
Missing rooms (management upload requested, nothing downloaded):
entrance/exterior C5/C7/C8/C10/C12/C14; terrace C3/C9/C15.
Bathroom+kitchen complete all 17. No wrong-unit photo evidence;
shared exterior deduped earlier. Max 1440px, no 4K claim.
### Before/after
Before: C7 40m², C8 red kitchen, C13 65m² editorial claims;
C8/C10 bedrooms as fact; C11 balcony unqualified; C12/C14 floor null;
amenities missing C1/C5/C13/C16. After: removed/qualified above,
disputed rendering, floors aligned, attributed amenities added.
Screenshots: docs/source-reconciliation-screenshots/ (staging mobile
C7/C10; proxy timeouts documented if blank — curl 200 evidence used).
### À confirmer review
Kept where evidence conflicts (building 5, balcony term, beds,
bedrooms C8/C10/C12, surface C2). Removed/qualified only unsupported
claims. Customer copy strips internal «(à vérifier)» (format.tsx,
i18n) — no SOURCE-VERIFIED/OWNER labels guest-facing.
### NOT CHECKED (explicit)
Booking.com direct pages all 17 (inaccessible public search);
C2 Airbnb listing; bed types all; OTA cancellation all;
exact address/postal; C9 Booking identity; photo visual recheck
this pass (file/hash/caption audit only).
### Final 17-row status
| Unit | URLs (Airbnb / Booking hotel_id) | Verified | Conflicts | Missing | Corrections staging | Status |
|---|---|---|---|---|---|---|
| C1 | rooms/1030220269655303619 / 11110013 | specs/rating | parking,postal,check-in | bed types | amenities added | OWNER REVIEW |
| C2 | rooms/1047717781784594152 / 11236947 | — | identity,surface,parking | Airbnb NOT CHECKED | none | BLOCKED identity |
| C3 | rooms/821472724532405067 / 9592037 | specs/rating | AC,parking,postal | terrace photo | amenities withheld | OWNER REVIEW |
| C4 | rooms/871619374408040223 / 9918367 | specs/terrace/rating | parking,postal | bed types | none | OWNER REVIEW |
| C5 | rooms/1303694838290505055 / 13201492 | specs | parking,balcony,postal | entrance photo | amenities added | OWNER REVIEW |
| C6 | rooms/1261691898657848181 / 12903070 | specs/balcony existence | check-in,parking | surface,building | none (price unverified) | OWNER REVIEW |
| C7 | rooms/1581268771725546611 / NONE | specs | building | entrance,Booking | 40m² claim removed | OWNER REVIEW |
| C8 | rooms/1581251805480374149 / 15494163 | Airbnb specs | bedrooms,postal | entrance,surface | bedrooms à confirmer, red-kitchen removed | OWNER REVIEW |
| C9 | rooms/1589380787070976491 / 17251971 | Airbnb specs | Booking identity | terrace photo,surface | none | OWNER REVIEW |
| C10 | rooms/1589363304488283977 / 15650107 | Airbnb specs,700 mgmt | bedrooms,parking | entrance,surface,70m² uncorroborated | bedrooms à confirmer | OWNER REVIEW |
| C11 | rooms/1589385052289211556 / 15650866 | counts | postal | surface,sleeping layout | balcony qualified | OWNER REVIEW |
| C12 | rooms/1274098224862567787 / NONE | Airbnb specs | BR/beds | entrance,Booking | floor aligned | OWNER REVIEW |
| C13 | rooms/1260911509077691156 / 12898028 | specs/rating | check-in,rating,postal | surface | 65m² removed, amenities+floor added | OWNER REVIEW |
| C14 | rooms/1285649449462996365 / 13071981 | BR/bath/rating | beds,pets,parking | entrance,surface | floor aligned | OWNER REVIEW |
| C15 | rooms/1306692174033122560 / 13224464 | BR/bath/rating | beds,check-out,rating | terrace photo | none | OWNER REVIEW |
| C16 | rooms/1315921820051083140 / 13294618 | specs/beds/rating | parking,pets,check-in | surface | amenities+floor added | OWNER REVIEW |
| C17 | rooms/1313221951507494549 / 13272016 | specs/rating | parking,pets,check-in | bed types | none | OWNER REVIEW |
Staging only — wait owner approval before production.
