# CENTRICO GEO / AI Visibility Audit — Day 3, 2026-12-16
Staging only; production untouched (9717c9b + GA4). No AI citation/ranking guarantee.
## Verified
- VERIFIED: llms.txt concise factual entity summary: 17 units, two addresses (Lt 74), booking=manual confirmation, pay on arrival/no prepayment, cancellation pending, pets prohibited, check-in/out, parking, prices 599–873 + per-unit list, Maps profile links, sourced-ratings attribution rule, needs-confirmation section (postal code, C2/C10/C14/C15 disputes).
- VERIFIED: robots.txt allows GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot, Google-Extended, Bingbot, Applebot-Extended; disallows /admin /api/ only.
- VERIFIED: FAQ answers independently understandable (payment, confirmation, parking, pets, cancellation pending, distances indicative).
- VERIFIED (SERP sample 2026-12-16, browser.search): FR centrico.ma 1st result on Idrissia/Bendiban/direct-booking queries; AR/EN/ES domain absent, presence via Airbnb/mirrors. Tool order only, not Google rank claim.
## Fixed on staging
- FIXED ON STAGING: price-per-night FAQ x4 (599–873 MAD, direct booking, pay on arrival) in lib/i18n/dict.ts — citable direct answer.
- FIXED ON STAGING: entity spelling variants Drissia/Ben Dibane/الدريسية + ES disambiguation (barrio Idrissia Tánger, Bendiban Tánger no Fnideq/Casablanca) in dict/guide-compare/llms.txt.
## Blocked / approval
- BLOCKED: marriage-certificate/family documents policy — rivals state it, Centrico management has not confirmed; not published.
- BLOCKED: OTA mirror stale facts (pets allowed, 4 Florencia, 24h reception) — management/OTA correction, not site work; GBP profiles must not be claimed/edited (owner rule).
- REQUIRES OWNER APPROVAL: production deploy of Day 3 changes.
- NOT SUPPORTED BY EVIDENCE: any AI Overview/ChatGPT/Perplexity inclusion claim; llms.txt does not guarantee citation.
