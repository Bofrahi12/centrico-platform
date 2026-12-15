// Final staging quality gate (2026-12-15): SEO/content defect regressions.
import assert from 'node:assert';
import { UNIT_EDITORIAL, PHOTO_ROOMS } from '../lib/editorial';
import { UNIT_KEYWORDS } from '../lib/seo-keywords';
import { smartAssistantEnabled } from '../lib/assistant';
import * as fs from 'node:fs';

let n = 0; const ok = (c: unknown, m: string) => { assert.ok(c, m); n++; };

// bestFor unique in every language
for (const lang of ['fr', 'en', 'ar', 'es'] as const) {
  const vals = Object.values(UNIT_EDITORIAL).map((e) => e.bestFor[lang]);
  ok(new Set(vals).size === vals.length, `bestFor unique ${lang}`);
}
// differentiators unique (H1 source) + no meta duplication bugs
for (const lang of ['fr', 'en', 'ar', 'es'] as const) {
  const vals = UNIT_KEYWORDS.map((u) => u.differentiator[lang]);
  ok(new Set(vals).size === vals.length, `differentiator unique ${lang}`);
}
const c13 = UNIT_KEYWORDS.find((u) => u.slug === 'centrico-13')!;
ok(!/Bendiban.*Bendiban/.test(c13.differentiator.fr), 'C13 no Bendiban repeat');
const c6 = UNIT_KEYWORDS.find((u) => u.slug === 'centrico-6')!;
ok(!/cinq|five|cinco/.test(c6.differentiator.fr + c6.differentiator.en), 'C6 no capacity repeat');
const c12 = UNIT_KEYWORDS.find((u) => u.slug === 'centrico-12')!;
ok(!/trois|three|tres/.test(c12.differentiator.fr + c12.differentiator.en), 'C12 no capacity repeat');
// photo classification covers all units (room-specific alt source)
ok(Object.keys(PHOTO_ROOMS).length === 17, 'photo rooms 17 units');
// C10 management rate preserved, seed snapshot
const seed = fs.readFileSync(new URL('../lib/seed.ts', import.meta.url), 'utf8');
ok(/'centrico-10': 700/.test(seed), 'C10 700 preserved');
ok(seed.includes('ROOM_LABELS[room].fr'), 'seed alt room-specific');
// assistant kill switch
const prev = process.env.SMART_ASSISTANT;
process.env.SMART_ASSISTANT = 'off'; ok(smartAssistantEnabled() === false, 'kill switch off');
delete process.env.SMART_ASSISTANT; ok(smartAssistantEnabled() === true, 'assistant on default');
if (prev !== undefined) process.env.SMART_ASSISTANT = prev;
// related rail rotation present
const view = fs.readFileSync(new URL('../components/views/ApartmentView.tsx', import.meta.url), 'utf8');
ok(view.includes('rotate(sameProp, selfIdx)'), 'related rail rotation');
ok(view.includes('kw.differentiator[lang]'), 'H1 differentiator');
console.log(`quality-gate ${n}/${n} PASS`);
