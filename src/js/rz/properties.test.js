import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lineProperties, visibleProperties } from './properties.js';

const EN = {
  keys: { room: 'Room name', which: 'Window', covers: 'Covers', mount: 'Mount Type', depth: 'Depth', handle: 'Handle clearance', width_measured: 'Width measured', width: 'Width', height_measured: 'Height measured', height: 'Height', sill: 'Sill' },
  words: { inside: 'Inside', outside: 'Outside', window: 'Window', patio: 'Patio door', yes: 'Yes', no: 'No', na: 'N/A', across_trim: 'across the trim', across_casing: 'across the casing', to_sill: 'line to the sill', to_trim_bottom: 'line to the bottom of the trim', to_floor: 'line to the floor' },
  reasons: { narrowest: 'the narrowest', longest: 'the longest', shortest: 'the shortest, to clear the floor', overlap: '{x} past the trim each side', past_trim: '{x} past the trim' },
};
const FR = { ...EN, keys: { ...EN.keys, room: 'Nom de la pièce', which: 'Fenêtre', covers: 'Pour', mount: 'Type de montage', depth: 'Profondeur', width: 'Largeur', height: 'Hauteur', width_measured: 'Largeur mesurée', height_measured: 'Hauteur mesurée', sill: 'Rebord' } };

const inside = { id: 'w_a1', room: 'Living room', which: 'Left', covers: 'window', mount: 'inside', unit: 'in', sill: true, depth: 3.25, width: 35, height: 60, readings: { width: [35, 35.125, 35.25], height: [59.875, 60, 59.75] }, source: 'guided' };
const outsideNoSill = { id: 'w_b2', room: 'Bedroom', which: '', covers: 'window', mount: 'outside', unit: 'in', sill: false, depth: null, width: 28, height: 52, readings: { width: [23], height: [49.5] }, source: 'guided' };

test('an inside window, exactly as checkout shows it', () => {
  const p = lineProperties(inside, EN);
  assert.deepEqual(Object.entries(p), [
    ['Room name', 'Living room'], ['Window', 'Left'], ['Covers', 'Window'], ['Mount Type', 'Inside'], ['Depth', '3 ¼ in (83 mm)'],
    ['Width measured', '35 · 35 ⅛ · 35 ¼ in'], ['Width', '35 in, the narrowest'],
    ['Height measured', '59 ⅞ · 60 · 59 ¾ in'], ['Height', '60 in, the longest'], ['Sill', 'Yes'], ['_window', 'w_a1'],
  ]);
});
test('an outside window with no sill', () => {
  const p = lineProperties(outsideNoSill, EN);
  assert.equal(p['Window'], undefined);
  assert.equal(p['Depth'], 'N/A');
  assert.equal(p['Width measured'], '23 in across the trim');
  assert.equal(p['Width'], '28 in, 2 ½ in past the trim each side');
  assert.equal(p['Height measured'], '49 ½ in, line to the bottom of the trim');
  assert.equal(p['Height'], '52 in, 2 ½ in past the trim');
  assert.equal(p['Sill'], 'No');
});
test('a patio door inside: shortest height and the handle', () => {
  const p = lineProperties({ ...inside, covers: 'patio', sill: null, handle: 3, depth: 5.25, height: 76.875, readings: { width: [70, 69.875, 70.125], height: [77.125, 77, 76.875] } }, EN);
  assert.equal(p['Covers'], 'Patio door');
  assert.equal(p['Handle clearance'], '3 in');
  assert.equal(p['Height'], '76 ⅞ in, the shortest, to clear the floor');
  assert.equal(p['Sill'], undefined);
});
test('quick entry carries only what was typed', () => {
  const p = lineProperties({ ...inside, source: 'quick', sill: null, readings: { width: [35], height: [60] } }, EN);
  assert.equal(p['Width measured'], undefined);
  assert.equal(p['Height measured'], undefined);
  assert.equal(p['Width'], '35 in');
  assert.equal(p['Height'], '60 in');
  assert.equal(p['Sill'], undefined);
});
test('centimetres: depth in mm', () => {
  const p = lineProperties({ ...inside, unit: 'cm', depth: 8.3, width: 88.9, height: 152.4, readings: { width: [88.9, 89.2, 89.5], height: [152, 152.4, 151.8] } }, EN);
  assert.equal(p['Depth'], '83 mm');
  assert.equal(p['Width'], '88.9 cm, the narrowest');
});
test('French keys, same hidden link', () => {
  const p = lineProperties(inside, FR);
  assert.equal(p['Nom de la pièce'], 'Living room');
  assert.equal(p['Largeur'], '35 in, the narrowest');
  assert.equal(p['_window'], 'w_a1');
});
test('only what means something to the shopper is shown', () => {
  assert.deepEqual(visibleProperties({ Width: '35 in', _window: 'w_a1', donation_type: 'percent', '_orbis_tax_receipt_consent': 'true' }), [['Width', '35 in']]);
  assert.deepEqual(visibleProperties(null), []);
});
