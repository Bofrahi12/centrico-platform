# CENTRICO — Final Staging Quality Gate (2026-12-16)

Staging: https://centrico-staging.onrender.com/ — production untouched.
Preserved: 17 confirmed flat prices, pets prohibited all 17, CENTRICO 1/2 addresses (CENTRICO 2 Rue Florencia Lt 74, Bendiban, Tanger), pay at arrival, manual confirmation. No duplicate pages, no price/booking-logic change.

## Data verification (2026-12-16)
- Airbnb exact listings fetched for all 17 recorded IDs; published Airbnb ratings/counts match live for 16, C2 was missing and is now added (4.9 / 123, verified 2026-12-15 + 2026-12-16). Airbnb checked date updated to 2026-12-16.
- Booking.com: no direct public URLs in records (hotel_ids only); direct Booking NOT CHECKED. Stored Booking ratings are dated partner-mirror evidence, labelled as such; never transferred between units; renumber traps respected (centrico-9→C14, centrico-10→C15, centrico-12→C17, centrico-8→C13). C7/C12 have no individual Booking listing (NONE).
- C16 Booking 9.4 removed: count-less, only evidence an Aug-2026 partner crawl mislabelled as checked 2026-12-11.
- C3 "most-reviewed" claim removed (C2 has 123 Airbnb reviews vs C3 109) in FR/EN/AR/ES.
- Bedrooms/beds: agree Airbnb vs site except disputed below. C12 beds (site 2 double+child relayed vs Airbnb live 1) and C13 beds (site 4 relayed vs Airbnb live 3) now in DISPUTED_SPECS, omitted as fact. C10 meta keywords no longer claim two bedrooms.
- C10 bedrooms (Airbnb 2 vs Booking-side 1), C14 beds (2 vs 3 incl. sofa), C15 beds (3 vs 2+sofa): still disputed, omitted publicly in cards/details/schema/assistant. Resolution needs Booking Extranet evidence per hotel_id (15650107 / 13071981 / 13224464).

## Cancellation
Published: free until 7 days before arrival, late/no-show first night due, pay at arrival. Unchanged. **Management re-confirmation requested before treating as final.**

## QA
- tsc clean; test:seo 42/42; test:assistant 9/9; production build pass (shared JS 103 kB).
- Live staging crawl evidence in parent report (sitemap/llms/robots/canonical/hreflang/JSON-LD/CTA/mobile).

## Remaining owner decisions
1. C10 bedrooms, C14/C15 beds, C12/C13 bed authority (Extranet screenshots).
2. Cancellation 7-day final approval; deposit/RIB; Thierry date blocking.
3. Legal identity/NAP/postal code; GA4/GSC/GBP access; iCal/WhatsApp/SMTP credentials via Integration Center.
4. Explicit production deployment approval.

## Production deployment checklist
- [ ] Owner approval for this exact staging state
- [ ] Verified DB + code backup on server, Thierry booking intact
- [ ] Deploy pricing/data files only, rebuild, restart
- [ ] Verify centrico.ma: home ×4, 17 units prices/pets, llms/robots/sitemap, admin/integrations 200
- [ ] Rollback path ready
