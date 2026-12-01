import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLadderLoader } from './catalog.js';

const product = { variants: [{ id: 2, title: '11', price: 15000 }, { id: 1, title: '10', price: 14500 }, { id: 3, title: '91', price: 99999 }] };

test('loads a kind\'s width ladder from its product and caches it for the visit', async () => {
  let calls = 0;
  const load = createLadderLoader(async (url) => { calls++; assert.equal(url, '/products/zebra.js'); return product; });
  const ladder = await load('zebra');
  assert.deepEqual(ladder.map((s) => [s.width, s.id, s.priceCents]), [[10, 1, 14500], [11, 2, 15000]]);
  await load('zebra');
  assert.equal(calls, 1);
});

test('a product that fails to load gives null, quietly', async () => {
  const load = createLadderLoader(async () => { throw new Error('404'); });
  assert.equal(await load('gone'), null);
});

test('a curtain\'s ladder keeps its steps past 90 in', async () => {
  const curtain = { tags: ['product-type:curtains'], variants: [{ id: 5, title: '57', price: 18500 }, { id: 6, title: '120', price: 26000 }] };
  const load = createLadderLoader(async () => curtain);
  assert.deepEqual((await load('silken')).map((s) => s.width), [57, 120]);
});
test('the cart reads today\'s one-size curtain too', async () => {
  const load = createLadderLoader(async () => ({ tags: ['product-type:curtains'], variants: [{ id: 900, price: 18500, title: '3.6 m wide x 304 cm height on 2 m curtain track' }] }));
  assert.equal((await load('silken')).at(-1).width, 78);
});
