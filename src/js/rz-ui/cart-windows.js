// The cart, organised by window (drawer and cart page): rooms of windows, each with its blind or the blinds that fit.
// lib.js's renderCartItems asks window.RZCartWindows.render(container, items) first and renders the lines it doesn't
// claim as before. Windows are saved on the device (store), blinds are cart lines paired by `_window`.
import { store, openMeasuring, display, addBlindsToCart, setCartHooks, current } from './measure-drawer';
import { groupCart, orphanInstalls, blindMismatch, keepBlindSize, checkoutCount, showAlso, stateLines } from '../rz/cart-model.js';
import { readCatalog, loadLadders, loadLadder } from '../rz/catalog.js';
import { resizePlan } from '../rz/resize.js';
import { lineProperties } from '../rz/properties.js';
import { ROOM_COLLECTION, roomKey } from '../rz/naming.js';
import { ORDER_LABELS } from '../rz/order-keys.js';
import { visibleProperties } from '../rz/properties.js';
import { displayName } from '../rz/naming.js';
import { toOutside } from '../rz/flow.js';
import { toInches } from '../rz/units.js';
import { formatMoney, syncCartUI } from '../lib';
import { busy } from './busy';

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
const ARROW = ' <span aria-hidden="true">→</span>';
const CHECK = '<svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true"><path fill="currentColor" d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" class="w-4 h-4" aria-hidden="true"><path fill="currentColor" d="M11 5a1 1 0 1 1 2 0v6h6a1 1 0 1 1 0 2h-6v6a1 1 0 1 1-2 0v-6H5a1 1 0 1 1 0-2h6V5Z"/></svg>';
const routeRoot = () => (window.Shopify && Shopify.routes && Shopify.routes.root) || '/';
const mmOf = (v, u) => Math.round(toInches(v, u) * 25.4);
const need = (depthMinIn) => Math.round((depthMinIn * 25.4) / 5) * 5;

let S = null, catalog = [], ladders = new Map(), laddersLoading = null;
const views = new Map(); // container → { items, page, model }: the drawer and, on /cart, the page
const onCartPage = () => !!document.querySelector('[data-rz-cart-page]');
const persisted = new Set();
let cleaning = false;

function strings() {
  if (!S) { const el = document.getElementById('rz-cart-windows-strings'); S = el ? JSON.parse(el.textContent) : null; }
  return S;
}
const nameOf = (win) => (win.room ? displayName(win) : strings().new_window);
// "Office, Kitchen and Den"; with names that hold commas ("Living room, right"), semicolons keep them apart.
const listNames = (names) => {
  if (names.length < 2) return names.join('');
  const sep = names.some((n) => n.includes(',')) ? '; ' : ', ';
  return `${names.slice(0, -1).join(sep)} ${strings().and} ${names[names.length - 1]}`;
};
const sizeText = (w) => `${display(w.width, w.unit).replace(/\s*(in|po|cm)$/, '')} × ${display(w.height, w.unit)}`;
const sizeLine = (win, alone) => {
  const T = strings();
  const sz = `${display(win.width, win.unit).replace(/\s*(in|po|cm)$/, '')} × ${display(win.height, win.unit)}`;
  const parts = []; // the window's label is on its card, not here
  if (win.mount === 'curtain') { parts.push(sz, win.track === 'ceiling' ? T.curtain.track_ceiling : T.curtain.track_wall); return parts.join(' · '); }
  parts.push(sz, win.mount === 'inside' ? T.inside : T.outside);
  if (win.covers === 'patio') parts.push(T.patio);
  return parts.join(' · ');
};
const img = (src, size = 64) => src
  ? `<img src="${esc(src + (src.includes('?') ? '&' : '?') + 'width=' + size * 2)}" alt="" width="${size}" height="${size}" loading="lazy" class="shrink-0 rounded-md object-cover bg-content-light" style="width:${size}px;height:${size}px">`
  : `<span class="shrink-0 rounded-md bg-content-light" style="width:${size}px;height:${size}px"></span>`;
const textBtn = (label, attrs) => `<button type="button" class="inline-flex items-center gap-1.5 text-sm font-medium underline underline-offset-2 rz-focus" ${attrs}>${label}</button>`;

