# CENTRICO Phase 15 — Final Validation & Staging Approval (2026-12-17)

Owner order: publish approved Arabic descriptive-link change to REMOTE STAGING ONLY.
Production untouched. No GSC submission, no Instagram message sent, no external edits,
no DNS/spending/limit raise.

## Change (only code change)
- `components/views/ApartmentView.tsx`: Arabic apartment pages link to property pages
  with descriptive anchors «شقق مفروشة في الإدريسية، طنجة» (centrico-1) /
  «شقق مفروشة في بندبان، طنجة» (centrico-2), replacing generic CENTRICO 1/2 anchor
  text in Arabic only. Hrefs, titles, H1s, prices, FR/EN/ES unchanged.
- Inside existing `!BUILDING_TO_CONFIRM` gate: C10/C11 never render it — no building
  assertion for C10/C11.
- Rollback: `backups/phase15-2026-12-17/ApartmentView.tsx.before`
  (sha256 30bb2b0f…50433, verified identical to pre-change remote staging file).

## Commits / baseline
- Remote staging before: `centrico-final-staging` @
  `5a88d2cdac1b379dc64691dc974f54f286ed4ead` (Phase 14 docs only).
- Remote `main` @ `85da05c396dbcfb861a4382c50740ed7fac672ef` (production server runs
  pinned Phase 11+12 release 485418b per deploy record; main not touched).
- Curated push only (never whole directory): ApartmentView.tsx,
  tests/phase15-2026-12-17.ts, Phase 15 docs, 2 after screenshots.
  Secrets scan clean before push.

## Render staging
- Service `centrico-staging` (srv-dcg0f7vf3r2c73aamemg), branch
  `centrico-final-staging`, autoDeploy on commit, free plan.
- RESULT: pushed commit `333ed55594ffe137e0c22a2f353876e10d062fb7`;
  Render auto-deploy `dep-dchkd6gae00c73a5o2v0` **build_failed** in <1s
  (2026-12-17T02:19:07Z), consistent with build-pipeline $0 limit reached
  (owner email; reset 2027-01-01 unless limit raised — not raised, no spend).
  Previous Phase 14 commit deploy also build_failed; last live staging deploy
  is c6057bf (Phase 13). Staging still serves 200 with anchor absent (0);
  change is committed + validated locally, NOT live on remote staging.

## Validation (local build of exact staging code + live read-only)
- `npx tsc --noEmit` PASS.
- `tests/phase15-2026-12-17.ts` 18/18 PASS (anchors, C10/C11 gate, non-AR unchanged,
  href unchanged, AR title, Lt 74, cancellation pending, prices).
- `npm run test:seo` 42/42 PASS. Phase 13 10/10, Phase 12 29/29, assistant 9/9 PASS.
- `npm run build` PASS.
- `tests/pricing-integrity.ts` 19 passed / 5 failed — pre-existing stale expectations
  (indicative-price notes removed in earlier approved phases; bare-درهم label check),
  not caused by Phase 15 (anchor text only). Prices themselves exact (below).
- Local server (copy of local DB, port 3215): FR/AR/EN/ES home 200, 1 H1 each,
  titles preserved; AR C3 anchor present, AR C13 Bendiban anchor present,
  AR C10/C11 no anchor, FR/EN/ES C3 unchanged.
- Availability POST local 2027-01-12→14, 2 guests: 17 results, 2-night totals set
  exactly {1240,1470×3,1404,1746,1316×2,1322,1488×4,1400,1338×2,1198} =
  prices 620/735/735/735/702/873/658/661/744/700/744/658/744/744/669/669/599.
  Booking flow/pricing logic untouched; no records created/changed.
- Live read-only 2026-12-17 ~02:18 UTC: production `/` and
  `/ar/appartements/centrico-3` 200, anchor absent (0) — production untouched.
  Staging `/` and AR C3 200, anchor absent before deploy.
- Screenshots: `docs/phase15-screenshots/after-ar-c3-mobile.png` (390px) and
  `after-ar-c3-desktop.png` (1440px), local after-state scrolled to anchor.
  Before-state = live production/staging (anchor absent, verified by HTML count);
  external screenshot via local Chromium blocked by egress proxy tunnel, so no
  before image — stated plainly, not faked.
- Accessibility: anchor is descriptive link text (improvement over generic name);
  no layout/contrast change; RTL Arabic rendering verified in screenshots.
  Real-device verdict remains owner's phone.

## Production-difference report
- Staging after push = production live + Phase 13 ask-us cue (already staging-only)
  + Phase 14/15 docs + this Arabic anchor. No price, booking, availability,
  policy, title, H1, or record difference. Production deploy requires separate
  explicit owner approval.

## 5 Arabic production URLs prepared for GSC (DO NOT submit — owner action)
1. https://centrico.ma/ar
2. https://centrico.ma/ar/proprietes/centrico-1
3. https://centrico.ma/ar/proprietes/centrico-2
4. https://centrico.ma/ar/appartements-famille-tanger
5. https://centrico.ma/ar/appartements-centre-tanger

## Instagram management message (prepared, NOT sent)
- Verified present: `~/workspace/proactivity/centrico-phase14-gate0-2026-12-17/message-management-instagram.txt`
  (bio FR, UTM link, WhatsApp link, Flenrencia fix, third-phone + Lt questions).
  Sending is owner's decision.

## Unresolved (management only)
- Bendiban Lt 74 (site) vs Lt 54 (Maps), postal 90000 vs 90060 — unchanged.
- Third phone +212655103556 role — unchanged, not published by us.
- GBP profiles management's — never claimed/edited.

## Final owner checklist
- [ ] Phone-check staging AR C3/C13 anchor + AR C10/C11 absence (after deploy live).
- [ ] Approve/reject production deploy of Arabic anchor (separate order).
- [ ] Submit 5 Arabic URLs in GSC (owner account) when ready.
- [ ] Send Instagram Gate 0 message to management when ready.
- [ ] Management: Lt 54/74 + third phone answers.
- [ ] Dec 19 measurement vs baseline 36 clicks / 1,117 impressions / 3.2% / pos 5.
