import { test } from 'node:test';
import assert from 'node:assert/strict';
import { widthToMake, heightToMake, checkSize, checkDepth, OVERLAP, DEPTH_MIN_IN, DEPTH_MIN_PREMIUM_IN } from './rules.js';

test('inside width: narrowest', () => assert.deepEqual(widthToMake({ mount: 'inside', readings: [35, 35.125, 35.25], unit: 'in' }), { value: 35, reason: 'narrowest' }));
test('outside width: trim plus 2 1/2 in each side', () => assert.deepEqual(widthToMake({ mount: 'outside', readings: [41.5], unit: 'in' }), { value: 46.5, reason: 'overlap' }));
test('outside width in cm adds 6 cm each side', () => assert.equal(widthToMake({ mount: 'outside', readings: [100], unit: 'cm' }).value, 112));
test('quick entry width is as typed', () => assert.deepEqual(widthToMake({ mount: 'outside', readings: [46.5], unit: 'in', quick: true }), { value: 46.5, reason: 'as-typed' }));
test('window inside height: longest', () => assert.deepEqual(heightToMake({ covers: 'window', mount: 'inside', sill: true, readings: [59.875, 60, 59.75], unit: 'in' }), { value: 60, reason: 'longest' }));
test('patio inside height: shortest', () => assert.deepEqual(heightToMake({ covers: 'patio', mount: 'inside', sill: null, readings: [77.125, 77, 76.875], unit: 'in' }), { value: 76.875, reason: 'shortest' }));
test('window outside no sill: plus 2 1/2 in', () => assert.deepEqual(heightToMake({ covers: 'window', mount: 'outside', sill: false, readings: [57], unit: 'in' }), { value: 59.5, reason: 'past-trim' }));
test('window outside with sill: as measured', () => assert.deepEqual(heightToMake({ covers: 'window', mount: 'outside', sill: true, readings: [53.75], unit: 'in' }), { value: 53.75, reason: 'measured' }));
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
  assert.deepEqual(checkDepth({ covers: 'patio', depth: 5.25, handle: 2.5, unit: 'in' }), { fits: false, short: ['handle'] });
  assert.equal(checkDepth({ covers: 'window', depth: 6.2, unit: 'cm' }).fits, false); // 62 mm, typed in the shopper's unit
  assert.equal(checkDepth({ covers: 'window', depth: 3.25, unit: 'in', minIn: DEPTH_MIN_PREMIUM_IN }).fits, false); // premium
});
test('constants', () => { assert.deepEqual(OVERLAP, { in: 2.5, cm: 6 }); assert.equal(DEPTH_MIN_IN, 2.75); });
