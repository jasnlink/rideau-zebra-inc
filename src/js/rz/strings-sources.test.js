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

test('expert entry has its words, and the old ways in are gone', () => {
  for (const f of ['en.default', 'fr']) {
    const l = locale(f);
    for (const [path, v] of Object.entries({
      'measure.gate.open': l.measure.gate?.open, 'measure.ready.expert_link': l.measure.ready.expert_link,
      'measure.quick.typing_measured': l.measure.quick.typing_measured, 'measure_page.expert_title': l.measure_page.expert_title,
      'guides_links.expert_entry': l.guides_links.expert_entry,
      'cart_windows.steps.sizes': l.cart_windows.steps.sizes, 'your_windows.steps.sizes': l.your_windows.steps.sizes,
    })) assert.ok(v, `${f} ${path}`);
    assert.equal(l.measure_page.have, undefined, f + ' measure_page.have');
    assert.equal(l.cart_windows.several, undefined, f + ' cart_windows.several');
    assert.equal(l.cart_windows.empty_have, undefined, f + ' cart_windows.empty_have');
    assert.equal(l.your_windows.have_sizes, undefined, f + ' your_windows.have_sizes');
  }
  assert.equal(locale('en.default').measure.quick.title, 'Enter your measurements');
  assert.equal(locale('fr').measure.quick.title, 'Entrer vos mesures');
});

test('nothing opens the old quick screen', () => {
  for (const f of ['sections/rz-how-to-measure.liquid', 'sections/cart-drawer.liquid', 'templates/cart.liquid', 'src/js/rz-ui/cart-windows.js', 'src/js/rz-ui/your-windows.js']) {
    const src = readFileSync(new URL(f, root), 'utf8');
    for (const s of ['data-start-at="quick"', "startAt: 'quick'", 'data-cw-quick', 'data-yw-quick']) assert.ok(!src.includes(s), `${f} still has ${s}`);
  }
});

test('expert entry card words', () => {
  const want = {
    'en.default': { every: 'For every window', window_of: 'Window {n} of {total}', window_n: 'Window {n}' },
    fr: { every: 'Pour toutes les fenêtres', window_of: 'Fenêtre {n} sur {total}', window_n: 'Fenêtre {n}' },
  };
  for (const [f, w] of Object.entries(want)) for (const [k, v] of Object.entries(w)) assert.equal(locale(f).measure.quick[k], v, `${f} measure.quick.${k}`);
});

test('cart state words', () => {
  const want = {
    'en.default': { blind_in: 'Blind in your order', curtain_in: 'Curtain in your order', needs_blind: 'Needs its blind', needs_curtain: 'Needs its curtain', no_fit: 'No blind fits it' },
    fr: { blind_in: 'Store dans votre commande', curtain_in: 'Rideau dans votre commande', needs_blind: 'Il manque son store', needs_curtain: 'Il manque son rideau', no_fit: 'Aucun store ne lui convient' },
  };
  for (const [f, w] of Object.entries(want)) for (const [k, v] of Object.entries(w)) assert.equal(locale(f).cart_windows.state?.[k], v, `${f} cart_windows.state.${k}`);
});
