import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ladderFromVariants, priceFor, productRules } from './ladder.js';

const variants = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => ({ id: 1000 + from + i, price: (from + i) * 500, title: String(from + i) }));

test('the ladder drops the 91 in extra large step and sorts', () => {
  const l = ladderFromVariants([...variants(10, 91)].reverse());
  assert.equal(l[0].width, 10);
  assert.equal(l[l.length - 1].width, 90);
  assert.deepEqual(l[0], { width: 10, id: 1010, priceCents: 5000 });
});
test('price rounds the width up to the next step', () => {
  const l = ladderFromVariants(variants(10, 91));
  assert.equal(priceFor(l, 34.875).width, 35);
  assert.equal(priceFor(l, 35).width, 35);
  assert.equal(priceFor(l, 35.01).width, 36);
  assert.equal(priceFor(l, 88.6 / 2.54).width, 35);
});
test('no price outside the ladder', () => {
  const l = ladderFromVariants(variants(12, 90));
  assert.equal(priceFor(l, 10), null);
  assert.equal(priceFor(l, 90.5), null);
});
test('premium needs more depth', () => {
  assert.deepEqual(productRules(['tier:premium', 'product-type:zebra-blinds']), { depthMinIn: 3.5 });
  assert.deepEqual(productRules(['tier:standard']), { depthMinIn: 2.75 });
});

test('ladderFromVariants keeps wide curtain steps', () => {
  assert.equal(ladderFromVariants(variants(50, 150), { max: Infinity }).at(-1).width, 150);
  assert.equal(ladderFromVariants(variants(50, 150)).at(-1).width, 90);
});
test('a title that is not a width is no step', () => {
  assert.deepEqual(ladderFromVariants([{ id: 1, price: 18500, title: '3.6 m wide x 304 cm height on 2 m curtain track' }], { max: Infinity }), []);
  assert.deepEqual(ladderFromVariants([{ id: 1, price: 100, title: 'Default Title' }]), []);
});
import { productKind } from './ladder.js';
test('productKind', () => {
  assert.equal(productKind(['product-type:curtains', 'tier:standard']), 'curtain');
  assert.equal(productKind(['product-type:zebra-blinds']), 'blind');
  assert.equal(productKind([]), 'blind');
});
