import { test } from 'node:test';
import assert from 'node:assert/strict';
import { widthToMake, heightToMake, checkSize, checkDepth, OVERLAP, DEPTH_MIN_IN, DEPTH_MIN_PREMIUM_IN } from './rules.js';

test('inside width: narrowest', () => assert.deepEqual(widthToMake({ mount: 'inside', readings: [35, 35.125, 35.25], unit: 'in' }), { value: 35, reason: 'narrowest' }));
test('outside width: trim plus 2 in each side', () => {
  assert.deepEqual(widthToMake({ mount: 'outside', readings: [41.5], unit: 'in' }), { value: 45.5, reason: 'overlap' });
  assert.equal(widthToMake({ mount: 'outside', readings: [105.4], unit: 'cm' }).value.toFixed(1), '115.4');
});
test('outside width in cm adds 5 cm each side', () => assert.equal(widthToMake({ mount: 'outside', readings: [100], unit: 'cm' }).value, 110));
test('quick entry width is as typed', () => assert.deepEqual(widthToMake({ mount: 'outside', readings: [46.5], unit: 'in', quick: true }), { value: 46.5, reason: 'as-typed' }));
test('window inside height: longest', () => assert.deepEqual(heightToMake({ covers: 'window', mount: 'inside', sill: true, readings: [59.875, 60, 59.75], unit: 'in' }), { value: 60, reason: 'longest' }));
test('patio inside height: shortest', () => assert.deepEqual(heightToMake({ covers: 'patio', mount: 'inside', sill: null, readings: [77.125, 77, 76.875], unit: 'in' }), { value: 76.875, reason: 'shortest' }));
test('no sill: plus 2 in past the trim', () => assert.deepEqual(heightToMake({ covers: 'window', mount: 'outside', sill: false, readings: [57], unit: 'in' }), { value: 59, reason: 'past-trim' }));
test('outside height with a sill: plus 2 in to rest on it', () => assert.deepEqual(heightToMake({ covers: 'window', mount: 'outside', sill: true, readings: [53.75], unit: 'in' }), { value: 55.75, reason: 'on-sill' }));
test('patio outside: to the floor', () => assert.deepEqual(heightToMake({ covers: 'patio', mount: 'outside', sill: null, readings: [83], unit: 'in' }), { value: 83, reason: 'to-floor' }));
test('quick entry height is as typed', () => assert.deepEqual(heightToMake({ covers: 'window', mount: 'inside', sill: null, readings: [60], unit: 'in', quick: true }), { value: 60, reason: 'as-typed' }));
test('limits at the exact edges in cm', () => {
  assert.deepEqual(checkSize({ width: 52, height: 213.4, unit: 'cm' }), []);
  assert.deepEqual(checkSize({ width: 228.6, height: 52, unit: 'cm' }), []);
});
test('limits outside the range', () => {
  assert.deepEqual(checkSize({ width: 95, height: 60, unit: 'in' }), [{ field: 'width', problem: 'too-large' }]);
  assert.deepEqual(checkSize({ width: 20, height: 85, unit: 'in' }), [{ field: 'width', problem: 'too-small' }, { field: 'height', problem: 'too-large' }]);
});
test('depth', () => {
  assert.equal(checkDepth({ covers: 'window', depth: 3.25, unit: 'in' }).fits, true);
  // a patio door is checked at the top only: its handle is no longer asked about
  assert.deepEqual(checkDepth({ covers: 'patio', depth: 5.25, handle: 2.5, unit: 'in' }), { fits: true, short: [] });
  assert.deepEqual(checkDepth({ covers: 'patio', depth: 2.5, unit: 'in' }), { fits: false, short: ['depth'] });
  assert.equal(checkDepth({ covers: 'window', depth: 6.2, unit: 'cm' }).fits, false); // 62 mm, typed in the shopper's unit
  assert.equal(checkDepth({ covers: 'window', depth: 3.25, unit: 'in', minIn: DEPTH_MIN_PREMIUM_IN }).fits, false); // premium
});
test('constants', () => { assert.deepEqual(OVERLAP, { in: 2, cm: 5 }); assert.equal(DEPTH_MIN_IN, 2.75); });

