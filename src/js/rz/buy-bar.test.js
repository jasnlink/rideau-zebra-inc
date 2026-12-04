import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buyView, mainLabel, colorSlots } from './buy-bar.js';

const L = JSON.parse(readFileSync(new URL('../../../locales/en.default.json', import.meta.url), 'utf8'));
const T = { ...L.your_windows, reassure: 'Free shipping across Canada · 30-day returns', add_to_cart: L.products.product.add_to_cart };
const money = (c, o) => '$' + (o && o.full ? (c / 100).toFixed(2) : String(Math.round(c / 100)));
const base = { n: 0, totalCents: 0, fromCents: 14500, names: [], partial: null, phase: 'idle', windows: true };

test('nothing measured: Measure a window, from the lowest price, reassurance line', () => {
  const v = buyView(base, T, money);
  assert.equal(v.state, 'measure');
  assert.equal(v.label, 'Measure a window');
  assert.equal(v.priceShort, 'From $145');
  assert.equal(v.price, 'From $145.00');
  assert.equal(v.sub, T.reassure);
  assert.equal(v.action, 'measure');
  assert.equal(v.tone, 'quiet');
});

test('a partly measured window: Continue measuring, its next step', () => {
  const v = buyView({ ...base, partial: { name: 'Kitchen', step: 'height' } }, T, money);
  assert.equal(v.state, 'continue');
  assert.equal(v.label, 'Continue measuring');
  assert.equal(v.lead, 'Kitchen');
  assert.equal(v.sub, 'Kitchen: Height next');
  assert.equal(v.action, 'continue');
});

test('ticked windows: Add 2 blinds to cart, the total', () => {
  const v = buyView({ ...base, n: 2, totalCents: 41200, names: ['Kitchen', 'Bedroom'] }, T, money);
  assert.equal(v.state, 'ready');
  assert.equal(v.label, 'Add 2 blinds to cart');
  assert.equal(v.short, 'Add 2 blinds');
  assert.equal(v.priceShort, '2 blinds, $412');
  assert.equal(v.action, 'add');
});

test('one window: Add 1 blind to cart', () => {
  const v = buyView({ ...base, n: 1, totalCents: 18900, names: ['Kitchen'] }, T, money);
  assert.equal(v.label, 'Add 1 blind to cart');
  assert.equal(v.short, 'Add 1 blind');
  assert.equal(v.priceShort, '1 blind, $189');
});

test('adding wins over ready, and keeps the total', () => {
  const v = buyView({ ...base, n: 2, totalCents: 41200, phase: 'adding' }, T, money);
  assert.equal(v.state, 'adding');
  assert.equal(v.priceShort, '2 blinds, $412');
  assert.equal(v.action, 'none');
});

test('added: green, names the windows, next is another window', () => {
  const v = buyView({ ...base, n: 2, totalCents: 41200, names: ['Kitchen', 'Bedroom'], phase: 'added' }, T, money);
  assert.equal(v.state, 'added');
  assert.equal(v.tone, 'good');
  assert.equal(v.sub, 'Added 2 blinds: Kitchen, Bedroom.');
  assert.equal(v.label, 'Measure another window');
  assert.equal(v.action, 'measure');
});

test('failed: red, the add_failed line, add again', () => {
  const v = buyView({ ...base, n: 2, totalCents: 41200, phase: 'failed' }, T, money);
  assert.equal(v.state, 'failed');
  assert.equal(v.tone, 'bad');
  assert.equal(v.sub, T.add_failed);
  assert.equal(v.label, 'Add 2 blinds to cart');
  assert.equal(v.action, 'add');
});

test('curtains: simple Add to cart', () => {
  const v = buyView({ ...base, windows: false, fromCents: 9900 }, T, money);
  assert.equal(v.state, 'simple');
  assert.equal(v.label, 'Add to cart');
  assert.equal(v.priceShort, '$99');
  assert.equal(v.action, 'add');
});

test('mainLabel follows the same state', () => {
  assert.equal(mainLabel(base, T), 'Measure a window');
  assert.equal(mainLabel({ ...base, partial: { name: 'Kitchen', step: 'width' } }, T), 'Continue measuring');
  assert.equal(mainLabel({ ...base, n: 2 }, T), 'Add 2 blinds to cart');
});

test('colorSlots shows four colors whole on a phone', () => assert.deepEqual(colorSlots(4, 2, 4), { shown: [0, 1, 2, 3], rest: 0 }));

test('colorSlots puts the current color first when they don\'t fit', () => assert.deepEqual(colorSlots(8, 6, 4), { shown: [6, 0, 1], rest: 5 }));

test('colorSlots on desktop: seven places', () => assert.deepEqual(colorSlots(8, 0, 7), { shown: [0, 1, 2, 3, 4, 5], rest: 2 }));

test('no colors, one color', () => {
  assert.deepEqual(colorSlots(0, 0, 4), { shown: [], rest: 0 });
  assert.deepEqual(colorSlots(1, 0, 4), { shown: [0], rest: 0 });
});

import { barShows } from './buy-bar.js';

const TS = { ...T, simple_added: 'Added to your cart.', simple_failed: 'We couldn’t add this to your cart. Try again, or call (450) 912-9327.' };

