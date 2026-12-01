import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

// scripts/locale-strings.mjs rewrites a whole locale block from its source in scripts/strings/: a key added to the
// locale by hand and not to the source is lost on the next run. The drawer's naming screen lost "which_optional" so.
const root = new URL('../../../', import.meta.url);
const locale = (f) => JSON.parse(readFileSync(new URL(`locales/${f}.json`, root), 'utf8'));
const BLOCKS = { 'measure.json': 'measure', 'your-windows.json': 'your_windows', 'cart-windows.json': 'cart_windows', 'about-curtain.json': 'about_curtain' };

test('the measuring drawer has the words its naming screen reads', () => {
  for (const f of ['en.default', 'fr']) assert.ok(locale(f).measure.name.which_optional, f + ' measure.name.which_optional');
});

test('each strings source matches its locale block, in both languages', () => {
  for (const [file, block] of Object.entries(BLOCKS)) {
    const src = JSON.parse(readFileSync(new URL(`scripts/strings/${file}`, root), 'utf8'));
    assert.deepEqual(src.en, locale('en.default')[block], `${file} en`);
    assert.deepEqual(src.fr, locale('fr')[block], `${file} fr`);
  }
});
