import { test } from 'node:test';
import assert from 'node:assert/strict';
import { screensFor, resumeAt, nextAfter } from './flow.js';

test('inside has a depth screen, outside does not', () => {
  assert.deepEqual(screensFor({ mount: 'inside' }), ['ready', 'mount', 'depth', 'width', 'height', 'name']);
  assert.deepEqual(screensFor({ mount: 'outside' }), ['ready', 'mount', 'width', 'height', 'name']);
  assert.deepEqual(screensFor({}), ['ready', 'mount', 'depth', 'width', 'height', 'name']);
});
test('resume at the first missing answer', () => {
  assert.equal(resumeAt({}), 'ready');
  assert.equal(resumeAt({ covers: 'window' }), 'mount');
  assert.equal(resumeAt({ covers: 'window', mount: 'inside' }), 'depth');
  assert.equal(resumeAt({ covers: 'window', mount: 'outside' }), 'width');
  assert.equal(resumeAt({ covers: 'window', mount: 'inside', depth: 3.25, width: 35 }), 'height');
  assert.equal(resumeAt({ covers: 'patio', mount: 'inside', depth: 5.25, handle: null, width: 70 }), 'depth');
  assert.equal(resumeAt({ covers: 'window', mount: 'inside', depth: 3.25, width: 35, height: 60 }), 'name');
  assert.equal(resumeAt({ covers: 'window', mount: 'inside', depth: 3.25, width: 35, height: 60, room: 'Office' }), null);
});
test('the next screen', () => {
  assert.equal(nextAfter({ mount: 'outside' }, 'mount'), 'width');
  assert.equal(nextAfter({ mount: 'inside' }, 'mount'), 'depth');
  assert.equal(nextAfter({ mount: 'inside' }, 'name'), null);
});

test('switching a window to an outside mount clears its sizes and resumes at width', async () => {
  const { toOutside } = await import('./flow.js');
  const w = toOutside({ id: 'w', room: 'Office', covers: 'window', mount: 'inside', unit: 'cm', depth: 6.2, handle: null, width: 80, height: 120, readings: { width: [80, 80.2, 80.1], height: [120] }, next: null });
  assert.equal(w.mount, 'outside');
  assert.equal(w.width, null);
  assert.equal(w.height, null);
  assert.equal(w.depth, null);
  assert.deepEqual(w.readings, { width: [], height: [] });
  assert.equal(w.next, 'width');
  assert.equal(w.room, 'Office');
});

test('a window keeps its unit once anything is measured', async () => {
  const { unitLocked } = await import('./flow.js');
  assert.equal(unitLocked({ unit: 'cm', readings: { width: [], height: [] } }), false);
  assert.equal(unitLocked({ unit: 'cm', width: 88.6 }), true);
  assert.equal(unitLocked({ unit: 'cm', height: 120 }), true);
  assert.equal(unitLocked({ unit: 'cm', depth: 8.3 }), true);
  assert.equal(unitLocked({ unit: 'cm', handle: 5 }), true);
  assert.equal(unitLocked({ unit: 'cm', readings: { width: [88.6], height: [] } }), true);
});

import { toOutside } from './flow.js';
test('screensFor a curtain: where the track goes, no mount or depth', () => {
  assert.deepEqual(screensFor({ mount: 'curtain' }), ['ready', 'track', 'width', 'height', 'name']);
  assert.equal(nextAfter({ mount: 'curtain' }, 'ready'), 'track');
  assert.equal(nextAfter({ mount: 'curtain' }, 'track'), 'width');
});
test('resumeAt a curtain', () => {
  assert.equal(resumeAt({ mount: 'curtain' }), 'ready');
  assert.equal(resumeAt({ covers: 'window', mount: 'curtain' }), 'track');
  assert.equal(resumeAt({ covers: 'window', mount: 'curtain', track: 'wall' }), 'width');
  assert.equal(resumeAt({ covers: 'window', mount: 'curtain', track: 'ceiling', width: 57.5 }), 'height');
  assert.equal(resumeAt({ covers: 'window', mount: 'curtain', track: 'wall', width: 57.5, height: 84.75 }), 'name');
  assert.equal(resumeAt({ covers: 'window', mount: 'curtain', track: 'wall', width: 57.5, height: 84.75, room: 'Bedroom' }), null);
});
test('toOutside leaves a curtain as it is', () => {
  const c = { id: 'c', covers: 'window', mount: 'curtain', track: 'wall', width: 57.5, height: 84.75, room: 'Bedroom', next: null };
  assert.deepEqual(toOutside(c), c);
});
