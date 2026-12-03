import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from './store.js';

const DAY = 864e5;
function memory(init = {}) {
  const data = { ...init };
  return { data, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, removeItem: (k) => { delete data[k]; } };
}
let n = 0;
const ids = () => 'w_test' + (n++);

test('a saved window comes back', () => {
  const storage = memory();
  const a = createStore({ storage, now: () => 1000, newId: ids });
  const w = a.save({ room: 'Living room', which: 'Right', mount: 'inside', unit: 'in', width: 35, height: 60 });
  assert.match(w.id, /^w_test/);
  assert.equal(w.changedAt, 1000);
  const b = createStore({ storage, now: () => 2000 });
  assert.equal(b.list().length, 1);
  assert.equal(b.get(w.id).room, 'Living room');
  assert.deepEqual(JSON.parse(storage.data['rz-windows']).v, 1);
});
test('saving again updates the same window', () => {
  const s = createStore({ storage: memory(), now: () => 5, newId: ids });
  const w = s.save({ room: 'Office' });
  s.save({ id: w.id, width: 41 });
  assert.equal(s.list().length, 1);
  assert.equal(s.get(w.id).width, 41);
  assert.equal(s.get(w.id).room, 'Office');
});
test('windows unchanged for more than 180 days are dropped on load', () => {
  const now = 1000 * DAY;
  const storage = memory({ 'rz-windows': JSON.stringify({ v: 1, windows: [{ id: 'old', changedAt: now - 181 * DAY }, { id: 'kept', changedAt: now - 179 * DAY }] }) });
  assert.deepEqual(createStore({ storage, now: () => now }).list().map((w) => w.id), ['kept']);
});
test('a corrupted value reads as no windows', () => {
  const s = createStore({ storage: memory({ 'rz-windows': '{not json' }) });
  assert.deepEqual(s.list(), []);
  assert.equal(s.available, true);
});
test('storage that refuses writes still works for the visit', () => {
  const storage = { getItem: () => null, setItem: () => { throw new Error('QuotaExceededError'); }, removeItem: () => {} };
  const s = createStore({ storage, newId: ids });
  assert.equal(s.available, false);
  const w = s.save({ room: 'Kitchen' });
  assert.equal(s.get(w.id).room, 'Kitchen');
});
test('remove, touch and change listeners', () => {
  let t = 10;
  const s = createStore({ storage: memory(), now: () => t, newId: ids });
  let calls = 0;
  const off = s.onChange(() => calls++);
  const w = s.save({ room: 'Bedroom' });
  t = 20; s.touch(w.id);
  assert.equal(s.get(w.id).usedAt, 20);
  s.remove(w.id);
  assert.equal(s.list().length, 0);
  off(); s.save({ room: 'Den' });
  assert.equal(calls, 3);
});
test('installation choice and units', () => {
  const storage = memory();
  const s = createStore({ storage });
  assert.equal(s.installPref(), false);
  s.setInstallPref(true);
  assert.equal(storage.data['rz-install'], '1');
  assert.equal(createStore({ storage }).installPref(), true);
  assert.equal(s.units(), 'cm');
  s.setUnits('in');
  assert.equal(createStore({ storage }).units(), 'in');
});

test('a browser that blocks site data (reading localStorage throws) still gets a working store in memory', () => {
  const had = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('SecurityError'); } });
  try {
    const s = createStore();
    assert.equal(s.available, false);
    const w = s.save({ room: 'Den' });
    assert.equal(s.get(w.id).room, 'Den');
  } finally {
    if (had) Object.defineProperty(globalThis, 'localStorage', had); else delete globalThis.localStorage;
  }
});

// Expert entry, remembered on the device once someone passes its gate.
test('expert entry is off until set, and on after setExpert(true)', () => {
  const storage = memory();
  const s = createStore({ storage });
  assert.equal(s.expert(), false);
  s.setExpert(true);
  assert.equal(s.expert(), true);
  assert.equal(storage.data['rz-expert'], '1');
  assert.equal(createStore({ storage }).expert(), true, 'a new visit still knows');
});
test('setExpert(false) turns it off', () => {
  const s = createStore({ storage: memory({ 'rz-expert': '1' }) });
  assert.equal(s.expert(), true);
  s.setExpert(false);
  assert.equal(s.expert(), false);
});
test('expert entry holds for the visit when storage refuses', () => {
  const storage = { getItem: () => null, setItem: () => { throw new Error('quota'); }, removeItem: () => {} };
  const s = createStore({ storage });
  assert.doesNotThrow(() => s.setExpert(true));
  assert.equal(s.expert(), true);
});
test('the store says whether this device can remember', () => {
  assert.equal(createStore({ storage: memory() }).remembers(), true);
  const refusing = { getItem: () => null, setItem: () => { throw new Error('quota'); }, removeItem: () => {} };
  assert.equal(createStore({ storage: refusing }).remembers(), false);
});
