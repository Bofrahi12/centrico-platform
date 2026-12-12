# CENTRICO HOSPITALITY — Phase 1 Audit (2026-12-11)

## Existing assets
- **Live review site (do not touch):** https://vertex-web-tanger.onrender.com/demo-centrico.html
  — nocturne-editorial redesign, source `~/workspace/centrico-site/index.html` (64 KB single file),
  assets in `~/workspace/centrico-site/assets/` (42 files, 51 MB: real IG/Booking photos,
  drone/tour/romantic videos; optimized hero `centrico-tour-hero-web.mp4` 3.6 MB).
  Booking form = WhatsApp deep link only; no backend, no availability, no admin.
- **centrico.ma:** «Coming Soon» placeholder untouched since 3 Mar 2024 (verified live 2026-12-11).
  Domain access NOT held — domain linking is the last step, per client order.
- **Google Business:** «Hôtel Centrico 1» listing exists with reviews (Av. Tariq Ibn Ziad N°64,
  +212 6 60 02 11 17). Manager access NOT yet granted (invite to mounir.boufrahi90@gmail.com pending).

## Verified business data (only facts used)
- Two properties: CENTRICO 1 (Idrissia, Av Tarik Ibn Ziad N°64) and CENTRICO 2 (Bendiban, Rue Florencia Lt 74), Tangier.
- Phones 0539434740 / +212660021117 (WhatsApp). Cash only / payment at arrival.
- Check-in 14:00–23:00, check-out 08:00–12:00. Pets on request. No on-site parking per Booking.
- Slogan «LUXURY FIT INTO YOUR STAY». IG @centrico_hospitality_tanger.
- Ratings: C1 Booking 9,1/10 (43), Google 4,8/5 (28), Airbnb 4,97★ (98); C3 Airbnb 4,94★ (109).
- Indicative nightly prices (Booking snapshots, unverified): C1 ~685, C2 629, C4 679 MAD; C3 none.

## Missing / unverified data (flagged in DB `verified=0`, admin review required)
1. **Inventory:** existing site shows 11 units (Centrico 1–4 + Airbnb 5, 9, 12, 14–17).
   Provisional only — unit→property assignment, capacity, beds, bathrooms, amenities unverified.
2. **Prices:** all indicative snapshots; no confirmed rate card, seasons, fees, min-stay rules.
3. **Postal code:** Google listing 90000 vs earlier record 90060 — confirm.
4. **Policies:** cancellation terms, deposit policy, house rules — not provided; legal pages
   mark specifics «à confirmer par l'administration».
5. **Photos per unit:** gallery photos exist but unit-level assignment is provisional.

## Integration access status
| Integration | Status |
|---|---|
| Booking.com API / channel manager | ❌ no access, no credentials |
| Airbnb API | ❌ no access |
| Booking/Airbnb iCal export URLs | ❌ not provided yet (module built, admin enters URLs) |
| WhatsApp Business API | ❌ no credentials (deep links only, no fake auto-send) |
| SMTP email | ❌ no credentials (notification log-only mode) |
| GA4 / Google Ads IDs | ❌ placeholders only, never invented |
| Domain centrico.ma | ❌ no access (last step) |
| GBP manager access | ❌ invite pending |
| Deposit (950 DH of 1,900) | ❌ not yet received |

## Stack decision
Next.js 15 + TypeScript. Database: SQLite via Node 24 built-in `node:sqlite` behind a
repository layer, because Prisma engine binaries cannot download in this environment
(postinstall aborted — verified 2026-12-11). Canonical model in `prisma/schema.prisma`;
`db/schema.sql` mirrors it with Postgres-compatible types. Production switch: set
`DATABASE_URL` to Postgres, run the same DDL, swap the driver in `lib/db.ts`
(see DEPLOYMENT.md). Currency MAD, timezone Africa/Casablanca.

## Phase 2 inventory (2026-12-11, Worker E)
- Public site trilingual: FR unprefixed, AR `/ar` (RTL), EN `/en`;
  sitemap 54 URLs with hreflang; robots; security headers + CSP.
- Backend: statuses Pending/Approved/Rejected/Cancelled/Checked-in/
  Checked-out/Completed/Expired with transition guard + history; payment
  records + refunds, `paid_at_arrival` only when recorded; dashboard extras
  (current guests, monthly revenue vs previous, cancellation rate);
  notification center (SMTP implemented, **unconfigured → log-only**);
  photo upload stored in DB; internal notes (admin-only); pending-hold
  expiration setting (default 24 h).
- iCal sync module supports per-unit Booking.com + Airbnb import URLs and
  per-unit export — **Booking/Airbnb still NOT connected** (no URLs given).
- Persistence: async dual-backend DB (SQLite local, Postgres via
  `DATABASE_URL`). Staging on free Render Postgres `centrico-platform-db`
  created 2026-12-11, **expires 2027-01-10, decision deadline 2026-12-31**
  (upgrade $6/mo or migrate to Neon free — see DEPLOYMENT.md).
- Inventory/prices unchanged from Phase 1 audit: 2 properties, 11
  provisional units, indicative prices C1 685 / C2 629 / C4 679 MAD only.
- See TESTING-REPORT.md for the 12 E2E tests and security checks.

## Listings audit fixes applied in-platform (2026-12-11, evening)
Read-only audit of public Booking/Airbnb listings:
`docs/LISTINGS-AUDIT-2026-12-11.md`. Fixes applied to OUR platform only
(no listing touched); listing-side fixes listed in
`docs/CENTRICO-ACTIONS-2026-12-11.md` (FR+AR, ready to send).
- Unit→property corrected: Idrissia = 1,2,3,4; Bendiban = 5,9,12,14,15,16,17
  (seed + idempotent migration `applyAuditFixes`, unverified rows only).
- Capacity/bedrooms/beds/surface/floor/terrace from public listings;
  C12 bedroom/bed conflict flagged (Airbnb version kept), C14 beds 2 (prudent).
- Public rating snapshots + Airbnb listing IDs stored per unit
  (ratings_checked_at=2026-12-11); Booking partner refs recorded only for
  C14 (BG.501238) and C15 (BG.537289), marked unverified. C2: no Airbnb ID
  (listing unconfirmed), dual Booking identity noted in audit_note.
- Units 7 and 10 detected live on Airbnb, building unknown → NOT added to
  inventory; surfaced via settings.detected_units_pending + admin banner.
- Real photos per unit from Centrico's own listings: 8 each from Airbnb
  (JSON-LD order, cover first; C15/C16 cover reordered to living room),
  C2 12 from its Booking-partner page (gites.fr; door photo reads
  «CENTRICO 2»). Contact sheets visually verified, zero cross-unit
  duplicates. Files in public/media/units/, wired via applyUnitPhotos
  (never clobbers admin uploads). Coverage gap: C5 has no bathroom photo
  in its Airbnb set.
- Copy: pets «sur demande (à confirmer)» FR/EN/AR (policies contradictory
  across listings); JSON-LD no longer asserts cash-only; ratings dated.
- Still unverified (verified=0 everywhere): assignment, specs, prices —
  management confirmation required. Sync still NOT connected (no iCal URLs;
  numbering map needed first to avoid double bookings).
