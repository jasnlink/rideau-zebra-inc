import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROOM_PICKS, WHICH_PICKS, whichPicksFor, displayName, whichTaken, nameIsFree, roomCounts, typedRooms, cardName } from './naming.js';

const W = (id, room, which = '') => ({ id, room, which });

test('picks', () => {
  assert.deepEqual(ROOM_PICKS, ['living', 'bedroom', 'kitchen', 'office', 'bathroom', 'dining']);
  // Most common first: a pair (left, right), then a third, then unmatched windows.
  assert.deepEqual(WHICH_PICKS, ['left', 'right', 'centre', 'big', 'small', 'by-door']);
  // Measuring a patio door: "Patio door" leads ("Kitchen, patio door").
  assert.deepEqual(whichPicksFor('patio'), ['patio-door', ...WHICH_PICKS]);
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

test('quick entry: a room already used needs "which one", and no two windows share a name', async () => {
  const { quickNameProblems } = await import('./naming.js');
  const saved = [{ id: 'a', room: 'Kitchen', which: '' }, { id: 'b', room: 'Living room', which: 'Left' }];
  assert.deepEqual(quickNameProblems([
    { room: 'Bedroom', which: '' },        // fine
    { room: 'Bedroom', which: '' },        // second Bedroom, no which
    { room: 'kitchen', which: '' },        // room already saved, no which
    { room: 'Living room', which: 'left' },// same name as a saved window
    { room: 'Living room', which: 'Right' },// fine
  ], saved), [null, 'which', 'which', 'taken', null]);
});

test('editing one window leaves it out of the name check', async () => {
  const { quickNameProblems } = await import('./naming.js');
  const saved = [{ id: 'w_1', room: 'Bedroom', which: '' }, { id: 'w_2', room: 'Office', which: '' }];
  const others = saved.filter((w) => w.id !== 'w_1');
  assert.deepEqual(quickNameProblems([{ room: 'Bedroom', which: '' }], others), [null]);
  assert.deepEqual(quickNameProblems([{ room: 'Office', which: '' }], others), ['which'], 'another window’s name is still taken');
});

// An expert-entry card's header: the window's name once it has a room, until then "Window 2".
test('a card is named by its room, or by its place until it has one', () => {
  assert.equal(cardName({ room: 'Salon', which: '' }, 0, 'Fenêtre {n}'), 'Salon');
  assert.equal(cardName({ room: 'Salon', which: 'Gauche' }, 0, 'Fenêtre {n}'), 'Salon, gauche');
  assert.equal(cardName({ room: '', which: 'Gauche' }, 1, 'Fenêtre {n}'), 'Fenêtre 2');
});

// "Voir tous les stores pour le salon": each room with a collection has its own line, so French gets its article.
test('a window\'s room leads to its collection, and each one has its own see-all line', async () => {
  const { roomKey, ROOM_COLLECTION } = await import('./naming.js');
  const { readFileSync } = await import('node:fs');
  const loc = (f) => JSON.parse(readFileSync(new URL(`../../../locales/${f}.json`, import.meta.url), 'utf8')).measure;
  const fr = loc('fr'), en = loc('en.default');
  assert.equal(roomKey({ covers: 'patio', room: 'Salon' }, fr.name.rooms), 'patio');
  assert.equal(roomKey({ room: 'salon ' }, fr.name.rooms), 'living');
  assert.equal(roomKey({ room: 'Bedroom' }, en.name.rooms), 'bedroom');
  assert.equal(roomKey({ room: 'Cuisine' }, fr.name.rooms), null);
  assert.equal(roomKey({ room: 'Grenier' }, fr.name.rooms), null);
  for (const k of [...Object.keys(ROOM_COLLECTION), 'patio']) {
    assert.ok(en.done.see_all_rooms[k], 'en ' + k);
    assert.match(fr.done.see_all_rooms[k], /pour (le|la|les) /, 'fr ' + k);
  }
});
