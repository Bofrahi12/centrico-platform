# CENTRICO Phase 14 — Instagram to Direct Bookings: Final Report

Date: 2026-12-17 · Docs only · Production read-only, no deployment,
no Instagram publishing/profile edits, no messages to creators or
customers, no paid ads, no spend, no invented results. Claims match
Phase 12 evidence matrix.

## Deliverables
1. `CENTRICO-PHASE-14-INSTAGRAM-BIO-PACKAGE.md` — FR bio 129/150
   recommended, AR 100/150, EN 116/150 (recounted); UTM website link
   + WhatsApp CTA 0660021117; correction checklist B-01–B-11; exact
   10-step owner application sequence.
2. `CENTRICO-PHASE-14-CREATOR-CORRECTION-REGISTER.md` — 689,954
   measured plays audit (see below), stale price/phone evidence,
   ready FR+AR correction messages per creator, 8 approval gates,
   outcome log «Not contacted».
3. `CENTRICO-PHASE-14-UTM-LINK-REGISTER.md` — corrected convention
   `utm_source=instagram&utm_medium=social`, placement+item in
   `utm_campaign` (ig-bio-evergreen, ig-story-sNN, ig-reel-rNN,
   ig-creator-<handle>), GBP prepare-only links, governance,
   do-not-use list. Supersedes the broken Phase 13 scheme
   (`utm_medium=bio|reel|story` would classify as referral first-party
   and item identity in utm_content is never captured first-party);
   it was never applied, so no data series breaks. Bio package and
   content calendar links were aligned to this convention.
4. `CENTRICO-PHASE-14-CONTENT-CALENDAR.md` — 10 reel scripts, 15
   posts, 15 story concepts, 30-day FR/AR calendar, EN/ES
   supplementary set; real labelled photos only; C10/C11 never
   assigned a district; only C4 terrace claimed; no lot number,
   availability, scarcity, or instant-confirmation claims.
5. `CENTRICO-PHASE-14-BOOKING-ATTRIBUTION-PLAN.md` — funnel IG
   visit → link tap (owner Insights only) → landing_view →
   unit_view → availability_search → booking_form_start →
   booking_request → admin confirmation; WhatsApp click intent-only.
6. `CENTRICO-PHASE-14-OWNER-APPROVAL-CHECKLIST.md` — per-item gates
   A–F and order of operations.

## Creator attribution — source of 689,954
Sum of four measured wrong-tag reels (snapshot 2026-12-16):
380,210 @oulfaxoul 2026-09-07 (reel Dc_vctAqpVr) + 120,897
@mimih.officiel 2026-08-26 + 85,509 @miss_mfk 2025-01-01 + 103,338
@miss_mfk 2024-12-23 — all tagging @centrico_tanger (no profile
returned 2026-12-16; not proof the handle is free) instead of
@centrico_hospitality_tanger. A fifth @oulfaxoul item (2026-09-10)
is unmeasured, so true reach is at least 689,954. Own profile:
6,504 followers / 49 posts, no website link, 0/42 captions mention
centrico.ma or WhatsApp, stale «à partir de 400 DHS» (2025-01-04 vs
599–873 MAD/night), stale numbers incl. third phone +212655103556,
«Rue Flenrencia» typo. Creator-caption price/phone errors are not
asserted (full texts not in audit); messages phrase that conditionally
with a live re-verification gate.

## Tracking verdict
GA4 G-X3RQ865EGC distinguishes UTM sources with zero production or
setting changes via automatic session source/medium/campaign.
Existing consent-gated events: landing_view, unit_view,
whatsapp_click, booking_form_start, booking_request;
availability_search exists server-only first-party.
Missing: IG profile/link taps (owner Insights only),
booking_confirmed (not implemented; admin reservation attribution
already closes request→confirmed by channel/campaign). Nothing
activated. Caveats: consent subset, IG in-app referrer loss (UTMs
survive), first-touch sessionStorage, never merge GA4 + first-party.

## Five highest expected booking-impact actions
1. **Fix the profile leak (Gate 0):** UTM website link + WhatsApp
   link + approved bio + typo fix — 6,504 followers currently reach
   no booking route at all.
2. **Creator tag correction** on the 689,954-play reels after bio
   links are live, with approved texts and live re-verification.
3. **Management decisions** unblocking trust: third phone role,
   Lt 54/74, @centrico_tanger history (then iCal/WhatsApp/SMTP +
   cancellation/SLA from earlier phases).
4. **Publish the 30-day FR/AR calendar** with per-item UTMs and a
   pinned direct-booking reel (manual confirmation, pay on arrival).
5. **Weekly measurement loop** from Dec 19: IG Insights link taps +
   GA4/first-party funnel by campaign; targets only after baseline.

STOP — every external action waits for its checklist approval.