// ---- entries ----
function withBlind(e, alone) {
  const T = strings(), b = e.blind, n = nameOf(e.win), curtain = e.win.mount === 'curtain';
  const total = (b.final_line_price || 0) + (e.install ? e.install.final_line_price || 0 : 0);
  const props = visibleProperties(b.properties || {});
  // The cart shows what will be made: the line's sizes. When the window was measured differently since, say so.
  const mm = blindMismatch(e.win, b, ORDER_LABELS);
  const made = mm ? { ...e.win, ...mm.line, mount: mm.line.mount || e.win.mount } : e.win;
  return `<div class="flex gap-3">${img(b.image)}<div class="grow min-w-0">` +
    // The window's size is beside it; the line's own size shows here only when it no longer matches the window.
    `<div class="flex justify-between gap-3"><div class="min-w-0">${mm ? `<div class="text-sm text-content-secondary">${esc(sizeLine(made, alone))}</div>` : ''}` +
    `<div class="font-medium">${esc(b.product_title)}</div>` +
    (e.install ? `<div class="text-sm">${esc(fmt(T.installation, { price: formatMoney(e.install.final_line_price, { full: true }) }))}</div>` : '') +
    `</div><div class="shrink-0 font-medium">${esc(formatMoney(total, { full: true }))}</div></div>` +
    (props.length ? `<details class="mt-1 text-sm"><summary class="cursor-pointer text-content-secondary rz-focus w-fit">${esc(T.measurements)}</summary>` +
      `<dl class="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-content-secondary">${props.map(([k, v]) => `<dt>${esc(k)}</dt><dd class="text-content">${esc(v)}</dd>`).join('')}</dl></details>` : '') +
    (mm ? mismatchBox(e, mm) : '') +
    `<div class="mt-2 flex flex-wrap gap-x-4 gap-y-1">` +
    textBtn(esc(T.change_sizes), `data-cw-resize="${esc(e.win.id)}"`) +
    // The cart suggests blinds only: a curtain is changed on the curtains' pages.
    (curtain ? '' : textBtn(esc(T.change_blind), `data-cw-change="${esc(e.win.id)}"`)) +
    textBtn(esc(curtain ? T.curtain.remove : T.remove_blind), `data-cw-remove="${esc(e.win.id)}" aria-label="${esc(fmt(curtain ? T.curtain.remove_of : T.remove_blind_of, { name: n }))}"`) +
    `</div></div></div>`;
}

// Its blind is still 35 × 60 in; you measured 40 × 60 in. Why it wasn't updated (when its ladder says), and the ways
// out: Update its blind (when it can be made at the new size), Change blind, or Keep the blind's size.
const blindLadders = new Map(); // blind handle → ladder (loaded on demand)
function mismatchBox(e, mm) {
  const T = strings(), w = e.win, line = sizeText(mm.line);
  const C = w.mount === 'curtain' ? { ...T, ...T.curtain, mismatch_narrow: T.curtain.narrow, mismatch_wide: T.curtain.wide } : T;
  const done = !w.next && w.width != null && w.height != null;
  let why = '', canUpdate = done;
  const ladder = blindLadders.get(e.blind.handle);
  if (done && ladder === undefined) {
    blindLadders.set(e.blind.handle, null);
    loadLadder(e.blind.handle).then((l) => { blindLadders.set(e.blind.handle, l || []); redrawAll(); });
  } else if (done && ladder && ladder.length) {
    const plan = resizePlan(e.blind, w, ladder);
    if (plan.action === 'refuse') {
      canUpdate = false;
      why = ' ' + fmt(plan.reason === 'too-narrow' ? C.mismatch_narrow : C.mismatch_wide, { min: ladder[0].width, max: ladder[ladder.length - 1].width });
    }
  }
  const text = done ? fmt(C.mismatch, { line, win: sizeText(w) }) : fmt(C.mismatch_unfinished, { line, name: nameOf(w) });
  return `<div class="mt-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm" role="status"><p>${esc(text + why)}</p>` +
    `<div class="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">` +
    (canUpdate ? textBtn(esc(fmt(C.update, { size: sizeText(w) })), `data-cw-update="${esc(w.id)}"`) : '') +
    textBtn(esc(fmt(T.keep, { size: line })), `data-cw-keep="${esc(w.id)}"`) + `</div></div>`;
}