test('curtains while adding: the spinner state, nothing to press', () => {
  const v = buyView({ ...base, windows: false, fromCents: 9900, phase: 'adding' }, TS, money);
  assert.equal(v.state, 'adding');
  assert.equal(v.label, 'Add to cart');
  assert.equal(v.action, 'none');
});

test('curtains added: green line', () => {
  const v = buyView({ ...base, windows: false, fromCents: 9900, phase: 'added' }, TS, money);
  assert.equal(v.tone, 'good');
  assert.equal(v.sub, 'Added to your cart.');
  assert.equal(v.lead, 'Added to your cart.');
});

test('curtains failed: red line, add again', () => {
  const v = buyView({ ...base, windows: false, fromCents: 9900, phase: 'failed' }, TS, money);
  assert.equal(v.tone, 'bad');
  assert.equal(v.sub, TS.simple_failed);
  assert.equal(v.action, 'add');
});

test('barShows whenever the main button is out of view: above under the header, or still below the screen', () => {
  const header = 113, screen = 900;
  assert.equal(barShows({ top: 1960, bottom: 2020 }, header, screen), true); // at the top of the page, not reached yet
  assert.equal(barShows({ top: 880, bottom: 940 }, header, screen), false); // coming into view at the bottom edge
  assert.equal(barShows({ top: 400, bottom: 460 }, header, screen), false); // in view
  assert.equal(barShows({ top: 60, bottom: 120 }, header, screen), false); // its last pixels still below the header
  assert.equal(barShows({ top: 40, bottom: 100 }, header, screen), true); // tucked under the header: out of reach
  assert.equal(barShows({ top: -460, bottom: -400 }, header, screen), true);
  assert.equal(barShows({ top: 900, bottom: 960 }, header, screen), true); // exactly at the bottom edge: not yet seen
});

import { wordsFor } from './buy-bar.js';
test('wordsFor a curtain: the curtain words over the blind ones', () => {
  const W = wordsFor(T, 'curtain');
  assert.equal(W.add_one, 'Add 1 curtain to cart');
  assert.equal(W.measure, 'Measure for a curtain');
  assert.equal(W.steps.track, 'Where the track goes');
  assert.equal(W.steps.width, 'Width');
  assert.equal(wordsFor(T, 'blind').add_one, 'Add 1 blind to cart');
  assert.equal(wordsFor(T).curtain, T.curtain);
});
test('a curtain in the buy bar', () => {
  const W = wordsFor(T, 'curtain');
  assert.equal(buyView(base, W, money).label, 'Measure for a curtain');
  const v = buyView({ ...base, n: 2, totalCents: 37000 }, W, money);
  assert.equal(v.label, 'Add 2 curtains to cart');
  assert.equal(v.priceShort, '2 curtains, $370');
  assert.equal(buyView({ ...base, partial: { name: 'Bedroom', step: 'track' } }, W, money).sub, 'Bedroom: Where the track goes next');
  assert.equal(mainLabel({ ...base, n: 1 }, W), 'Add 1 curtain to cart');
});
test('no price to show yet: no From $0', () => {
  const v = buyView({ ...base, fromCents: 0 }, wordsFor(T, 'curtain'), money);
  assert.equal(v.price, '');
  assert.equal(v.priceShort, '');
});
test('one size: its price, not "From"', () => {
  const v = buyView({ ...base, fromCents: 18500, oneSize: true }, wordsFor(T, 'curtain'), money);
  assert.equal(v.price, '$185.00');
  assert.equal(v.priceShort, '$185');
});

// "1 of 3 windows has", never "have"; one window of one is just "your window".
test('the coverage line agrees with how many windows have a blind, in both languages', async () => {
  const { coverageLine, wordsFor } = await import('./buy-bar.js');
  const fr = JSON.parse(readFileSync(new URL('../../../locales/fr.json', import.meta.url), 'utf8')).your_windows;
  const en = L.your_windows;
  assert.equal(coverageLine(en, 1, 3), '1 of 3 windows has a blind in your cart.');
  assert.equal(coverageLine(en, 2, 3), '2 of 3 windows have a blind in your cart.');
  assert.equal(coverageLine(en, 1, 1), 'Your window has a blind in your cart.');
  assert.equal(coverageLine(fr, 1, 3), '1 de vos 3 fenêtres a un store dans votre panier.');
  assert.equal(coverageLine(fr, 2, 3), '2 de vos 3 fenêtres ont un store dans votre panier.');
  assert.equal(coverageLine(fr, 1, 1), 'Votre fenêtre a un store dans votre panier.');
  assert.equal(coverageLine(wordsFor(fr, 'curtain'), 1, 2), '1 de vos 2 fenêtres a un rideau dans votre panier.');
  assert.equal(coverageLine(wordsFor(en, 'curtain'), 1, 1), 'Your window has a curtain in your cart.');
});

test('the bar names a half-measured window with the language’s own colon', () => {
  const F = JSON.parse(readFileSync(new URL('../../../locales/fr.json', import.meta.url), 'utf8')).your_windows;
  const v = buyView({ ...base, partial: { name: 'Cuisine', step: 'width' } }, { ...F, reassure: '', add_to_cart: '' }, money);
  assert.equal(v.sub, 'Cuisine : Prochaine étape : largeur');
  assert.equal(v.lead + v.rest, v.sub);
  assert.equal(buyView({ ...base, partial: { name: 'Kitchen', step: 'width' } }, T, money).sub, 'Kitchen: Width next');
});
