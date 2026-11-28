import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pairLines } from './cart-pairs.js';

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
