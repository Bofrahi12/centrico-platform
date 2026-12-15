# CENTRICO — Admin Integration Center (staging, 2026-12-15)

Page: `/admin/integrations` on staging only. Production untouched.
Modules: iCal C1–C17 (Airbnb/Booking URLs, dry-run test, conflicts, manual
sync, explicit activation), WhatsApp Cloud API (WABA/phone/token/webhook/
templates, masked encrypted secrets, read-only connection test), Email/SMTP
(contact@centrico.ma on mail.centrico.ma, not Gmail; greeting test).
Wizard FR/AR with progress, save & resume (server-side), final report.
Secrets AES-256-GCM with INTEGRATIONS_ENCRYPTION_KEY host secret; saving
never activates; owner/admin only; same-origin CSRF guard; audit log.
NOT CONFIGURED until management supplies: iCal URLs per unit, Meta
identifiers/token/templates, SMTP password from technician.
