# CENTRICO — Safe corrections 1–4 applied (2026-12-13)

User approved safe items 1–4 from `CORRECTION-REPORT-2026-12-13.md`.

1. **Floor/elevator:** attributed «2e étage sans ascenseur, selon
   l'annonce Airbnb» line in good-to-know for C9/C12/C14/C15
   (`lib/disclosures.ts` FLOOR_ELEVATOR_UNITS). À confirmer flags
   elsewhere unchanged.
2. **Balcony prose:** character/story qualifier «(à confirmer)» added
   FR/AR/EN/ES for C7/C8/C10/C12/C14 in `lib/editorial.ts`; location
   heading now carries the building «(à confirmer)» qualifier for
   provisional-building units (6/7/8/10/11).
3. **Cancellation line:** free-cancellation (7 days → first night due)
   line added to every unit page good-to-know, all 4 languages.
4. **Per-unit amenities:** attributed Airbnb amenity line for the nine
   audited units (C6–C12, C14, C15): kitchen, Wi-Fi, workspace, TV,
   washer, AC, exterior cameras; Nespresso only C7/C8/C9/C10/C11/C14
   where the listing highlight states it. Kitchen wording generic
   (kitchenette terminology still an open conflict).

Tests: `tests/correction-safe2.ts` 16/16; full suites green; tsc +
production build clean. Backup:
`~/workspace/backups/centrico-safe-corrections2-2026-12-13/`.
Conflicts/admin items untouched (beds C12/14/15, pets, check-in,
address/postal, building map, C10 price, OTA-side fixes).
