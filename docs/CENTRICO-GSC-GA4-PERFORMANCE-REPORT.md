# CENTRICO — GSC + GA4 Performance Report (Day 4 baseline)

Date: 2026-12-16. Classification key: VERIFIED / IMPLEMENTED /
REQUIRES OWNER APPROVAL / BLOCKED / NOT AVAILABLE / NOT MEASURABLE YET.

## Google Search Console — VERIFIED setup, data NOT MEASURABLE YET

- VERIFIED: Domain property `centrico.ma` created and ownership
  verified 2026-12-16 under mounir.boufrahi90@gmail.com via DNS TXT
  added in Cloudflare (existing management TXT and mail records
  MX/SPF/DKIM/DMARC untouched).
- VERIFIED: sitemap https://centrico.ma/sitemap.xml submitted
  2026-12-16, status success, last read 2026-12-16, 124 pages
  discovered.
- VERIFIED: indexing requested for https://centrico.ma/ and
  https://centrico.ma/ar; inspection showed both already indexed
  ("URL is on Google / Page is indexed" in UI wording). Requesting
  indexing only adds to priority crawl queue; no new indexation is
  claimed from the requests.
- NOT MEASURABLE YET: clicks, impressions, CTR, average position,
  queries, pages, countries, devices, search appearance, and
  per-language (AR/FR/EN/ES) performance. Property was verified
  today; performance data needs 24–48h+ to populate, and historical
  data under this property starts from verification. No rankings or
  volumes are invented in this report.
- Baseline method once data lands (Day 5+): export Queries + Pages
  (28d), segment by language via URL prefix (/ar/, /en/, /es/, FR
  unprefixed), flag impressions-with-low-CTR queries and
  impressions-with-few-clicks pages, compare empty-keyword set
  (Idrissia/Bendiban/pay-on-arrival terms) week over week.
- Day 3 SERP sample (tool order only, not GSC data): FR centrico.ma
  first result for Idrissia/Bendiban/direct-booking intents; AR/EN/ES
  domain largely absent, presence via Airbnb/mirrors. This is a
  qualitative baseline, NOT measured ranking.

## GA4 — IMPLEMENTED today, conversion data NOT MEASURABLE YET

- IMPLEMENTED/VERIFIED: GA4 property "Centrico", timezone
  Africa/Casablanca, currency MAD, web stream https://centrico.ma,
  Measurement ID G-X3RQ865EGC, set in production admin setting
  `ga4_id` 2026-12-16 without code deploy.
- VERIFIED consent gating: no gtag requests before consent; after
  consent gtag.js loads with anonymize_ip and landing_view event
  (headless check 2026-12-16).
- IMPLEMENTED events in code (consent-gated, first-party + dataLayer):
  `landing_view`, `whatsapp_click` (locations: floating button,
  footer, mobile menu, map, unit panel, sticky bar, contact form,
  confirmation), `booking_request` on request submission.
- NOT MEASURABLE YET: organic sessions, organic landing pages,
  language/device split, engagement, WhatsApp click counts, booking
  form starts, booking requests, confirmed bookings in GA4. Property
  created today; reports populate in 24–48h. Confirmed bookings live
  in the platform DB/admin (manual confirmation), not GA4, unless an
  offline import is approved later.
- REQUIRES OWNER APPROVAL: new events (apartment_view, form_start,
  confirmed_booking import), advertising pixels, Google Ads linking.
  Nothing activated beyond the above.
- Known first-party attribution (VERIFIED from platform records):
  first direct booking 2026-12-14 arrived via organic Google
  (channel organic, source google, landing /) — proof the funnel can
  convert, not a traffic baseline.

## Limitations

- No historical GSC/GA4 data under owner accounts before 2026-12-16.
- Consent gating means GA4 undercounts total traffic by design
  (privacy-minimal, intended).
- Live UI numbers are fetched separately by the parent agent; this
  report intentionally contains no invented metrics.
