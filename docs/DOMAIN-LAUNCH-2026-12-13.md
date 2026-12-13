# CENTRICO — Domain launch status (2026-12-13)

## Done
- Render service `srv-dce29159el5s738houl0` (centrico-platform, Frankfurt, free):
  custom domains added via API 2026-12-13T17:22Z:
  - `centrico.ma` (apex, id cdm-dcfd8neq1p3s73dastq0) — verificationStatus: unverified
  - `www.centrico.ma` (id cdm-dcfd8neq1p3s73dastqg, redirectForName: centrico.ma) — unverified
- App already launch-ready: canonicals → centrico.ma; www→apex 308 in middleware;
  staging `X-Robots-Tag: noindex` applies ONLY to non-centrico.ma hosts and
  disappears automatically on the real domain (middleware.ts). No code change needed.

## Cloudflare DNS records to set (Render guidance for Cloudflare: CNAME, DNS-only)
In the centrico.ma zone, first LIST/backup all existing records (preserve MX/TXT/mail).
Then set exactly:
| Type  | Name | Target                        | Proxy    | TTL  |
|-------|------|-------------------------------|----------|------|
| CNAME | @    | centrico-platform.onrender.com | DNS only (grey) | Auto |
| CNAME | www  | centrico-platform.onrender.com | DNS only (grey) | Auto |
Remove/replace conflicting A/AAAA/CNAME on @ and www only. Keep DNS-only until
Render verification + TLS cert issued; proxy can be reconsidered after (Render
recommends DNS-only for cert renewal reliability).

## After DNS
1. Render dashboard/API: verify both domains; wait TLS issuance.
2. Check https://centrico.ma (FR), /ar, /en, /es, a unit page, /admin/login,
   sitemap.xml (100 URLs), robots.txt; confirm NO x-robots-tag on domain,
   www redirects to apex.
3. GSC: add Domain property centrico.ma (TXT via Cloudflare), submit
   https://centrico.ma/sitemap.xml. Bing Webmaster: import from GSC or verify + submit.
   (Needs user's Google access — not submitted yet.)
4. GBP: set website to https://centrico.ma once live.
5. Keep-alive cron can stay until Render paid upgrade decision; free Postgres
   decision before 2026-12-31 (expires 2027-01-10).
