# CENTRICO regression QA — Lane B: Mobile nav + Accessibility (2026-12-13)

READ-ONLY run. Local server `next start -p 3212`, `DATABASE_URL` unset, existing
`.next`. Playwright (~/workspace/n8n) + Chromium, mobile emulation (touch,
DSF 2), viewport height 740. Screenshots: `docs/regression-screenshots/`
(fr-320-home, fr-360-home, fr-360-menu-open, ar-390-home, ar-390-menu-open,
fr-390-reservation, fr-360-unit-sticky — all viewed).

**Parallel-agent interference (material):** during the run another agent
rebuilt `.next` (BUILD_ID wiped ~19:47, back 19:48:18) while
`app/globals.css` had been edited 19:38, after the 19:36 build. Consequences:
(1) first sweep ran on the 19:36 build — `.v3-num` still `var(--bronze)`;
(2) one follow-up sweep rendered fully unstyled (static CSS deleted mid-build)
and was discarded/re-run; (3) after restarting on the 19:48 build,
`.v3-num` = bronze-dark as intended. Burger geometry was identical on both
builds. First server start also died with `Bus error` under memory pressure
(parallel servers on 3211/3213); retry with direct node binary worked.

## Verdict summary

| Area | Result |
|---|---|
| Burger @360 FR/AR (the B1 fix) | PASS (43/44px visible, 1px clipped) |
| Burger @320 (and 340) | **FAIL — 3px visible @320, 23px @340, effectively unreachable** |
| Burger @375/390/430 | PASS (fully inside, 14/24/24px margin) |
| Menu open/close/Esc/link | PASS all widths tested |
| Horizontal overflow | PASS (scrollWidth == innerWidth everywhere) |
| Touch targets | PASS WCAG 2.5.8; 2 minor <44px notes |
| Sticky CTA (unit page) | PASS with minor footer-strip note |
| Contrast body/muted/eyebrow/v3-num | PASS (see numbers) |
| Keyboard order + visible focus | PASS |
| Booking form labels | PASS (12/12) |
| Menu button ARIA | PASS with minor note (no aria-controls) |

## 1. Burger geometry (FR home; header row is fixed-width ≤360)

Header children @≤360: brand x24 w107 · lang-switch x145 w156 · burger
x317 w44 h44 (right edge 361) at every width 320–360. Visible burger width:

| Width | Burger x→right | Visible | Tap opens menu | Verdict |
|---|---|---|---|---|
| 320 FR | 317→361 | **3px** | only via Playwright tap on sliver; center hit-test = null (off-screen) | **FAIL** |
| 340 FR | 317→361 | 23px | yes | FAIL (half button) |
| 360 FR | 317→361 | 43px | yes | PASS (1px clipped) |
| 375 FR | 317→361 | 44px, 14px margin | yes | PASS |
| 390 FR | 322→366 | 44px, 24px margin | yes | PASS |
| 430 FR | 362→406 | 44px, 24px margin | yes | PASS |
| 360 AR (rtl) | −1→43 | 43px | yes | PASS (1px clipped) |
| 390 AR (rtl) | 24→68 | 44px | yes | PASS |

Screenshot `fr-320-home.png` confirms: no burger visible at all, language
pill touches the right edge. The audit B1 fix targeted 360 and works there,
but 320–340px phones (Galaxy Fold cover, older small Androids) still have no
usable menu button.

**Root cause (source, not just build):** cascade order in `app/globals.css`.
The B2 block `@media(max-width:560px)` (~line 2307: padding-inline 14px,
gap 8px, lang min-width 32px) is followed by the B3 block
`@media(max-width:1400px)` (~line 2322: padding-inline 24px, gap 14px, lang
min-width 36px) which also matches mobile widths and overrides B2 at equal
specificity. Measured lang links are 36px wide (not 32) and header padding
is 24px (not 14) — exactly the B3 values. Reordering B2 after B3 (or scoping
B3 to min-width:561px) should recover ~28px and make 320 fit
(361−28=333… still >320; may also need brand/lang trim at ≤340).

## 2. Menu behaviour — PASS

- Open (tap): menu present at all 5 FR widths + AR 360/390; full-viewport
  dialog 360×740, `role=dialog aria-modal=true`, body overflow hidden,
  focus moves to `.menu-close`, burger `aria-expanded` false→true.
- Close button: closes at every width. Esc (FR 360, AR 390): closes and
  focus returns to burger, `aria-expanded=false`.
- Link click: Réservation → navigates to `/reservation`, menu gone.
- Menu links: 7 nav links 320×51–52px, 4 lang links h44, WhatsApp 320×72,
  call 320×52. Menu content 772px > 740 viewport but `overflow-y:auto`
  (scrollable) — call CTA half-visible initially @360×740, reachable by
  scrolling inside menu. Minor.
- AR menu screenshot: correct RTL mirroring, arrows flipped, lang order
  reversed. PASS.

## 3. Overflow / layout — PASS

`documentElement.scrollWidth == innerWidth` at 320/360/375/390/430 FR and
360/390 AR. No horizontal scroll. (Burger clipping is inside the fixed
header, masked by overflow rules — hence no page overflow despite §1.)
0 console errors during the whole sweep.

## 4. Touch targets — PASS (WCAG 2.5.8 AA ≥24px), minor notes

