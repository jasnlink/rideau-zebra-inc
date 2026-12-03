import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clampQty, addLabel, variantFor, optionState, cartItems, buttonState, analyticsLines } from './item.js';

const T = { add: 'Add to cart', add_qty: 'Add {n} to cart', sold_out: 'Sold out', unavailable_btn: 'Unavailable', unavailable: 'Not available in this combination' };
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

test('buttonState: a missing combination says Unavailable and can\'t be pressed', () => {
  assert.deepEqual(buttonState(T, 2, null, false), { label: 'Unavailable', unavailable: true, disabled: true, note: 'Not available in this combination' });
});
test('buttonState: a sold-out variant says Sold out and can\'t be pressed', () => {
  assert.deepEqual(buttonState(T, 1, V[1], false), { label: 'Sold out', unavailable: true, disabled: true, note: '' });
});
test('buttonState: an available variant names the quantity', () => {
  assert.deepEqual(buttonState(T, 3, V[0], false), { label: 'Add 3 to cart', unavailable: false, disabled: false, note: '' });
});
test('buttonState: while an add is in progress the button\'s pressed state is left to the add', () => {
  assert.equal(buttonState(T, 3, V[0], true).disabled, null);
  assert.equal(buttonState(T, 3, null, true).disabled, null);
});

test('analyticsLines reports the quantity added and its value', () => {
  const info = { id: '7', product_id: '1', title: 'Chair', vendor: 'RZ', category: 'Decor', price: '119' };
  assert.deepEqual(analyticsLines([info], 4), {
    items: [{ item_id: '1', item_name: 'Chair', item_brand: 'RZ', item_category: 'Decor', item_variant: '7', price: '119', quantity: 4 }],
    value: 476,
  });
});
test('analyticsLines keeps a line it knows nothing about, at the quantity, worth nothing', () => {
  assert.deepEqual(analyticsLines([{ id: '9' }], 2), { items: [{ item_id: '9', quantity: 2 }], value: 0 });
});