import { CURTAIN, CURTAIN_DROP_MAX_IN } from './rules.js';
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≈ ${b}`);
test('curtain width: the trim plus 8 in each side', () => {
  assert.deepEqual(widthToMake({ mount: 'curtain', readings: [41.5], unit: 'in' }), { value: 57.5, reason: 'track' });
  const cm = widthToMake({ mount: 'curtain', readings: [105.4], unit: 'cm' });
  near(cm.value, 145.4);
  assert.equal(cm.reason, 'track');
  assert.deepEqual(CURTAIN, { above: { in: 4, cm: 10 }, past: { in: 8, cm: 20 }, gap: { in: 0.5, cm: 1 } });
});
test('curtain drop: the reading less 1/2 in', () => {
  assert.deepEqual(heightToMake({ covers: 'window', mount: 'curtain', readings: [85.25], unit: 'in' }), { value: 84.75, reason: 'off-floor' });
  near(heightToMake({ covers: 'patio', mount: 'curtain', readings: [216.5], unit: 'cm' }).value, 215.5);
});
test('checkSize for a curtain checks only the drop', () => {
  assert.equal(CURTAIN_DROP_MAX_IN, 120);
  assert.deepEqual(checkSize({ width: 150, height: 84.75, unit: 'in', kind: 'curtain' }), []);
  assert.deepEqual(checkSize({ width: 150, height: 121, unit: 'in', kind: 'curtain' }), [{ field: 'height', problem: 'too-large' }]);
  assert.deepEqual(checkSize({ width: 150, height: 90, unit: 'in' }), [{ field: 'width', problem: 'too-large' }, { field: 'height', problem: 'too-large' }]);
});

// Expert entry: what was measured, made into a blind the way the guide would.
import { expertToMake } from './rules.js';
test('an outside window with no sill answer adds the overlap, worded neutrally', () =>
  assert.deepEqual(heightToMake({ covers: 'window', mount: 'outside', sill: null, readings: [60], unit: 'in' }), { value: 62, reason: 'below-trim-top' }));
test('expert entry, what was measured: outside window', () =>
  assert.deepEqual(expertToMake({ covers: 'window', mount: 'outside', w: 41.5, h: 60, unit: 'in' }), { width: 45.5, height: 62, widthReason: 'overlap', heightReason: 'below-trim-top' }));
test('expert entry, what was measured: outside patio door stops at the floor', () =>
  assert.deepEqual(expertToMake({ covers: 'patio', mount: 'outside', w: 70, h: 82, unit: 'in' }), { width: 74, height: 82, widthReason: 'overlap', heightReason: 'to-floor' }));
test('expert entry, what was measured: inside is as read', () =>
  assert.deepEqual(expertToMake({ covers: 'window', mount: 'inside', w: 34.875, h: 59.25, unit: 'in' }), { width: 34.875, height: 59.25, widthReason: 'narrowest', heightReason: 'longest' }));
test('expert entry, what was measured: an inside patio door takes the shortest', () =>
  assert.equal(expertToMake({ covers: 'patio', mount: 'inside', w: 70, h: 80, unit: 'in' }).heightReason, 'shortest'));
test('expert entry, in cm: 5 cm each side', () =>
  assert.equal(expertToMake({ covers: 'window', mount: 'outside', w: 100, h: 150, unit: 'cm' }).width, 110));
test('an outside reading under the limit can make a blind over it', () => {
  const made = expertToMake({ covers: 'window', mount: 'outside', w: 87, h: 60, unit: 'in' });
  assert.deepEqual(checkSize({ width: made.width, height: made.height, unit: 'in' }).map((p) => [p.field, p.problem]), [['width', 'too-large']]);
});