function unfitLine(u, win) {
  const T = strings(), ladder = ladders.get(u.kind.handle) || [];
  if (u.reason === 'depth') return fmt(T.unfit_depth, { kind: u.kind.name, need: need(u.kind.depthMinIn), mm: mmOf(win.depth, win.unit) });
  if (u.reason === 'too-narrow') return fmt(T.unfit_narrow, { kind: u.kind.name, min: ladder.length ? ladder[0].width : '' });
  return fmt(T.unfit_wide, { kind: u.kind.name, max: ladder.length ? ladder[ladder.length - 1].width : '' });
}

export function optionsList(e) {
  const T = strings();
  // Still loading: two grey rows the height of the blinds that will fill them
  if (!e.options || (!e.options.length && !e.unfit.length)) return `<ul class="flex flex-col gap-2" aria-busy="true"><li class="sr-only">${esc(T.loading)}</li><li class="rz-skeleton h-[62px]"></li><li class="rz-skeleton h-[62px]"></li></ul>`;
  return `<ul class="flex flex-col gap-2">${e.options.map((o) => {
    const href = `${o.kind.url}${o.kind.url.includes('?') ? '&' : '?'}window=${encodeURIComponent(e.win.id)}`;
    return `<li><a href="${esc(href)}" class="flex items-center gap-3 rounded-md border border-content-light bg-surface-white p-2 hover:border-brand-300 rz-focus">${img(o.kind.image, 44)}` +
      `<span class="grow min-w-0"><span class="block font-medium">${esc(o.kind.name)}</span><span class="block text-sm text-content-secondary">${esc(fmt(o.kind.colours === 1 ? T.colours_one : T.colours, { n: o.kind.colours }))}</span></span>` +
      `<span class="shrink-0 text-sm font-medium">${esc(formatMoney(o.priceCents, { full: true }))}</span></a></li>`;
  }).join('')}</ul>` +
    e.unfit.map((u) => `<p class="mt-1 text-xs text-content-secondary">${esc(unfitLine(u, e.win))}</p>`).join('');
}

function choose(e, alone) {
  const T = strings();
  return `<div class="font-medium">${esc(T.choose)}</div><div class="mt-2">${optionsList(e)}</div>`;
}

function nothingFits(e, alone) {
  const T = strings(), n = nameOf(e.win);
  const min = Math.min(...e.unfit.filter((u) => u.reason === 'depth').map((u) => u.kind.depthMinIn), Infinity);
  const why = Number.isFinite(min)
    ? fmt(T.nothing_fits, { name: n, mm: mmOf(e.win.depth, e.win.unit), need: need(min) })
    : e.unfit.map((u) => unfitLine(u, e.win)).join(' ');
  return `<div class="rounded-md border border-amber-300 bg-amber-50 p-3"><p class="text-sm">${esc(why)}</p>` +
    (e.win.mount === 'inside' ? `<div class="mt-1">${textBtn(esc(fmt(T.fix_outside, { name: n })) + ARROW, `data-cw-outside="${esc(e.win.id)}"`)}</div>` : '') + `</div>`;
}

// Measured for a curtain, not in this order: the cart suggests blinds only, so it points to the curtains.
function curtainWaiting(e, alone) {
  const T = strings();
  return `<p class="text-sm">${esc(T.curtain.waiting)} <a class="rz-link font-semibold" href="${esc(routeRoot() + 'collections/curtains')}">${esc(T.curtain.see)}${ARROW}</a></p>`;
}

// Not finished measuring: the step it's at is beside it, so here only the way back in.
function unfinished(e) {
  return textBtn(esc(strings().continue) + ARROW, `data-cw-continue="${esc(e.win.id)}"`);
}

