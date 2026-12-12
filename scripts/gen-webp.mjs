// Pre-generate static WebP variants for every public/media photo so the
// production instance never transcodes images at runtime (AVIF runtime
// transcoding collapsed the Render free instance — apartment audit
// 2026-12-12). Variants: <name>-<w>.webp next to the source JPEG.
// LuxImage builds the srcset from this convention. Idempotent: skips
// variants newer than their source.
import { readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'media');
const WIDTHS = [480, 828, 1280, 1600];
let made = 0, skipped = 0;
function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(jpe?g|png)$/i.test(e.name) && !/-\d+\.webp$/i.test(e.name)) jobs.push(p);
  }
}
const jobs = [];
walk(root);
for (const src of jobs) {
  const meta = await sharp(src).metadata();
  const stem = join(dirname(src), basename(src, extname(src)));
  for (const w of WIDTHS) {
    if (meta.width && w >= meta.width && w !== WIDTHS[0]) {
      // still emit the largest needed <= source via clamp below
    }
    const targetW = Math.min(w, meta.width || w);
    const out = `${stem}-${w}.webp`;
    if (existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs) { skipped++; continue; }
    await sharp(src).rotate().resize({ width: targetW, withoutEnlargement: true })
      .webp({ quality: 72, effort: 5 }).toFile(out);
    made++;
  }
}
console.log(`webp variants: ${made} generated, ${skipped} up-to-date, ${jobs.length} sources`);
