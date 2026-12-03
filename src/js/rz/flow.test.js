import { test } from 'node:test';
import assert from 'node:assert/strict';
import { screensFor, resumeAt, nextAfter, stepLeft } from './flow.js';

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
  assert.equal(resumeAt({ covers: 'patio', mount: 'inside', depth: 5.25, width: 70 }), 'height'); // no handle to ask about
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

// Expert entry: which screen the drawer opens on.
import { startScreen, isExpert } from './flow.js';
test('isExpert knows the two expert sources only', () => {
  assert.equal(isExpert({ source: 'expert' }), true);
  assert.equal(isExpert({ source: 'expert-size' }), true);
  for (const source of ['quick', 'guided', 'cart', undefined]) assert.equal(isExpert({ source }), false, String(source));
  assert.equal(isExpert(null), false);
});
test('startScreen picks the screen', () => {
  const legacy = { source: 'quick', covers: 'window', mount: 'inside', depth: 3, width: null, height: null };
  const rows = [
    [{}, { screen: 'ready', edit: false }],
    [{ remembered: true }, { screen: 'quick', edit: false }],
    [{ remembered: true, curtainProduct: true }, { screen: 'ready', edit: false }],
    [{ startAt: 'expert' }, { screen: 'expert-gate', edit: false }],
    [{ startAt: 'expert', remembered: true }, { screen: 'quick', edit: false }],
    [{ win: { source: 'expert', covers: 'window', mount: 'outside' }, startAt: 'width' }, { screen: 'quick', edit: true }],
    [{ win: { source: 'expert-size', covers: 'window', mount: 'inside' } }, { screen: 'quick', edit: true }],
    [{ win: legacy, remembered: true }, { screen: resumeAt(legacy), edit: false }],
    [{ win: { source: 'guided', covers: 'window', mount: 'inside' }, startAt: 'width', remembered: true }, { screen: 'width', edit: false }],
  ];
  for (const [input, want] of rows) assert.deepEqual(startScreen({ remembered: false, curtainProduct: false, ...input }), want, JSON.stringify(input));
});
test('the step left: an expert window has its sizes left to type, not a guided step', () => {
  const expert = { covers: 'window', mount: 'outside', room: 'Office', width: null, height: null, source: 'expert', entry: 'expert' };
  assert.equal(stepLeft(expert), 'sizes');
  assert.equal(stepLeft({ ...expert, source: 'expert-size' }), 'sizes');
  assert.equal(stepLeft({ covers: 'window', mount: 'outside', width: null, source: 'guided' }), 'width');
  assert.equal(stepLeft({ covers: 'window', mount: 'outside', width: 40, height: 60, room: '' }), 'name');
});
