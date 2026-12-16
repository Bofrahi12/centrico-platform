# CENTRICO Phase 11 — Four-language H1 report (2026-12-16)

**Status: IMPLEMENTED ON STAGING (code), production untouched.**

## Defect (Phase 10)
All four homepage H1s were the English slogan “THE ART OF STAYING”
(`aria-label` on an `<h1>` wrapping aria-hidden animated words) — no
city, no apartment, no language signal, worst on `/ar`.

## Fix
- `components/views/HomeView.tsx`: slogan is now a visual-only
  `<p className="r26-hero-title" aria-hidden="true">` (same classes,
  same animation, same layout); the existing support line is now the
  single semantic `<h1 className="r26-hero-support">`.
- `lib/i18n/dict.ts`: `home.heroTitleA/B` localized descriptive H1:
  - FR: **Appartements meublés à Tanger**
  - AR: **شقق مفروشة في طنجة** (RTL inherited from page dir)
  - EN: **Furnished apartments in Tangier**
  - ES: **Apartamentos amueblados en Tánger**
- Exactly one `<h1>` in HomeView (test-asserted); other views already
  had one descriptive H1 each (apartment/property/landing/contact/
  reservation/policy — code-checked 2026-12-16).
- Design preserved: no CSS change, same font sizes/classes/order.
  The support line text changed from “Découvrez un séjour plus raffiné
  à Tanger” etc. to the descriptive H1; heroSub still carries
  Idrissia+Bendiban, 17 apartments, 599–873 MAD, direct booking,
  management confirmation, pay on arrival ×4.
- No keyword stuffing: one natural phrase per language matching the
  existing meta titles.

## Verification
`tests/phase11-2026-12-16.ts` 12/12; tsc clean; build OK.
Staging live H1 check recorded in the release-gate doc.
Rollback: revert the two files above.
