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
