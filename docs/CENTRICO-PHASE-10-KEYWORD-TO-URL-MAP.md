# CENTRICO Phase 10 — Keyword-to-URL Map (summary)

**Written:** 2026-12-16 (Phase 10, Lane A) · **Machine-readable source:**
`CENTRICO-KEYWORD-TO-PAGE-MAP.csv` (28 rows after Phase 10 update, was 17).
This file summarises the CSV; if they ever disagree, the CSV row wins and
this summary is corrected. Production read-only; no change authorised here.

## What changed in the CSV (Phase 10)

- Added 11 seed-theme rows (volume NOT VERIFIED, impressions/clicks/position
  left blank — blank means unmeasured, never zero): `appartement meublé
  Tanger`, `location appartement Tanger`, `appartement vacances Tanger /
  location vacances Tanger`, `appartement familial Tanger`, `location courte
  durée Tanger`, `شقق مفروشة طنجة`, `كراء شقق طنجة`, `apartamentos alquiler
  Tánger`, `Tangier furnished apartments`, `شقق مفروشة في بندبان طنجة`,
  `شقق مفروشة في الإدريسية طنجة`.
- Corrected the stale `centrico 2 tanger` source note: slug
  `/proprietes/centrico-2` verified live 200 on 2026-12-16 (curl, title
  "CENTRICO 2 — Appartement meublé Bendiban Tanger | CENTRICO").
- No existing target URL, impression, click or source classification changed.
  Real-GSC rows keep their measured numbers; seed rows stay labelled seed.

## Map at a glance (one theme → one URL per language)

### Real GSC queries (3 months to 2026-12-14 — measured)
| Query | Imp/Clicks | Target URL |
|---|---|---|
| centrico tanger | 150/3 | https://centrico.ma/ |
| centrico 2 tanger | 87/2 | https://centrico.ma/proprietes/centrico-2 |
| centrico | 22/0 | https://centrico.ma/ |
| hotel centrico | 13/0 | https://centrico.ma/ |
| what hotels are available in tangier | 14/0 | https://centrico.ma/en |
| hoteles en tánger | 8/0 | https://centrico.ma/es |
| hotel barato tanger | 1/1 | https://centrico.ma/es |

### Seed themes (NOT verified volume — monitor in GSC, existing pages only)
| Theme | Lang | Target URL |
|---|---|---|
| appartement meublé Tanger · location appartement Tanger (par jour) | FR | `/` |
| appartements meublés Tanger location courte durée · location courte durée Tanger · appartement vacances Tanger | FR | `/appartements-centre-tanger` |
| appartement familial Tanger | FR | `/appartements-famille-tanger` |
| شقق مفروشة طنجة · كراء شقق طنجة · شقق مفروشة للكراء اليومي في طنجة · شقق للكراء في طنجة · كراء شقق يومي طنجة | AR | `/ar` |
| شقق عائلية في طنجة | AR | `/ar/appartements-famille-tanger` |
| شقق مفروشة في الإدريسية طنجة | AR | `/ar/proprietes/centrico-1` |
| شقق مفروشة في بندبان طنجة | AR | `/ar/proprietes/centrico-2` |
| furnished apartments in Tangier · Tangier furnished apartments · short stay apartments Tangier | EN | `/en` |
| apartamentos amueblados en Tánger · apartamentos alquiler Tánger · alquiler por días Tánger | ES | `/es` |

Unit pages (`/appartements/centrico-N` + mirrors, 68 URLs) target only their
own unit theme and are deliberately not rows in the CSV. Luxury/romantic/
guide themes keep their existing landings (`/appartements-luxe-tanger`,
`/sejour-romantique-tanger`, `/guide-tanger`, `/guide-idrissia-bendiban`)
per the 30-day plan §2; they enter the CSV only when GSC shows a real query
or a seed row is explicitly approved.

## Rules carried with the map

1. Variants fold into one target — no variant/doorway pages, ever.
2. Titles/H1s verified live 2026-12-16 are recorded in
   `CENTRICO-PHASE-10-SEO-GEO-OPPORTUNITIES.md` §1; the known gap is the
   slogan-only home H1 in all 4 languages (opportunity O1, owner approval).
3. A seed row graduates to "real" only with dated GSC numbers written into
   impressions/clicks/position + source. Until then: no volume claim.
4. Wrong-page check at the 2026-12-19 readout: `centrico 2 tanger` must land
   `/proprietes/centrico-2`; Arabic generic queries must land `/ar` pages,
   not FR. Record the Pages-report evidence in the baseline doc.
5. Fact claims in every target page: 599–873 MAD confirmed, manual
   confirmation, pay on arrival, WhatsApp 0660021117, Lt 74 / N°64 only.
