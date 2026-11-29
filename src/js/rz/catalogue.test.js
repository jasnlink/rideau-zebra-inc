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
