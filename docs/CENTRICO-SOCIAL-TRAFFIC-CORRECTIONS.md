# CENTRICO — Social Traffic Corrections (Phase 5)

**Date:** 2026-12-16 (Africa/Casablanca)  
**Status:** document only. Nothing was edited, messaged, published, followed, liked, or spent.  
**Sources:** `docs/CENTRICO-SOCIAL-MEDIA-AUDIT.md` §3, §4.3, §4.4 (audit snapshot 2026-12-16) and `docs/CENTRICO-BOOKING-FUNNEL-AUDIT.md` (2026-12-16).  
**Classifications:** `READY FOR OWNER APPROVAL` = correction is fully specified and only needs management approval + an owner-side account action. `BLOCKED` = a management fact, a third party, or missing evidence must come first; do not guess.

> All follower / like / play counts below are snapshots retrieved **2026-12-16**, not live guarantees. Where the audit did not record a post URL, this document says so — no URL is invented.

---

## 1. Why this matters in one paragraph

The official Instagram account is **@centrico_hospitality_tanger** (6,504 followers, 49 posts, 267 following, 2026-12-16). Creator content about Centrico reaches far more people than Centrico's own posts — the largest creator reel seen had **380,210 plays** — but the highest-reach creator reels tag **@centrico_tanger**, a handle for which no profile was returned on 2026-12-16, instead of the official handle. At the same time the official profile carries **no website link at all**, and **0 of 42** own-authored captions mention centrico.ma or WhatsApp. Demand is being created and then leaked: viewers of viral content are sent to a dead/wrong handle, and viewers who do find the official profile find no route to booking.

---

## 2. High-view examples — evidence (audit §4.4, snapshot 2026-12-16)

### 2.1 Wrong-tag examples — traffic leaking to @centrico_tanger

| Date | Author | Plays (2026-12-16) | Likes | Tag used | URL |
|---|---|---|---|---|---|
| 2026-09-07 | @oulfaxoul | **380,210** | 15,871 | **@centrico_tanger** (wrong/dead) | https://www.instagram.com/reel/Dc_vctAqpVr/ |
| 2026-09-10 | @oulfaxoul | not recorded in audit | not recorded | **@centrico_tanger** (wrong/dead) | not recorded in audit |
| 2026-08-26 | @mimih.officiel | **120,897** | 2,787 | **@centrico_tanger** (wrong/dead) | not recorded in audit |
| 2025-01-01 | @miss_mfk | **85,509** | 1,255 | **@centrico_tanger** (wrong/dead) | not recorded in audit |
| 2024-12-23 | @miss_mfk | **103,338** | 1,610 | **@centrico_tanger** (wrong/dead) | not recorded in audit |

Total plays across the four measured wrong-tag reels: **689,954 plays** (380,210 + 120,897 + 85,509 + 103,338, all 2026-12-16 snapshot) pointing at a handle with no profile returned. For scale, Centrico's best own reel in the 42-post sample had 57,584 plays (2024-12-30, https://www.instagram.com/reel/DEOF64SM6--/), median own-reel plays were 3,108, and the last own post (2026-11-23, https://www.instagram.com/reel/DgFLHgxu7qN/) had 1,038 plays at the same snapshot.

**@centrico_tanger check:** `profile --username @centrico_tanger` on 2026-12-16 returned **no profile** (empty result). That is not proof the handle is free, reserved, renamed, or deleted — only that a viewer tapping it does not reach Centrico. Either creators were given the wrong handle, or an old handle was renamed without telling partners. Management must confirm which happened before anyone tries to claim, rename, or redirect anything (see correction C-02).

### 2.2 Correct-tag examples — proof the right handle works when given

