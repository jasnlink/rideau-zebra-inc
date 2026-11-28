import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resizePlan } from './resize.js';

const ladder = [10, 11, 12, 35, 36, 90].map((w) => ({ width: w, id: 100 + w, priceCents: 10000 + w * 100 }));
const line = { key: 'k', variant_id: 135, final_line_price: 13500 };
const win = (width, unit = 'in') => ({ id: 'w', width, height: 60, unit, mount: 'outside', next: null });

test('new sizes on the same price step keep the blind; only its properties change', () => {
  assert.deepEqual(resizePlan(line, win(34.5), ladder), { action: 'keep', variantId: 135, priceCents: 13500 });
});

test('crossing a price step swaps the variant', () => {
  assert.deepEqual(resizePlan(line, win(35.25), ladder), { action: 'swap', variantId: 136, priceCents: 13600 });
});

test('sizes in centimetres are priced in inches', () => {
  assert.equal(resizePlan(line, win(91.4, 'cm'), ladder).variantId, 136); // 35.98 in
});

test('beyond the blind\'s ladder the blind keeps its size and says why', () => {
  assert.deepEqual(resizePlan(line, win(9), ladder), { action: 'refuse', reason: 'too-narrow' });
  assert.deepEqual(resizePlan(line, win(95), ladder), { action: 'refuse', reason: 'too-wide' });
});
