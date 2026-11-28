import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROOM_PICKS, WHICH_PICKS, whichPicksFor, displayName, whichTaken, nameIsFree, roomCounts, typedRooms } from './naming.js';

const W = (id, room, which = '') => ({ id, room, which });

test('picks', () => {
  assert.deepEqual(ROOM_PICKS, ['living', 'bedroom', 'kitchen', 'office', 'bathroom', 'dining']);
  assert.deepEqual(WHICH_PICKS, ['left', 'centre', 'right', 'by-door', 'big', 'small']);
  assert.deepEqual(whichPicksFor('patio'), [...WHICH_PICKS, 'patio-door']);
  assert.deepEqual(whichPicksFor('window'), WHICH_PICKS);
});
test('display names', () => {
  assert.equal(displayName({ room: 'Living room', which: 'Right' }), 'Living room, right');
  assert.equal(displayName({ room: 'Kitchen', which: 'Above the sink' }), 'Kitchen, above the sink');
  assert.equal(displayName({ room: 'Sunroom', which: '' }), 'Sunroom');
});
test('which ones are taken in a room', () => {
  const ws = [W('a', 'Living room', 'Left'), W('b', 'Living room', 'Centre'), W('c', 'Bedroom')];
  assert.deepEqual(whichTaken(ws, 'living room'), ['left', 'centre']);
  assert.deepEqual(whichTaken(ws, 'Bedroom'), ['']);
});
test('names are unique, ignoring case', () => {
  const ws = [W('a', 'Living room', 'Right')];
  assert.equal(nameIsFree(ws, { room: 'living room', which: 'RIGHT' }), false);
  assert.equal(nameIsFree(ws, { room: 'Living room', which: 'Right' }, 'a'), true);
  assert.equal(nameIsFree(ws, { room: 'Living room', which: 'Left' }), true);
});
test('room counts and typed rooms', () => {
  const ws = [W('a', 'Living room', 'Left'), W('b', 'Living room', 'Right'), W('c', 'Sunroom')];
  assert.deepEqual(roomCounts(ws), { 'Living room': 2, Sunroom: 1 });
  assert.deepEqual(typedRooms(ws, ['Living room', 'Bedroom']), ['Sunroom']);
});
