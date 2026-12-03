import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupCart, rebuildWindow, orphanInstalls, checkoutCount, showAlso, stateLines } from './cart-model.js';

const L = {
  en: { keys: { room: 'Room name', which: 'Window', covers: 'Covers', mount: 'Mount Type', depth: 'Depth', width: 'Width', height: 'Height', sill: 'Sill' },
    words: { inside: 'Inside', outside: 'Outside', window: 'Window', patio: 'Patio door', yes: 'Yes', no: 'No' } },
  fr: { keys: { room: 'Nom de la pièce', which: 'Fenêtre', covers: 'Pour', mount: 'Type de montage', depth: 'Profondeur', width: 'Largeur', height: 'Hauteur', sill: 'Rebord' },
    words: { inside: 'Intérieur', outside: 'Extérieur', window: 'Fenêtre', patio: 'Porte-patio', yes: 'Oui', no: 'Non' } },
};
const INSTALL = 'professional-window-blind-installation-service';
const T = 1000;
const win = (id, room, which, extra = {}) => ({ id, room, which, covers: 'window', mount: 'inside', unit: 'in', depth: 3.25, width: 35, height: 60, next: null, changedAt: T, ...extra });
const blind = (key, w, extra = {}) => ({ key, quantity: 1, handle: 'cordless-zebra-white', product_title: 'Cordless Zebra - Snow White', final_line_price: 20500, properties: { _window: w }, ...extra });
const install = (key, w) => ({ key, handle: INSTALL, final_line_price: 6000, properties: { _window: w } });
const steps = (from, to, cents) => Array.from({ length: to - from + 1 }, (_, i) => ({ width: from + i, id: 1000 + from + i, priceCents: cents + i * 100 }));

const catalog = [
  { handle: 'zebra', name: 'Cordless Zebra', colours: 4, tier: 'standard', rooms: ['living'], depthMinIn: 2.75 },
  { handle: 'blackout', name: 'Blackout Zebra', colours: 3, tier: 'standard', rooms: ['bedroom'], depthMinIn: 2.75 },
  { handle: 'roller', name: 'Blackout Roller', colours: 2, tier: 'standard', rooms: ['bedroom'], depthMinIn: 2.75 },
  { handle: 'premium', name: 'Premium Zebra', colours: 5, tier: 'premium', rooms: ['office'], depthMinIn: 3.5 },
];
const ladders = new Map([
  ['zebra', steps(10, 90, 14500)],
  ['blackout', steps(12, 90, 18000)],
  ['roller', steps(12, 90, 17000)],
  ['premium', steps(12, 90, 21600)],
]);

// The board's cart: Living room left/centre/right, Bedroom, Office 62 mm, Kitchen unfinished.
const windows = [
  win('w_l', 'Living room', 'Left'),
  win('w_c', 'Living room', 'Centre'),
  win('w_r', 'Living room', 'Right'),
  win('w_b', 'Bedroom', '', { width: 28, height: 52 }),
  win('w_o', 'Office', '', { depth: 6.2, unit: 'cm', width: 80, height: 120 }),
  win('w_k', 'Kitchen', '', { width: null, height: null, next: 'width' }),
];
const items = [blind('k1', 'w_l'), install('k2', 'w_l'), blind('k3', 'w_c'), blind('k4', 'w_b')];

const find = (model, id) => model.rooms.flatMap((r) => r.entries).find((e) => e.win.id === id);

test('every window gets its state', () => {
  const m = groupCart(windows, items, catalog, ladders, L);
  assert.equal(find(m, 'w_l').state, 'with-blind');
  assert.equal(find(m, 'w_c').state, 'with-blind');
  assert.equal(find(m, 'w_r').state, 'choose');
  assert.equal(find(m, 'w_b').state, 'with-blind');
  assert.equal(find(m, 'w_o').state, 'nothing-fits');
  assert.equal(find(m, 'w_k').state, 'unfinished');
});

