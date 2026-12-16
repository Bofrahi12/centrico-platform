# CENTRICO — Social Media Audit

**Audit date:** 2026-12-16 (Africa/Casablanca)  
**Scope:** public / read-only only. Nothing was published, edited, messaged, followed, or liked.  
**Method:** Instagram read-only connector (`profile`, `posts`, `account-search`), Facebook read-only connector (`pages list` for Pages managed by the connected user), web search, live fetch of https://centrico.ma/ on 2026-12-16, and the site codebase (`lib/contact.ts`, `lib/seo.ts`, `components/Chrome.tsx`).  
**Classifications used:** `VERIFIED` · `REQUIRES OWNER APPROVAL` · `BLOCKED` · `NOT AVAILABLE` · `NOT MEASURABLE YET`

> Every number below is dated. Follower/like/play counts are snapshots at retrieval on **2026-12-16**, not live guarantees. No count is reported for any account that was not actually seen.

---

## 1. Executive summary

| # | Finding | Classification |
|---|---|---|
| 1 | Instagram **@centrico_hospitality_tanger** is the only official social account that could be found and verified. **6,504 followers, 49 posts, 267 following on 2026-12-16** (task brief: ~6,508 followers / 49 posts on 2026-12-14 — i.e. −4 followers in two days; do not over-interpret). | VERIFIED |
| 2 | **No website link on Instagram at all**: `website: null`, `bio_links: []` on 2026-12-16. centrico.ma is absent from the bio, from business info, and from all 42 own-authored captions analysed (0/42 mention centrico.ma, 0/42 say "link in bio"). The single biggest conversion leak. | VERIFIED |
| 3 | Bio phones match the site (0539434740 / +212660021117), **but Instagram business-info phone is a third number, +212655103556**, which appears nowhere on centrico.ma. One of the two surfaces is wrong, or the third number needs an explicit role. | VERIFIED (discrepancy) / REQUIRES OWNER APPROVAL (fix) |
| 4 | Bio address contains a typo — **"Rue Flenrencia"** [sic] instead of Rue Florencia — and writes Idrissia as "Lt 64" while the site writes "Av Tarik Ibn Ziad N°64". | VERIFIED |
| 5 | Posting cadence is sparse and bursty: **6 own posts in 2026** (Jan ×3, Apr ×1, Nov ×2), including a **214-day gap** (2026-04-04 → 2026-11-05). Last own post 2026-11-23, i.e. 23 days before this audit. | VERIFIED |
| 6 | Creator/collab reels about Centrico reach far more people than own posts (e.g. 380,210 plays on a 2026-09-07 creator reel, snapshot 2026-12-16) **but several tag `@centrico_tanger`, a handle for which no profile was returned** — the traffic leaks to a dead/wrong handle instead of @centrico_hospitality_tanger. | VERIFIED |
| 7 | No official Facebook Page, TikTok, YouTube, LinkedIn or X account was findable publicly on 2026-12-16, and the site links to none of them (footer + schema `sameAs` list Instagram only). Absence from search is not proof of non-existence (login walls, unindexed Pages). | NOT AVAILABLE |
| 8 | Social → booking conversion cannot be measured today: no UTM link in bio, no link clicks to count. | NOT MEASURABLE YET |
| 9 | Instagram Insights (reach, profile visits, story views, DM response time) are inaccessible: Centrico is not among the Instagram accounts linked to the connector, and no owner access was used. | BLOCKED |

**Bottom line:** the audience exists (6,504 followers on 2026-12-16) and creator content proves demand, but the profile does not route anyone to centrico.ma or WhatsApp booking, carries a conflicting phone number and a misspelled street, and posts too rarely to stay visible. All fixes below are proposals — **REQUIRES OWNER APPROVAL** before anyone touches the account.

---

## 2. Account inventory

### 2.1 Instagram — VERIFIED

