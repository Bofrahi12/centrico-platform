# Channel management — Booking.com / Airbnb (research 2026-12-12)

## What exists today (honest state)

iCal module built and tested (`lib/ical.ts`, admin Synchronisation page):
per-unit Booking/Airbnb import URLs, export feed per unit (token URL),
sync logs, conflict detection against confirmed direct reservations.
**Not connected**: no iCal URLs have been provided by management and the
physical-unit map (which Booking/Airbnb listing = which real apartment)
is unconfirmed — numbering conflicts exist, Centrico 2 is duplicated on
Booking, units 6/7/10/11 were detected but are not in inventory.
Linking by unit number without that map risks double-bookings, so
nothing is simulated and no URL is guessed.

## Official routes (researched 2026-12-12)

- **Airbnb API**: partner-only, invitation-based; Airbnb is not accepting
  new API access requests. No self-serve key exists. The realistic
  routes are (a) iCal links from the host dashboard, or (b) an approved
  channel manager/PMS that already holds a partner connection, with the
  host authorising it inside their own Airbnb account.
- **Booking.com Connectivity APIs**: only certified Connectivity
  Partners; new providers are paused and direct connections from
  individual properties are not accepted. Realistic routes are (a) iCal
  calendar sync from the extranet (eligibility limits apply: few room
  types, one unit per room type, no connectivity provider linked), or
  (b) a channel manager holding a certified machine account.
- **iCal limits (both)**: dates only — no prices, guest details or
  messages; refresh lag of hours (Airbnb ~3 h, Booking ~2 h per their
  help pages as reported Dec 2026), so a double-booking window always
  remains. Admin approval of direct requests is the real guard, which
  is why this platform never auto-confirms.

Sources: Airbnb/Booking partner-programme summaries and iCal help
coverage retrieved 2026-12-12 (repull.dev, hosttools.com,
themealley.com, hostfully.com). Vendor pricing/claims in those pages
were not relied on for any decision here.

## Reliable manual workflow (until credentials + unit map exist)

1. Every direct request arrives as **Pending** — check Booking.com and
   Airbnb calendars for that physical unit before approving.
2. On approval, immediately block the dates in the Booking extranet and
   Airbnb calendar (or record an external reservation here when the
   channel booking comes first: Calendrier → block, reason external).
3. On a channel booking, add a block here the same day so the direct
   calendar never sells those nights.
4. Weekly: compare the three calendars unit by unit; the admin
   Synchronisation page shows sync failures/conflicts once iCal is on.

## Activation checklist (management inputs required)

- [ ] Physical-unit map signed off (listing ↔ apartment, incl. C2
      duplicate and units 6/7/10/11 status).
- [ ] Per-unit iCal export URLs from Booking extranet + Airbnb host
      dashboard (treat each URL like a password; paste in admin
      Appartements → unit → iCal fields; https public hosts only —
      enforced by the SSRF guard).
- [ ] Paste this platform's per-unit export feed URL into each channel's
      calendar-import field (two-way blocking).
- [ ] Run Synchronisation per unit, resolve reported conflicts, then
      keep the manual check before approving (iCal lag remains).
- [ ] Decide channel-manager budget only if volume justifies it; that
      is a commercial decision, not a code gap.