test('counts blinds against measured windows, rooms with their counts', () => {
  const m = groupCart(windows, items, catalog, ladders, L);
  assert.equal(m.blinds, 3);
  assert.equal(m.windows, 6);
  assert.deepEqual(m.rooms.map((r) => [r.room, r.count]), [['Living room', 3], ['Bedroom', 1], ['Office', 1], ['Kitchen', 1]]);
});

test('a window with a blind carries the blind and its installation', () => {
  const e = find(groupCart(windows, items, catalog, ladders, L), 'w_l');
  assert.equal(e.blind.key, 'k1');
  assert.equal(e.install.key, 'k2');
});

test('a window without a blind lists what fits, priced for it, and what does not with the reason', () => {
  const e = find(groupCart(windows, items, catalog, ladders, L), 'w_r');
  assert.deepEqual(e.options.map((o) => [o.kind.handle, o.priceCents]), [['zebra', 14500 + 25 * 100], ['blackout', 18000 + 23 * 100], ['roller', 17000 + 23 * 100]]);
  assert.deepEqual(e.unfit.map((u) => [u.kind.handle, u.reason]), [['premium', 'depth']]);
});

test('nothing fits a 62 mm frame inside', () => {
  const e = find(groupCart(windows, items, catalog, ladders, L), 'w_o');
  assert.equal(e.options.length, 0);
  assert.deepEqual(e.unfit.map((u) => u.reason), ['depth', 'depth', 'depth', 'depth']);
});

test('names the windows that are not in this order', () => {
  const m = groupCart(windows, items, catalog, ladders, L);
  assert.deepEqual(m.notInOrder, ['Living room, right', 'Office', 'Kitchen']);
});

test('a kind whose ladder did not load is left out quietly', () => {
  const partial = new Map([...ladders].filter(([h]) => h !== 'blackout'));
  const e = find(groupCart(windows, items, catalog, partial, L), 'w_r');
  assert.deepEqual(e.options.map((o) => o.kind.handle), ['zebra', 'roller']);
});

test('lines that are not blinds for a window are passed through as others', () => {
  const other = { key: 'k9', handle: 'gift-card', properties: {} };
  const donation = { key: 'k8', handle: 'orbis', properties: { donation_type: '1% of your order' } };
  const m = groupCart(windows, [...items, other, donation], catalog, ladders, L);
  assert.deepEqual(m.others.map((i) => i.key), ['k9', 'k8']);
});

test('a French-keyed blind with no window rebuilds one and shows under its room', () => {
  const line = { key: 'k7', handle: 'zebra', properties: { 'Nom de la pièce': 'Salon', 'Fenêtre': 'Gauche', 'Pour': 'Fenêtre', 'Type de montage': 'Intérieur', 'Profondeur': '3 ¼ in (83 mm)', 'Largeur': '35 in, la plus étroite', 'Hauteur': '60 in, la plus longue' } };
  const w = rebuildWindow(line, L);
  assert.equal(w.room, 'Salon');
  assert.equal(w.which, 'Gauche');
  assert.equal(w.covers, 'window');
  assert.equal(w.mount, 'inside');
  assert.equal(w.width, 35);
  assert.equal(w.height, 60);
  assert.equal(w.unit, 'in');
  assert.equal(w.depth, 3.25);
  const m = groupCart([], [line], catalog, ladders, L);
  assert.equal(m.rooms[0].room, 'Salon');
  assert.equal(m.rooms[0].entries[0].state, 'with-blind');
  assert.equal(m.rooms[0].entries[0].rebuilt, true);
  assert.equal(m.blinds, 1);
});

test('rebuilds older lines in centimetres with a decimal comma', () => {
  const w = rebuildWindow({ key: 'k', properties: { 'Room name': 'Test room', 'Mount Type': 'Outside', Width: '88,6 cm', Height: '120 cm', Depth: 'N/A' } }, L);
  assert.equal(w.mount, 'outside');
  assert.equal(w.unit, 'cm');
  assert.equal(w.width, 88.6);
  assert.equal(w.height, 120);
  assert.equal(w.depth, null);
});

