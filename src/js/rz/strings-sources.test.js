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

test('the outside mount sits on the trim: 2 in each side, 2 in more to rest on the sill', () => {
  const en = locale('en.default'), fr = locale('fr');
  assert.equal(en.measure.mount.outside_desc, 'On the trim around it, a little wider');
  assert.equal(en.measure.height.to_sill, 'From the top of the trim to the sill');
  assert.equal(en.measure.height.to_trim_bottom, 'From the top of the trim to its bottom edge');
  assert.equal(en.measure.height.to_floor, 'From the top of the trim to the floor');
  assert.equal(en.measure.height.result_on_sill, 'We’ll make it {h} high: {x} more, so it rests on the sill.');
  assert.match(fr.measure.height.result_on_sill, /\{h\}.*\{x\}/);
  const order = (l) => l.products.product.cordless_zebra_blinds.order.reasons.on_sill;
  assert.equal(order(en), '{x} more, to rest on the sill');
  assert.equal(order(fr), '{x} de plus, pour reposer sur le rebord');
  for (const l of [en, fr]) {
    const outside = JSON.stringify([l.measure_page.outside_text, ...Object.entries(l.measure_page.steps).filter(([k]) => k.includes('outside')).map(([, v]) => v)]);
    assert.doesNotMatch(outside, /2 ½|6 cm|ligne|line|au mur|on the wall/i);
  }
});

test('the patio door is checked at the top only: no handle words left', () => {
  for (const f of ['en.default', 'fr']) {
    const L = locale(f);
    for (const k of ['field_top', 'field_handle', 'fits_patio', 'short_handle']) assert.equal(L.measure.depth[k], undefined, `${f} measure.depth.${k}`);
    assert.equal(L.products.product.cordless_zebra_blinds.order.keys.handle, undefined, f + ' order.keys.handle');
    assert.doesNotMatch(JSON.stringify(L.measure_page.steps.measure_patio_inside_depth), /handle|poignée/i);
  }
});
