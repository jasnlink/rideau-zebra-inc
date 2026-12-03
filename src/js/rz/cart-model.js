// The cart, organised by window: saved windows plus /cart.js lines plus the catalog of kinds, as rooms of entries.
// Each entry is one window in one of four states: with-blind, choose, nothing-fits, unfinished.
// A blind line whose window isn't saved here (another device, cleared storage, an older line) is rebuilt from its
// properties and shows as a window of its own (rebuilt: true), so nothing in the cart goes unseen.
import { isInstall } from './cart-pairs.js';
import { fitFor } from './fit.js';
import { priceFor } from './ladder.js';
import { displayName } from './naming.js';
import { windowKey } from './same-window.js';
import { stepLeft } from './flow.js';
import { parseLength, toInches } from './units.js';
import { FORMER_WORDS } from './order-keys.js';

// The donation: by its properties, or by its title as the cart drawer finds it.
export function isDonation(item) {
  const p = item.properties || {};
  return !!(p.donation_type || p._orbis_tax_receipt_consent || /Charity|Donation/.test(item.product_title || ''));
}
const fold = (s) => String(s || '').trim().toLowerCase();

// A value from either language's key.
function prop(item, labelsByLocale, key) {
  const p = item.properties || {};
  for (const L of Object.values(labelsByLocale || {})) {
    const k = L.keys && L.keys[key];
    if (k && p[k] != null && p[k] !== '') return String(p[k]);
  }
  return null;
}
function isWord(value, labelsByLocale, word) {
  return Object.values(labelsByLocale || {}).some((L) => L.words && fold(L.words[word]) === fold(value))
    || (FORMER_WORDS[word] || []).some((w) => fold(w) === fold(value));
}
// "35 ¼ in, the narrowest" → { value: 35.25, unit: 'in' }; "88,6 cm" → 88.6 cm; "N/A" → null.
function size(text) {
  const m = String(text || '').match(/^\s*([\d\s.,\/⅛¼⅜½⅝¾⅞]+?)\s*(in|po|cm)\b/);
  if (!m) return null;
  const value = parseLength(m[1]);
  return value == null ? null : { value, unit: m[2] === 'cm' ? 'cm' : 'in' };
}
const inUnit = (s, unit) => (s ? (s.unit === unit ? s.value : unit === 'cm' ? Math.round(s.value * 2.54 * 10) / 10 : s.value / 2.54) : null);

export function rebuildWindow(item, labelsByLocale) {
  const p = item.properties || {};
  const width = size(prop(item, labelsByLocale, 'width'));
  const height = size(prop(item, labelsByLocale, 'height'));
  const unit = (width || height || { unit: 'in' }).unit;
  const mountText = prop(item, labelsByLocale, 'mount');
  const coversText = prop(item, labelsByLocale, 'covers');
  const depthText = prop(item, labelsByLocale, 'depth');
  // Depth reads "3 ¼ in (83 mm)" or "83 mm" or "5 cm"; keep it in the window's unit.
  let depth = size(depthText);
  if (!depth && depthText) {
    const mm = depthText.match(/(\d+(?:[.,]\d+)?)\s*mm/);
    if (mm) depth = { value: parseFloat(mm[1].replace(',', '.')) / 10, unit: 'cm' };
  }
  const mount = isWord(mountText, labelsByLocale, 'curtain') ? 'curtain'
    : isWord(mountText, labelsByLocale, 'outside') ? 'outside' : isWord(mountText, labelsByLocale, 'inside') ? 'inside' : null;
  const trackText = prop(item, labelsByLocale, 'track');
  const track = mount !== 'curtain' ? undefined : isWord(trackText, labelsByLocale, 'ceiling') ? 'ceiling' : 'wall';
  return {
    id: p._window || `line:${item.key}`,
    room: prop(item, labelsByLocale, 'room') || '',
    which: prop(item, labelsByLocale, 'which') || '',
    covers: isWord(coversText, labelsByLocale, 'patio') ? 'patio' : 'window',
    mount,
    ...(track ? { track } : {}),
    unit,
    width: inUnit(width, unit),
    height: inUnit(height, unit),
    depth: mount === 'inside' ? inUnit(depth, unit) : null,
    readings: { width: [], height: [] },
    source: 'cart',
    ...(isWord(prop(item, labelsByLocale, 'entry'), labelsByLocale, 'expert_entry') ? { entry: 'expert' } : {}),
    next: null,
  };
}