test('a line whose window was forgotten on this device keeps its id when rebuilt', () => {
  const w = rebuildWindow({ key: 'k', properties: { _window: 'w_gone', 'Room name': 'Den', Width: '30 in', Height: '40 in', 'Mount Type': 'Inside', Depth: '3 in (76 mm)' } }, L);
  assert.equal(w.id, 'w_gone');
});

test('an installation whose blind is gone is an orphan', () => {
  assert.deepEqual(orphanInstalls([blind('k1', 'w_l'), install('k2', 'w_l'), install('k5', 'w_x')]).map((i) => i.key), ['k5']);
});

test('a card is priced for the most recently used window that fits', async () => {
  const { bestWindowFor } = await import('./cart-model.js');
  const ladder = steps(12, 90, 18000);
  const rules = { depthMinIn: 2.75 };
  const ws = [
    win('a', 'Bedroom', '', { changedAt: 100, usedAt: 500 }),
    win('b', 'Office', '', { changedAt: 900, depth: 2 }), // newest but too shallow
    win('c', 'Kitchen', '', { changedAt: 300 }),
  ];
  assert.equal(bestWindowFor(ws, ladder, rules).id, 'a');
  assert.equal(bestWindowFor([ws[1]], ladder, rules), null);
  assert.equal(bestWindowFor([], ladder, rules), null);
});

test('a window rebuilt from a line writes clean properties when it is added again', async () => {
  const { lineProperties } = await import('./properties.js');
  const full = JSON.parse((await import('node:fs')).readFileSync(new URL('../../../locales/en.default.json', import.meta.url), 'utf8')).products.product.cordless_zebra_blinds.order;
  for (const mount of ['Inside', 'Outside']) {
    const w = rebuildWindow({ key: 'k', properties: { _window: 'w_x', 'Room name': 'Den', 'Mount Type': mount, Depth: '3 ¼ in (83 mm)', Width: '35 in, the narrowest', Height: '60 in, the longest', Sill: 'No' } }, L);
    const p = lineProperties(w, full);
    const text = JSON.stringify(p);
    assert.doesNotMatch(text, /undefined|NaN|" in"/, mount);
    assert.equal(p['Width measured'], undefined, mount);
    assert.equal(p.Width, '35 in');
    assert.equal(p.Height, '60 in');
  }
});

test('a window and its blind agree when the line carries the window\'s sizes', async () => {
  const { blindMismatch } = await import('./cart-model.js');
  const line = { key: 'k', properties: { _window: 'w', 'Mount Type': 'Inside', Width: '35 in, the narrowest', Height: '60 in, the longest', Depth: '3 ¼ in (83 mm)' } };
  assert.equal(blindMismatch(win('w', 'Den', '', { width: 35, height: 60 }), line, L), null);
  // the same sizes in centimetres, and a French line
  const cm = { key: 'c', properties: { _window: 'w', 'Type de montage': 'Intérieur', Largeur: '88,9 cm, la plus étroite', Hauteur: '152,4 cm' } };
  assert.equal(blindMismatch(win('w', 'Den', '', { unit: 'cm', width: 88.9, height: 152.4 }), cm, L), null);
});

test('new sizes, or a new mount, on the window but not on its blind are a mismatch', async () => {
  const { blindMismatch } = await import('./cart-model.js');
  const line = { key: 'k', properties: { _window: 'w', 'Mount Type': 'Inside', Width: '35 in, the narrowest', Height: '60 in, the longest' } };
  assert.deepEqual(blindMismatch(win('w', 'Den', '', { width: 40, height: 60 }), line, L), { line: { width: 35, height: 60, unit: 'in', mount: 'inside' } });
  assert.ok(blindMismatch(win('w', 'Den', '', { mount: 'outside', width: 35, height: 60 }), line, L));
  // an unfinished window (sizes cleared while re-measuring) doesn't match its blind either
  assert.ok(blindMismatch(win('w', 'Den', '', { width: null, height: null, next: 'width' }), line, L));
});