export function renderCartWindows(block, model) {
  const T = strings();
  // With a curtain in the order, "blinds" would be wrong: count what's in the order instead.
  const heading = model.curtains ? (model.windows === 1 ? T.curtain.heading_one_window : T.curtain.heading)
    : model.blinds === 1 && model.windows === 1 ? T.heading_one_one : model.blinds === 1 ? T.heading_one_blind : model.windows === 1 ? T.heading_one_window : T.heading;
  block.innerHTML = (model.windows ? `<p class="text-sm text-content-secondary">${esc(fmt(heading, { blinds: model.blinds, n: model.curtains ? model.windowsInOrder : model.blinds, windows: model.windows }))}</p>` : '') +
    model.rooms.map((r) => {
      const alone = r.count === 1;
      // Each room is a card: its name in a band, then one row per window.
      return `<section class="mt-5 rounded-md border border-content-light bg-surface-white overflow-hidden shadow-sm">` +
        `<h3 class="flex items-baseline justify-between gap-3 px-4 sm:px-5 py-3 bg-surface-50 border-b border-content-light"><span class="font-serif font-bold text-xl min-w-0">${esc(r.room || T.new_window)}</span>` +
        `<span class="shrink-0 text-sm text-content-secondary">${esc(fmt(alone ? T.room_count_one : T.room_count, { n: r.count }))}</span></h3>` +
        // A window's row: on the left its name (when the room has more than one), size and state, one per entry
        // (its blind, then its curtain); on the right what's made for it.
        `<ul class="flex flex-col">${r.windows.map((w, k) => {
          const label = alone ? '' : `<div class="font-semibold">${esc(w.label || T.new_window)}</div>`;
          const side = stateLines(w.entries).map((l, i) => {
            const size = l.win.width != null && l.win.height != null ? `<div class="text-sm text-content-secondary">${esc(sizeLine(l.win, alone))}</div>` : '';
            const text = l.key === 'next' ? fmt(T.next_step, { step: T.steps[l.step] || l.step }) : T.state[l.key];
            const state = l.ok ? `<div class="mt-1 flex gap-1.5 text-sm font-medium text-trust-700">${CHECK}<span>${esc(text)}</span></div>`
              : `<div class="mt-1 text-sm text-content-secondary">${esc(text)}</div>`;
            return `<div class="${i ? 'mt-3' : label ? 'mt-0.5' : ''}">${size}${state}</div>`;
          }).join('');
          const parts = w.entries.map((e, i) => {
            const body = e.state === 'with-blind' ? withBlind(e, alone) : e.state === 'choose' ? choose(e, alone) : e.state === 'nothing-fits' ? nothingFits(e, alone)
              : e.state === 'curtain' ? curtainWaiting(e, alone) : unfinished(e);
            return `<div class="${i ? 'mt-5 pt-5 border-t border-content-light' : ''}" data-cw-window="${esc(e.win.id)}">${body}</div>`;
          }).join('');
          return `<li class="${k ? 'border-t border-content-light ' : ''}px-4 py-4 sm:px-5 sm:py-5 sm:grid sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-5">` +
            `<div class="min-w-0">${label}${side}</div>` +
            `<div class="min-w-0 mt-3 pl-3 border-l-2 border-content-subtle sm:mt-0 sm:pl-0 sm:border-l-0">${parts}</div></li>`;
        }).join('')}</ul></section>`;
    }).join('') +
    `<div class="mt-4 flex flex-col items-start gap-2">` +
    `<button type="button" class="inline-flex items-center gap-2 text-sm font-medium rz-focus" data-cw-measure>${PLUS}<span>${esc(T.another)}</span></button></div>`;
}