// "Keep the blind's size": the window goes back to the size its blind in the cart is made at. An expert window stays
// one (typed as the blind's size now), so it is still edited in expert entry and keeps its mark.
export function keepBlindSize(win, line, labelsByLocale) {
  const l = rebuildWindow(line, labelsByLocale);
  return { ...win, width: l.width, height: l.height, unit: l.unit, mount: l.mount || win.mount, ...(l.track ? { track: l.track } : {}),
    depth: l.mount === 'outside' ? null : (l.depth != null ? l.depth : win.depth), readings: { width: [], height: [] },
    source: win.source === 'expert' || win.source === 'expert-size' ? 'expert-size' : 'cart', next: null };
}

export function orphanInstalls(items) {
  const withBlind = new Set(items.filter((i) => !isInstall(i) && i.properties && i.properties._window).map((i) => i.properties._window));
  return items.filter((i) => isInstall(i) && i.properties && i.properties._window && !withBlind.has(i.properties._window));
}

function nameOf(win) {
  return win.room ? displayName(win) : '';
}

export function groupCart(windows, items, catalog, ladders, labelsByLocale) {
  const saved = new Map(windows.map((w) => [w.id, w]));
  const blinds = new Map(); // window id → line
  const installs = new Map();
  const rebuilt = new Map();
  const others = [];
  for (const item of items) {
    const id = item.properties && item.properties._window;
    if (isInstall(item)) {
      if (id) installs.set(id, item); else others.push(item);
      continue;
    }
    if (isDonation(item)) { others.push(item); continue; }
    const looksLikeBlind = id || prop(item, labelsByLocale, 'room') != null || prop(item, labelsByLocale, 'width') != null;
    if (!looksLikeBlind) { others.push(item); continue; }
    const win = id && saved.has(id) ? saved.get(id) : rebuildWindow(item, labelsByLocale);
    if (!saved.has(win.id)) rebuilt.set(win.id, win);
    blinds.set(win.id, item);
  }

  const entryFor = (win) => {
    if (blinds.has(win.id)) {
      const e = { win, state: 'with-blind', blind: blinds.get(win.id) };
      if (installs.has(win.id)) e.install = installs.get(win.id);
      if (rebuilt.has(win.id)) e.rebuilt = true;
      return e;
    }
    if (win.next || win.width == null || win.height == null) return { win, state: 'unfinished' };
    // The cart suggests blinds only (the catalog's kinds); a measured curtain waits for its own page.
    if (win.mount === 'curtain') return { win, state: 'curtain', options: [], unfit: [] };
    const options = [], unfit = [];
    for (const kind of catalog) {
      const ladder = ladders.get(kind.handle);
      if (!ladder || !ladder.length) continue; // not loaded: left out quietly
      const fit = fitFor(win, ladder, { depthMinIn: kind.depthMinIn, kind: 'blind' });
      if (fit.ok) options.push({ kind, priceCents: priceFor(ladder, toInches(win.width, win.unit)).priceCents });
      else unfit.push({ kind, reason: fit.reason });
    }
    return { win, state: !options.length && unfit.length ? 'nothing-fits' : 'choose', options, unfit };
  };

  const all = [...windows, ...rebuilt.values()];
  const rooms = [];
  const byRoom = new Map();
  for (const win of all) {
    const key = fold(win.room);
    if (!byRoom.has(key)) { const r = { room: win.room || '', count: 0, entries: [], keys: new Set() }; byRoom.set(key, r); rooms.push(r); }
    const r = byRoom.get(key);
    r.entries.push(entryFor(win));
    // A blind and a curtain on the same window (same name) count as one window, and sit together.
    if (!r.keys.has(windowKey(win))) { r.keys.add(windowKey(win)); r.count++; }
  }
  for (const r of rooms) {
    const order = [...r.keys];
    r.entries.sort((a, b) => order.indexOf(windowKey(a.win)) - order.indexOf(windowKey(b.win))); // stable: a window's blind, then its curtain
    // Each window once, with what's made for it: its label is its "which" ("Left"), else its room.
    r.windows = order.map((key) => {
      const entries = r.entries.filter((e) => windowKey(e.win) === key);
      const w = entries[0].win, which = (w.which || '').trim();
      return { key, label: which ? which.charAt(0).toUpperCase() + which.slice(1) : w.room || '', entries };
    });
    delete r.keys;
  }
  const entries = rooms.flatMap((r) => r.entries);
  // A window is in the order when anything made for it is (its blind or its curtain).
  const inOrder = new Set(entries.filter((e) => e.state === 'with-blind').map((e) => windowKey(e.win)));
  const notInOrder = [];
  for (const e of entries) {
    const k = windowKey(e.win);
    if (!inOrder.has(k) && nameOf(e.win) && !notInOrder.some((x) => x.k === k)) notInOrder.push({ k, name: nameOf(e.win) });
  }
  return {
    rooms,
    blinds: entries.filter((e) => e.state === 'with-blind').length, // everything made to measure, curtains too
    curtains: entries.filter((e) => e.state === 'with-blind' && e.win.mount === 'curtain').length,
    windows: new Set(entries.map((e) => windowKey(e.win))).size,
    windowsInOrder: inOrder.size,
    notInOrder: notInOrder.map((x) => x.name),
    others,
  };
}

