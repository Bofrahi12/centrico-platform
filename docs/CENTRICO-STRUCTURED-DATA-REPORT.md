# CENTRICO Structured Data Report — Day 3, 2026-12-16
Crawl of 124 production URLs, JSON-LD parsed.
## Verified
- VERIFIED types: BreadcrumbList 120, FAQPage 96, WebPage 84, Apartment 68 (17x4), Organization 36, ItemList 16, LodgingBusiness 12, Article 8, WebSite 4, ContactPage 4, AboutPage 4. No parse errors.
- VERIFIED: Apartment offers carry confirmed prices (620,735,735,735,702,873,658,661,744,700,744,658,744,744,669,669,599 MAD); addresses Lt 74 site version; Maps hasMap/sameAs to correct Hôtel Centrico 1/2 profiles with profile coordinates; no aggregateRating fabricated (Maps ratings stay on Maps); no starRating claim.
- VERIFIED: FAQPage only where FAQ visible; LodgingBusiness used for the two buildings (apparthotel), not misleading Hotel classification per unit (Apartment per unit).
- NOT SUPPORTED BY EVIDENCE: adding LocalBusiness/Hotel schema for manipulation — not done.
- FIXED ON STAGING: new price FAQ flows into existing FAQPage schema automatically (dict-driven), schema=visible content preserved.
- REQUIRES OWNER APPROVAL: production deploy.
