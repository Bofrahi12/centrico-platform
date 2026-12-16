# CENTRICO Phase 11 — Release gate (2026-12-16)

**STOP before production. Owner approval required to deploy.**

## Staging implementation
- Commit `bd0ab68aee72b81c25b3cdeb4d852bbf106c52f0` on
  `centrico-final-staging` (13 curated files, secrets scan clean).
- Code: `components/views/HomeView.tsx` (slogan visual-only, semantic
  H1), `lib/i18n/dict.ts` (H1 ×4), `components/ReservationForm.tsx`
  (summary loading state), `tests/phase11-2026-12-16.ts`, 9 docs.
- Staging live verified 2026-12-16: home ×4 200, exactly the new
  H1s — FR “Appartements meublés à Tanger”, AR “شقق مفروشة في طنجة”,
  EN “Furnished apartments in Tangier”, ES “Apartamentos amueblados
  en Tánger”; /reservation price labels present.
- Production untouched: centrico.ma still serves the old slogan H1
  (verified same check), 200. Thierry/prices/policies unchanged.

## Tests
phase11 12/12, tsc clean, build OK, SEO 42/42, phase5 15/15,
phase7 14/14, phase8 14/14, assistant 9/9.

## Production release procedure (on approval)
1. Fresh DB + code backup, verify.
2. Deploy pinned commit bd0ab68 via existing mechanism; no DNS/
   hosting/DB/price/policy/integration change.
3. Live verify home ×4 H1, one H1/page, 17 prices + two-night
   totals, availability accuracy, Thierry CONFIRMED 1,470 MAD
   unpaid, GA4 consent, sitemap 124, llms.txt.
4. IndexNow resubmit key pages.
Rollback: redeploy previous production snapshot (Phase 5+7+8
release) / revert the 3 code files; no migration to undo.

## Completed / Tested / Pending / Blocked / Next
- Completed: H1 ×4, homepage SEO/GEO verification, summary loading
  fix, IG/Maps/social packages, C1–C17 matrix, Dec 19 framework,
  mobile conversion report.
- Tested: above + staging live.
- Pending owner approval: production deploy of bd0ab68; IG package
  application; social publishing; GA4 booking_confirmed.
- Blocked by management: iCal/WhatsApp/SMTP fill, cancellation/SLA,
  Lt 54/74 + third phone verification, C10/C11 building, Thierry
  deposit/RIB.
- Recommended next action: approve production deploy, then Dec 19
  measurement before any impact claim.
