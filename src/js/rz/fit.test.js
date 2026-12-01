import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fitFor } from './fit.js';
import { ladderFromVariants } from './ladder.js';

const variants = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => ({ id: from + i, price: 100, title: String(from + i) }));
const standard = ladderFromVariants(variants(10, 91));
const blackout = ladderFromVariants(variants(12, 90));
const std = { depthMinIn: 2.75 };
const win = (o) => ({ id: 'w', mount: 'inside', unit: 'in', width: 35, height: 60, depth: 3.25, next: null, ...o });

test('a finished window that fits', () => assert.deepEqual(fitFor(win(), standard, std), { ok: true }));
test('62 mm is too shallow for an inside mount', () => assert.deepEqual(fitFor(win({ unit: 'cm', width: 88.9, height: 152.4, depth: 6.2 }), standard, std), { ok: false, reason: 'depth' }));
test('the same window on an outside mount fits', () => assert.deepEqual(fitFor(win({ mount: 'outside', unit: 'cm', width: 88.9, height: 152.4, depth: null }), standard, std), { ok: true }));
test('too narrow for a blind whose ladder starts at 12 in', () => assert.deepEqual(fitFor(win({ width: 10 }), blackout, std), { ok: false, reason: 'too-narrow' }));
test('too wide', () => assert.deepEqual(fitFor(win({ width: 95 }), standard, std), { ok: false, reason: 'too-wide' }));
test('unfinished', () => assert.deepEqual(fitFor(win({ next: 'height' }), standard, std), { ok: false, reason: 'unfinished' }));

const curtainRules = { depthMinIn: 2.75, kind: 'curtain' };
const wide = ladderFromVariants(variants(50, 150), { max: Infinity });
const curtain = (o) => ({ id: 'c', covers: 'window', mount: 'curtain', track: 'wall', unit: 'in', width: 57.5, height: 84.75, depth: null, next: null, ...o });
test('fitFor keeps blinds and curtains apart', () => {
  assert.deepEqual(fitFor(curtain(), standard, std), { ok: false, reason: 'kind' });
  assert.deepEqual(fitFor(win(), wide, curtainRules), { ok: false, reason: 'kind' });
});
test('a curtain 120 in wide on a 50 to 150 ladder fits', () => assert.deepEqual(fitFor(curtain({ width: 120 }), wide, curtainRules), { ok: true }));
test('a curtain with no width steps yet is not online', () => assert.deepEqual(fitFor(curtain(), [], curtainRules), { ok: false, reason: 'not-online' }));
test('a curtain longer than the longest drop', () => assert.deepEqual(fitFor(curtain({ height: 121 }), wide, curtainRules), { ok: false, reason: 'too-long' }));
test('a curtain in cm', () => assert.deepEqual(fitFor(curtain({ unit: 'cm', width: 145.4, height: 215.5 }), wide, curtainRules), { ok: true }));
test('a curtain longer than its product\'s drop', () => {
  const r = { ...curtainRules, dropMaxIn: 304 / 2.54 };
  assert.deepEqual(fitFor(curtain({ height: 120 }), wide, r), { ok: false, reason: 'too-long' });
  assert.deepEqual(fitFor(curtain({ unit: 'cm', width: 145.4, height: 303 }), wide, r), { ok: true });
});