// What the checkout button counts: everything made to measure and every other product, not installations or the
// donation. "blinds" only when it's all blinds; null without anything made to measure (the theme's label stays).
export function checkoutCount(model) {
  const made = model.rooms.flatMap((r) => r.entries).filter((e) => e.state === 'with-blind');
  if (!made.length) return null;
  const others = model.others.filter((i) => !isInstall(i) && !isDonation(i));
  const qty = (i) => i.quantity || 0;
  const n = made.reduce((s, e) => s + qty(e.blind), 0) + others.reduce((s, i) => s + qty(i), 0);
  const allBlinds = !others.length && made.every((e) => e.win.mount !== 'curtain');
  return { n, kind: allBlinds ? 'blinds' : 'items' };
}

// "Also in this order" above the lines the windows don't show: only when something made to measure is in the order
// ("also" says the windows are), and not for the donation alone.
export function showAlso(model, items, claimedKeys) {
  return model.windows > 0 && model.blinds > 0 && items.some((i) => !claimedKeys.has(i.key) && !isInstall(i) && !isDonation(i));
}

// The window a product card is priced for: the most recently used (or changed) one this blind fits.
export function bestWindowFor(windows, ladder, rules) {
  const recent = (w) => Math.max(w.usedAt || 0, w.changedAt || 0);
  return windows.filter((w) => fitFor(w, ladder, rules).ok).sort((a, b) => recent(b) - recent(a))[0] || null;
}

// Does a window still match the blind its cart line will make? null when it does; otherwise the line's own sizes
// ({ line: { width, height, unit, mount } }), read back from its properties. Sizes compare in inches to 1/16 in.
export function blindMismatch(win, item, labelsByLocale) {
  const l = rebuildWindow(item, labelsByLocale);
  const line = { width: l.width, height: l.height, unit: l.unit, mount: l.mount, ...(l.track ? { track: l.track } : {}) };
  if (l.width == null || l.height == null) return null; // a line we can't read: nothing to compare
  const same = (a, au, b, bu) => a != null && b != null && Math.abs(toInches(a, au) - toInches(b, bu)) < 1 / 16;
  const ok = !win.next && same(win.width, win.unit, l.width, l.unit) && same(win.height, win.unit, l.height, l.unit)
    && (!l.mount || win.mount === l.mount)
    && (l.mount !== 'curtain' || win.track === l.track); // a curtain's drop is measured from its track
  return ok ? null : { line };
}

// What the cart says beside each window, one line per entry (its blind, then its curtain): in the order (ok), or
// what it still needs.
const WAITING = { choose: 'needs_blind', curtain: 'needs_curtain', 'nothing-fits': 'no_fit' };
export function stateLines(entries) {
  return entries.map((e) => {
    if (e.state === 'with-blind') return { key: e.win.mount === 'curtain' ? 'curtain_in' : 'blind_in', ok: true, win: e.win };
    if (e.state === 'unfinished') return { key: 'next', ok: false, step: stepLeft(e.win), win: e.win };
    return { key: WAITING[e.state], ok: false, win: e.win };
  });
}
