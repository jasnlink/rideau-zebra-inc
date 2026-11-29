import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCatalogue, pickFromSearch, visibleFor } from './catalogue.js';

const CAT = { groups: [{ id: 'zebra', products: ['a', 'b'] }, { id: 'blackout', products: ['c'] }],
  picks: [{ id: 'bedroom', kind: 'room', products: ['c'] }, { id: 'budget', kind: 'need', products: [] }], chipOrder: ['bedroom', 'budget'] };

test('parseCatalogue survives bad JSON', () => assert.deepEqual(parseCatalogue('{'), { groups: [], picks: [], chipOrder: [] }));

test('pickFromSearch knows only real picks', () => {
  assert.equal(pickFromSearch('?pick=bedroom', CAT), 'bedroom');
  assert.equal(pickFromSearch('?pick=garage', CAT), null);
  assert.equal(pickFromSearch('', CAT), null);
});

test('visibleFor with no pick shows everything', () => assert.deepEqual(visibleFor(CAT, null),
  { pick: null, handles: null, groups: [{ id: 'zebra', shown: 2, total: 2 }, { id: 'blackout', shown: 1, total: 1 }], shown: 3, total: 3 }));

test('visibleFor counts each group under a pick', () => {
  const v = visibleFor(CAT, 'bedroom');
  assert.deepEqual(v.groups, [{ id: 'zebra', shown: 0, total: 2 }, { id: 'blackout', shown: 1, total: 1 }]);
  assert.equal(v.shown, 1);
});

test('a pick with no products shows nothing, an unknown one everything', () => {
  assert.equal(visibleFor(CAT, 'budget').shown, 0);
  assert.equal(visibleFor(CAT, 'garage').pick, null);
});

test('a product in two groups counts once', () => {
  const cat = { groups: [{ id: 'g1', products: ['a', 'b'] }, { id: 'g2', products: ['b'] }], picks: [{ id: 'p', products: ['b'] }], chipOrder: [] };
  assert.equal(visibleFor(cat, null).total, 2);
  assert.equal(visibleFor(cat, 'p').shown, 1);
});

import { headFor, urlFor, countText } from './catalogue.js';

const S = { title: 'Catalog', subtitle: 'Every blind.', colors: '{n} colors', color_one: '1 color', products: '{n} products', product_one: '1 product',
  pick_sub_room: '{n} blinds for {room}.', pick_sub_need: '{hint}. {n} products.',
  rooms: { bedroom: { result: 'the bedroom' } }, needs: { budget: { hint: 'Blinds that start under $150' } },
  groups: { zebra: { name: 'Zebra blinds', line: 'Soft bands.' }, outdoor: { name: 'Outdoor', line: 'Patio.' } } };
const C2 = { groups: [{ id: 'zebra', products: ['a', 'b'] }, { id: 'outdoor', products: ['o'] }],
  picks: [{ id: 'bedroom', kind: 'room', title: 'Bedroom blinds', url: '/collections/bedroom-blinds', products: ['a'] },
    { id: 'budget', kind: 'need', title: 'Blinds under $150', url: '/collections/blinds-under-150', products: ['a', 'b'] }], chipOrder: [] };

test('countText says colors, or products for outdoor, with one and many', () => {
  assert.equal(countText(S, 1, 'colors'), '1 color');
  assert.equal(countText(S, 4, 'colors'), '4 colors');
  assert.equal(countText(S, 3, 'products'), '3 products');
  assert.equal(countText(S, 1, 'products'), '1 product');
});

test('headFor names a room pick after its store title', () =>
  assert.deepEqual(headFor(C2, S, 'bedroom', ''), { title: 'Bedroom blinds', sub: '1 blinds for the bedroom.', count: '' }));

test('headFor names a need pick by its hint', () =>
  assert.deepEqual(headFor(C2, S, 'budget', ''), { title: 'Blinds under $150', sub: 'Blinds that start under $150. 2 products.', count: '' }));

test('headFor without a pick names the focused group, else the catalogue', () => {
  assert.deepEqual(headFor(C2, S, null, 'zebra'), { title: 'Zebra blinds', sub: 'Soft bands.', count: '2 colors' });
  assert.deepEqual(headFor(C2, S, null, 'outdoor'), { title: 'Outdoor', sub: 'Patio.', count: '1 product' });
  assert.deepEqual(headFor(C2, S, null, ''), { title: 'Catalog', sub: 'Every blind.', count: '' });
});

test('urlFor goes to the pick’s own address, and back to the base without one', () => {
  assert.equal(urlFor(C2, 'bedroom', '/collections/zebra'), '/collections/bedroom-blinds');
  assert.equal(urlFor(C2, null, '/collections/zebra'), '/collections/zebra');
});

import { nextScrolled, barVisible } from './catalogue.js';

test('nextScrolled turns on once the mark passes under the header', () => {
  assert.equal(nextScrolled(false, 150, 113, 40), false);
  assert.equal(nextScrolled(false, 113, 113, 40), true);
});

test('nextScrolled holds while the promo strip hides, so it never flickers', () => {
  // Scrolled: the strip is gone, the header is 40 px shorter and the page moved up 40 px
  assert.equal(nextScrolled(true, 80, 73, 40), true);
  // Back up past the header plus the strip's height: off again
  assert.equal(nextScrolled(true, 114, 73, 40), true);
  assert.equal(nextScrolled(true, 114.5, 73, 40), false);
});

test('barVisible shows the bar while scrolled and the collections are still on screen', () => {
  assert.equal(barVisible(false, 2000, 73, 86), false);
  assert.equal(barVisible(true, 2000, 73, 86), true);
  assert.equal(barVisible(true, 150, 73, 86), false);
});
