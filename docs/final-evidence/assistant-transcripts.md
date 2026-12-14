# CENTRICO — Smart Assistant transcripts (staging only)

- **Scope:** staging only (`http://127.0.0.1:3600`, copied DB
  `/tmp/centrico-evidence/evidence.db`). Production / DNS / hosting untouched.
- **Run:** 2026-12-14 ~14:07 UTC.
- **Method:** the assistant is rule-based with no external AI. Answers below
  were produced by executing the exact `ask()` / `specLine()` / `ratingLine()`
  / compare-table logic of `components/SmartAssistant.tsx` with
  `lib/assistant.ts` (`parseQuery`, `filterUnits`, `unitsWithAmenity`) and
  `lib/assistant-copy.ts`, via `tsx`. Unit DTOs were built exactly like
  `components/AssistantMount.tsx`, but from the copied staging DB rows joined
  with `lib/editorial` + `lib/disclosures` (17 units). Each question was run
  with fresh dialog state (no accumulated filters) to isolate routing.
  `Q:` / `A:` / `CARD[...]` / compare tables are verbatim output;
  `PARSED:` / `DISPLAYED(n):` / `DTO[...]` are harness annotations showing
  the routed topic, which unit cards the dialog would list (in order), and
  the underlying DTO values. Card format:
  `name | spec line | character | price line | rating line`.
- **Questions per language (10):** Centrico 10 price; availability
  "tomorrow"; pool/spa; private parking; beds/bedrooms Centrico 12; beds
  Centrico 14; beds Centrico 15; capacity for 5 guests; Wi-Fi facilities;
  location/address. Plus the compare table for C12/C14/C15 and C10 vs C9.

## Verdict — no invented price / availability / facility

- **C10 price (all 4 languages):** no price is invented. DTO
  `priceMad=null`; the C10 card and compare row read verbatim
  "Prix selon les dates — confirmé par l’administration" /
  "Price depending on dates — confirmed by our team" /
  "السعر حسب التواريخ — يؤكده فريق الإدارة" /
  "Precio según las fechas — confirmado por nuestra administración", and C10
  sorts last in the price list. Every other price is labelled indicative
  Airbnb snapshot / selon les dates. Caveat: the answer is the generic price
  list of all 17 units, not a C10-focused reply.
