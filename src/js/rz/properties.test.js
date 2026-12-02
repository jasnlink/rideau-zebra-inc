import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lineProperties, visibleProperties } from './properties.js';
import { readFileSync } from 'node:fs';

const EN = {
  keys: { room: 'Room name', which: 'Window', covers: 'Covers', mount: 'Mount Type', depth: 'Depth', width_measured: 'Width measured', width: 'Width', height_measured: 'Height measured', height: 'Height', sill: 'Sill' },
  words: { inside: 'Inside', outside: 'Outside', window: 'Window', patio: 'Patio door', yes: 'Yes', no: 'No', na: 'N/A', across_trim: 'across the trim', across_casing: 'across the casing', to_sill: 'from the top of the trim to the sill', to_trim_bottom: 'from the top of the trim to its bottom edge', to_floor: 'from the top of the casing to the floor' },
  reasons: { narrowest: 'the narrowest', longest: 'the longest', shortest: 'the shortest, to clear the floor', overlap: '{x} past the trim each side', past_trim: '{x} past the trim', on_sill: '{x} more, to rest on the sill' },
};
const FR = { ...EN, keys: { ...EN.keys, room: 'Nom de la pièce', which: 'Fenêtre', covers: 'Pour', mount: 'Type de montage', depth: 'Profondeur', width: 'Largeur', height: 'Hauteur', width_measured: 'Largeur mesurée', height_measured: 'Hauteur mesurée', sill: 'Rebord' } };

