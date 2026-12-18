// GA4 Consent Mode v2 regression (2026-12-18 «no data received» fix).
// Static assertions: default denied queued BEFORE config, accept grants
// analytics only, ad storage always denied, no PII/reference in events.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';

let pass = 0;
function check(name: string, fn: () => void) {
  fn(); pass++; console.log(`ok ${pass} - ${name}`);
}
const ana = readFileSync('components/Analytics.tsx', 'utf8');
const fmt = readFileSync('components/format.tsx', 'utf8');

check('consent default denied before config', () => {
  const d = ana.indexOf("'consent', 'default'");
  const c = ana.indexOf("'config', id");
  assert.ok(d > -1 && c > d, 'default must precede config');
  assert.match(ana, /consentState\('denied'\)/);
  assert.match(ana, /wait_for_update: 500/);
});
check('tag loads in denied mode without prior consent', () => {
  assert.match(ana, /else loadGtag\(gaId, 'denied'\)/);
  assert.match(ana, /loadGtag\(gaId, 'denied'\)/);
});
check('accept updates analytics granted, decline stays denied', () => {
  assert.match(ana, /updateConsent\(v\)/);
  assert.match(ana, /'consent', 'update', consentState\(analytics\)/);
});
check('ad storage permanently denied, no advertising', () => {
  assert.match(ana, /ad_storage: 'denied'/);
  assert.match(ana, /ad_user_data: 'denied'/);
  assert.match(ana, /ad_personalization: 'denied'/);
  assert.match(ana, /ads_data_redaction', true/);
});
check('returning granted visitor loads granted before config', () => {
  assert.match(ana, /loadGtag\(gaId, 'granted'\)/);
  const u = ana.indexOf("'consent', 'update', consentState('granted')");
  const c = ana.indexOf("'config', id");
  assert.ok(u > -1 && u < c);
});
check('single-load guard prevents duplicate config/page_view', () => {
  assert.match(ana, /__centricoGtagLoaded === id/);
});
check('privacy guard still strips reference/PII from events', () => {
  assert.match(fmt, /stripEventParams/);
  assert.match(fmt, /bookingreference/);
});
check('banner copy still promises no measurement cookie pre-consent', () => {
  assert.match(ana, /Aucun cookie de mesure sans votre accord/);
  assert.match(ana, /لا ملفات قياس دون موافقتكم/);
});
check('gtag shim pushes arguments object, not a plain array', () => {
  assert.match(ana, /dataLayer!\.push\(arguments\)/);
  assert.doesNotMatch(ana, /dataLayer!\.push\(args\)/);
});
console.log(`\n${pass}/9 passed`);
