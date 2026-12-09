/**
 * Turns the original photos into small, responsive WebP files for the site.
 *
 *   node scripts/optimize-images.mjs <folder with photos and credits.json> [slug=file-name ...]
 *
 * For each heritage site it writes public/images/sites/<slug>-480.webp, -800.webp and -1200.webp
 * and records the size, average colour and credit in src/data/images.json.
 * Optional slug=file arguments pick a different photo for a site (e.g. balungao-hot-spring=balungao-hot-spring--alt).
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const [srcDir, ...overrides] = process.argv.slice(2);
if (!srcDir) {
  console.error('Usage: node scripts/optimize-images.mjs <photo folder> [slug=file ...]');
  process.exit(1);
}

const root = path.resolve(import.meta.dirname, '..');
const outDir = path.join(root, 'public/images/sites');
const manifestPath = path.join(root, 'src/data/images.json');
const sites = JSON.parse(fs.readFileSync(path.join(root, 'src/data/sites.json'), 'utf8'));
const credits = JSON.parse(fs.readFileSync(path.join(srcDir, 'credits.json'), 'utf8').replace(/^﻿/, ''));
const creditFor = (name) => (Array.isArray(credits) ? credits : [credits]).find((c) => c.slug === name);
const pick = Object.fromEntries(overrides.map((o) => o.split('=')));
const WIDTHS = [480, 800, 1200];
/** Where to keep the focus when a photo is cropped (CSS object-position). Default: centre. */
const FOCUS = { 'cape-bolinao-lighthouse': 'center 18%' };

fs.mkdirSync(outDir, { recursive: true });
const manifest = {};

for (const site of sites) {
  const name = pick[site.slug] ?? site.slug;
  const file = path.join(srcDir, `${name}.jpg`);
  if (!fs.existsSync(file)) {
    console.log(`- ${site.slug}: no photo, the placeholder will be shown`);
    continue;
  }
  const image = sharp(file).rotate(); // respect camera orientation
  const { width, height } = await image.metadata();
  const ratio = height / width;
  for (const w of WIDTHS) {
    await sharp(file)
      .rotate()
      .resize({ width: Math.min(w, width), withoutEnlargement: true })
      .webp({ quality: w <= 480 ? 68 : 72, effort: 6 })
      .toFile(path.join(outDir, `${site.slug}-${w}.webp`));
  }
  const { dominant } = await sharp(file).stats();
  const c = creditFor(name) ?? {};
  let credit = c.credit || 'Wikimedia Commons';
  if (c.license && !credit.includes(c.license)) credit = `Photo: ${credit} / Wikimedia Commons / ${c.license}`;
  manifest[site.slug] = {
    width: 1200,
    height: Math.round(1200 * ratio),
    color: `rgb(${dominant.r} ${dominant.g} ${dominant.b})`,
    credit,
    creditUrl: c.creditUrl || undefined,
    position: FOCUS[site.slug],
  };
  const kb = WIDTHS.map((w) => Math.round(fs.statSync(path.join(outDir, `${site.slug}-${w}.webp`)).size / 1024));
  console.log(`✓ ${site.slug} (${name}) → ${kb.join(' / ')} KB`);
}

fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`\nWrote ${Object.keys(manifest).length} photos to public/images/sites and src/data/images.json`);