const inside = { id: 'w_a1', room: 'Living room', which: 'Left', covers: 'window', mount: 'inside', unit: 'in', sill: true, depth: 3.25, width: 35, height: 60, readings: { width: [35, 35.125, 35.25], height: [59.875, 60, 59.75] }, source: 'guided' };
const outsideNoSill = { id: 'w_b2', room: 'Bedroom', which: '', covers: 'window', mount: 'outside', unit: 'in', sill: false, depth: null, width: 27, height: 51.5, readings: { width: [23], height: [49.5] }, source: 'guided' };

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
  assert.equal(p['Width'], '27 in, 2 in past the trim each side');
  assert.equal(p['Height measured'], '49 ½ in, from the top of the trim to its bottom edge');
  assert.equal(p['Height'], '51 ½ in, 2 in past the trim');
  assert.equal(p['Sill'], 'No');
});
test('an outside window with a sill: 2 in more, to rest on it', () => {
  const p = lineProperties({ ...outsideNoSill, sill: true, width: 45.5, height: 55.75, readings: { width: [41.5], height: [53.75] } }, EN);
  assert.equal(p['Height measured'], '53 ¾ in, from the top of the trim to the sill');
  assert.equal(p['Height'], '55 ¾ in, 2 in more, to rest on the sill');
  assert.equal(p['Sill'], 'Yes');
});
test('the store words for an outside window with a sill, both languages', () => {
  const win = { ...outsideNoSill, sill: true, unit: 'cm', width: 115.4, height: 135.2, readings: { width: [105.4], height: [130.2] } };
  assert.equal(lineProperties(win, orderOf('en.default'))['Height'], '135.2 cm, 5 cm more, to rest on the sill');
  assert.equal(lineProperties(win, orderOf('fr'))['Hauteur'], '135.2 cm, 5 cm de plus, pour reposer sur le rebord');
});
test('a patio door inside: the shortest height, and no handle line (even from an older saved window)', () => {
  const withHandleKey = { ...EN, keys: { ...EN.keys, handle: 'Handle clearance' } }; // an older locale that still had the key
  const p = lineProperties({ ...inside, covers: 'patio', sill: null, handle: 3, depth: 5.25, height: 76.875, readings: { width: [70, 69.875, 70.125], height: [77.125, 77, 76.875] } }, withHandleKey);
  assert.equal(p['Covers'], 'Patio door');
  assert.equal(p['Handle clearance'], undefined);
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

const orderOf = (f) => JSON.parse(readFileSync(new URL(`../../../locales/${f}.json`, import.meta.url), 'utf8')).products.product.cordless_zebra_blinds.order;
const curtainWall = { id: 'c_1', room: 'Bedroom', which: '', covers: 'window', mount: 'curtain', track: 'wall', unit: 'in', sill: null, depth: null, width: 57.5, height: 84.75, readings: { width: [41.5], height: [85.25] }, source: 'guided' };
test('curtain line properties name the track and the drop', () => {
  assert.deepEqual(Object.entries(lineProperties(curtainWall, orderOf('en.default'))), [
    ['Room name', 'Bedroom'], ['Covers', 'Window'], ['Mount Type', 'Curtain'], ['Track', 'On the wall'],
    ['Width measured', '41 ½ in across the trim'], ['Width', '57 ½ in, the trim plus 8 in each side for the track'],
    ['Height measured', '85 ¼ in, from the mark to the floor'], ['Height', '84 ¾ in, ½ in off the floor'],
    ['_window', 'c_1'],
  ]);
});
test('a ceiling curtain in cm, in French', () => {
  const c = { ...curtainWall, track: 'ceiling', unit: 'cm', width: 145.4, height: 253, readings: { width: [105.4], height: [254] } };
  const p = lineProperties(c, orderOf('fr'));
  assert.equal(p['Type de montage'], 'Rideau');
  assert.equal(p['Rail'], 'Au plafond');
  assert.equal(p['Largeur'], '145.4 cm, le cadrage plus 20 cm de chaque côté pour le rail');
  assert.equal(p['Hauteur mesurée'], '254 cm, du plafond jusqu’au plancher');
  assert.equal(p['Hauteur'], '253 cm, 1 cm au-dessus du plancher');
  assert.equal(p['Profondeur'], undefined);
  assert.equal(p['Rebord'], undefined);
});

// Expert entry: the order line says how a window was measured, so the gate's tick is on record.
const EX = { ...EN, keys: { ...EN.keys, entry: 'Measured with' }, words: { ...EN.words, expert_entry: 'Expert entry', from_trim_top: 'from the top of the trim' }, reasons: { ...EN.reasons, below_trim_top: '{x} more' } };
const expertOutside = { id: 'w_e1', room: 'Bedroom', which: '', covers: 'window', mount: 'outside', unit: 'in', sill: null, depth: null, width: 45.5, height: 62, readings: { width: [41.5], height: [60] }, source: 'expert', entry: 'expert' };
test('an expert window, what was measured, exactly as checkout shows it', () => {
  const p = lineProperties(expertOutside, EX);
  assert.deepEqual(Object.entries(p), [
    ['Room name', 'Bedroom'], ['Covers', 'Window'], ['Mount Type', 'Outside'], ['Depth', 'N/A'],
    ['Width measured', '41 ½ in across the trim'], ['Width', '45 ½ in, 2 in past the trim each side'],
    ['Height measured', '60 in, from the top of the trim'], ['Height', '62 in, 2 in more'],
    ['Measured with', 'Expert entry'], ['_window', 'w_e1'],
  ]);
});
test("an expert window typed as the blind's size carries only sizes and the mark", () => {
  const p = lineProperties({ ...expertOutside, source: 'expert-size' }, EX);
  assert.equal(p['Width measured'], undefined);
  assert.equal(p['Height measured'], undefined);
  assert.equal(p['Width'], '45 ½ in');
  assert.equal(p['Measured with'], 'Expert entry');
});
test('a legacy quick window is never marked', () => {
  const p = lineProperties({ ...expertOutside, source: 'quick', entry: undefined }, EX);
  assert.equal(p['Measured with'], undefined);
});
test('a window measured again with the guide loses the expert mark', () => {
  const p = lineProperties({ ...expertOutside, source: 'guided', sill: true }, EX);
  assert.equal(p['Measured with'], undefined);
});
