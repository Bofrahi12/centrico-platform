// IndexNow submission for centrico.ma — READY, NOT RUN until production
// deploy is verified live. Dry-run by default: prints payload only.
// Real submit requires: node scripts/indexnow-submit.mjs --submit
// (run only after production serves the key file at https://centrico.ma/<key>.txt)
import { readFileSync, readdirSync } from 'node:fs';
const keyFile = readdirSync('public').find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
if (!keyFile) { console.error('No IndexNow key file in public/'); process.exit(1); }
const key = readFileSync(`public/${keyFile}`, 'utf8').trim();
const paths = ['/', '/ar', '/en', '/es', '/proprietes/centrico-1', '/proprietes/centrico-2',
  '/appartements-famille-tanger', '/appartements-centre-tanger', '/guide-idrissia-bendiban',
  '/ar/proprietes/centrico-1', '/ar/proprietes/centrico-2', '/ar/appartements-famille-tanger',
  '/ar/appartements-centre-tanger', '/ar/guide-idrissia-bendiban', '/guide-tanger'];
const payload = { host: 'centrico.ma', key, keyLocation: `https://centrico.ma/${keyFile}`,
  urlList: paths.map((p) => `https://centrico.ma${p}`) };
if (!process.argv.includes('--submit')) {
  console.log('DRY RUN — not submitted. Payload:\n', JSON.stringify(payload, null, 2));
  process.exit(0);
}
const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(payload) });
console.log('IndexNow status', res.status, await res.text());
