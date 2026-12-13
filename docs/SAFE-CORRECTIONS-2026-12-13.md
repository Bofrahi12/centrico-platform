# CENTRICO — Safe corrections applied (2026-12-13)

Source: `docs/DATA-VERIFICATION-2026-12-13.md`. User approved **safe
corrections only**: verified matching sources, no conflict arbitration,
no policy/price decision. Everything below is attributed to the unit's
own Airbnb listing (read live 2026-12-13) in guest copy, in FR/AR/EN/ES.

## Applied
1. **House rule disclosure** (apartment pages «good to know» + Conditions
   §5): families / married couples / same-gender friends only, as stated
   on each Airbnb listing. Centrico 4 narrower variant (families /
   married couples only). **Centrico 2 excluded** — listing publicly
   inaccessible, NEEDS ADMIN; Conditions copy says so.
2. **Bendiban construction notice** (apartment pages, units 5–17):
   building works announced on the Airbnb listings until **31 Dec 2026,
   10:00–18:00**. Date-gated in code — disappears by itself on
   2027-01-01 so it can never go stale.
3. **Smoke/CO alarm disclosure** (apartment pages + Conditions §5): every
   fetched Airbnb listing (16/17) declares no smoke alarm and no
   carbon-monoxide alarm installed; the site previously said nothing.
   Centrico 2 excluded (inaccessible).
4. **Airbnb rating-date refresh**: Airbnb scores/counts re-checked live
   2026-12-13 matched the site exactly, so Airbnb dates now read
   13/12/2026 (unit rating cards, proof note split per platform, home
   hero proof + ratings grid). **Booking.com dates unchanged**
   (11/12/2026) — Booking was not re-checked on 13/12, so no shared
   refreshed date. Stored `ratings_checked_at` refreshed only for
   Airbnb-only units (6,7,8,9,10,11,12,13,14); Booking-rated units keep
   2026-12-11 in DB and the UI dates Airbnb via `lib/disclosures.ts`.
5. **«À confirmer» flags kept**: C12 bedrooms/beds, C14 beds, C15 beds,
   C2 surface (DISPUTED_SPECS), building 6/7/8/10/11 provisional —
   regression-tested in `tests/safe-corrections.ts`.

## Skipped — needs admin confirmation (not arbitrated)
- Parking truth (site «no on-site» vs Airbnb/Booking «free on premises»).
- Pets (on-request vs not-allowed; C14 partner says allowed).
- Check-in/out times (14:00 site vs 15:00 partners C6/C13; C15 00:00
  check-out partner error — OTA-side fix for admin).
- C12/C14/C15 beds; C10/C8 bedroom partner conflicts.
- Building confirmation 6/7/8/10/11; address/postal (90000 vs 90060).
- Cancellation policy, official prices, surfaces unknown (11 units),
  balcony confirmations, bed types, elevator.
- C2 Airbnb status + dual Booking identity; C9 Booking page identity;
  unassigned hotel_id 12990362.
- C16 air-conditioning chip (Airbnb now lists AC live; lane flagged
  «admin confirm» — withheld chip kept).
- C15/C16 count-less Booking scores (9.7 / stale 9.4) and C17 9.8 on
  4 reviews: kept as-is with their 11/12/2026 date; re-verify or drop
  is an admin call.
- Missing photos (bathrooms C5/C6/C8/C11/C13, entrances, 4K originals).

## Files
New: `lib/disclosures.ts`, `tests/safe-corrections.ts`, this doc.
Modified: `components/views/ApartmentView.tsx`, `components/Sections.tsx`,
`components/Collection.tsx`, `components/format.tsx`, `lib/editorial.ts`
(hero proof date), `lib/i18n/policy.ts`, `lib/seed.ts` (Airbnb-only
rating dates), `package.json` (`test:safe`), `tests/phase2-backend.ts`,
`tests/senior-audit-lane-c.ts` (date expectations).
Backup: `~/workspace/backups/centrico-safe-corrections-2026-12-13/source-pre.tar.gz`.
