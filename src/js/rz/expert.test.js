import { test } from 'node:test';
import assert from 'node:assert/strict';
import { expertNameRivals, editBlock } from './expert.js';

test('the expert name check leaves out curtains and the window being edited', () => {
  const list = [
    { id: 'b1', room: 'Bedroom', which: '', mount: 'outside' },
    { id: 'c1', room: 'Bedroom', which: '', mount: 'curtain' },
    { id: 'b2', room: 'Office', which: '', mount: 'inside' },
    { id: 'b3', room: '', which: '', mount: 'inside' },
  ];
  assert.deepEqual(expertNameRivals(list, 'b1').map((w) => w.id), ['b2']);
  assert.deepEqual(expertNameRivals(list, null).map((w) => w.id), ['b1', 'b2'], 'a new window is checked against every named blind');
});

const ROOMS = ['Living room', 'Bedroom'];
const typed = (v) => String(v);
test('editing: a room typed through Other stays typed, not blank', () => {
  const b = editBlock({ room: 'Garage', which: '', covers: 'window', mount: 'inside', unit: 'in', width: 30, height: 40, depth: 3, source: 'expert-size' }, { rooms: ROOMS, typed });
  assert.equal(b.room, 'Garage');
  assert.equal(b.roomOther, true);
  assert.equal(editBlock({ room: 'Bedroom', mount: 'inside', width: 30, height: 40, depth: 3, source: 'expert-size' }, { rooms: ROOMS, typed }).roomOther, false);
});
test('editing: what was measured comes back for an expert window, the sizes for an expert-size one', () => {
  const win = { room: 'Bedroom', mount: 'outside', covers: 'window', width: 45.5, height: 62, depth: null, readings: { width: [41.5], height: [60] } };
  assert.deepEqual(editBlock({ ...win, source: 'expert' }, { rooms: ROOMS, typed }), { covers: 'window', mount: 'outside', room: 'Bedroom', roomOther: false, which: '', w: '41.5', h: '60', d: '', mode: 'measured' });
  const s = editBlock({ ...win, source: 'expert-size' }, { rooms: ROOMS, typed });
  assert.equal(s.w, '45.5'); assert.equal(s.mode, 'size');
});
test('editing after "outside instead": empty sizes, no crash', () => {
  const b = editBlock({ room: 'Bedroom', mount: 'outside', covers: 'window', width: null, height: null, depth: null, readings: { width: [], height: [] }, source: 'expert' }, { rooms: ROOMS, typed });
  assert.equal(b.w, ''); assert.equal(b.h, ''); assert.equal(b.d, '');
});
