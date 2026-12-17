// Phase 24 Lane B (2026-12-17): mobile UX + date truth + copy truth.
// Static assertions only — no DB, no network, no booking creation.
// Run: npx tsx tests/phase24-ux-2026-12-17.ts
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (name: string, ok: boolean) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); };
const src = (p: string) => readFileSync(p, 'utf8');

const dict = src('lib/i18n/dict.ts');
const resa = src('components/ReservationForm.tsx');
const search = src('components/AvailabilitySearch.tsx');
const panel = src('components/UnitBookingPanel.tsx');
const css = src('app/globals.css');

// --- Copy truth: no pet-friendly example in notes placeholder (4 langs).
// Pets are prohibited in all 17 units; the placeholder must not invite
// a pet request. (The prohibition copy itself stays untouched.)
const placeholders = [...dict.matchAll(/notesPlaceholder: '([^']*)'/g)].map((m) => m[1]);
check('notesPlaceholder present in 4 langs', placeholders.length === 4);
check('no pet example in any notesPlaceholder',
  placeholders.every((p) => !/animal de compagnie|\bpet\b|mascota|حيوان/i.test(p)));
check('pets-prohibited copy preserved (FR)', dict.includes("petsOnRequest: 'Animaux non autorisés.'"));

// --- Suggested-date labels in all 4 languages (common slice).
for (const s of ['Dates suggérées', 'Suggested dates', 'تواريخ مقترحة', 'Fechas sugeridas',
                 'Dates à confirmer', 'Dates to confirm', 'التواريخ بحاجة إلى تأكيد', 'Fechas por confirmar',
                 'Mise à jour du total…', 'Updating total…', 'جارٍ تحديث المجموع…', 'Actualizando el total…']) {
  check(`dict has "${s}"`, dict.includes(s));
}
check('suggested badge in ReservationForm', resa.includes('data-dates-state="suggested"') && resa.includes('t.common.suggestedDates'));
check('suggested badge in AvailabilitySearch', search.includes('data-dates-state="suggested"') && search.includes('t.common.suggestedDates'));
check('suggested badge in UnitBookingPanel', panel.includes('data-dates-state="suggested"') && panel.includes('t.common.suggestedDates'));

// --- Date truth behaviour hooks.
check('ReservationForm tracks datesTouched', resa.includes('const [datesTouched, setDatesTouched] = useState(false)'));
check('AvailabilitySearch tracks datesTouched', search.includes('const [datesTouched, setDatesTouched] = useState(false)'));
check('UnitBookingPanel tracks datesTouched', panel.includes('const [datesTouched, setDatesTouched] = useState(false)'));
check('WhatsApp omits untouched suggested dates',
  panel.includes('checkIn: datesIntentional && checkIn ? checkIn : undefined'));
check('reserveHref omits untouched suggested dates',
  panel.includes('datesIntentional && checkIn && checkOut ? `&checkIn='));
check('verified check makes dates intentional',
  panel.includes("const datesIntentional = datesTouched || check.state === 'available'"));

// --- Mobile sticky total bar + stale-total marking + abort.
check('resa sticky bar markup', resa.includes('className="resa-sticky"') && resa.includes('data-resa-sticky'));
check('resa sticky shows nights + total', resa.includes('nightsLabelLang(lang, quote.nights)') && resa.includes('data-quote-state={quote.status}'));
check('resa sticky CTA scrolls to submit (never bypasses consent)',
  resa.includes('href="#resa-submit"') && resa.includes('id="resa-submit"'));
check('stale total dimmed + updating label (summary)',
  resa.includes("quote.status === 'loading' && quote.totalMad != null ? ' is-updating'") &&
  resa.includes('t.common.updatingQuote'));
check('AbortController for superseded quote fetches',
  resa.includes('new AbortController()') && resa.includes('quoteAbort.current?.abort()') &&
  resa.includes('signal: controller.signal') && resa.includes("'AbortError'"));

// --- Consent banner must not cover booking CTA.
check('consent-bar offset above sticky bars in CSS',
  /body:has\(\.sticky-bar\) \.consent-bar/.test(css) &&
  /body:has\(\.resa-sticky\) \.consent-bar/.test(css) &&
  /body:has\(\.smart-cta\) \.consent-bar/.test(css) &&
  css.includes('bottom:calc(92px + env(safe-area-inset-bottom))'));
