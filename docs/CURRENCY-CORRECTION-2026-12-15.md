# CENTRICO — Currency Correction (staging only, 2026-12-15)

## Bug
Owner mobile screenshot showed «درهم إماراتي / ليلة» (UAE Dirham).
Audit finding: no `AED` / `إماراتي` / `Emirati` string existed anywhere in
app/components/lib. Prices used bare «درهم» (AR) and bare `MAD` (FR/EN/ES),
which a browser translator can render as Emirati Dirham. Fix: explicit
Moroccan label everywhere, values unchanged.

## Labels now
- AR: `700 درهم مغربي / ليلة`
- FR: `700 Dirham marocain (MAD) / nuit`
- EN: `700 Moroccan Dirham (MAD) / night`
- ES: `700 Dírham marroquí (MAD) / noche`

Central formatters `formatMadLang` (lib/i18n/index.ts + lib/i18n/client.ts)
propagate to homepage cards, all 17 detail pages, search results, booking
form/panel, confirmation. Also updated: Collection card templates,
assistant copy (budget/from-price/estimate), WhatsApp estimate templates
(dict x4 + lib/whatsapp.ts), SEO price FAQ x4, booking notification bodies
x4, receipt, FR format helper, admin reservation total labels x4 + amount
field. Admin tables keep compact ISO code `MAD` (= Moroccan Dirham) and
schema `currenciesAccepted: MAD`, DB currency default `MAD` — already correct.

## Prices unchanged
C1 620, C2/C3/C4 735, C5 702, C6 669 (unverified), C7 658 (unverified),
C8 661, C9 744, C10 700 (management-approved), C11 744, C12 658
(unverified), C13/C14 744, C15/C16 669, C17 599 MAD/night indicative.
Booking.com remains authoritative pricing source; no conversion, no new rates.

## Design preserved
Floating assistant («مساعد»), WhatsApp button, black-and-gold identity,
apartment presentation untouched — no component/CSS/design file changed
except currency strings in Collection.tsx templates.

## QA
- `npx tsc --noEmit` PASS
- pricing-integrity 24/24 (incl. new exact-label + no-AED/no-bare-درهم checks)
- npm test 19/19, phase2 66/66, es-seo 120/120, management-facts 31/31,
  assistant 9/9, source-reconciliation 24/24, quality-gate 18/18,
  p0-booking 23/23
- `npm run build` PASS

Production untouched. Awaiting explicit owner approval before release.