import { ORDER_LABELS } from './order-keys.js';
const curtainLine = (key, props) => ({ key, handle: 'silken-white-curtain-with-curtain-track', product_title: 'Silken White Curtain', final_line_price: 18500, properties: props });
test('a curtain line rebuilds into a curtain window', () => {
  const w = rebuildWindow(curtainLine('c1', { 'Room name': 'Bedroom', Covers: 'Window', 'Mount Type': 'Curtain', Track: 'On the ceiling', Width: '57 ½ in, plus 8 in each side for the track', Height: '99 ½ in, less ½ in to clear the floor' }), ORDER_LABELS);
  assert.equal(w.mount, 'curtain');
  assert.equal(w.track, 'ceiling');
  assert.equal(w.width, 57.5);
  assert.equal(w.height, 99.5);
  assert.equal(w.depth, null);
  const fr = rebuildWindow(curtainLine('c2', { 'Nom de la pièce': 'Chambre', 'Type de montage': 'Rideau', Rail: 'Au mur', Largeur: '145.4 cm, plus 20 cm de chaque côté pour le rail', Hauteur: '215.5 cm' }), ORDER_LABELS);
  assert.equal(fr.mount, 'curtain');
  assert.equal(fr.track, 'wall');
  assert.equal(fr.unit, 'cm');
});
test('a curtain window never gets a blind to choose in the cart', () => {
  const c = { id: 'c_1', room: 'Bedroom', which: '', covers: 'window', mount: 'curtain', track: 'wall', unit: 'in', depth: null, width: 57.5, height: 84.75, next: null, changedAt: T };
  const e = find(groupCart([c], [], catalog, ladders, L), 'c_1');
  assert.equal(e.state, 'curtain');
  assert.deepEqual(e.options, []);
});
test('a curtain in the cart stays a curtain', () => {
  const c = { id: 'c_1', room: 'Bedroom', which: '', covers: 'window', mount: 'curtain', track: 'wall', unit: 'in', depth: null, width: 57.5, height: 84.75, next: null, changedAt: T };
  const e = find(groupCart([c], [curtainLine('k9', { _window: 'c_1' })], catalog, ladders, L), 'c_1');
  assert.equal(e.state, 'with-blind');
});
test('the cart counts its curtains', () => {
  const c = { id: 'c_1', room: 'Bedroom', which: '', covers: 'window', mount: 'curtain', track: 'wall', unit: 'in', depth: null, width: 57.5, height: 84.75, next: null, changedAt: T };
  const m = groupCart([c, ...windows], [curtainLine('k9', { _window: 'c_1' }), ...items], catalog, ladders, L);
  assert.equal(m.curtains, 1);
  assert.equal(m.blinds, 4);
  assert.equal(groupCart(windows, items, catalog, ladders, L).curtains, 0);
});
import { blindMismatch } from './cart-model.js';
test('a curtain whose track moved no longer matches its line', () => {
  const line = curtainLine('k9', { _window: 'c_1', 'Mount Type': 'Curtain', Track: 'On the wall', Width: '57 ½ in, the trim plus 8 in each side for the track', Height: '84 ¾ in, ½ in off the floor' });
  const c = { id: 'c_1', covers: 'window', mount: 'curtain', track: 'wall', unit: 'in', width: 57.5, height: 84.75, next: null };
  assert.equal(blindMismatch(c, line, ORDER_LABELS), null);
  const m = blindMismatch({ ...c, track: 'ceiling' }, line, ORDER_LABELS);
  assert.ok(m);
  assert.equal(m.line.track, 'wall');
});
test('a blind and a curtain on the same window are one window in the cart', () => {
  const b = win('w_lr', 'Living room', '', { mount: 'outside', depth: null });
  const c = { id: 'c_lr', room: 'Living room', which: '', covers: 'window', mount: 'curtain', track: 'wall', unit: 'in', depth: null, width: 57.5, height: 84.75, next: null, changedAt: T };
  const m = groupCart([b, c], [blind('k1', 'w_lr'), curtainLine('k2', { _window: 'c_lr' })], catalog, ladders, L);
  assert.equal(m.windows, 1);
  assert.equal(m.windowsInOrder, 1);
  assert.equal(m.rooms[0].count, 1);
  assert.equal(m.rooms[0].entries.length, 2);
  assert.deepEqual(m.notInOrder, []);
  const half = groupCart([b, c], [blind('k1', 'w_lr')], catalog, ladders, L);
  assert.deepEqual(half.notInOrder, []); // the window is in the order with its blind
});

