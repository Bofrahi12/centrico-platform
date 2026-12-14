// Centrico 17 pilot regression (2026-12-14): balcony hedged everywhere,
// C17 amenities/floor disclosures present, price label not a floor claim.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { unitEditorial, BALCONY_TO_CONFIRM } from '../lib/editorial';
import { amenitiesCopy, floorElevatorCopy } from '../lib/disclosures';
import { priceLabelLang } from '../lib/i18n';

let n = 0; const ok = (c: unknown, m: string) => { assert(c, m); n++; };
const ed = unitEditorial('centrico-17')!;
for (const lang of ['fr', 'en', 'ar', 'es'] as const) {
  ok(/à confirmer|to be confirmed|قيد التأكيد|por confirmar/.test(ed.character[lang]), `character hedge ${lang}`);
  ok(/à confirmer|to be confirmed|قيد التأكيد|por confirmar/.test(ed.story[lang]), `story hedge ${lang}`);
}
ok(BALCONY_TO_CONFIRM.has('centrico-17'), 'balcony flag');
ok(amenitiesCopy('centrico-17')?.fr.includes('Wi-Fi'), 'amenities C17');
ok(!amenitiesCopy('centrico-17')?.fr.includes('Nespresso'), 'no Nespresso claim C17');
ok(floorElevatorCopy('centrico-17')?.fr.includes('sans ascenseur'), 'floor/elevator C17');
ok(priceLabelLang('fr', 620).startsWith('environ'), 'price environ');
ok(priceLabelLang('en', 620).startsWith('about'), 'price about');
const landings = readFileSync('lib/i18n/landings.ts', 'utf8');
ok(!landings.includes('plus grand appartement de Bendiban'), 'no superlative');
ok(landings.includes('balcon photographié au coucher du soleil face à la ville (à confirmer)'), 'landing hedge');
console.log(`centrico17-pilot: ${n} passed`);