| Date | Author | Plays | Note |
|---|---|---|---|
| 2026-12-12 | @vertex_web1 | not recorded in audit | Centrico FPV/drone reel; companion post below tags the correct handle |
| 2026-11-26 | @vertex_web1 | not recorded in audit | "Tanger From Above", FR/AR/EN caption, correct **@centrico_hospitality_tanger** tag |
| 2026-11-05 | @anasattou | not recorded in audit | Arabic intro reel, correct **@centrico_hospitality_tanger** tag |
| 2026-10-17 | @shaimae_omr | 11,602 (82 likes) | Darija caption; audit does not flag a wrong tag for this item |

The correct-tag items are recent (Nov–Dec 2026) but their play counts were not recorded in the audit, so no reach comparison is claimed. The pattern is still clear: when a creator is briefed with the exact handle, the tag is right; the older high-reach creators were apparently briefed with — or guessed — @centrico_tanger.

---

## 3. Wrong tags / mentions — full picture

- **Wrong handle in creator captions:** @centrico_tanger on at least 5 creator items (table §2.1). Caption edits on other people's posts can only be made by those creators — Centrico cannot fix them directly.
- **No location-tag discipline on own posts:** location tag present on 27/42 own posts, almost all generic "Tangier/Tanger"; only 1 neighbourhood tag ("Ben Diban Tanger", 2025-01-04); no Idrissia location tag seen. Bendiban — which holds 13 of 17 units — appears in only **1/42 captions** (Rue Florencia once, 2025-02-21), while "Idrissia" appears in 10/42.
- **Empty captions:** 6/42 own captions are empty (all reels, e.g. 2025-07-06, 2025-11-01/03/07/21, 2026-04-04) — no tag, no CTA, no searchable text at all.
- **Copy typos in captions** (luxury positioning risk): "l'ammour" (2025-06-16), "place to blong" (2024-12-23), "#moroco" (2025-11-14), "#hapiness" (2025-12-20), "recebir" (2024-02-29). Listed for completeness; bulk-editing old captions is low value compared with the contact/price items in §6.

---

## 4. Broken / missing website links (audit §3)

| Surface | Finding (2026-12-16) | Effect |
|---|---|---|
| Instagram bio link | `website: null`, `bio_links: []` — **no link at all** | A follower who wants to book must copy a phone number by hand |
| Instagram business-info website | empty | Profile "website" field routes nowhere |
| Own captions | **0/42 mention centrico.ma**; **0/42 say "link in bio"** | Even viral own content never names the booking site |
| Creator captions | wrong handle (§2.1); no centrico.ma route recorded | 689,954 measured plays leak before reaching any Centrico surface |
| Facebook / TikTok / YouTube / LinkedIn / X | no official account findable publicly on 2026-12-16; centrico.ma links to none of them (footer + schema `sameAs` list Instagram only) | No second social route exists; absence is "not findable", not proof of non-existence |
| Site → social | footer + Organization `sameAs` point to @centrico_hospitality_tanger (verified in code) | Correct direction; the missing direction is social → site |

Social → booking conversion is therefore **not measurable today**: no UTM link in bio means no link clicks to count. The funnel audit confirms the site side is ready to receive this traffic (direct booking + WhatsApp, manual confirmation, pay at arrival, prices 599–873 MAD/night clearly shown) — the leak is entirely on the social side.

---

## 5. Missing CTAs (audit §4.3)

Of 42 own-authored captions (sample retrieved 2026-12-16):

| CTA check | Result |
|---|---|
| Mentions WhatsApp | **0 / 42** |
| Mentions centrico.ma | **0 / 42** |
| "Link in bio" / "lien en bio" | **0 / 42** |
| Contains a phone number | 6 / 42 (including outdated numbers, §6) |
| "DM" CTA | 1 / 42 (2026-01-10 carousel) |
| Réserver / réservation wording | 5 / 42 |
| Empty caption | 6 / 42 |

The bio CTA is a phone call ("Info/Rés: 0539434740 / +212660021117") and never says the mobile is on WhatsApp, while the site CTA is WhatsApp message / direct booking (`wa.me/212660021117`, verified live 2026-12-16). The bio also omits every differentiator the site leads with: no "17 appartements", no "réservation directe", no "paiement à l'arrivée", no "The Art of Staying", French only (site serves FR/AR/EN/ES).

