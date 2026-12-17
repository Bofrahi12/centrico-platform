# CENTRICO Phase 13 — Staging Implementation Report (2026-12-16)

**Production untouched. No deployment to centrico.ma, no DB/price/
booking/availability/policy change, no social/GBP edit or publishing,
no ads/spend, no fake reviews/backlinks/traffic.**

## Implemented on staging (one safe, justified change)
Phase 10 conversion backlog **P5**: an honest "ask us" WhatsApp cue
under the apartment details grid, shown **only** where a disputed or
building spec is omitted — exactly C2 (surface), C10 (bedrooms +
building), C11 (building), C12–C15 (beds). Copy ×4 languages asserts
no new fact: "we will only confirm what is verified for this
apartment", tracked `whatsapp_click` with
`location: unit_details_ask` + unit context.
- File: `components/views/ApartmentView.tsx` (remote diff verified:
  Phase 13 hunks only)
- Test: `tests/phase13-2026-12-16.ts`
- Commit: `02ce89722f29fa903d86a6c9e94217f175512ebd` on
  `centrico-final-staging` (11 curated files, secrets scan clean —
  `ask-us` false positive only)
- Rollback: revert that commit on staging; production unaffected.

## Tests (2026-12-16)
- `tsc --noEmit` clean; production build OK (53 static pages)
- phase13 10/10 · phase12 29/29 · phase11 12/12 · SEO 42/42
- 17 prices exact in phase13/phase12 tests:
  620,735,735,735,702,873,658,661,744,700,744,658,744,744,669,669,599
- Booking regression covered by SEO suite funnel tests (request
  pending, never auto-confirmed; WhatsApp click ≠ booking)

## Staging live verification
- `centrico-staging.onrender.com/appartements/centrico-13` 200 with
  FR cue; `/ar|/en|/es` mirrors 200 with localized cue
- Unaffected unit C3: 200, no cue (correct gating)
- Production `centrico.ma/appartements/centrico-13` 200, **no cue**
  (untouched, as required)
- Real-device/CWV: NOT VERIFIED. Thierry booking: no code path
  touched; prices asserted exact.

## Deliverables
1. `CENTRICO-PHASE-13-INSTAGRAM-GROWTH-PACKAGE.md`
2. `CENTRICO-PHASE-13-GBP-AUDIT.md`
3. `CENTRICO-PHASE-13-LOCAL-SEO-KEYWORD-DATABASE.md` (133 rows:
   7 real-GSC, 126 seed NOT VALIDATED)
4. `CENTRICO-PHASE-13-COMPETITOR-INTELLIGENCE.md`
5. `CENTRICO-PHASE-13-ORGANIC-MARKETING-CALENDAR-30D.md`
6. `CENTRICO-PHASE-13-SEO-ARTICLE-PLAN-12.md`
   (+ `CENTRICO-PHASE-13-LANGUAGE-STRATEGIES.md`)
7. `CENTRICO-PHASE-13-DIRECT-BOOKING-CONVERSION-AUDIT.md`
8. This report
9. `CENTRICO-PHASE-13-OWNER-APPROVAL-CHECKLIST.md`

## Classification summary
- **READY:** all packages above; staging cue implemented/tested.
- **OWNER APPROVAL:** production deploy of `02ce897`, IG profile
  fix + calendar publishing, creator outreach, GBP draft pasting
  by management, new article pages, GA4 booking_confirmed.
- **BLOCKED:** third phone, Lt 54/74 + postal, C10/C11 building,
  spec verification, iCal/WhatsApp/SMTP, cancellation/SLA,
  Thierry deposit/RIB, legal identity.
- **NOT RECOMMENDED:** handle rename, OTA bio links, old-caption
  edits, ads/boosts, bought links/reviews, doorway pages,
  unsupported-claim keywords, GBP claim/edit, ES-led Phase 13.

## 5 highest-impact actions for real direct bookings
1. Fix Instagram profile leak (UTM website link + bio + typo/phone)
   — Gate 0 before any posting.
2. Creator tag correction (689,954 plays → dead @centrico_tanger).
3. Management fills iCal/WhatsApp/SMTP + approves cancellation/SLA.
4. Publish 30-day FR/AR calendar with per-item UTM measurement.
5. Dec 19 + weekly GSC/GA4 loop before targets/new pages.

**STOP before production deployment — owner approval required.**