check('resa-sticky CSS mobile-only fixed bar',
  css.includes('.resa-sticky{display:none}') && /@media\(max-width:960px\)\{[^}]*\.resa-sticky\{position:fixed/.test(css));

// --- UnitBookingPanel: one primary Verify, Request demoted, WA kept.
check('Verify is the primary panel button', panel.includes('id="u-verify" className="btn"'));
check('Request demoted to text link until verified',
  panel.includes('className="panel-request-link"') && panel.includes("check.state !== 'available'"));
check('no competing ghost Request button in panel form', !panel.includes('className="btn ghost"'));
check('WhatsApp kept in panel + sticky', (panel.match(/trackFirstPartyEvent\('whatsapp_click'/g) ?? []).length === 2);
check('sticky CTA scrolls to panel until verified',
  panel.includes('href="#booking-panel"') && panel.includes('id="booking-panel"'));
check('sticky CTA becomes Request once verified',
  panel.includes('data-cta="sticky_bar"') && panel.includes('data-cta="booking_panel"'));

// --- Promo disclosure + cancellation near submit (PENDING wording exact).
check('promo collapsed behind disclosure',
  resa.includes('<details className="promo-disclosure"') && resa.includes('t.reservation.promoToggle'));
for (const s of ['J’ai un code promo', 'I have a promo code', 'لدي رمز تخفيض', 'Tengo un código promocional']) {
  check(`dict promoToggle "${s}"`, dict.includes(s));
}
check('cancellation note + localized /annulation link near submit',
  resa.includes('data-cancellation-note') && resa.includes("p('/annulation')") &&
  resa.includes('t.common.freeCancellation') && resa.includes('t.common.footerCancellation'));
check('PENDING cancellation wording unchanged (FR)',
  dict.includes("freeCancellation: 'Conditions d’annulation confirmées par l’administration lors de la réservation — paiement à l’arrivée'"));
check('no invented cancellation deadline/fee in Lane B files',
  !/7 jours|première nuit (est )?due|first night (is )?due|7 days/i.test(resa + panel + search));

// --- Guards: no Phase 13 cue, prices/anchors untouched by this lane.
check('no Phase13 ask-us cue in Lane B components',
  !/ask[- ]us|demandez-nous/i.test(resa + panel + search));

// --- Coordinator integration: Lane C helpers wired (safe codes only).
check('availability_result wired search+panel',
  search.includes('trackAvailabilityResult(') && panel.includes('trackAvailabilityResult('));
check('validation categories wired form, no values sent',
  resa.includes("trackFormValidationError('invalid_phone'") &&
  resa.includes("trackFormValidationError('missing_consent'") &&
  !/trackFormValidationError\([^)]*:\s*(fullName|phone|email)\b/.test(resa));
check('cta delegation hooks present, no data-analytics leftovers',
  resa.includes('data-cta="reservation_form"') && !/data-analytics/.test(resa + panel + search));

// --- Sticky-bar short currency (visual QA fix): full «Dirham
// marocain (MAD)» truncated with ellipsis at 390px in both sticky
// bars; short «MAD» form there only, full wording elsewhere, AR
// («درهم مغربي», already fits) untouched.
const fmt = src('components/format.tsx');
check('shortMadLabel covers FR/EN/ES long forms',
  fmt.includes(".replace('Dirham marocain (MAD)', 'MAD')") &&
  fmt.includes(".replace('Moroccan Dirham (MAD)', 'MAD')") &&
  fmt.includes(".replace('Dírham marroquí (MAD)', 'MAD')") &&
  !fmt.includes("replace('درهم مغربي'"));
check('unit sticky bar uses short form, panel keeps full priceText',
  panel.includes('<b>{shortMadLabel(priceText)}</b>') &&
  panel.includes('<div className="bp-price">{priceText}</div>'));
check('resa sticky total uses short form, summary keeps full wording',
  resa.includes('shortMadLabel(formatMadLang(lang, quote.totalMad + addonsTotalMad))') &&
  resa.includes('? formatMadLang(lang, quote.totalMad + addonsTotalMad)'));

console.log(`phase24-ux: ${pass} pass, ${fail} fail`);
if (fail) process.exit(1);