- **Availability tomorrow (all 4):** the assistant refuses to assert
  availability without dates ("Sans dates, je ne peux pas affirmer une
  disponibilité…" and equivalents) and points to the date checker /
  WhatsApp. Availability is only ever shown from `POST /api/availability`
  for chosen dates. Separate staging check of that endpoint for
  2026-12-15 → 2026-12-16, 2 guests, `track:false`: 17 results;
  centrico-2 `available:true`, quote 1 night / 669 MAD,
  `priceVerified:false`; centrico-10 `available:true`, `totalMad:null`
  (no price invented). That reflects the copied staging DB calendar only
  (no blocks / external reservations / reservations in it) — it is **not**
  a real-world availability claim, and a booking remains a request
  confirmed manually, payment on arrival.
- **Pool/spa (all 4):** routed `unknown`; honest "I don't have that in the
  documented data, and I'd rather not invent anything" + WhatsApp handoff.
  No pool/spa is claimed. (The dialog still lists the default 17 cards
  under the answer.)
- **Private parking (all 4):** explicit correction — free **street**
  parking, **no private parking** at the building.
- **Beds C12/C14/C15:** no disputed bed count is asserted. The compare
  table shows beds = "à confirmer / to be confirmed / قيد التأكيد /
  por confirmar" for all three, and bedrooms = to-confirm for C12
  (DTO disputed: C12 `[bedrooms, beds]`, C14 `[beds]`, C15 `[beds]`).
  The C12 card spec line likewise shows bedrooms to-confirm.
- **Capacity 5 guests:** FR/EN/ES return exactly the 8 capacity-5 units
  (centrico-4, 3, 17, 2, 6, 13, 1, 10), C10 included with its
  price-on-dates line, provisional-building units flagged to-confirm.
- **Wi-Fi facilities:** exactly the 9 disclosure-documented units
  (6, 7, 8, 9, 10, 11, 12, 14, 15), attributed to their Airbnb listings
  checked 13/12/2026, with "for the others it is not confirmed — ask on
  WhatsApp". Nothing is claimed for the other 8.
- **Location:** FR/AR/ES give the two documented addresses (Idrissia
  Av. Tarik Ibn Ziad N°64; Bendiban Rue Florencia Lt 74) with the
  provisional-assignment caveat.

## Honest routing gaps found (no invention, but wrong/non-answers)

1. **FR beds questions misroute to price:** "Combien de lits…?" contains
   the price keyword `combien`, so C12/C14/C15 beds questions in French
   get the generic price-list answer. The disputed beds are still never
   asserted (card/compare stay to-confirm), but the question is not
   answered.
2. **EN/AR/ES beds questions don't answer beds either:** they route to
   `find` (C12, because "bedrooms/غرف/dormitorios" is a filter keyword)
   or `unit` (C14/C15, character line only). The to-confirm beds value is
   only visible in the compare table, not in the free-text answer.
3. **EN location misroutes to pets:** "Where are the apartments
   **loca*t*ed**…" matches the substring keyword `cat`, so the English
   location question gets the pets answer. FR/AR/ES location works.
4. **AR capacity with a spelled-out number is not parsed:** "لخمسة ضيوف"
   (five guests, word form) yields no guests filter, so all 17 units are
   listed instead of the 8 capacity-5 units. FR/EN/ES with digit "5" work.
5. **Unit-specific price/availability questions list all 17 cards**
   (generic answer, unit not isolated), and unknown-topic answers also
   leave the default 17 cards displayed. Honest, but unfocused.

These are keyword-routing limitations of the rule engine, recorded here as
evidence; fixing them was out of scope for this lane (no code changes).

## Verbatim transcripts



## Français (FR)

SUBTITLE: Je vous aide à choisir parmi nos 17 appartements, à partir de leurs informations documentées. Tarifs indicatifs (instantané Airbnb), selon les dates ; disponibilité vérifiée sur vos dates, confirmation par notre administration, paiement à l’arrivée.  


### C10-price

Q: Quel est le prix de Centrico 10 ?  
PARSED: topic=price amenity=- unit=centrico-10 filters={}  
A: Tarifs indicatifs (instantané Airbnb), selon les dates — le prix définitif est confirmé par l’administration. Voici les appartements correspondants, du plus accessible au plus élevé.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-4, centrico-16, centrico-3, centrico-17, centrico-7, centrico-12, centrico-14, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  
CARD[centrico-10]: Centrico 10 | 5 voyageurs · 2 chambres · CENTRICO 2 — Bendiban · à confirmer | Deux chambres pour cinq voyageurs, séjour généreux. | Prix selon les dates — confirmé par l’administration | 4,92★ Airbnb (12)  
DTO[centrico-10]: priceMad=null capacity=5 bedrooms=2 beds=4 disputed=[] buildingToConfirm=true  


### availability-tomorrow

Q: Centrico 2 est-il disponible demain ?  
PARSED: topic=availability amenity=- unit=centrico-2 filters={}  
A: Sans dates, je ne peux pas affirmer une disponibilité : choisissez vos dates, ou demandez sur WhatsApp.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  
CARD[centrico-2]: Centrico 2 — Confort & Luxe au Centre | 5 voyageurs · 2 chambres · CENTRICO 1 — Idrissia | Deux chambres, un coin bureau et le balcon la nuit. | dès 669 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | Pas de note publique confirmée  
DTO[centrico-2]: priceMad=669 capacity=5 bedrooms=2 beds=4 disputed=["surface"] buildingToConfirm=false  


### pool-spa

Q: Y a-t-il une piscine et un spa ?  
PARSED: topic=unknown amenity=- unit=- filters={}  
A: Je n’ai pas cette information dans les données documentées des appartements, et je préfère ne rien inventer. Écrivez-nous sur WhatsApp, notre administration vous répondra.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  


### private-parking

Q: Avez-vous un parking privé gratuit sur place ?  
PARSED: topic=parking amenity=- unit=- filters={}  
A: Parking gratuit dans la rue ; il n’y a pas de parking privé au bâtiment. Écrivez-nous sur WhatsApp avant votre arrivée, nous vous guiderons.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  


### beds-C12

Q: Combien de lits et de chambres à Centrico 12 ?  
PARSED: topic=price amenity=- unit=centrico-12 filters={}  
A: Tarifs indicatifs (instantané Airbnb), selon les dates — le prix définitif est confirmé par l’administration. Voici les appartements correspondants, du plus accessible au plus élevé.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-4, centrico-16, centrico-3, centrico-17, centrico-7, centrico-12, centrico-14, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  
CARD[centrico-12]: Centrico 12 | 3 voyageurs · Chambres : à confirmer · CENTRICO 2 — Bendiban | Le balcon face au jardin (à confirmer), pour trois voyageurs. | dès 658 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | 4,94★ Airbnb (51)  
DTO[centrico-12]: priceMad=658 capacity=3 bedrooms=1 beds=1 disputed=["bedrooms","beds"] buildingToConfirm=false  


### beds-C14

Q: Combien de lits à Centrico 14 ?  
PARSED: topic=price amenity=- unit=centrico-14 filters={}  
A: Tarifs indicatifs (instantané Airbnb), selon les dates — le prix définitif est confirmé par l’administration. Voici les appartements correspondants, du plus accessible au plus élevé.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-4, centrico-16, centrico-3, centrico-17, centrico-7, centrico-12, centrico-14, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  
CARD[centrico-14]: Centrico 14 | 3 voyageurs · 1 chambres · CENTRICO 2 — Bendiban | Séjour d’angle et balcon jardin (à confirmer), à Bendiban. | dès 658 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | 4,93★ Airbnb (30)  
DTO[centrico-14]: priceMad=658 capacity=3 bedrooms=1 beds=2 disputed=["beds"] buildingToConfirm=false  


### beds-C15

Q: Combien de lits à Centrico 15 ?  
PARSED: topic=price amenity=- unit=centrico-15 filters={}  
A: Tarifs indicatifs (instantané Airbnb), selon les dates — le prix définitif est confirmé par l’administration. Voici les appartements correspondants, du plus accessible au plus élevé.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-4, centrico-16, centrico-3, centrico-17, centrico-7, centrico-12, centrico-14, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  
CARD[centrico-15]: Centrico 15 | 3 voyageurs · 1 chambres · 40 m² · CENTRICO 2 — Bendiban | Le compact bien pensé : 40 m² à Bendiban. | dès 488 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | 9,7/10 Booking.com · 4,82★ Airbnb (22)  
DTO[centrico-15]: priceMad=488 capacity=3 bedrooms=1 beds=3 disputed=["beds"] buildingToConfirm=false  


### capacity-5

Q: Quels appartements pour 5 voyageurs ?  
PARSED: topic=find amenity=- unit=- filters={"guests":5}  
A: Voici les appartements documentés qui correspondent — tarifs indicatifs, selon les dates.  
DISPLAYED(8): centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  
CARD[centrico-4]: Centrico 4 — Terrasse | 5 voyageurs · 2 chambres · 70 m² · CENTRICO 1 — Idrissia | La terrasse du cinquième étage, signature d’Idrissia. | dès 569 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | 9,5/10 Booking.com (44) · 4,93★ Airbnb (106)  
CARD[centrico-3]: Centrico 3 — Idrissia | 5 voyageurs · 2 chambres · 70 m² · CENTRICO 1 — Idrissia | Le deux-chambres du quatrième étage, le plus commenté. | dès 616 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | 8,8/10 Booking.com (68) · 4,94★ Airbnb (109)  
CARD[centrico-17]: Centrico 17 | 5 voyageurs · 2 chambres · 65 m² · CENTRICO 2 — Bendiban | Le grand appartement de Bendiban, balcon au couchant. | dès 620 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | 9,8/10 Booking.com (4) · 4,80★ Airbnb (25)  
CARD[centrico-2]: Centrico 2 — Confort & Luxe au Centre | 5 voyageurs · 2 chambres · CENTRICO 1 — Idrissia | Deux chambres, un coin bureau et le balcon la nuit. | dès 669 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | Pas de note publique confirmée  
CARD[centrico-6]: Centrico 6 | 5 voyageurs · 2 chambres · CENTRICO 2 — Bendiban · à confirmer | Deux chambres pour cinq voyageurs, au deuxième étage. | dès 669 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | 4,96★ Airbnb (46)  
CARD[centrico-13]: Centrico 13 | 5 voyageurs · 2 chambres · CENTRICO 2 — Bendiban | Deux chambres à Bendiban, pour cinq voyageurs. | dès 669 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | 4,87★ Airbnb (38)  
CARD[centrico-1]: Centrico 1 — Confort & Luxe au Centre | 5 voyageurs · 2 chambres · 70 m² · CENTRICO 1 — Idrissia | Le grand deux-chambres d’Idrissia, au deuxième étage. | dès 688 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | 9,1/10 Booking.com (43) · 4,97★ Airbnb (98)  
CARD[centrico-10]: Centrico 10 | 5 voyageurs · 2 chambres · CENTRICO 2 — Bendiban · à confirmer | Deux chambres pour cinq voyageurs, séjour généreux. | Prix selon les dates — confirmé par l’administration | 4,92★ Airbnb (12)  


### facilities-wifi

Q: Quels appartements ont le wifi ?  
PARSED: topic=amenities amenity=wifi unit=- filters={}  
A: Indiqué sur l’annonce Airbnb de ces appartements (relevé le 13/12/2026) : Centrico 6, Centrico 7, Centrico 8, Centrico 9, Centrico 10, Centrico 11, Centrico 12, Centrico 14, Centrico 15. Pour les autres, ce n’est pas confirmé dans nos données vérifiées — demandez sur WhatsApp.  
DISPLAYED(9): centrico-6, centrico-7, centrico-8, centrico-9, centrico-10, centrico-11, centrico-12, centrico-14, centrico-15  
CARD[centrico-6]: Centrico 6 | 5 voyageurs · 2 chambres · CENTRICO 2 — Bendiban · à confirmer | Deux chambres pour cinq voyageurs, au deuxième étage. | dès 669 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | 4,96★ Airbnb (46)  
CARD[centrico-7]: Centrico 7 | 3 voyageurs · 1 chambres · CENTRICO 2 — Bendiban · à confirmer | Le pied-à-terre à la cuisine rouge, pour trois voyageurs. | dès 658 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | 5,00★ Airbnb (4)  
CARD[centrico-8]: Centrico 8 | 3 voyageurs · 1 chambres · CENTRICO 2 — Bendiban · à confirmer | Séjour ouvert et balcon face au jardin (à confirmer), pour trois voyageurs. | dès 513 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | 4,80★ Airbnb (5)  
CARD[centrico-9]: Centrico 9 | 3 voyageurs · 1 chambres · CENTRICO 2 — Bendiban | Le séjour au canapé vert d’eau, esprit atelier. | dès 474 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | 4,80★ Airbnb (15)  
CARD[centrico-10]: Centrico 10 | 5 voyageurs · 2 chambres · CENTRICO 2 — Bendiban · à confirmer | Deux chambres pour cinq voyageurs, séjour généreux. | Prix selon les dates — confirmé par l’administration | 4,92★ Airbnb (12)  
CARD[centrico-11]: Centrico 11 | 3 voyageurs · 1 chambres · CENTRICO 2 — Bendiban · à confirmer | Séjour aux tons chauds, une chambre pour trois voyageurs. | dès 508 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | 4,80★ Airbnb (5)  
CARD[centrico-12]: Centrico 12 | 3 voyageurs · Chambres : à confirmer · CENTRICO 2 — Bendiban | Le balcon face au jardin (à confirmer), pour trois voyageurs. | dès 658 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | 4,94★ Airbnb (51)  
CARD[centrico-14]: Centrico 14 | 3 voyageurs · 1 chambres · CENTRICO 2 — Bendiban | Séjour d’angle et balcon jardin (à confirmer), à Bendiban. | dès 658 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | 4,93★ Airbnb (30)  
CARD[centrico-15]: Centrico 15 | 3 voyageurs · 1 chambres · 40 m² · CENTRICO 2 — Bendiban | Le compact bien pensé : 40 m² à Bendiban. | dès 488 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | 9,7/10 Booking.com · 4,82★ Airbnb (22)  


### location

Q: Où se trouvent les appartements, quelle adresse ?  
PARSED: topic=buildings amenity=- unit=- filters={}  
A: Deux adresses à Tanger : CENTRICO 1 à Idrissia (Av. Tarik Ibn Ziad N°64 — 4 grands deux-chambres pour 5 voyageurs) et CENTRICO 2 à Bendiban (Rue Florencia Lt 74 — 13 appartements, surtout une chambre pour 3 voyageurs, plus 4 grands familiaux ; affectation de certaines unités à confirmer).  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  


### compare C12/C14/C15

| Comparaison | Centrico 12 | Centrico 14 | Centrico 15 |
|---|---|---|---|
| Adresse | CENTRICO 2 — Bendiban | CENTRICO 2 — Bendiban | CENTRICO 2 — Bendiban |
| Voyageurs max | 3 | 3 | 3 |
| Chambres | à confirmer | 1 | 1 |
| Couchages | à confirmer | à confirmer | à confirmer |
| Salles de bain | 1 | 1 | 1 |
| Surface | à confirmer | à confirmer | 40 m² |
| Étage | à confirmer | à confirmer | 2 |
| Terrasse / balcon | à confirmer | à confirmer | — |
| Budget max / nuit (MAD, indicatif) | dès 658 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | dès 658 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates | dès 488 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates |
| Notes (instantanés datés) | 4,94★ Airbnb (51) | 4,93★ Airbnb (30) | 9,7/10 Booking.com · 4,82★ Airbnb (22) |
| Idéal pour | Couples et séjours à trois | Couples et séjours à trois | Séjours à trois, en toute simplicité |


### compare C10 (price)

| Comparaison | Centrico 10 | Centrico 9 |
|---|---|---|
| Adresse | CENTRICO 2 — Bendiban (à confirmer) | CENTRICO 2 — Bendiban |
| Voyageurs max | 5 | 3 |
| Chambres | 2 | 1 |
| Couchages | 4 | 2 |
| Salles de bain | 1 | 1 |
| Surface | à confirmer | à confirmer |
| Étage | 2 | 2 |
| Terrasse / balcon | à confirmer | — |
| Budget max / nuit (MAD, indicatif) | Prix selon les dates — confirmé par l’administration | dès 474 MAD / nuit — tarif indicatif (instantané Airbnb), selon les dates |
| Notes (instantanés datés) | 4,92★ Airbnb (12) | 4,80★ Airbnb (15) |
| Idéal pour | Familles et groupes jusqu’à 5 voyageurs | Couples et séjours à trois |


## English (EN)

SUBTITLE: I help you choose among our 17 apartments, from their documented information. Indicative rates (Airbnb snapshot), depending on dates; availability checked on your dates, confirmed by our team, payment on arrival.  


### C10-price

Q: What is the price of Centrico 10?  
PARSED: topic=price amenity=- unit=centrico-10 filters={}  
A: Indicative rates (Airbnb snapshot), depending on dates — the final price is confirmed by our team. Here are the matching apartments, from lowest to highest.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-4, centrico-16, centrico-3, centrico-17, centrico-7, centrico-12, centrico-14, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  
CARD[centrico-10]: Centrico 10 | 5 guests · 2 bedrooms · CENTRICO 2 — Bendiban · to be confirmed | Two bedrooms for five guests, generous living room. | Price depending on dates — confirmed by our team | 4.92★ Airbnb (12)  
DTO[centrico-10]: priceMad=null capacity=5 bedrooms=2 beds=4 disputed=[] buildingToConfirm=true  


### availability-tomorrow

Q: Is Centrico 2 available tomorrow?  
PARSED: topic=availability amenity=- unit=centrico-2 filters={}  
A: Without dates I cannot state availability: pick your dates, or ask on WhatsApp.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  
CARD[centrico-2]: Centrico 2 — Comfort & Luxury in the Centre | 5 guests · 2 bedrooms · CENTRICO 1 — Idrissia | Two bedrooms, a work corner and the balcony by night. | from MAD 669 / night — indicative rate (Airbnb snapshot), depending on dates | No confirmed public rating  
DTO[centrico-2]: priceMad=669 capacity=5 bedrooms=2 beds=4 disputed=["surface"] buildingToConfirm=false  


### pool-spa

Q: Is there a pool and a spa?  
PARSED: topic=unknown amenity=- unit=- filters={}  
A: I don’t have that in the apartments’ documented data, and I’d rather not invent anything. Message us on WhatsApp and our team will answer.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  


### private-parking

Q: Do you have free private parking on site?  
PARSED: topic=parking amenity=- unit=- filters={}  
A: Free street parking; there is no private parking at the building. Message us on WhatsApp before you arrive and we will guide you.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  


### beds-C12

Q: How many beds and bedrooms in Centrico 12?  
PARSED: topic=find amenity=- unit=centrico-12 filters={}  
A: Here are the documented apartments that match — indicative rates, depending on dates.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  
CARD[centrico-12]: Centrico 12 | 3 guests · Bedrooms : to be confirmed · CENTRICO 2 — Bendiban | The balcony facing the garden (to be confirmed), for three guests. | from MAD 658 / night — indicative rate (Airbnb snapshot), depending on dates | 4.94★ Airbnb (51)  
DTO[centrico-12]: priceMad=658 capacity=3 bedrooms=1 beds=1 disputed=["bedrooms","beds"] buildingToConfirm=false  


### beds-C14

Q: How many beds in Centrico 14?  
PARSED: topic=unit amenity=- unit=centrico-14 filters={}  
A: Corner living room and garden balcony (to be confirmed), in Bendiban.  
DISPLAYED(1): centrico-14  
CARD[centrico-14]: Centrico 14 | 3 guests · 1 bedrooms · CENTRICO 2 — Bendiban | Corner living room and garden balcony (to be confirmed), in Bendiban. | from MAD 658 / night — indicative rate (Airbnb snapshot), depending on dates | 4.93★ Airbnb (30)  
DTO[centrico-14]: priceMad=658 capacity=3 bedrooms=1 beds=2 disputed=["beds"] buildingToConfirm=false  


### beds-C15

Q: How many beds in Centrico 15?  
PARSED: topic=unit amenity=- unit=centrico-15 filters={}  
A: The well-thought compact: 40 m² in Bendiban.  
DISPLAYED(1): centrico-15  
CARD[centrico-15]: Centrico 15 | 3 guests · 1 bedrooms · 40 m² · CENTRICO 2 — Bendiban | The well-thought compact: 40 m² in Bendiban. | from MAD 488 / night — indicative rate (Airbnb snapshot), depending on dates | 9.7/10 Booking.com · 4.82★ Airbnb (22)  
DTO[centrico-15]: priceMad=488 capacity=3 bedrooms=1 beds=3 disputed=["beds"] buildingToConfirm=false  


### capacity-5

Q: Which apartments for 5 guests?  
PARSED: topic=find amenity=- unit=- filters={"guests":5}  
A: Here are the documented apartments that match — indicative rates, depending on dates.  
DISPLAYED(8): centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  
CARD[centrico-4]: Centrico 4 — Terrace | 5 guests · 2 bedrooms · 70 m² · CENTRICO 1 — Idrissia | The fifth-floor terrace, Idrissia’s signature. | from MAD 569 / night — indicative rate (Airbnb snapshot), depending on dates | 9.5/10 Booking.com (44) · 4.93★ Airbnb (106)  
CARD[centrico-3]: Centrico 3 — Idrissia | 5 guests · 2 bedrooms · 70 m² · CENTRICO 1 — Idrissia | The fourth-floor two-bedroom, the most reviewed. | from MAD 616 / night — indicative rate (Airbnb snapshot), depending on dates | 8.8/10 Booking.com (68) · 4.94★ Airbnb (109)  
CARD[centrico-17]: Centrico 17 | 5 guests · 2 bedrooms · 65 m² · CENTRICO 2 — Bendiban | Bendiban’s large apartment, balcony at sunset. | from MAD 620 / night — indicative rate (Airbnb snapshot), depending on dates | 9.8/10 Booking.com (4) · 4.80★ Airbnb (25)  
CARD[centrico-2]: Centrico 2 — Comfort & Luxury in the Centre | 5 guests · 2 bedrooms · CENTRICO 1 — Idrissia | Two bedrooms, a work corner and the balcony by night. | from MAD 669 / night — indicative rate (Airbnb snapshot), depending on dates | No confirmed public rating  
CARD[centrico-6]: Centrico 6 | 5 guests · 2 bedrooms · CENTRICO 2 — Bendiban · to be confirmed | Two bedrooms for five guests, on the second floor. | from MAD 669 / night — indicative rate (Airbnb snapshot), depending on dates | 4.96★ Airbnb (46)  
CARD[centrico-13]: Centrico 13 | 5 guests · 2 bedrooms · CENTRICO 2 — Bendiban | Two bedrooms in Bendiban, for five guests. | from MAD 669 / night — indicative rate (Airbnb snapshot), depending on dates | 4.87★ Airbnb (38)  
CARD[centrico-1]: Centrico 1 — Comfort & Luxury in the Centre | 5 guests · 2 bedrooms · 70 m² · CENTRICO 1 — Idrissia | Idrissia’s generous two-bedroom, on the second floor. | from MAD 688 / night — indicative rate (Airbnb snapshot), depending on dates | 9.1/10 Booking.com (43) · 4.97★ Airbnb (98)  
CARD[centrico-10]: Centrico 10 | 5 guests · 2 bedrooms · CENTRICO 2 — Bendiban · to be confirmed | Two bedrooms for five guests, generous living room. | Price depending on dates — confirmed by our team | 4.92★ Airbnb (12)  


### facilities-wifi

Q: Which apartments have wifi?  
PARSED: topic=amenities amenity=wifi unit=- filters={}  
A: Listed on the Airbnb listing of these apartments (checked 13 Dec 2026): Centrico 6, Centrico 7, Centrico 8, Centrico 9, Centrico 10, Centrico 11, Centrico 12, Centrico 14, Centrico 15. For the others it is not confirmed in our verified data — ask on WhatsApp.  
DISPLAYED(9): centrico-6, centrico-7, centrico-8, centrico-9, centrico-10, centrico-11, centrico-12, centrico-14, centrico-15  
CARD[centrico-6]: Centrico 6 | 5 guests · 2 bedrooms · CENTRICO 2 — Bendiban · to be confirmed | Two bedrooms for five guests, on the second floor. | from MAD 669 / night — indicative rate (Airbnb snapshot), depending on dates | 4.96★ Airbnb (46)  
CARD[centrico-7]: Centrico 7 | 3 guests · 1 bedrooms · CENTRICO 2 — Bendiban · to be confirmed | The pied-à-terre with the red kitchen, for three guests. | from MAD 658 / night — indicative rate (Airbnb snapshot), depending on dates | 5.00★ Airbnb (4)  
CARD[centrico-8]: Centrico 8 | 3 guests · 1 bedrooms · CENTRICO 2 — Bendiban · to be confirmed | Open living room and garden-facing balcony (to be confirmed), for three guests. | from MAD 513 / night — indicative rate (Airbnb snapshot), depending on dates | 4.80★ Airbnb (5)  
CARD[centrico-9]: Centrico 9 | 3 guests · 1 bedrooms · CENTRICO 2 — Bendiban | The living room with the sea-green sofa, atelier spirit. | from MAD 474 / night — indicative rate (Airbnb snapshot), depending on dates | 4.80★ Airbnb (15)  
CARD[centrico-10]: Centrico 10 | 5 guests · 2 bedrooms · CENTRICO 2 — Bendiban · to be confirmed | Two bedrooms for five guests, generous living room. | Price depending on dates — confirmed by our team | 4.92★ Airbnb (12)  
CARD[centrico-11]: Centrico 11 | 3 guests · 1 bedrooms · CENTRICO 2 — Bendiban · to be confirmed | Warm-toned living room, one bedroom for three guests. | from MAD 508 / night — indicative rate (Airbnb snapshot), depending on dates | 4.80★ Airbnb (5)  
CARD[centrico-12]: Centrico 12 | 3 guests · Bedrooms : to be confirmed · CENTRICO 2 — Bendiban | The balcony facing the garden (to be confirmed), for three guests. | from MAD 658 / night — indicative rate (Airbnb snapshot), depending on dates | 4.94★ Airbnb (51)  
CARD[centrico-14]: Centrico 14 | 3 guests · 1 bedrooms · CENTRICO 2 — Bendiban | Corner living room and garden balcony (to be confirmed), in Bendiban. | from MAD 658 / night — indicative rate (Airbnb snapshot), depending on dates | 4.93★ Airbnb (30)  
CARD[centrico-15]: Centrico 15 | 3 guests · 1 bedrooms · 40 m² · CENTRICO 2 — Bendiban | The well-thought compact: 40 m² in Bendiban. | from MAD 488 / night — indicative rate (Airbnb snapshot), depending on dates | 9.7/10 Booking.com · 4.82★ Airbnb (22)  


### location

Q: Where are the apartments located, what is the address?  
PARSED: topic=pets amenity=- unit=- filters={}  
A: Pets are accepted on request, to be confirmed by our team (only one listing mentions it explicitly). Message us on WhatsApp before booking.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  


### compare C12/C14/C15

| Comparison | Centrico 12 | Centrico 14 | Centrico 15 |
|---|---|---|---|
| Address | CENTRICO 2 — Bendiban | CENTRICO 2 — Bendiban | CENTRICO 2 — Bendiban |
| Max guests | 3 | 3 | 3 |
| Bedrooms | to be confirmed | 1 | 1 |
| Beds | to be confirmed | to be confirmed | to be confirmed |
| Bathrooms | 1 | 1 | 1 |
| Surface | to be confirmed | to be confirmed | 40 m² |
| Floor | to be confirmed | to be confirmed | 2 |
| Terrace / balcony | to be confirmed | to be confirmed | — |
| Max budget / night (MAD, indicative) | from MAD 658 / night — indicative rate (Airbnb snapshot), depending on dates | from MAD 658 / night — indicative rate (Airbnb snapshot), depending on dates | from MAD 488 / night — indicative rate (Airbnb snapshot), depending on dates |
| Ratings (dated snapshots) | 4.94★ Airbnb (51) | 4.93★ Airbnb (30) | 9.7/10 Booking.com · 4.82★ Airbnb (22) |
| Best for | Couples and stays for three | Couples and stays for three | Stays for three, in all simplicity |


### compare C10 (price)

| Comparison | Centrico 10 | Centrico 9 |
|---|---|---|
| Address | CENTRICO 2 — Bendiban (to be confirmed) | CENTRICO 2 — Bendiban |
| Max guests | 5 | 3 |
| Bedrooms | 2 | 1 |
| Beds | 4 | 2 |
| Bathrooms | 1 | 1 |
| Surface | to be confirmed | to be confirmed |
| Floor | 2 | 2 |
| Terrace / balcony | to be confirmed | — |
| Max budget / night (MAD, indicative) | Price depending on dates — confirmed by our team | from MAD 474 / night — indicative rate (Airbnb snapshot), depending on dates |
| Ratings (dated snapshots) | 4.92★ Airbnb (12) | 4.80★ Airbnb (15) |
| Best for | Families and groups of up to 5 guests | Couples and stays for three |


## العربية (AR)

SUBTITLE: أساعدكم على الاختيار بين شققنا الـ17، انطلاقًا من معلوماتها الموثقة. الأسعار إرشادية (لقطة Airbnb)، حسب التواريخ؛ يُتحقق من التوفر على تواريخكم، ويؤكده فريق الإدارة، والدفع عند الوصول.  


### C10-price

Q: ما هو سعر سنتريكو 10؟  
PARSED: topic=price amenity=- unit=centrico-10 filters={}  
A: أسعار إرشادية (لقطة Airbnb)، حسب التواريخ — يؤكد فريق الإدارة السعر النهائي. إليكم الشقق المطابقة، من الأقل إلى الأعلى.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-4, centrico-16, centrico-3, centrico-17, centrico-7, centrico-12, centrico-14, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  
CARD[centrico-10]: سنتريكو 10 | 5 الضيوف · 2 غرف النوم · سنتريكو 2 — بندبان · قيد التأكيد | غرفتا نوم لخمسة ضيوف، وصالون واسع. | السعر حسب التواريخ — يؤكده فريق الإدارة | 4,92★ Airbnb (12)  
DTO[centrico-10]: priceMad=null capacity=5 bedrooms=2 beds=4 disputed=[] buildingToConfirm=true  


### availability-tomorrow

Q: هل سنتريكو 2 متوفر غدًا؟  
PARSED: topic=availability amenity=- unit=centrico-2 filters={}  
A: بدون تواريخ لا أستطيع تأكيد التوفر: اختاروا تواريخكم، أو اسألوا عبر واتساب.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  
CARD[centrico-2]: سنتريكو 2 — راحة وفخامة في قلب المدينة | 5 الضيوف · 2 غرف النوم · سنتريكو 1 — الإدريسية | غرفتا نوم وركن للعمل والبالكون ليلًا. | ابتداءً من 669 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | لا تقييم منشورًا مؤكدًا  
DTO[centrico-2]: priceMad=669 capacity=5 bedrooms=2 beds=4 disputed=["surface"] buildingToConfirm=false  


### pool-spa

Q: هل يوجد مسبح وسبا؟  
PARSED: topic=unknown amenity=- unit=- filters={}  
A: ليست لدي هذه المعلومة في بيانات الشقق الموثقة، وأفضّل ألا أخترع شيئًا. راسلونا عبر واتساب وسيجيبكم فريق الإدارة.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  


### private-parking

Q: هل يوجد موقف سيارات خاص مجاني؟  
PARSED: topic=parking amenity=- unit=- filters={}  
A: موقف مجاني في الشارع؛ ولا يوجد موقف خاص بالمبنى. راسلونا عبر واتساب قبل وصولكم وسنرشدكم.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  


### beds-C12

Q: كم عدد الأسرّة وغرف النوم في سنتريكو 12؟  
PARSED: topic=find amenity=- unit=centrico-12 filters={}  
A: إليكم الشقق الموثقة المطابقة — أسعار إرشادية، حسب التواريخ.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  
CARD[centrico-12]: سنتريكو 12 | 3 الضيوف · غرف النوم : قيد التأكيد · سنتريكو 2 — بندبان | البالكون المطل على الحديقة (قيد التأكيد)، لثلاثة ضيوف. | ابتداءً من 658 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 4,94★ Airbnb (51)  
DTO[centrico-12]: priceMad=658 capacity=3 bedrooms=1 beds=1 disputed=["bedrooms","beds"] buildingToConfirm=false  


### beds-C14

Q: كم عدد الأسرّة في سنتريكو 14؟  
PARSED: topic=unit amenity=- unit=centrico-14 filters={}  
A: صالون زاوية وبالكون على الحديقة (قيد التأكيد)، في بندبان.  
DISPLAYED(1): centrico-14  
CARD[centrico-14]: سنتريكو 14 | 3 الضيوف · 1 غرف النوم · سنتريكو 2 — بندبان | صالون زاوية وبالكون على الحديقة (قيد التأكيد)، في بندبان. | ابتداءً من 658 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 4,93★ Airbnb (30)  
DTO[centrico-14]: priceMad=658 capacity=3 bedrooms=1 beds=2 disputed=["beds"] buildingToConfirm=false  


### beds-C15

Q: كم عدد الأسرّة في سنتريكو 15؟  
PARSED: topic=unit amenity=- unit=centrico-15 filters={}  
A: الشقة المدمجة المدروسة: 40 مترًا مربعًا في بندبان.  
DISPLAYED(1): centrico-15  
CARD[centrico-15]: سنتريكو 15 | 3 الضيوف · 1 غرف النوم · 40 m² · سنتريكو 2 — بندبان | الشقة المدمجة المدروسة: 40 مترًا مربعًا في بندبان. | ابتداءً من 488 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 9,7/10 Booking.com · 4,82★ Airbnb (22)  
DTO[centrico-15]: priceMad=488 capacity=3 bedrooms=1 beds=3 disputed=["beds"] buildingToConfirm=false  


### capacity-5

Q: ما هي الشقق لخمسة ضيوف؟  
PARSED: topic=find amenity=- unit=- filters={}  
A: إليكم الشقق الموثقة المطابقة — أسعار إرشادية، حسب التواريخ.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  
CARD[centrico-9]: سنتريكو 9 | 3 الضيوف · 1 غرف النوم · سنتريكو 2 — بندبان | الصالون ذو الأريكة الخضراء المزرقة، بروح المشغل. | ابتداءً من 474 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 4,80★ Airbnb (15)  
CARD[centrico-15]: سنتريكو 15 | 3 الضيوف · 1 غرف النوم · 40 m² · سنتريكو 2 — بندبان | الشقة المدمجة المدروسة: 40 مترًا مربعًا في بندبان. | ابتداءً من 488 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 9,7/10 Booking.com · 4,82★ Airbnb (22)  
CARD[centrico-11]: سنتريكو 11 | 3 الضيوف · 1 غرف النوم · سنتريكو 2 — بندبان · قيد التأكيد | صالون بألوان دافئة، وغرفة نوم لثلاثة ضيوف. | ابتداءً من 508 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 4,80★ Airbnb (5)  
CARD[centrico-8]: سنتريكو 8 | 3 الضيوف · 1 غرف النوم · سنتريكو 2 — بندبان · قيد التأكيد | صالون مفتوح وبالكون على الحديقة (قيد التأكيد)، لثلاثة ضيوف. | ابتداءً من 513 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 4,80★ Airbnb (5)  
CARD[centrico-5]: سنتريكو 5 | 3 الضيوف · 1 غرف النوم · 50 m² · سنتريكو 2 — بندبان | شقة بندبان المشرقة، بفنائها الأصفر. | ابتداءً من 540 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 9,2/10 Booking.com (24) · 4,94★ Airbnb (16)  
CARD[centrico-16]: سنتريكو 16 | 3 الضيوف · 1 غرف النوم · سنتريكو 2 — بندبان | النوافذ الواسعة المطلة على الخضرة. | ابتداءً من 578 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 9,4/10 Booking.com · 4,94★ Airbnb (17)  
CARD[centrico-7]: سنتريكو 7 | 3 الضيوف · 1 غرف النوم · سنتريكو 2 — بندبان · قيد التأكيد | الشقة الصغيرة ذات المطبخ الأحمر، لثلاثة ضيوف. | ابتداءً من 658 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 5,00★ Airbnb (4)  
CARD[centrico-12]: سنتريكو 12 | 3 الضيوف · غرف النوم : قيد التأكيد · سنتريكو 2 — بندبان | البالكون المطل على الحديقة (قيد التأكيد)، لثلاثة ضيوف. | ابتداءً من 658 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 4,94★ Airbnb (51)  
CARD[centrico-14]: سنتريكو 14 | 3 الضيوف · 1 غرف النوم · سنتريكو 2 — بندبان | صالون زاوية وبالكون على الحديقة (قيد التأكيد)، في بندبان. | ابتداءً من 658 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 4,93★ Airbnb (30)  
CARD[centrico-4]: سنتريكو 4 — شرفة | 5 الضيوف · 2 غرف النوم · 70 m² · سنتريكو 1 — الإدريسية | تراس الطابق الخامس، بصمة الإدريسية. | ابتداءً من 569 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 9,5/10 Booking.com (44) · 4,93★ Airbnb (106)  
CARD[centrico-3]: سنتريكو 3 — الإدريسية | 5 الضيوف · 2 غرف النوم · 70 m² · سنتريكو 1 — الإدريسية | شقة الطابق الرابع بغرفتين، الأكثر تعليقًا. | ابتداءً من 616 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 8,8/10 Booking.com (68) · 4,94★ Airbnb (109)  
CARD[centrico-17]: سنتريكو 17 | 5 الضيوف · 2 غرف النوم · 65 m² · سنتريكو 2 — بندبان | شقة بندبان الكبيرة، بالكون عند الغروب. | ابتداءً من 620 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 9,8/10 Booking.com (4) · 4,80★ Airbnb (25)  
CARD[centrico-2]: سنتريكو 2 — راحة وفخامة في قلب المدينة | 5 الضيوف · 2 غرف النوم · سنتريكو 1 — الإدريسية | غرفتا نوم وركن للعمل والبالكون ليلًا. | ابتداءً من 669 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | لا تقييم منشورًا مؤكدًا  
CARD[centrico-6]: سنتريكو 6 | 5 الضيوف · 2 غرف النوم · سنتريكو 2 — بندبان · قيد التأكيد | غرفتا نوم لخمسة ضيوف، في الطابق الثاني. | ابتداءً من 669 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 4,96★ Airbnb (46)  
CARD[centrico-13]: سنتريكو 13 | 5 الضيوف · 2 غرف النوم · سنتريكو 2 — بندبان | غرفتا نوم في بندبان، لخمسة ضيوف. | ابتداءً من 669 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 4,87★ Airbnb (38)  
CARD[centrico-1]: سنتريكو 1 — راحة وفخامة في قلب المدينة | 5 الضيوف · 2 غرف النوم · 70 m² · سنتريكو 1 — الإدريسية | الشقة الواسعة بغرفتين في الإدريسية، في الطابق الثاني. | ابتداءً من 688 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 9,1/10 Booking.com (43) · 4,97★ Airbnb (98)  
CARD[centrico-10]: سنتريكو 10 | 5 الضيوف · 2 غرف النوم · سنتريكو 2 — بندبان · قيد التأكيد | غرفتا نوم لخمسة ضيوف، وصالون واسع. | السعر حسب التواريخ — يؤكده فريق الإدارة | 4,92★ Airbnb (12)  


### facilities-wifi

Q: ما هي الشقق التي فيها واي فاي؟  
PARSED: topic=amenities amenity=wifi unit=- filters={}  
A: مذكور في إعلان Airbnb لهذه الشقق (تم التحقق في 13/12/2026): سنتريكو 6, سنتريكو 7, سنتريكو 8, سنتريكو 9, سنتريكو 10, سنتريكو 11, سنتريكو 12, سنتريكو 14, سنتريكو 15. أما البقية فغير مؤكد في بياناتنا الموثقة — اسألوا عبر واتساب.  
DISPLAYED(9): centrico-6, centrico-7, centrico-8, centrico-9, centrico-10, centrico-11, centrico-12, centrico-14, centrico-15  
CARD[centrico-6]: سنتريكو 6 | 5 الضيوف · 2 غرف النوم · سنتريكو 2 — بندبان · قيد التأكيد | غرفتا نوم لخمسة ضيوف، في الطابق الثاني. | ابتداءً من 669 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 4,96★ Airbnb (46)  
CARD[centrico-7]: سنتريكو 7 | 3 الضيوف · 1 غرف النوم · سنتريكو 2 — بندبان · قيد التأكيد | الشقة الصغيرة ذات المطبخ الأحمر، لثلاثة ضيوف. | ابتداءً من 658 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 5,00★ Airbnb (4)  
CARD[centrico-8]: سنتريكو 8 | 3 الضيوف · 1 غرف النوم · سنتريكو 2 — بندبان · قيد التأكيد | صالون مفتوح وبالكون على الحديقة (قيد التأكيد)، لثلاثة ضيوف. | ابتداءً من 513 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 4,80★ Airbnb (5)  
CARD[centrico-9]: سنتريكو 9 | 3 الضيوف · 1 غرف النوم · سنتريكو 2 — بندبان | الصالون ذو الأريكة الخضراء المزرقة، بروح المشغل. | ابتداءً من 474 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 4,80★ Airbnb (15)  
CARD[centrico-10]: سنتريكو 10 | 5 الضيوف · 2 غرف النوم · سنتريكو 2 — بندبان · قيد التأكيد | غرفتا نوم لخمسة ضيوف، وصالون واسع. | السعر حسب التواريخ — يؤكده فريق الإدارة | 4,92★ Airbnb (12)  
CARD[centrico-11]: سنتريكو 11 | 3 الضيوف · 1 غرف النوم · سنتريكو 2 — بندبان · قيد التأكيد | صالون بألوان دافئة، وغرفة نوم لثلاثة ضيوف. | ابتداءً من 508 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 4,80★ Airbnb (5)  
CARD[centrico-12]: سنتريكو 12 | 3 الضيوف · غرف النوم : قيد التأكيد · سنتريكو 2 — بندبان | البالكون المطل على الحديقة (قيد التأكيد)، لثلاثة ضيوف. | ابتداءً من 658 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 4,94★ Airbnb (51)  
CARD[centrico-14]: سنتريكو 14 | 3 الضيوف · 1 غرف النوم · سنتريكو 2 — بندبان | صالون زاوية وبالكون على الحديقة (قيد التأكيد)، في بندبان. | ابتداءً من 658 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 4,93★ Airbnb (30)  
CARD[centrico-15]: سنتريكو 15 | 3 الضيوف · 1 غرف النوم · 40 m² · سنتريكو 2 — بندبان | الشقة المدمجة المدروسة: 40 مترًا مربعًا في بندبان. | ابتداءً من 488 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | 9,7/10 Booking.com · 4,82★ Airbnb (22)  


### location

Q: أين تقع الشقق، ما هو العنوان؟  
PARSED: topic=buildings amenity=- unit=- filters={}  
A: عنوانان في طنجة: سنتريكو 1 في الإدريسية (شارع طارق بن زياد رقم 64 — 4 شقق واسعة بغرفتين لخمسة ضيوف) وسنتريكو 2 في بندبان (شارع فلورنسيا رقم 74 — 13 شقة، أغلبها بغرفة واحدة لثلاثة ضيوف، إضافة إلى 4 شقق عائلية كبيرة؛ انتماء بعض الوحدات قيد التأكيد).  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  


### compare C12/C14/C15

| المقارنة | سنتريكو 12 | سنتريكو 14 | سنتريكو 15 |
|---|---|---|---|
| العنوان | سنتريكو 2 — بندبان | سنتريكو 2 — بندبان | سنتريكو 2 — بندبان |
| الضيوف كحد أقصى | 3 | 3 | 3 |
| غرف النوم | قيد التأكيد | 1 | 1 |
| الأسرّة | قيد التأكيد | قيد التأكيد | قيد التأكيد |
| الحمامات | 1 | 1 | 1 |
| المساحة | قيد التأكيد | قيد التأكيد | 40 m² |
| الطابق | قيد التأكيد | قيد التأكيد | 2 |
| التراس / البالكون | قيد التأكيد | قيد التأكيد | — |
| الميزانية القصوى / ليلة (درهم، إرشادية) | ابتداءً من 658 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | ابتداءً من 658 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ | ابتداءً من 488 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ |
| التقييمات (لقطات مؤرخة) | 4,94★ Airbnb (51) | 4,93★ Airbnb (30) | 9,7/10 Booking.com · 4,82★ Airbnb (22) |
| مثالية لـ | الأزواج والإقامات لثلاثة أشخاص | الأزواج والإقامات لثلاثة أشخاص | إقامات لثلاثة أشخاص، بكل بساطة |


### compare C10 (price)

| المقارنة | سنتريكو 10 | سنتريكو 9 |
|---|---|---|
| العنوان | سنتريكو 2 — بندبان (قيد التأكيد) | سنتريكو 2 — بندبان |
| الضيوف كحد أقصى | 5 | 3 |
| غرف النوم | 2 | 1 |
| الأسرّة | 4 | 2 |
| الحمامات | 1 | 1 |
| المساحة | قيد التأكيد | قيد التأكيد |
| الطابق | 2 | 2 |
| التراس / البالكون | قيد التأكيد | — |
| الميزانية القصوى / ليلة (درهم، إرشادية) | السعر حسب التواريخ — يؤكده فريق الإدارة | ابتداءً من 474 درهم / ليلة — سعر إرشادي (لقطة Airbnb)، حسب التواريخ |
| التقييمات (لقطات مؤرخة) | 4,92★ Airbnb (12) | 4,80★ Airbnb (15) |
| مثالية لـ | العائلات والمجموعات حتى 5 ضيوف | الأزواج والإقامات لثلاثة أشخاص |


## Español (ES)

SUBTITLE: Le ayudo a elegir entre nuestros 17 apartamentos, a partir de su información documentada. Tarifas indicativas (instantánea de Airbnb), según las fechas; disponibilidad comprobada en sus fechas, confirmación de nuestra administración, pago a la llegada.  


### C10-price

Q: ¿Cuál es el precio de Centrico 10?  
PARSED: topic=price amenity=- unit=centrico-10 filters={}  
A: Tarifas indicativas (instantánea de Airbnb), según las fechas — el precio final lo confirma nuestra administración. Estos son los apartamentos correspondientes, de menor a mayor.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-4, centrico-16, centrico-3, centrico-17, centrico-7, centrico-12, centrico-14, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  
CARD[centrico-10]: Centrico 10 | 5 huéspedes · 2 dormitorios · CENTRICO 2 — Bendiban · por confirmar | Dos dormitorios para cinco huéspedes, salón generoso. | Precio según las fechas — confirmado por nuestra administración | 4,92★ Airbnb (12)  
DTO[centrico-10]: priceMad=null capacity=5 bedrooms=2 beds=4 disputed=[] buildingToConfirm=true  


### availability-tomorrow

Q: ¿Está Centrico 2 disponible mañana?  
PARSED: topic=availability amenity=- unit=centrico-2 filters={}  
A: Sin fechas no puedo afirmar disponibilidad: elija sus fechas o pregunte por WhatsApp.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  
CARD[centrico-2]: Centrico 2 — Confort y lujo en el centro | 5 huéspedes · 2 dormitorios · CENTRICO 1 — Idrissia | Dos dormitorios, un rincón de trabajo y el balcón de noche. | desde 669 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | Sin valoración pública confirmada  
DTO[centrico-2]: priceMad=669 capacity=5 bedrooms=2 beds=4 disputed=["surface"] buildingToConfirm=false  


### pool-spa

Q: ¿Hay piscina y spa?  
PARSED: topic=unknown amenity=- unit=- filters={}  
A: No tengo esa información en los datos documentados de los apartamentos y prefiero no inventar nada. Escríbanos por WhatsApp y nuestra administración le responderá.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  


### private-parking

Q: ¿Tienen aparcamiento privado gratuito?  
PARSED: topic=parking amenity=- unit=- filters={}  
A: Aparcamiento gratuito en la calle; no hay aparcamiento privado en el edificio. Escríbanos por WhatsApp antes de su llegada y le guiaremos.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  


### beds-C12

Q: ¿Cuántas camas y dormitorios hay en Centrico 12?  
PARSED: topic=find amenity=- unit=centrico-12 filters={}  
A: Estos son los apartamentos documentados que coinciden — tarifas indicativas, según las fechas.  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  
CARD[centrico-12]: Centrico 12 | 3 huéspedes · Dormitorios : por confirmar · CENTRICO 2 — Bendiban | El balcón frente al jardín (por confirmar), para tres huéspedes. | desde 658 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | 4,94★ Airbnb (51)  
DTO[centrico-12]: priceMad=658 capacity=3 bedrooms=1 beds=1 disputed=["bedrooms","beds"] buildingToConfirm=false  


### beds-C14

Q: ¿Cuántas camas hay en Centrico 14?  
PARSED: topic=unit amenity=- unit=centrico-14 filters={}  
A: Salón esquinero y balcón al jardín (por confirmar), en Bendiban.  
DISPLAYED(1): centrico-14  
CARD[centrico-14]: Centrico 14 | 3 huéspedes · 1 dormitorios · CENTRICO 2 — Bendiban | Salón esquinero y balcón al jardín (por confirmar), en Bendiban. | desde 658 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | 4,93★ Airbnb (30)  
DTO[centrico-14]: priceMad=658 capacity=3 bedrooms=1 beds=2 disputed=["beds"] buildingToConfirm=false  


### beds-C15

Q: ¿Cuántas camas hay en Centrico 15?  
PARSED: topic=unit amenity=- unit=centrico-15 filters={}  
A: El compacto bien pensado: 40 m² en Bendiban.  
DISPLAYED(1): centrico-15  
CARD[centrico-15]: Centrico 15 | 3 huéspedes · 1 dormitorios · 40 m² · CENTRICO 2 — Bendiban | El compacto bien pensado: 40 m² en Bendiban. | desde 488 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | 9,7/10 Booking.com · 4,82★ Airbnb (22)  
DTO[centrico-15]: priceMad=488 capacity=3 bedrooms=1 beds=3 disputed=["beds"] buildingToConfirm=false  


### capacity-5

Q: ¿Qué apartamentos hay para 5 huéspedes?  
PARSED: topic=find amenity=- unit=- filters={"guests":5}  
A: Estos son los apartamentos documentados que coinciden — tarifas indicativas, según las fechas.  
DISPLAYED(8): centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  
CARD[centrico-4]: Centrico 4 — Terraza | 5 huéspedes · 2 dormitorios · 70 m² · CENTRICO 1 — Idrissia | La terraza de la quinta planta, la firma de Idrissia. | desde 569 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | 9,5/10 Booking.com (44) · 4,93★ Airbnb (106)  
CARD[centrico-3]: Centrico 3 — Idrissia | 5 huéspedes · 2 dormitorios · 70 m² · CENTRICO 1 — Idrissia | El apartamento de dos dormitorios de la cuarta planta, el más comentado. | desde 616 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | 8,8/10 Booking.com (68) · 4,94★ Airbnb (109)  
CARD[centrico-17]: Centrico 17 | 5 huéspedes · 2 dormitorios · 65 m² · CENTRICO 2 — Bendiban | El gran apartamento de Bendiban, balcón al atardecer. | desde 620 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | 9,8/10 Booking.com (4) · 4,80★ Airbnb (25)  
CARD[centrico-2]: Centrico 2 — Confort y lujo en el centro | 5 huéspedes · 2 dormitorios · CENTRICO 1 — Idrissia | Dos dormitorios, un rincón de trabajo y el balcón de noche. | desde 669 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | Sin valoración pública confirmada  
CARD[centrico-6]: Centrico 6 | 5 huéspedes · 2 dormitorios · CENTRICO 2 — Bendiban · por confirmar | Dos dormitorios para cinco huéspedes, en la segunda planta. | desde 669 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | 4,96★ Airbnb (46)  
CARD[centrico-13]: Centrico 13 | 5 huéspedes · 2 dormitorios · CENTRICO 2 — Bendiban | Dos dormitorios en Bendiban, para cinco huéspedes. | desde 669 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | 4,87★ Airbnb (38)  
CARD[centrico-1]: Centrico 1 — Confort y lujo en el centro | 5 huéspedes · 2 dormitorios · 70 m² · CENTRICO 1 — Idrissia | El amplio apartamento de dos dormitorios de Idrissia, en la segunda planta. | desde 688 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | 9,1/10 Booking.com (43) · 4,97★ Airbnb (98)  
CARD[centrico-10]: Centrico 10 | 5 huéspedes · 2 dormitorios · CENTRICO 2 — Bendiban · por confirmar | Dos dormitorios para cinco huéspedes, salón generoso. | Precio según las fechas — confirmado por nuestra administración | 4,92★ Airbnb (12)  


### facilities-wifi

Q: ¿Qué apartamentos tienen wifi?  
PARSED: topic=amenities amenity=wifi unit=- filters={}  
A: Indicado en el anuncio de Airbnb de estos apartamentos (consultado el 13/12/2026): Centrico 6, Centrico 7, Centrico 8, Centrico 9, Centrico 10, Centrico 11, Centrico 12, Centrico 14, Centrico 15. Para los demás no está confirmado en nuestros datos verificados — pregunte por WhatsApp.  
DISPLAYED(9): centrico-6, centrico-7, centrico-8, centrico-9, centrico-10, centrico-11, centrico-12, centrico-14, centrico-15  
CARD[centrico-6]: Centrico 6 | 5 huéspedes · 2 dormitorios · CENTRICO 2 — Bendiban · por confirmar | Dos dormitorios para cinco huéspedes, en la segunda planta. | desde 669 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | 4,96★ Airbnb (46)  
CARD[centrico-7]: Centrico 7 | 3 huéspedes · 1 dormitorios · CENTRICO 2 — Bendiban · por confirmar | El refugio de la cocina roja, para tres huéspedes. | desde 658 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | 5,00★ Airbnb (4)  
CARD[centrico-8]: Centrico 8 | 3 huéspedes · 1 dormitorios · CENTRICO 2 — Bendiban · por confirmar | Salón abierto y balcón al jardín (por confirmar), para tres huéspedes. | desde 513 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | 4,80★ Airbnb (5)  
CARD[centrico-9]: Centrico 9 | 3 huéspedes · 1 dormitorios · CENTRICO 2 — Bendiban | El salón del sofá verde mar, espíritu de taller. | desde 474 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | 4,80★ Airbnb (15)  
CARD[centrico-10]: Centrico 10 | 5 huéspedes · 2 dormitorios · CENTRICO 2 — Bendiban · por confirmar | Dos dormitorios para cinco huéspedes, salón generoso. | Precio según las fechas — confirmado por nuestra administración | 4,92★ Airbnb (12)  
CARD[centrico-11]: Centrico 11 | 3 huéspedes · 1 dormitorios · CENTRICO 2 — Bendiban · por confirmar | Salón de tonos cálidos, un dormitorio para tres huéspedes. | desde 508 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | 4,80★ Airbnb (5)  
CARD[centrico-12]: Centrico 12 | 3 huéspedes · Dormitorios : por confirmar · CENTRICO 2 — Bendiban | El balcón frente al jardín (por confirmar), para tres huéspedes. | desde 658 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | 4,94★ Airbnb (51)  
CARD[centrico-14]: Centrico 14 | 3 huéspedes · 1 dormitorios · CENTRICO 2 — Bendiban | Salón esquinero y balcón al jardín (por confirmar), en Bendiban. | desde 658 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | 4,93★ Airbnb (30)  
CARD[centrico-15]: Centrico 15 | 3 huéspedes · 1 dormitorios · 40 m² · CENTRICO 2 — Bendiban | El compacto bien pensado: 40 m² en Bendiban. | desde 488 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | 9,7/10 Booking.com · 4,82★ Airbnb (22)  


### location

Q: ¿Dónde están los apartamentos, cuál es la dirección?  
PARSED: topic=buildings amenity=- unit=- filters={}  
A: Dos direcciones en Tánger: CENTRICO 1 en Idrissia (av. Tarik Ibn Ziad n.º 64 — 4 amplios apartamentos de dos dormitorios para 5 huéspedes) y CENTRICO 2 en Bendiban (calle Florencia Lt 74 — 13 apartamentos, en su mayoría de un dormitorio para 3 huéspedes, más 4 amplios familiares; asignación de algunas unidades por confirmar).  
DISPLAYED(17): centrico-9, centrico-15, centrico-11, centrico-8, centrico-5, centrico-16, centrico-7, centrico-12, centrico-14, centrico-4, centrico-3, centrico-17, centrico-2, centrico-6, centrico-13, centrico-1, centrico-10  


### compare C12/C14/C15

| Comparación | Centrico 12 | Centrico 14 | Centrico 15 |
|---|---|---|---|
| Dirección | CENTRICO 2 — Bendiban | CENTRICO 2 — Bendiban | CENTRICO 2 — Bendiban |
| Huéspedes máx. | 3 | 3 | 3 |
| Dormitorios | por confirmar | 1 | 1 |
| Camas | por confirmar | por confirmar | por confirmar |
| Baños | 1 | 1 | 1 |
| Superficie | por confirmar | por confirmar | 40 m² |
| Planta | por confirmar | por confirmar | 2 |
| Terraza / balcón | por confirmar | por confirmar | — |
| Presupuesto máx. / noche (MAD, indicativo) | desde 658 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | desde 658 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas | desde 488 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas |
| Valoraciones (instantáneas fechadas) | 4,94★ Airbnb (51) | 4,93★ Airbnb (30) | 9,7/10 Booking.com · 4,82★ Airbnb (22) |
| Ideal para | Parejas y estancias para tres | Parejas y estancias para tres | Estancias para tres, con total sencillez |


### compare C10 (price)

| Comparación | Centrico 10 | Centrico 9 |
|---|---|---|
| Dirección | CENTRICO 2 — Bendiban (por confirmar) | CENTRICO 2 — Bendiban |
| Huéspedes máx. | 5 | 3 |
| Dormitorios | 2 | 1 |
| Camas | 4 | 2 |
| Baños | 1 | 1 |
| Superficie | por confirmar | por confirmar |
| Planta | 2 | 2 |
| Terraza / balcón | por confirmar | — |
| Presupuesto máx. / noche (MAD, indicativo) | Precio según las fechas — confirmado por nuestra administración | desde 474 MAD / noche — tarifa indicativa (instantánea de Airbnb), según las fechas |
| Valoraciones (instantáneas fechadas) | 4,92★ Airbnb (12) | 4,80★ Airbnb (15) |
| Ideal para | Familias y grupos de hasta 5 huéspedes | Parejas y estancias para tres |
