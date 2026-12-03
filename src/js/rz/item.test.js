import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clampQty, addLabel, variantFor, optionState, cartItems } from './item.js';

const T = { add: 'Add to cart', add_qty: 'Add {n} to cart', sold_out: 'Sold out' };
const V = [
  { id: 1, options: ['Blue', 'S'], available: true },
  { id: 2, options: ['Blue', 'M'], available: false },
  { id: 3, options: ['Red', 'S'], available: true },
];

test('clampQty', () => {
  assert.equal(clampQty(3), 3);
  assert.equal(clampQty('4'), 4);
  assert.equal(clampQty(0), 1);
  assert.equal(clampQty(11), 10);
  assert.equal(clampQty('abc'), 1);
  assert.equal(clampQty(2.5), 2);
});
test('addLabel names the quantity past one', () => {
  assert.equal(addLabel(T, 1, true), 'Add to cart');
  assert.equal(addLabel(T, 3, true), 'Add 3 to cart');
});
test('addLabel says sold out', () => assert.equal(addLabel(T, 2, false), 'Sold out'));
test('variantFor finds the chosen combination', () => assert.equal(variantFor(V, ['Red', 'S']).id, 3));
test('variantFor returns null for a missing combination', () => assert.equal(variantFor(V, ['Red', 'M']), null));
test('optionState marks a missing combination', () => {
  assert.equal(optionState(V, ['Red', 'S'], 1, 'M'), 'missing');
  assert.equal(optionState(V, ['Blue', 'S'], 1, 'M'), 'sold_out');
  assert.equal(optionState(V, ['Blue', 'M'], 0, 'Red'), 'missing');
  assert.equal(optionState(V, ['Blue', 'M'], 1, 'S'), 'available');
});
test('cartItems sends the quantity for every id', () =>
  assert.deepEqual(cartItems(['12', 34], 2), [{ id: 12, quantity: 2 }, { id: 34, quantity: 2 }]));