- URL: https://www.instagram.com/centrico_hospitality_tanger/
- Display name: `CENTRICO HOSPITALITY TANGER` · business account · public · **not verified** (2026-12-16)
- **6,504 followers · 49 posts · 267 following** (2026-12-16, connector `profile`). Prior reading supplied in the brief: ~6,508 followers / 49 posts on 2026-12-14.
- Profile picture present (not anonymous). Visual/grid quality was not assessed from image files in this text-only audit — see §9 limitations.
- Account search for "Centrico Tanger" on 2026-12-16 returned exactly one match: this account. No second official-looking Centrico Tanger Instagram account was found.
- The site corroborates ownership: footer link and Organization schema `sameAs` both point to this handle (`components/Chrome.tsx`, `lib/seo.ts`), and the About copy names `@centrico_hospitality_tanger` in FR/EN/AR/ES.

### 2.2 Facebook — NOT AVAILABLE (not findable)

- Web searches on 2026-12-16 (`"Centrico Hospitality" Tanger Facebook`, `site:facebook.com "CENTRICO HOSPITALITY" Tanger`, `site:facebook.com Centrico Tanger appartements Bendiban Idrissia`, phone-number searches) returned **no Centrico Hospitality Page** — only unrelated Tangier real-estate/hotel posts.
- Read-only `facebook-cli pages list` on 2026-12-16 returned 3 Pages managed by the connected user; **none is Centrico**. This only proves Centrico is not managed by that user — management may hold a Page separately.
- centrico.ma contains no Facebook link (code search, 2026-12-16).
- Classification: **NOT AVAILABLE**. A Page may exist behind Facebook's login wall or be unindexed; only management can confirm. Do not create a duplicate Page before asking — **REQUIRES OWNER APPROVAL**.

### 2.3 TikTok — NOT AVAILABLE (not findable)

- Searches on 2026-12-16 (`"Centrico Hospitality" Tanger TikTok`, `site:tiktok.com Centrico Tanger hospitality`, handle variants) returned no Centrico Tanger account — results were unrelated "céntrico" (Spanish for "central") content.
- centrico.ma contains no TikTok link. No follower count is reported because no account was seen.
- Classification: **NOT AVAILABLE** (same caveat as Facebook).

### 2.4 Other platforms — NOT AVAILABLE

- YouTube / LinkedIn / X searches for "Centrico Hospitality Tanger" on 2026-12-16 found no official account. The site's schema `sameAs` lists only Instagram + the two Google Maps profiles.
- WhatsApp is a contact channel, not a social profile: site CTA is `wa.me/212660021117` (VERIFIED live on centrico.ma, 2026-12-16). Whether a WhatsApp Business catalogue/profile exists is **BLOCKED** (needs owner phone/API access; site docs state no WhatsApp Business API is connected).

---

## 3. Instagram profile audit (2026-12-16)

### 3.1 Bio as retrieved — VERIFIED

```
Réservez un logement d’exception à Tanger
 📞Info/Rés: 0539434740 / +212660021117
📍Bendiban Rue Flenrencia Lt 74
📍Idrissia Av Tarik Ibn Ziad Lt 64
```

Issues, in order of impact:

1. **No link.** `website: null`, `bio_links: []`. A follower who wants to book must copy a phone number by hand. centrico.ma is never mentioned. — VERIFIED
2. **Street-name typo:** "Rue **Flenrencia**" vs site "Rue **Florencia** Lt 74, Bendiban". A guest copying this into Maps gets a worse result. — VERIFIED
3. **Address format drift:** bio "Idrissia Av Tarik Ibn Ziad **Lt 64**" vs site "Av Tarik Ibn Ziad **N°64**, Idrissia". Same place, two writings. — VERIFIED
4. **No differentiators the site leads with:** no "17 appartements", no "réservation directe", no "paiement à l'arrivée", no "The Art of Staying" slogan, no mention that there are two addresses with different unit types (Idrissia = four 2-bedroom units; Bendiban = thirteen mostly 1-bedroom units). "Logement d'exception" is generic. — VERIFIED
5. **French only.** The site serves FR/AR/EN/ES; the bio serves FR only. Arabic-speaking and Spanish guests (Tangier's two biggest inbound audiences) get no signal. — VERIFIED
6. **CTA is a phone call** ("Info/Rés: …"). Site CTA is WhatsApp message / direct booking. Bio does not say the mobile is on WhatsApp. — VERIFIED

### 3.2 Business info as retrieved — VERIFIED

| Field | Instagram (2026-12-16) | centrico.ma (2026-12-16) | Match? |
|---|---|---|---|
| Mobile / WhatsApp | Bio: +212660021117 · **Business info: +212655103556** | +212 6 60 02 11 17 (`wa.me/212660021117`) | ⚠️ Business-info number conflicts |
| Landline | Bio: 0539434740 | 05 39 43 47 40 | ✅ |
| Website | *(empty)* | centrico.ma | ❌ Missing on Instagram |
| Email | *(empty)* | contact@centrico.ma exists as admin-alert recipient; sending not configured | ⚠️ Owner to confirm public email |
| Category | *(empty)* | Apparthôtel / appart-hôtel de luxe | ❌ Missing on Instagram |
| Description | *(empty)* | Full FR/AR/EN/ES descriptions | ❌ Missing on Instagram |
| Street address | Idrissia Av Tarik Ibn Ziad N 64 (one address only) | Two addresses: Idrissia N°64 + Bendiban Rue Florencia Lt 74 | ⚠️ Bendiban absent from business info |
| Postal code | 90060 | Site schema deliberately omits postal code (records disagree 90000 vs 90060) | ⚠️ Unconfirmed — owner to settle |
| City | *(empty; country = Morocco)* | Tanger | ⚠️ Incomplete |

Site contact source of truth is `lib/contact.ts`: WhatsApp `212660021117`, landline `212539434740`. The Instagram business-info number **+212655103556** also appears in old captions (2023-12-19, 2024-12-19), so it was once a public reservations number. Management must state whether it is still answered, and if not, remove it everywhere — **REQUIRES OWNER APPROVAL**.

### 3.3 Brand consistency — VERIFIED (partial)

- ✅ Name matches site branding (CENTRICO HOSPITALITY / CENTRICO HOSPITALITY TANGER).
- ✅ Both neighbourhoods named (Bendiban + Idrissia), matching the site's two-address structure.
- ❌ Slogan absent ("The Art of Staying" on site; nothing on Instagram).
- ❌ Visual identity (black/gold site theme vs profile picture / highlight covers / grid) could not be verified in this text-only audit — **NOT MEASURABLE YET** without viewing the grid; owner screenshot check recommended.
- ❌ Not a verified account (no badge). Meta Verified is a paid owner decision — **REQUIRES OWNER APPROVAL**, not assumed necessary.

---

## 4. Content audit — Instagram posts

**Sample:** connector `posts` query on 2026-12-16 returned 51 items: **42 own-authored** posts/reels (used for all caption statistics below) + 9 other-authored items mentioning/tagging Centrico (analysed separately in §4.4). Profile post count is 49; the 42-vs-49 reconciliation (collabs counting toward the grid, items not returned) is **NOT MEASURABLE YET** from the connector alone, so caption stats use the 42-item own-authored sample and totals use the profile count.

### 4.1 Cadence — VERIFIED

Own posts by month (42-item sample): 2023-12 ×5 · 2024-02 ×5 · 2024-03 ×1 · 2024-10 ×3 · 2024-12 ×5 · 2025-01 ×3 · 2025-02 ×1 · 2025-03 ×2 · 2025-06 ×2 · 2025-07 ×1 · 2025-11 ×6 · 2025-12 ×2 · **2026-01 ×3 · 2026-04 ×1 · 2026-11 ×2**.

- **6 own posts in the first ~11.5 months of 2026**; 8 in the last 12 months before 2026-12-16.
- Longest gaps: **228 days** (2024-03-12 → 2024-10-26), **214 days** (2026-04-04 → 2026-11-05), 117 days (2025-07-06 → 2025-11-01).
- Last own post: **2026-11-23** reel (32 likes, 1,038 plays at 2026-12-16 snapshot) — https://www.instagram.com/reel/DgFLHgxu7qN/
- Format mix (42): 18 videos/reels, 14 carousels, 10 single images. Recent output is reel-led, which fits the platform; volume is the problem, not format.

### 4.2 Engagement snapshot — VERIFIED (2026-12-16)

- Likes: median **42**, mean 41.4, range 8–114 (n=42). Median likes ÷ followers ≈ **0.65%** (42 / 6,504, both 2026-12-16).
- Comments: median **1**, total 89 across 42 posts, max 11. Conversation is minimal; questions in comments (location, booking, "for sale?") were visible in search summaries, e.g. on the 2025-11-14 "coming soon" reel — reply speed/quality is **BLOCKED** (needs owner access) and should be checked by management.
- Reel plays: median **3,108**, max **57,584** (2024-12-30 reel, https://www.instagram.com/reel/DEOF64SM6--/ , 114 likes / 11 comments — the account's best own post in the sample). Recent reels play far below that (972–4,668 plays for the four 2026 reels), consistent with the cadence gaps.
- Saves, shares, reach, profile visits: **BLOCKED** (Insights, owner-only).

### 4.3 Captions, CTA, language, locations — VERIFIED

Of 42 own captions:

| Check | Result |
|---|---|
| Mentions centrico.ma | **0 / 42** |
| "Link in bio" / "lien en bio" | **0 / 42** |
| Mentions WhatsApp | **0 / 42** |
| Contains a phone number | 6 / 42 (incl. outdated numbers, see below) |
| "DM" CTA | 1 / 42 (2026-01-10 carousel) |
| Réserver/réservation wording | 5 / 42 |
| Hashtags | 26 / 42 (median 5 hashtags) |
| Empty caption | **6 / 42** (all reels, e.g. 2025-07-06, 2025-11-01/03/07/21, 2026-04-04) |
| Location tag present | 27 / 42 — almost all generic "Tangier/Tanger"; only 1 neighbourhood tag ("Ben Diban Tanger", 2025-01-04); no Idrissia location tag seen |
| "Idrissia" in caption | 10 / 42 |
| "Bendiban" in caption | **1 / 42** (Rue Florencia appears once, 2025-02-21) — despite Bendiban holding 13 of 17 units |
| Price in caption | 1 / 42 — a stale "à partir de 400 DHS" New Year offer (2025-01-04) that no longer matches site prices (599–873 MAD/night on 2026-12-16) and should not be reused |

**Language mix (indicative, caption text):** early content (2023-12 → 2024-03) is mostly English; from 2024-10 it shifts to French; Arabic appears only in 2/42 captions (Ramadan/Eid greetings, 2025-03-01 and 2025-03-30); Spanish appears once, with an error ("Muy contentos de **recebir**…", 2024-02-29). No caption is quadrilingual; none mirrors the site's FR/AR/EN/ES parity. Hashtag-only/empty captions (6) carry no language at all.

**Copy quality:** recurring typos undermine the luxury positioning — bio "Flenrencia", captions "l'**ammour**" (2025-06-16), "place to **blong**" (2024-12-23), "#**moroco**" / "notre 5 nouveaux appartements" (2025-11-14), "#**hapiness**" (2025-12-20). Themes themselves are on-brand: apartment walkthroughs, romantic/birthday surprises, "new apartment" reveals, guest-opinion reposts (2024-02).

**Stale contact data in old captions — VERIFIED:** +212663004373 and +212655103556 (2023-12-19), +212655103556 again (2024-12-19), landline +212539426073 (2025-01-04, 2025-01-13) — none of these three numbers is on centrico.ma today. Old posts keep surfacing in search, so management should decide: edit captions, pin a corrected contact post, or leave as history — **REQUIRES OWNER APPROVAL** (caption edits on published posts are an owner action; none was made here).

### 4.4 Creator / collab content — VERIFIED, and leaking

Other-authored items returned with the profile query (snapshot 2026-12-16):

| Date | Author | Plays | Likes | Note |
|---|---|---|---|---|
| 2026-12-12 | @vertex_web1 | — | — | Centrico FPV/drone reel, tags the correct handle in the 2026-11-26 companion post |
| 2026-11-26 | @vertex_web1 | — | — | "Tanger From Above", FR/AR/EN caption, correct @centrico_hospitality_tanger tag |
| 2026-11-05 | @anasattou | — | — | Arabic intro reel, correct tag |
| 2026-10-17 | @shaimae_omr | 11,602 | 82 | Darija caption |
| 2026-09-10 | @oulfaxoul | — | — | Tags **@centrico_tanger** |
| 2026-09-07 | @oulfaxoul | **380,210** | 15,871 | Tags **@centrico_tanger** — biggest Centrico reach seen, pointing at the wrong handle |
| 2026-08-26 | @mimih.officiel | 120,897 | 2,787 | Tags **@centrico_tanger** |
| 2025-01-01 / 2024-12-23 | @miss_mfk | 85,509 / 103,338 | 1,255 / 1,610 | Tags **@centrico_tanger** |

`profile --username @centrico_tanger` on 2026-12-16 returned **no profile** (empty result — not proof the handle is free or reserved). Either creators were given the wrong handle, or an old handle was renamed without telling partners. Fix: give every creator a one-line brief with the exact handle + centrico.ma link, and ask past creators to correct captions where possible — **REQUIRES OWNER APPROVAL** (outreach is an owner action; nothing was messaged in this audit).

### 4.5 Highlights — partially VERIFIED

Connector `posts --post-types HIGHLIGHT` on 2026-12-16 returned **40 highlight items across 7 collections**, newest item 2026-09-18, oldest 2025-01-01. Highlight **titles and covers are not returned** by the connector, so whether they are named/ordered usefully (Réserver / Idrissia / Bendiban / Avis…) is **NOT MEASURABLE YET** without an owner screenshot or app check.

---

## 5. Cross-surface consistency (social vs site)

| Element | Instagram | centrico.ma | Verdict |
|---|---|---|---|
| Brand name | CENTRICO HOSPITALITY TANGER | CENTRICO / Centrico Hospitality | ✅ |
| Slogan | — | "The Art of Staying" | ❌ absent on social |
| Inventory | "un logement" (singular, generic) | 17 apartments, 2 addresses | ❌ undersold |
| Idrissia address | Av Tarik Ibn Ziad Lt 64 | Av Tarik Ibn Ziad N°64, Idrissia | ⚠️ format drift |
| Bendiban address | Rue **Flenrencia** Lt 74 | Rue Florencia Lt 74, Bendiban | ❌ typo |
| WhatsApp/mobile | +212660021117 (bio) / +212655103556 (business info) | +212 6 60 02 11 17 | ⚠️ third number |
| Landline | 0539434740 | 05 39 43 47 40 | ✅ |
| Website link | none | — | ❌ no route social → site |
| Booking CTA | phone numbers in bio | direct booking + WhatsApp, pay on arrival, admin confirmation | ❌ CTA mismatch |
| Languages | FR (bio), FR/EN mix (captions), AR ×2, ES ×1 | FR/AR/EN/ES full parity | ❌ |
| Social links on site | — | Instagram only (footer + `sameAs`) | ✅ consistent with §2 findings |
| Prices | stale 400 DHS offer (2025-01-04) | 599–873 MAD/night confirmed (2026-12-16) | ❌ stale social price |

---

## 6. Proposals — ALL REQUIRE OWNER APPROVAL

Nothing below has been applied. Each item needs management approval and an owner-side account action.

### 6.1 Bio text (4 languages; Instagram limit 150 characters — counts verified)

Only one bio can be live at a time. Recommendation: **FR primary** (current audience + site default), or the FR/AR compromise. EN/ES variants are for campaigns/rotation or a future second account — not simultaneous.

**FR (129 chars) — recommended**
```
17 appartements meublés à Tanger
📍 Idrissia · Bendiban
Réservation directe · paiement à l’arrivée
WhatsApp : +212 6 60 02 11 17 👇
```

**AR (102 chars)**
```
17 شقة مفروشة في طنجة
📍 الإدريسية · بندبان
حجز مباشر · الدفع عند الوصول
واتساب: ‎+212 6 60 02 11 17‎ 👇
```

**EN (116 chars)**
```
17 furnished apartments in Tangier
📍 Idrissia · Bendiban
Book direct · pay on arrival
WhatsApp: +212 6 60 02 11 17 👇
```

**ES (125 chars)**
```
17 apartamentos amueblados en Tánger
📍 Idrissia · Bendiban
Reserva directa · pago a la llegada
WhatsApp: +212 6 60 02 11 17 👇
```

**FR/AR compromise (119 chars)**
```
17 appartements meublés à Tanger · 17 شقة مفروشة بطنجة
📍 Idrissia · Bendiban
Réservation directe · حجز مباشر
WhatsApp 👇
```

Landline (05 39 43 47 40) moves to business-info fields rather than the bio, to keep the bio scannable; owner may reverse that choice.

### 6.2 Links (the critical fix)

1. **Primary bio link:** `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=direct_booking` (pattern already documented in `docs/CONTROLLED-EARLY-LAUNCH-2026-12-15.md`).
2. **Second link (WhatsApp):** `https://wa.me/212660021117?text=Bonjour%20CENTRICO%2C%20je%20souhaite%20r%C3%A9server%20un%20appartement%20%C3%A0%20Tanger.` — prefilled FR; owner to approve wording.
3. Business-info fields: website = centrico.ma; category = hotel/aparthotel equivalent offered by Instagram; description = one line per §6.1 FR; phone = +212660021117 (**remove/replace +212655103556 unless management confirms it is still a staffed reservations line**); address = confirm which single address Instagram should carry (Idrissia N°64) and settle postal code 90000 vs 90060 before publishing either.
4. Fix bio typo "Flenrencia" → "Florencia" and "Lt 64" → "N°64" even if the full bio rewrite is deferred.

### 6.3 Highlights (titles ≤16 chars, covers in site black/gold)

Proposed set/order: **Réserver** (how direct booking + pay-on-arrival works) · **Idrissia** · **Bendiban** · **Appartements** (one story per unit, C1–C17) · **Surprises** (romantic/birthday) · **Avis** (sourced Booking/Airbnb notes with dates, mirroring site honesty rules) · **Tanger** (guide content) · **Accès** (addresses, parking-in-street, check-in 14:00–23:00). Existing 7 collections (§4.5) should be renamed/reordered to match, after owner confirms current titles.

### 6.4 CTA system

- **Pinned post/reel (new):** 20–30s walkthrough of one Idrissia + one Bendiban unit, on-screen text FR + AR: "17 appartements à Tanger — réservation directe sur centrico.ma, paiement à l'arrivée", caption with link-in-bio + WhatsApp. Pin it; it becomes the answer to every "prix ? / où ?" comment.
- **Caption template (every post):** hook line (unit + neighbourhood) → 1 proof line (capacity/terrace/surprise) → CTA line rotating FR/AR/EN/ES ("Réservez en direct — lien en bio" / "احجزوا مباشرة — الرابط في البايو" / "Book direct — link in bio" / "Reserva directa — enlace en la bio") → 5 hashtags max, always including #Tanger and the neighbourhood. No empty captions; no prices unless re-confirmed the same week.
- **Location tags:** use the most specific tag available per post (neighbourhood/building), not generic "Tangier"; alternate Idrissia/Bendiban so Bendiban (13/17 units) stops being invisible (currently 1/42 captions).
- **Creator brief (one line, sent before any collab):** exact handle @centrico_hospitality_tanger + centrico.ma link + "tag the location". Ask @oulfaxoul / @mimih.officiel / @miss_mfk to correct @centrico_tanger tags if they are willing — owner outreach only.
- **Comment handling:** answer price/location questions with the pinned-post link + WhatsApp, same day; current response practice is unverified (BLOCKED, §4.2).

### 6.5 Cadence & content (proposal, no results promised)

- Minimum viable rhythm: **2–3 posts/week** (1 reel walkthrough, 1 carousel unit spotlight, 1 story set), alternating Idrissia/Bendiban and FR/AR captions, EN/ES at least monthly. This replaces the 2026 pattern of 6 posts with a 214-day silence.
- Reuse proven themes: romantic surprises (best own reel, 57,584 plays), before/after furnishing (2025-12-20), guest opinions (2024-02 series), drone/FPV (2026-11/12 creator reels).
- Every unit C1–C17 gets one spotlight post linked (in caption text) to its centrico.ma page name, so social search and site search reinforce each other.

### 6.6 Facebook / TikTok decision — REQUIRES OWNER APPROVAL

- First, management confirms whether official accounts already exist (§2.2–2.3: NOT AVAILABLE publicly). If they exist, supply URLs and repeat this audit on them; add links to site footer + `sameAs` only after verification.
- If they do not exist: creating a Facebook Page (same name/handle pattern, centrico.ma link, WhatsApp CTA button, both addresses) is the higher-value step for the Moroccan/French family audience; TikTok can repurpose the same reels. Username availability on either platform was **not** checked and must not be assumed. No account was created in this audit.

### 6.7 Measurement — NOT MEASURABLE YET, fixable

- With §6.2 UTM links live, site attribution (which already recognises instagram/facebook/tiktok referrers, `lib/attribution.ts`) + GA4 can report social sessions → booking requests. Until then, social ROI is unmeasurable and no figure should be quoted.
- Monthly owner-side snapshot (5 min in app): followers, profile visits, link taps, top reel plays, DM count — dated, appended to this file. Insights access for an analyst is an owner grant, never assumed.

---

## 7. Priority order (owner approval each step)

1. **Add centrico.ma UTM link + WhatsApp link to bio** (§6.2) — one setting, closes the biggest leak.
2. **Fix "Flenrencia" typo + settle the +212655103556 business-info phone** (§3.2, §6.2.3).
3. **Adopt FR (or FR/AR) bio** (§6.1) and fill category/description/website fields.
4. **Creator handle correction** @centrico_tanger → @centrico_hospitality_tanger (§4.4).
5. **Pinned booking reel + caption template + 2–3 posts/week** (§6.4–6.5).
6. **Highlights rename/reorder** (§6.3) after confirming current titles.
7. **Confirm/create Facebook (then TikTok)** (§6.6); only then add site links/`sameAs`.
8. **Monthly dated metrics snapshot** (§6.7).

---

## 8. Evidence index

| Claim | Source | Date |
|---|---|---|
| 6,504 followers / 49 posts / 267 following; bio text; website & bio_links empty; business phone +212655103556; Idrissia address; zip 90060; not verified | Instagram connector `profile --username @centrico_hospitality_tanger` | 2026-12-16 |
| ~6,508 followers / 49 posts; bio phones | Task brief (prior reading) | 2026-12-14 |
| 42 own posts, dates, likes/comments/plays, captions, location tags | Instagram connector `posts --username centrico_hospitality_tanger --limit 50` | retrieved 2026-12-16 |
| 9 creator items, plays/likes, @centrico_tanger tags | Same `posts` result | retrieved 2026-12-16 |
| @centrico_tanger → no profile returned | Instagram connector `profile --username @centrico_tanger` | 2026-12-16 |
| "Centrico Tanger" account search → 1 match | Instagram connector `account-search` | 2026-12-16 |
| 40 highlight items / 7 collections, titles not returned | Instagram connector `posts --post-types HIGHLIGHT` | 2026-12-16 |
| No Centrico among 3 managed Facebook Pages | Facebook connector `pages list` (read-only) | 2026-12-16 |
| No official FB/TikTok/YT/LinkedIn/X found | Web searches listed in §2 | 2026-12-16 |
| Site phones, addresses, 17 units, pay-on-arrival, prices 599–873 MAD | Live fetch https://centrico.ma/ | 2026-12-16 |
| Site contact constants; Instagram-only footer/`sameAs` | `lib/contact.ts`, `lib/seo.ts`, `components/Chrome.tsx` | read 2026-12-16 |
| UTM link pattern | `docs/CONTROLLED-EARLY-LAUNCH-2026-12-15.md` | 2026-12-15 doc |

Key post URLs cited: last own reel https://www.instagram.com/reel/DgFLHgxu7qN/ (2026-11-23) · best own reel https://www.instagram.com/reel/DEOF64SM6--/ (2024-12-30) · "coming soon" reel https://www.instagram.com/reel/DRC2eFtDRON/ (2025-11-14) · creator reel tagging wrong handle https://www.instagram.com/reel/Dc_vctAqpVr/ (2026-09-07).

## 9. Limitations

- **Login walls / unindexed Pages:** Facebook/TikTok absence is "not findable publicly on 2026-12-16" (NOT AVAILABLE), never proof of non-existence.
- **No owner access:** Insights, DM inbox/response times, story views, audience demographics, ad account — BLOCKED. Centrico is not among the connector-linked Instagram accounts; no credentials were requested or used.
- **Visual audit not performed:** profile picture, grid aesthetics, highlight covers/titles, reel editing quality were not viewed as images in this text-based audit (NOT MEASURABLE YET); caption/theme/format analysis only.
- **Sample reconciliation:** 42 own-authored items returned vs 49 profile posts (§4) — statistics are labelled with their sample.
- **Counts move:** all follower/like/play figures are 2026-12-16 snapshots (prior follower reading 2026-12-14). Re-check before quoting externally.
- **Nothing was changed:** no post, edit, message, follow, like, or account creation was performed on any platform.