// ---- cart changes ----
async function post(url, body) {
  const r = await fetch(routeRoot() + url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(url + ' ' + r.status);
  return r.json();
}
// On /cart the server-rendered parts (subtotal, other lines) need a reload; from inside the measuring drawer it waits
// until the drawer closes, so its message stays readable.
let reloadOnClose = false;
async function done(cart, { quiet = false } = {}) {
  if (onCartPage() && !quiet) { location.reload(); return; }
  syncCartUI(cart, true);
  if (onCartPage()) { renderPage(cart); reloadOnClose = true; }
}
export async function refreshCart() {
  const cart = await fetch(routeRoot() + 'cart.js').then((r) => r.json());
  syncCartUI(cart, false);
  if (onCartPage()) renderPage(cart);
  return cart;
}
async function removeKeys(keys, opts) {
  if (!keys.length) return;
  await done(await post('cart/update.js', { updates: Object.fromEntries(keys.map((k) => [k, 0])) }), opts);
}

// A blind whose window isn't saved here becomes a window on this device; a line without `_window` gets one.
async function persistRebuilt(model) {
  const lineChanges = [];
  for (const e of model.rooms.flatMap((r) => r.entries)) {
    if (!e.rebuilt || persisted.has(e.blind.key)) continue;
    persisted.add(e.blind.key);
    const { id, ...rest } = e.win;
    if (id.startsWith('line:')) {
      const saved = store.save(rest);
      lineChanges.push({ key: e.blind.key, quantity: e.blind.quantity, properties: { ...e.blind.properties, _window: saved.id } });
    } else store.save(e.win);
  }
  for (const c of lineChanges) await post('cart/change.js', { id: c.key, quantity: c.quantity, properties: c.properties });
  // The change gives the line a new key; /cart's server-rendered rows only match after a reload.
  if (lineChanges.length) { if (onCartPage()) location.reload(); else await refreshCart(); }
}

function claimed(model, orphans) {
  const keys = new Set(orphans.map((i) => i.key));
  for (const e of model.rooms.flatMap((r) => r.entries)) {
    if (e.blind) keys.add(e.blind.key);
    if (e.install) keys.add(e.install.key);
  }
  return keys;
}

function blockIn(container) {
  let block = container.querySelector(':scope > [data-rz-cart-windows]');
  if (!block) {
    block = document.createElement('div');
    block.setAttribute('data-rz-cart-windows', '');
    container.prepend(block);
  }
  return block;
}

function footer(model, items) {
  const T = strings();
  document.querySelectorAll('[data-rz-not-in-order]').forEach((el) => {
    const names = model.notInOrder;
    el.textContent = !names.length || !model.blinds ? ''
      : names.length > 3 ? fmt(T.not_in_order_many, { n: names.length, total: model.windows })
      : fmt(names.length === 1 ? T.not_in_order_one : T.not_in_order, { names: listNames(names) });
  });
  // "blinds" only when it's all blinds; with a curtain or anything else, "items"; with nothing made to measure, the
  // button's own label.
  const count = checkoutCount(model);
  const total = items.reduce((s, i) => s + (i.final_line_price || 0), 0);
  document.querySelectorAll('[data-checkout-button]').forEach((b) => {
    if (!b.dataset.cwLabel) b.dataset.cwLabel = b.textContent.trim();
    const words = count && count.kind === 'blinds' ? T : T.curtain;
    b.textContent = count ? fmt(count.n === 1 ? words.checkout_one : words.checkout, { n: count.n, total: formatMoney(total, { full: true }) }) : b.dataset.cwLabel;
  });
}

function draw(container, items, page) {
  const view = { items, page, model: null };
  views.set(container, view);
  const orphans = orphanInstalls(items);
  if (orphans.length && !cleaning) {
    cleaning = true;
    removeKeys(orphans.map((i) => i.key)).catch(() => {}).finally(() => { cleaning = false; });
  }
  const model = groupCart(store.list(), items, catalog, ladders, ORDER_LABELS);
  view.model = model;
  const block = blockIn(container);
  if (model.windows) renderCartWindows(block, model); else block.innerHTML = '';
  footer(model, items);
  persistRebuilt(model).catch(() => {});
  if (!laddersLoading && catalog.length) {
    laddersLoading = loadLadders(catalog).then((m) => {
      ladders = m;
      for (const [c, v] of views) if (c.isConnected) draw(c, v.items, v.page);
      document.querySelectorAll('[data-cw-choose]').forEach((el) => { el.outerHTML = chooseHtml(el.getAttribute('data-cw-choose')); });
    });
  }
  const keys = claimed(model, orphans);
  return { keys, windows: model.windows, also: showAlso(model, items, keys) ? strings().also : null };
}

// ---- the cart page (templates/cart.liquid): server-rendered lines, the windows above them ----
function renderPage(cart) {
  const host = document.querySelector('[data-rz-cart-page]');
  if (!host) return;
  const first = !host.dataset.drawn;
  host.dataset.drawn = '1';
  host.querySelectorAll('[data-rz-cart-skeleton]').forEach((s) => s.remove());
  const res = draw(host, cart.items || [], true);
  if (first) host.classList.add('rz-fade-in');
  document.querySelectorAll('[data-line-key]').forEach((li) => { li.hidden = res.keys.has(li.getAttribute('data-line-key')); });
  document.querySelectorAll('[data-rz-also]').forEach((el) => { el.hidden = !res.also; });
  const empty = document.querySelector('[data-rz-cart-empty]');
  if (empty) empty.hidden = res.windows > 0 || (cart.items || []).length > 0;
}

function entry(id) {
  for (const v of views.values()) {
    const e = v.model && v.model.rooms.flatMap((r) => r.entries).find((x) => x.win.id === id);
    if (e) return e;
  }
  return null;
}

function redrawAll() {
  for (const [c, v] of views) if (c.isConnected) draw(c, v.items, v.page);
}

// ---- the drawer's hooks (measure-drawer.js setCartHooks) ----
const isInstallLine = (i) => i.handle === 'professional-window-blind-installation-service';
const orderLabels = () => { const el = document.getElementById('rz-order-labels'); return el ? JSON.parse(el.textContent) : null; };
async function cartNow() { return fetch(routeRoot() + 'cart.js').then((r) => r.json()); }

// The window as if it had no blind: the blinds that fit it, priced for it (also "Change blind").
function chooseHtml(id) {
  const win = store.get(id);
  if (!win) return '';
  const e = groupCart([win], [], catalog, ladders, ORDER_LABELS).rooms[0].entries[0];
  const inner = e.state === 'nothing-fits' ? nothingFits(e, true) : e.state === 'choose' ? optionsList(e) : '';
  return `<div data-cw-choose="${esc(id)}">${inner}</div>`;
}

// New sizes or a new name for a window whose blind is in the cart.
async function syncBlind(id) {
  const cart = await cartNow();
  const blind = cart.items.find((i) => !isInstallLine(i) && i.properties && i.properties._window === id);
  if (!blind) return { action: 'none' };
  const install = cart.items.find((i) => isInstallLine(i) && i.properties && i.properties._window === id);
  const win = store.get(id);
  const ladder = await loadLadder(blind.handle);
  if (!ladder || !ladder.length) throw new Error('no ladder for ' + blind.handle);
  const plan = resizePlan(blind, win, ladder);
  if (plan.action === 'refuse') return { ...plan, blind: blind.product_title, min: ladder[0].width, max: ladder[ladder.length - 1].width };
  if (plan.action === 'keep') {
    const updated = await post('cart/change.js', { id: blind.key, quantity: blind.quantity, properties: lineProperties(win, orderLabels()) });
    await done(updated, { quiet: true });
  } else {
    const updated = await addBlindsToCart([{ win, variantId: plan.variantId }], { install: !!install });
    await done(updated, { quiet: true });
  }
  store.touch(id);
  return { ...plan, same: plan.priceCents === Math.round((blind.final_line_price || 0) / (blind.quantity || 1)) };
}

async function syncIfChanged(id) {
  const win = store.get(id);
  if (!win || win.next || win.width == null || win.height == null) return;
  const cart = await cartNow();
  const blind = cart.items.find((i) => !isInstallLine(i) && i.properties && i.properties._window === id);
  if (!blind || !blindMismatch(win, blind, ORDER_LABELS)) return;
  await syncBlind(id);
}

async function removeBlind(id) {
  const cart = await cartNow();
  await removeKeys(cart.items.filter((i) => i.properties && i.properties._window === id).map((i) => i.key), { quiet: true });
}

// "See all living room blinds": the room's collection when there is one, and its key for the link's words.
function roomLink(win) {
  const M = (() => { const el = document.getElementById('rz-measure-strings'); return el ? JSON.parse(el.textContent) : null; })();
  const key = roomKey(win, M && M.name.rooms);
  const handle = key === 'patio' ? 'patio-door-blinds' : key ? ROOM_COLLECTION[key] : 'all';
  return { url: routeRoot() + 'collections/' + handle, key };
}

function onClick(e) {
  const b = e.target.closest('[data-rz-cart-windows] button, [data-rz-cart-empty] button, #cart-drawer-empty button');
  if (!b) return;
  const id = (k) => b.getAttribute(k);
  if (b.hasAttribute('data-cw-measure')) openMeasuring({ from: 'cart' });
  else if (id('data-cw-continue')) openMeasuring({ windowId: id('data-cw-continue'), from: 'cart' });
  else if (id('data-cw-resize')) openMeasuring({ windowId: id('data-cw-resize'), from: 'cart', startAt: 'width' });
  else if (id('data-cw-update')) {
    busy(b, true);
    syncBlind(id('data-cw-update')).catch(() => { busy(b, false); });
  } else if (id('data-cw-keep')) {
    // Put the window back to the size its blind is made at.
    const en = entry(id('data-cw-keep'));
    if (!en || !en.blind) return;
    // The yellow box dims at once; it goes when the cart is drawn again
    const box = b.closest('[role="status"]');
    if (box) { box.classList.add('opacity-60', 'transition-opacity'); box.setAttribute('aria-busy', 'true'); }
    busy(b, true);
    store.save(keepBlindSize(en.win, en.blind, ORDER_LABELS));
  } else if (id('data-cw-change')) {
    // Change blind: the blinds that fit this window, under it; picking one opens it with the window ticked.
    const li = b.closest('[data-cw-window]');
    const open = li.querySelector('[data-cw-choose]');
    if (open) { open.remove(); b.setAttribute('aria-expanded', 'false'); return; }
    li.insertAdjacentHTML('beforeend', chooseHtml(id('data-cw-change')).replace('<div data-cw-choose', '<div class="mt-3 rz-screen-in" data-cw-choose'));
    b.setAttribute('aria-expanded', 'true');
  }
  else if (id('data-cw-outside')) {
    const w = store.get(id('data-cw-outside'));
    if (w) { store.save(toOutside(w)); openMeasuring({ windowId: w.id, from: 'cart', startAt: 'width' }); }
  } else if (id('data-cw-remove')) {
    const en = entry(id('data-cw-remove'));
    if (!en || !en.blind) return;
    busy(b, true);
    const row = b.closest('[data-cw-window]');
    if (row) row.classList.add('opacity-60', 'transition-opacity');
    removeKeys([en.blind.key, en.install && en.install.key].filter(Boolean)).catch(() => { busy(b, false); if (row) row.classList.remove('opacity-60'); });
  }
}

export function initCartWindows() {
  if (!strings()) return;
  catalog = readCatalog();
  window.RZCartWindows = { render: (container, items) => draw(container, items, false) };
  setCartHooks({ entryFor: entry, syncBlind, removeBlind, chooseHtml, roomLink });
  const md = document.getElementById('measure-drawer');
  // Closing the drawer part-way through Change sizes: the blind takes the window's new sizes now, not only on the
  // last screen. If it can't (out of its range, or the window isn't finished), the cart's yellow line says so.
  if (md) md.addEventListener('rz:drawer-close', async () => {
    const st = current();
    const wid = st && st.draft && st.draft.id;
    if (wid && st.screen !== 'done') { try { await syncIfChanged(wid); } catch (e) { /* the yellow line shows it */ } }
    if (reloadOnClose) location.reload();
  });
  document.addEventListener('click', onClick);
  // A window measured, renamed or forgotten (here or in another tab) changes the cart's view.
  let t = null;
  store.onChange(() => { clearTimeout(t); t = setTimeout(() => { refreshCart().catch(() => {}); }, 600); });
  if (document.querySelector('[data-rz-cart-page]')) {
    // If the cart can't be read, the page's own lines and start come back (the grey card goes)
    fetch(routeRoot() + 'cart.js').then((r) => r.json()).then(renderPage).catch(() => {
      document.querySelectorAll('[data-rz-cart-skeleton]').forEach((s) => s.remove());
      document.querySelectorAll('[data-line-key]').forEach((li) => { li.hidden = false; });
      const empty = document.querySelector('[data-rz-cart-empty]');
      if (empty) empty.hidden = false;
    });
  }
}