---

## 6. Outdated contacts and stale price in old captions (audit §3.2, §4.3)

Current site contacts (source of truth `lib/contact.ts`, verified live 2026-12-16): WhatsApp/mobile **+212660021117**, landline **05 39 43 47 40**. None of the three numbers below is on centrico.ma today, yet old posts keep surfacing in search:

| Stale item | Where it appears | Problem |
|---|---|---|
| **+212663004373** | own caption 2023-12-19 | Not on site; unknown if answered |
| **+212655103556** | own captions 2023-12-19 and 2024-12-19 **and current Instagram business-info phone** | Was once a public reservations number; still the number Instagram shows in business info, conflicting with bio/site +212660021117 |
| **+212539426073** (landline) | own captions 2025-01-04 and 2025-01-13 | Not on site (site landline is 05 39 43 47 40) |
| **"à partir de 400 DHS"** New Year offer | own caption 2025-01-04 (only price in 42 captions) | Stale: site prices are 599–873 MAD/night (owner-confirmed, verified live 2026-12-16). A guest arriving from this post expects 400 DHS and meets 599+ |

Related profile-data conflicts (audit §3): bio writes Idrissia as "Lt 64" vs site "Av Tarik Ibn Ziad N°64"; business info carries only the Idrissia address (Bendiban absent), postal code 90060 while site schema deliberately omits postal code (records disagree 90000 vs 90060), city field empty, category empty, description empty, email empty.

---

## 7. Typo: "Flenrencia" (audit §3.1)

Bio as retrieved 2026-12-16:

```
Réservez un logement d’exception à Tanger
 📞Info/Rés: 0539434740 / +212660021117
📍Bendiban Rue Flenrencia Lt 74
📍Idrissia Av Tarik Ibn Ziad Lt 64
```

"Rue **Flenrencia**" [sic] should be "Rue **Florencia** Lt 74, Bendiban" (site spelling). A guest copying the bio address into Maps gets a worse result, and the misspelling sits on the most-viewed text surface Centrico owns. This is a one-word owner-side edit and should not wait for the full bio rewrite.

---

## 8. Correction list — per item, owner action, classification

Nothing below has been applied. "Owner action" = action only management / the account holder / the named creator can perform.

