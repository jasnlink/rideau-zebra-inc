import { test } from 'node:test';
import assert from 'node:assert/strict';
import { othersOfKind, curtainFrom, curtainCandidates } from './same-window.js';

const blind = (o) => ({ id: 'b1', covers: 'window', mount: 'outside', unit: 'in', sill: true, width: 46.5, height: 60, readings: { width: [41.5], height: [60] }, room: 'Living room', which: 'Left', next: null, ...o });
const curtain = (o) => ({ id: 'c1', covers: 'window', mount: 'curtain', track: 'wall', unit: 'in', width: 57.5, height: 84.75, readings: { width: [41.5], height: [85.25] }, room: 'Bedroom', which: '', next: null, ...o });

test('a curtain\'s name is checked against curtains only, a blind\'s against blinds', () => {
  const list = [blind(), blind({ id: 'b2', which: 'Right' }), curtain()];
  assert.deepEqual(othersOfKind(list, { id: 'new', mount: 'curtain' }).map((w) => w.id), ['c1']);
  assert.deepEqual(othersOfKind(list, { id: 'b2', mount: 'outside' }).map((w) => w.id), ['b1']);
  assert.deepEqual(othersOfKind(list, { id: 'new', mount: null }).map((w) => w.id), ['b1', 'b2']); // a window not yet given a mount is a blind's
});
test('a curtain for a blind\'s window: its name, and the trim it was measured across', () => {
  const c = curtainFrom(blind());
  assert.deepEqual(c, { covers: 'window', mount: 'curtain', track: null, room: 'Living room', which: 'Left', unit: 'in', sill: null, readings: { width: [41.5], height: [] }, source: 'guided' });
});
test('an inside mount wasn\'t measured across the trim: the curtain measures it', () => {
  const c = curtainFrom(blind({ mount: 'inside', unit: 'cm', readings: { width: [88.6, 88.5, 88.7], height: [152, 152, 152] } }));
  assert.deepEqual(c.readings, { width: [], height: [] });
  assert.equal(c.unit, 'cm');
});
test('the windows a curtain can be added to: named blind windows without a curtain of the same name', () => {
  const list = [blind(), blind({ id: 'b2', which: 'Right' }), blind({ id: 'b3', room: '', which: '' }), curtain({ room: 'Living room', which: 'Right' })];
  assert.deepEqual(curtainCandidates(list).map((w) => w.id), ['b1']);
});

import { blindFrom, blindCandidates } from './same-window.js';
test('a blind for a curtain\'s window: its name; the mount is the blind\'s own question', () => {
  assert.deepEqual(blindFrom(curtain({ room: 'Bedroom', which: 'Big window', unit: 'cm', covers: 'patio' })),
    { covers: 'patio', mount: null, room: 'Bedroom', which: 'Big window', unit: 'cm', sill: null, readings: { width: [], height: [] }, source: 'guided' });
});
test('the windows a blind can be added to: named curtain windows without a blind of the same name', () => {
  const list = [curtain(), curtain({ id: 'c2', room: 'Living room', which: 'Left' }), curtain({ id: 'c3', room: '' }), blind()];
  assert.deepEqual(blindCandidates(list).map((w) => w.id), ['c1']);
});

test('a curtain from a blind typed as its size does not take the size as the trim', () => {
  const blind = { room: 'Bedroom', which: '', covers: 'window', mount: 'outside', unit: 'in', width: 45.5, height: 62, readings: { width: [45.5], height: [62] } };
  assert.deepEqual(curtainFrom({ ...blind, source: 'expert-size' }).readings.width, []);
  assert.deepEqual(curtainFrom({ ...blind, source: 'quick' }).readings.width, []);
  assert.deepEqual(curtainFrom({ ...blind, source: 'expert', readings: { width: [41.5], height: [60] } }).readings.width, [41.5], 'what was measured across the trim is the trim');
});