// ---- the cart by window (plan 8) ----
const lr = () => [
  win('w_lr', 'Living room', '', { mount: 'outside', depth: null }),
  { id: 'c_lr', room: 'Living room', which: '', covers: 'window', mount: 'curtain', track: 'wall', unit: 'in', depth: null, width: 57.5, height: 84.75, next: null, changedAt: T },
];
const chair = (qty = 1) => ({ key: 'ch', handle: 'camping-chair-with-4-inclination-modes', product_title: 'Camping Chair', quantity: qty, final_line_price: 11900 * qty, properties: {} });
const curtainIn = () => ({ ...curtainLine('k2', { _window: 'c_lr' }), quantity: 1 });

test("a window's blind and curtain sit in one window", () => {
  const m = groupCart([...lr(), win('w_x', 'Living room', 'Right')], [blind('k1', 'w_lr'), curtainIn()], catalog, ladders, L);
  assert.deepEqual(m.rooms[0].windows.map((w) => [w.label, w.entries.length]), [['Living room', 2], ['Right', 1]]);
  assert.equal(m.rooms[0].entries.length, 3);
});

test("a window's label is its which, capitalised", () => {
  const m = groupCart([win('w_l', 'Living room', 'left'), win('w_r', 'Living room', 'right')], [], catalog, ladders, L);
  assert.deepEqual(m.rooms[0].windows.map((w) => w.label), ['Left', 'Right']);
});

test('a line from another device without a room is its own window', () => {
  const m = groupCart([], [blind('k9', null, { properties: { Width: '35 in', Height: '60 in' } })], catalog, ladders, L);
  assert.equal(m.rooms.length, 1);
  assert.equal(m.rooms[0].windows.length, 1);
  assert.equal(m.rooms[0].windows[0].entries.length, 1);
});

test('the checkout counts blinds when everything is a blind', () => {
  assert.deepEqual(checkoutCount(groupCart(windows, [blind('k1', 'w_l'), install('k2', 'w_l'), blind('k3', 'w_c')], catalog, ladders, L)), { n: 2, kind: 'blinds' });
});

test('the checkout counts items with a chair or a curtain', () => {
  assert.deepEqual(checkoutCount(groupCart(windows, [blind('k1', 'w_l'), chair(2)], catalog, ladders, L)), { n: 3, kind: 'items' });
  assert.deepEqual(checkoutCount(groupCart(lr(), [blind('k1', 'w_lr'), curtainIn()], catalog, ladders, L)), { n: 2, kind: 'items' });
});

test("no made-to-measure line keeps the theme's label", () => {
  assert.equal(checkoutCount(groupCart(windows, [chair()], catalog, ladders, L)), null);
  assert.equal(checkoutCount(groupCart([], [{ key: 'd', product_title: 'Charity Donation', quantity: 1, properties: {} }], catalog, ladders, L)), null);
});

test('a donation is never counted', () => {
  const d = { key: 'd', product_title: 'Charity Donation', quantity: 1, properties: {} };
  assert.deepEqual(checkoutCount(groupCart(windows, [blind('k1', 'w_l'), d], catalog, ladders, L)), { n: 1, kind: 'blinds' });
});

test('also shows only beside windows', () => {
  const items2 = [blind('k1', 'w_l'), chair()];
  const m = groupCart(windows, items2, catalog, ladders, L);
  assert.equal(showAlso(m, items2, new Set(['k1'])), true);
  assert.equal(showAlso(m, items2, new Set(['k1', 'ch'])), false);
  const d = { key: 'd', product_title: 'Charity Donation', quantity: 1, properties: {} };
  assert.equal(showAlso(m, [blind('k1', 'w_l'), d], new Set(['k1'])), false);
  const none = groupCart([], [chair()], catalog, ladders, L);
  assert.equal(showAlso(none, [chair()], new Set()), false);
});

