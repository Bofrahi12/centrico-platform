# CENTRICO — Unconfirmed data recovery table (2026-12-16)

No production, integration activation, or price change in this pass. Secrets must be entered only through the official Integration Center / Secure Vault, never chat, WhatsApp, code, logs, or Git.

## A. Recoverable from authorized sources / technical work

| Area | Current evidence/status | Recovery route | Needed access/credential type (no secret values) |
|---|---|---|---|
| Bedrooms/beds counts | Most counts documented; C10 bedrooms and C14/C15 beds disputed; bed types mostly unpublished; C7/C12 no individual Booking listing | Booking Extranet room/unit export or screenshots per hotel_id; Airbnb host listing export for C7/C12 | Management-authorized Booking/Airbnb access or exported evidence |
| C6/C7/C8/C10/C11 building assignment | CENTRICO 2 Bendiban address confirmed; unit-level assignment still provisional in evidence | Management unit-to-building map, door photos, Extranet address fields | Management confirmation document |
| C17 balcony | Photographed balcony; terrace wording unconfirmed | Management/photo verification | Original photo + management label |
| Missing photos | Entrance/exterior C5/C7/C8/C10/C12/C14; terrace C3/C9/C15 | Management originals upload | Original image files |
| SMTP status | contact@centrico.ma recipient configured; sending not configured; notifications logged_only | Integration Center SMTP test after management fills settings | SMTP host/port/security/username/password via secure entry |
| WhatsApp API status | Admin number/wa.me queue only; no automatic sending | Meta WhatsApp Business setup + Integration Center test | WABA ID, phone-number ID, permanent token, template names, webhook verify token via secure entry |
| iCal status | Code/Integration Center ready; 0/17 Airbnb + 0/17 Booking filled at last check; sync inactive | Management pastes per-unit .ics URLs, dry-run first | Airbnb/Booking iCal URLs via Integration Center |
| GA4/GSC/GBP | No verified GA4 ID, GSC access, or GBP manager access recorded | Management grants access; verify domain/sitemap; create/identify GA4 | Google account invitation / DNS TXT approval / GA4 measurement ID |
| Hosting/DB | App on management server behind free Render proxy; verified encrypted backups exist; old free Render Postgres expires 2027-01-10; proxy sleep + plain-HTTP last hop risk | Owner-account Cloudflare tunnel/Rules permission or technician sysctl/sudo + Caddy/TLS; retire proxy; scheduled backups/restore drills | Cloudflare permission or server admin action; hosting budget decision |
| Booking approver/calendar owner | Manual approval required; named approver/calendar owner and SLA not documented | Management names primary/backup approver and calendar owner | Names/roles/contact route, no passwords |

## B. Management-only decisions/facts

| Area | Missing decision/fact | Why it matters |
|---|---|---|
| C10 bedrooms | 1BR Booking-side vs 2BR Airbnb/site | Public specs/schema/filter accuracy |
| C14 beds | 2 vs 3 incl. sofa | Capacity/sleeping accuracy |
| C15 beds | 3 vs 2 incl. sofa; Booking checkout 00:00 error | Sleeping accuracy + OTA correction |
| C2 surface / other surfaces | C2 70 vs 45 m²; C7/C9/C10/C11/C12/C14 unknown | Listing accuracy |
| Balcony/terrace terms | Several units photographed/listed but terminology unconfirmed; only C4 terrace confirmed | Avoid overstating outdoor space |
| Policies | Deposit amount/%/deadline/RIB; payment methods beyond pay-on-arrival; ID documents; caution/damage process; check-in/out exceptions | Guest terms + Thierry deposit loop |
| Thierry booking | Availability/date blocking on Airbnb+Booking, summer total confirmation, deposit instructions | Prevent double booking / guest promise gap |
| Commercial terms | Management deposit amount already taken + written agreement status | Cash tracking + admin handover |
| Legal/NAP | Legal name/form, RC, ICE, IF, patente, representative, CNDP, official email, postal code 90000 vs 90060, Rue Florencia Lt 74 vs 4 Florencia St | Legal pages, GBP/citations/schema, payment KYB |
| Google/local | GBP eligibility/access, signage/reception proof, GSC/Bing ownership, GA4/Ads IDs and consent/legal approval | Measurement/local visibility |
| Hosting costs/risks | Long-term host/proxy/DB budget, backup retention, monitoring owner, Render free expiry/rollback retirement | Reliability/security/cost control |
| Operations ownership | Booking approver, calendar owner, OTA calendar blocker, guest-message owner, escalation SLA | Manual confirmation safety |

## Confirmed in this pass

- Pets strictly prohibited in all 17 apartments.
- CENTRICO 2 Bendiban address confirmed.
- 17 nightly prices preserved exactly; no price recovery/change requested in this pass.
