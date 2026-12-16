# CENTRICO — measurement plan, owner access checklist, Google Ads proposal
Date: 2026-12-16. Proposal/planning only. Nothing activated, no campaign
created, no money spent, no personal-data collection added.

## 1. Measurement plan (privacy-minimal)

Existing plumbing (verified in code): internal `analytics_events` with an
allowlist (`lib/stats.ts`): landing_view, building_view, unit_view,
guide_view, about_view, availability_search, booking_form_start,
booking_request, whatsapp_click, phone_click, language_switch,
search_result_click, gallery_open, faq_open, assistant_*. Server-only
events (booking_request, availability_search) cannot be forged via the
public beacon. Attribution (channel/source/medium/landing/referrer host)
is sanitized and stored on events and bookings — the first direct booking
(Thierry, 2026-12-14) was correctly attributed organic/google.
GA4: no real measurement ID configured (placeholder only, no gtag live);
visitor/session numbers are honestly reported as unavailable in admin
stats until the owner provides a real GA4 property. Do not invent them.

Funnel to report weekly (aggregate counts only, no names/emails/phones):
| Stage | Source event / record | Dimensions |
|---|---|---|
| Organic landing | landing_view + attribution channel=organic | landing page, language (path prefix), intent cluster (page group) |
| Apartment viewed | unit_view | unit slug, language, landing page |
| WhatsApp click | whatsapp_click | page, language, unit if any |
| Booking request submitted | booking_request (server) | unit, language, channel/source |
| Confirmed booking | reservations status=CONFIRMED | unit, channel/source, nights, total MAD |

Rules: aggregate reporting only; no cross-site tracking, no fingerprinting,
no personal data in event payloads; retention per existing DB policy;
activate GA4/GSC only with explicit owner authorization and a real ID
supplied through admin/env, never in chat.

Tracking gaps: (1) no GA4/GSC data until owner grants access (below);
(2) WhatsApp conversations after click are not attributable end-to-end
without WhatsApp API + click IDs — report clicks, not conversations;
(3) search queries/impressions only from Search Console once granted.

## 2. Owner access checklist (official permissions, never passwords)

Management grants access from their own Google account; nobody shares a
password in chat/WhatsApp/email.
- Google Search Console: property centrico.ma (domain property preferred)
  → Settings → Users and permissions → Add user (owner's chosen email),
  permission Full (or Owner if management agrees). Then submit
  https://centrico.ma/sitemap.xml and check coverage/hreflang reports.
- Google Analytics 4: create/choose the CENTRICO property under
  management's account → Admin → Property access management → add user
  (Analyst or Editor). Provide the real Measurement ID (G-…) through the
  admin/env channel for activation — only after explicit owner approval.
- Google Business Profile: management (profile owner/manager) → Business
  Profile settings → Managers → invite the chosen email as Manager.
  Verify name/address/phone/website match the site (CENTRICO 1 Idrissia,
  CENTRICO 2 Bendiban) before any edit; no duplicate profile creation.
- After grants: verify each access live, record date/granter/level in the
  admin decision tracker, and only then enable sitemap submission/GA4.

## 3. Google Ads proposal ONLY (not approved, nothing created)

Note: a prior Meta proposal (50 MAD/day) was explicitly NOT approved.
All budgets below are scenarios for owner decision, not commitments.

Campaign structure (Search, exact/phrase, Tangier + Morocco + FR/EN
diaspora geos to be confirmed by owner):
- FR high intent: location appartement tanger nuit; appartement meublé
  tanger réservation directe; location courte durée tanger; appartement
  familial tanger; appartement idrissia tanger; appartement bendiban tanger.
- EN high intent: furnished apartments tangier; short stay apartment
  tangier; direct booking apartment tangier; family apartment tangier;
  apartment rental tangier morocco.
Landing mapping: core/direct → home (FR `/`, EN `/en`); familial/family →
`/appartements-famille-tanger` (+`/en/…`); Idrissia → `/proprietes/centrico-1`;
Bendiban → `/proprietes/centrico-2`; courte durée/short stay → home with
date search. Ad copy must mirror site truth: manual confirmation, pay on
arrival, no online prepayment, no cheapest/guaranteed-savings claims.
Negative keywords (starter): gratuit, free, emploi, job, recrutement,
vente, acheter, achat, longue durée, location annuelle, monthly rent,
long term, pas cher extrême terms only if owner agrees, airbnb/booking
brand terms (avoid trademark bidding unless owner decides), hostel,
dortoir, camping.
Measurement events: whatsapp_click, booking_form_start, booking_request
(server), confirmed booking (offline import later, owner-approved only).
Budget scenarios (PROPOSALS): test 30 MAD/day × 14 days; standard
50 MAD/day × 30 days; peak season 100 MAD/day × 30 days — each gated on
GA4/GSC access, conversion tracking verified, and explicit owner approval
of budget + landing pages before any account/campaign creation.