test('no heading when nothing made to measure is in the order', () => {
  const m = groupCart(windows, [chair()], catalog, ladders, L); // windows measured, none ordered
  assert.equal(showAlso(m, [chair()], new Set()), false);
});

test("a line marked Measured with: Expert entry rebuilds a window with entry 'expert'", () => {
  const LX = { en: { ...L.en, keys: { ...L.en.keys, entry: 'Measured with' }, words: { ...L.en.words, expert_entry: 'Expert entry' } },
    fr: { ...L.fr, keys: { ...L.fr.keys, entry: 'Mesuré avec' }, words: { ...L.fr.words, expert_entry: 'Saisie experte' } } };
  const base = { 'Room name': 'Den', 'Mount Type': 'Outside', Width: '45 ½ in', Height: '62 in', Depth: 'N/A' };
  assert.equal(rebuildWindow({ key: 'k', properties: { ...base, 'Measured with': 'Expert entry' } }, LX).entry, 'expert');
  assert.equal(rebuildWindow({ key: 'k', properties: { ...base, 'Mesuré avec': 'Saisie experte' } }, LX).entry, 'expert');
  assert.equal(rebuildWindow({ key: 'k', properties: base }, LX).entry, undefined);
});

test("keeping the blind's size keeps an expert window an expert one", async () => {
  const { keepBlindSize } = await import('./cart-model.js');
  const line = { key: 'k', properties: { 'Room name': 'Den', 'Mount Type': 'Outside', Width: '45 ½ in', Height: '62 in', Depth: 'N/A' } };
  const expert = { id: 'w_e', room: 'Den', covers: 'window', mount: 'outside', unit: 'in', width: 46, height: 62, readings: { width: [42], height: [60] }, source: 'expert', entry: 'expert' };
  const kept = keepBlindSize(expert, line, L);
  assert.equal(kept.source, 'expert-size');
  assert.equal(kept.entry, 'expert');
  assert.equal(kept.width, 45.5);
  assert.equal(keepBlindSize({ ...expert, source: 'guided', entry: undefined }, line, L).source, 'cart');
});

test('state lines: one per entry, a blind then its curtain', () => {
  const lines = stateLines([{ state: 'with-blind', win: { mount: 'inside' } }, { state: 'with-blind', win: { mount: 'curtain' } }]);
  assert.deepEqual(lines.map((l) => [l.key, l.ok]), [['blind_in', true], ['curtain_in', true]]);
});
test('state lines: each waiting state', () => {
  const win = { covers: 'window', mount: 'inside', depth: 3, width: 30, height: null };
  const lines = stateLines([{ state: 'choose', win: {} }, { state: 'curtain', win: {} }, { state: 'nothing-fits', win: {} }, { state: 'unfinished', win }]);
  assert.deepEqual(lines.map((l) => [l.key, l.ok]), [['needs_blind', false], ['needs_curtain', false], ['no_fit', false], ['next', false]]);
  assert.equal(lines[3].step, 'height');
  assert.equal(lines[3].win, win);
});

test('a blind already in a cart under the old expert words is still read as entered directly', () => {
  const base = { 'Mount Type': 'Outside', Width: '45 ½ in', Height: '62 in', Depth: 'N/A' };
  const en = ORDER_LABELS.en.keys.entry, fr = ORDER_LABELS.fr.keys.entry;
  assert.equal(rebuildWindow({ key: 'k', properties: { ...base, 'Room name': 'Den', [en]: 'Measurements entered directly' } }, ORDER_LABELS).entry, 'expert');
  assert.equal(rebuildWindow({ key: 'k', properties: { ...base, 'Room name': 'Den', [en]: 'Expert entry' } }, ORDER_LABELS).entry, 'expert');
  assert.equal(rebuildWindow({ key: 'k', properties: { ...base, 'Nom de la pièce': 'Salon', [fr]: 'Mesures entrées directement' } }, ORDER_LABELS).entry, 'expert');
  assert.equal(rebuildWindow({ key: 'k', properties: { ...base, 'Nom de la pièce': 'Salon', [fr]: 'Saisie experte' } }, ORDER_LABELS).entry, 'expert');
});
