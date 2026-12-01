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

import { curtainLadder, curtainDropMaxIn, oneSize } from './ladder.js';
const today = [{ id: 900, price: 18500, title: '3.6 m wide x 304 cm height on 2 m curtain track' }];
test('today\'s curtain: one size, any track up to its 2 m', () => {
  const l = curtainLadder(today);
  assert.equal(l[0].width, 1);
  assert.equal(l.at(-1).width, 78); // 200 cm is 78.7 in: whole inches that fit
  assert.ok(l.every((s) => s.id === 900 && s.priceCents === 18500));
  assert.equal(oneSize(l), true);
});
test('today\'s curtain: its drop up to 304 cm', () => {
  assert.ok(Math.abs(curtainDropMaxIn(today) - 304 / 2.54) < 1e-9);
  assert.equal(curtainDropMaxIn([{ id: 1, price: 1, title: '58' }]), null);
});
test('width steps win over the one size', () => {
  const l = curtainLadder([...today, { id: 1, price: 20000, title: '58' }, { id: 2, price: 26000, title: '120' }]);
  assert.deepEqual(l.map((s) => s.width), [58, 120]);
  assert.equal(oneSize(l), false);
});
test('a curtain whose size can\'t be read has no ladder', () => {
  assert.deepEqual(curtainLadder([{ id: 1, price: 1, title: 'Default Title' }]), []);
  assert.equal(oneSize([]), false);
});
