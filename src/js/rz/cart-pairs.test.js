import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pairLines, planAdd } from './cart-pairs.js';

const blind = (key, win, extra = {}) => ({ key, product_type: 'Blinds', properties: win ? { _window: win } : {}, ...extra });
const install = (key, win) => ({ key, handle: 'professional-window-blind-installation-service', properties: win ? { _window: win } : {} });

test('a blind and its installation pair to one window', () => {
  const pairs = pairLines([{ id: 'w_a' }, { id: 'w_b' }], [blind('1', 'w_a'), install('2', 'w_a'), blind('3', 'w_b')]);
  assert.equal(pairs.get('w_a').blind.key, '1');
  assert.equal(pairs.get('w_a').install.key, '2');
  assert.equal(pairs.get('w_b').install, undefined);
});
test('lines without a window are not paired', () => {
  const pairs = pairLines([{ id: 'w_a' }], [blind('1', null), blind('2', 'w_zzz')]);
  assert.equal(pairs.size, 0);
});

test('adding a blind for a window replaces its blind and installation already in the cart', () => {
  const items = [
    { key: 'k1', handle: 'cordless-zebra', properties: { _window: 'w_a' } },
    { key: 'k2', handle: 'professional-window-blind-installation-service', properties: { _window: 'w_a' } },
    { key: 'k3', handle: 'cordless-zebra', properties: { _window: 'w_b' } },
  ];
  const plan = planAdd(items, [{ windowId: 'w_a', variantId: 11, properties: { _window: 'w_a', Width: '35 in' }, install: true }], 99);
  assert.deepEqual(plan.remove, ['k1', 'k2']);
  assert.deepEqual(plan.add, [
    { id: 11, quantity: 1, properties: { _window: 'w_a', Width: '35 in' } },
    { id: 99, quantity: 1, properties: { _window: 'w_a' } },
  ]);
});
test('without installation, only the blind is added', () => {
  const plan = planAdd([], [{ windowId: 'w_c', variantId: 12, properties: { _window: 'w_c' }, install: false }], 99);
  assert.deepEqual(plan.remove, []);
  assert.deepEqual(plan.add, [{ id: 12, quantity: 1, properties: { _window: 'w_c' } }]);
});