23 header/hero/CTA targets sampled @360. All ≥44px tall except hero slide
bars 32×34. Below 44px in one dimension: language links 36×44 (width),
slide bars 32×34 — both pass WCAG 2.5.8 AA (24px) but miss Apple HIG 44pt.
Menu links, hero CTAs (354×52), sticky Réserver (103×44), sticky WhatsApp
(43×44), form fields (h52–56), checkbox labels (274×92/139 wrapping label)
all PASS.

## 5. Sticky CTA — PASS with note

Home: no sticky bar; WhatsApp float present, hides near booking/search
(`wa-hidden`). Unit page (`/appartements/centrico-4`, 360): bar 360×69
fixed bottom, price "dès 679 MAD / nuit" fully visible (B4 truncation fix
holds), Réserver 103×44 + WhatsApp 43×44 tappable, hit-test at bottom
centre lands inside bar. At true page bottom the last footer link
(Confidentialité, bottom 440) is clear of the bar (top 671); only the
footer's bottom ~69px strip (below the links) sits under the bar and
cannot be scrolled clear (`body padding-bottom:0`). Minor cosmetic.

## 6. Contrast (computed styles, WCAG ratio vs effective background)

| Sample | Colour | Bg | Size | Ratio | Verdict |
|---|---|---|---|---|---|
| body text | #211d18 | ivory #f7f2e9 | 16px | **15.02:1** | PASS |
| `--muted` .small | #6f6353 | ivory | 13px | **5.25:1** | PASS (claim confirmed) |
| `--muted` search-note | #6f6353 | paper #fbf8f1 | 13px | 5.52:1 | PASS |
| `--muted` stat label | #6f6353 | ivory | 11px | 5.25:1 | PASS |
| `.v3-eyebrow` | #7c6238 | ivory | 10px/700 | **5.14:1** | PASS |
| `.v3-num` (19:36 build) | #85683f bronze | ivory | 17px/600 | 4.65:1 | PASS AA, but not the claimed fix |
| `.v3-num` (19:48 build) | #7c6238 bronze-dark | ivory | 17px/600 | **5.14:1** | PASS (claim confirmed) |
| hero eyebrow (champagne on charcoal) | #c8a97e | #211d18 | 10px/700 | 7.52:1 | PASS |
| footer tagline | #c8a97e | #1c1915 | 11px/700 | 7.87:1 | PASS |

Tokens measured: `--muted:#6f6353 --bronze:#85683f --bronze-dark:#7c6238
--ink:#211d18 --ivory:#f7f2e9`. A 400-element scan flagged 33 items <4.5:1;
all inspected cases are false positives of the scan method (ivory text on
its own `rgba(20,17,13,.82)` rating pill; champagne `.addr`/outline-light
buttons over photo cards with gradient) — no confirmed failure. Photo-overlay
text contrast remains inherently image-dependent (not measurable from
computed styles).

## 7. Keyboard — PASS

Tab order @390 home: skip-link («Aller au contenu» → #contenu) → brand →
FR/عربي/EN/ES → burger → 5 hero slide bars → hero CTAs → search date inputs.
Every stop shows a visible 2px solid outline (bronze #85683f; champagne on
form inputs). Focus trap + Esc-return in menu verified (§2). Booking form:
Tab reaches unit/dates/adults/children/name/phone with 2px outline each.
Minor: burger/close buttons have no `type` attribute (default `submit`
semantics outside a form — harmless here, tidy-up only).

## 8. Booking form labels (/reservation) — PASS

12/12 fields labelled: 10 via `label[for]` (r-unit, r-in, r-out, r-adults,
r-children, r-name, r-phone, r-email, r-notes, r-promo), 2 consent
checkboxes via wrapping `<label>`. No placeholder-only fields. Autocomplete
present: name/tel/email (+ `off` on promo). Heights 52–56px (textarea 110).

## 9. Menu button ARIA — PASS with note

`aria-label="Ouvrir le menu"` / AR «افتحوا القائمة», `aria-expanded`
toggles correctly, dialog has `role/aria-modal/aria-label`. Missing:
`aria-controls` (menu dialog has no `id`) — minor, recommended addition in
`components/Chrome.tsx` (burger ~line 353, dialog ~line 359).

## Remaining bugs (priority order)

1. **Burger unreachable ≤340px** (3px @320) — cascade-order bug,
   `app/globals.css` B2 block (~2307) overridden by B3 block (~2322).
   Fix: move B2 after B3 / scope B3 `min-width:561px`, re-verify 320.
2. Burger 1px clipped @360 FR+AR (same root cause; cosmetic once #1 fixed).
3. Sticky bar covers footer's bottom ~69px strip on unit pages
   (add bottom padding when bar present). Minor.
4. No `aria-controls`/dialog `id`; buttons missing `type="button"`.
   `components/Chrome.tsx`. Minor.
5. Lang links 36px wide, slide bars 32×34 — AA-pass, below 44pt HIG. Info.

## Files involved

- `app/globals.css` (B1/B2/B3 strata ~lines 2295–2330; `.v3-num` line 962;
  `--muted` override ~line 2301)
- `components/Chrome.tsx` (burger/menu/ARIA, focus trap, Esc)
- Screenshots: `docs/regression-screenshots/*.png` (7 files)
- No code modified, nothing deployed (read-only lane).