| ID | Correction | Owner action required | Classification |
|---|---|---|---|
| C-01 | Add primary bio link `https://centrico.ma/?utm_source=instagram&utm_medium=social&utm_campaign=direct_booking` and second WhatsApp link `https://wa.me/212660021117` (prefilled text subject to owner wording approval) | Management approves URLs/wording, then account holder pastes them into Instagram link fields | **READY FOR OWNER APPROVAL** |
| C-02 | Establish what @centrico_tanger is (old renamed handle? never existed? held by a third party?) before any claim/rename/redirect attempt | Management states the handle's history; only then decide whether to pursue it | **BLOCKED** (management fact missing; empty profile result is not proof the handle is free) |
| C-03 | Ask @oulfaxoul (380,210 + unmeasured plays), @mimih.officiel (120,897), @miss_mfk (85,509 / 103,338) to correct @centrico_tanger → @centrico_hospitality_tanger in captions, and add centrico.ma where willing | Management approves outreach wording and sends it (or authorises sending); each creator decides whether to edit | **READY FOR OWNER APPROVAL** for the ask; outcome **BLOCKED** on each creator's willingness — never message without approval |
| C-04 | One-line creator brief for every future collab: exact handle @centrico_hospitality_tanger + centrico.ma link + location tag | Management approves brief text and uses it before any collab | **READY FOR OWNER APPROVAL** |
| C-05 | Fix bio typo "Flenrencia" → "Florencia" and "Lt 64" → "N°64" (even if full bio rewrite is deferred) | Account holder edits bio text | **READY FOR OWNER APPROVAL** |
| C-06 | Replace bio with approved FR (or FR/AR) text naming 17 appartements, Idrissia · Bendiban, réservation directe, paiement à l'arrivée, WhatsApp (drafts in social audit §6.1) | Management picks language variant and approves exact text; account holder pastes it | **READY FOR OWNER APPROVAL** |
| C-07 | Settle the third phone number: confirm whether +212655103556 is still a staffed reservations line; if not, replace Instagram business-info phone with +212660021117 | Management states the number's role (see checklist); account holder edits business info | **BLOCKED** until management states the role — do not delete a possibly-live reservations line on assumption |
| C-08 | Fill Instagram business-info fields: website = centrico.ma, category = hotel/aparthotel equivalent, description, city = Tanger; decide single address shown and postal code (90000 vs 90060) before publishing either | Management approves field values and settles postal code; account holder enters them | **READY FOR OWNER APPROVAL** except postal code, which is **BLOCKED** on management confirmation |
| C-09 | Caption template for every new post: hook → proof line → rotating FR/AR/EN/ES CTA ("Réservez en direct — lien en bio" etc.) → ≤5 hashtags incl. #Tanger + neighbourhood; no empty captions; no prices unless re-confirmed same week | Management approves template; whoever posts uses it | **READY FOR OWNER APPROVAL** |
| C-10 | Location-tag discipline: most specific tag per post, alternate Idrissia/Bendiban (Bendiban currently 1/42 captions despite 13/17 units) | Management approves; applied at posting time | **READY FOR OWNER APPROVAL** |
| C-11 | Decide fate of stale-contact captions (+212663004373, +212655103556, +212539426073) and the stale 400 DHS offer (2025-01-04): edit captions, pin a corrected contact post, or leave as history | Management chooses per post; account holder edits/pins. Caption edits on published posts are an owner action | **READY FOR OWNER APPROVAL** (choice), with the +212655103556 posts additionally gated by C-07 |
| C-12 | Pinned booking reel (20–30s, Idrissia + Bendiban, FR+AR on-screen text, caption with link-in-bio + WhatsApp) as the standing answer to "prix ? / où ?" | Management approves production + caption; account holder publishes and pins | **READY FOR OWNER APPROVAL** (publishing itself needs its own approval — see checklist) |
| C-13 | Highlights rename/reorder (Réserver · Idrissia · Bendiban · Appartements · Surprises · Avis · Tanger · Accès); 40 items / 7 collections exist, titles not returned by audit tooling | Management confirms current titles (app screenshot) and approves new set; account holder renames | **BLOCKED** on current-title evidence, then ready |
| C-14 | Confirm whether official Facebook/TikTok accounts already exist before creating any (none findable publicly 2026-12-16; duplicate-Page risk) | Management confirms existence/URLs, or approves creation | **BLOCKED** on management confirmation |
| C-15 | Monthly dated metrics snapshot from Instagram Insights (followers, profile visits, link taps, top reel plays, DM count) once C-01 links are live | Account holder reads Insights in app (owner-only access) and shares the dated numbers | **BLOCKED** on owner access; measurable only after C-01 |

### Priority order

1. **C-01** bio links — closes the biggest leak in one setting.
2. **C-05** typo fix + **C-07** third-phone decision.
3. **C-06 + C-08** bio rewrite and business-info fields.
4. **C-03 + C-04** creator corrections and future brief (689,954 measured plays at stake).
5. **C-09 + C-10 + C-12** caption template, location tags, pinned reel.
6. **C-11** stale captions/price decision.
7. **C-13, C-14, C-15** highlights, Facebook/TikTok, measurement.

---

## 9. What was NOT done

No caption was edited, no creator was messaged, no bio/link/field was changed, no account was created, nothing was published, and no money was spent in preparing this document. Every correction above waits for the corresponding approval item in `CENTRICO-OWNER-APPROVAL-CHECKLIST.md`.
