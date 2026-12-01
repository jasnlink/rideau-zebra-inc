// "Your windows" on the product page: each saved window, priced for this page's blind, ticked to add it.
// Windows live on the device (store), blinds in the cart (paired by the line's `_window`). Add to cart goes through
// window.RZYourWindows, which lib.js's add-to-cart handler calls for buttons marked data-rz-windows.
import { store, openMeasuring, addBlindsToCart, display } from './measure-drawer';
import { ladderFromVariants, priceFor, productRules, productKind, curtainLadder, curtainDropMaxIn, oneSize } from '../rz/ladder.js';
import { fitFor, kindOf } from '../rz/fit.js';
import { pairLines } from '../rz/cart-pairs.js';
import { blindMismatch } from '../rz/cart-model.js';
import { ORDER_LABELS } from '../rz/order-keys.js';
import { displayName } from '../rz/naming.js';
import { resumeAt, toOutside } from '../rz/flow.js';
import { curtainCandidates } from '../rz/same-window.js';
import { toInches } from '../rz/units.js';
import { formatMoney, updateCharityDonationAmounts } from '../lib';
import { mainLabel, wordsFor } from '../rz/buy-bar.js';
import { CURTAIN_DROP_MAX_IN } from '../rz/rules.js';

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
const json = (id) => { const el = document.getElementById(id); return el ? JSON.parse(el.textContent) : null; };
const ARROW = ' <span aria-hidden="true">→</span>';
const PENCIL = '<svg viewBox="0 0 24 24" class="w-4 h-4" aria-hidden="true"><path fill="currentColor" d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25Zm17.71-10.21a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83Z"/></svg>';
const RULER = '<svg viewBox="0 0 24 24" class="w-5 h-5" aria-hidden="true"><path fill="currentColor" d="M2.3 15.3 15.3 2.3a1 1 0 0 1 1.4 0l5 5a1 1 0 0 1 0 1.4l-13 13a1 1 0 0 1-1.4 0l-5-5a1 1 0 0 1 0-1.4Zm2.1.7 3.6 3.6L19.6 8 16 4.4l-1.3 1.3 1.6 1.6-1.4 1.4-1.6-1.6-1.2 1.2 1.6 1.6-1.4 1.4-1.6-1.6-1.2 1.2 1.6 1.6-1.4 1.4-1.6-1.6L4.4 16Z"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" class="w-4 h-4" aria-hidden="true"><path fill="currentColor" d="M11 5a1 1 0 1 1 2 0v6h6a1 1 0 1 1 0 2h-6v6a1 1 0 1 1-2 0v-6H5a1 1 0 1 1 0-2h6V5Z"/></svg>';

let T, H, P, root, product, ticked = null, cartItems = [];
// The add's progress, for the buy bar and the main button: idle → adding → added | failed (back to idle on the next change).
let phase = 'idle', lastAdded = { n: 0, names: [] };

const name = (w) => (w.room ? displayName(w) : w.covers === 'patio' ? H.new_patio : H.new_window);
const bare = (v, u) => display(v, u).replace(/\s*(in|po|cm)$/, '');
const sizes = (w) => `${bare(w.width, w.unit)} × ${display(w.height, w.unit)}`;
const mm = (v, u) => Math.round(toInches(v, u) * 25.4);

// The longest drop this curtain is made in, in the window's unit ("304 cm", "119 ⅝ in").
const dropText = (u) => { const maxIn = product.rules.dropMaxIn || CURTAIN_DROP_MAX_IN; return display(u === 'cm' ? Math.round(maxIn * 25.4) / 10 : maxIn, u); };

const rank = (r) => (r.step ? 0 : r.fit.reason === 'unfinished' ? 1 : 2);

function rows() {
  const pairs = pairLines(store.list(), cartItems);
  // A blind's page lists the windows measured for blinds, a curtain's those measured for curtains: never each other's.
  return store.list()
    .filter((w) => w.covers && kindOf(w) === product.kind)
    .sort((a, b) => Math.max(b.usedAt || 0, b.changedAt || 0) - Math.max(a.usedAt || 0, a.changedAt || 0))
    .map((w) => {
      const fit = fitFor(w, product.ladder, product.rules);
      const step = fit.ok ? priceFor(product.ladder, toInches(w.width, w.unit)) : null;
      return { w, fit, step, blind: (pairs.get(w.id) || {}).blind || null };
    })
    // Windows this blind can go on first, then unfinished ones, then those it doesn't fit (stable: newest first).
    .sort((a, b) => rank(a) - rank(b));
}

// The first time: the last-used window that fits and has no blind yet; or the one the URL names.
function startTicks(list) {
  const fromUrl = new URLSearchParams(location.search).get('window');
  const named = fromUrl && list.find((r) => r.w.id === fromUrl && r.step);
  if (named) return new Set([named.w.id]);
  const first = list.find((r) => r.step && !r.blind);
  return new Set(first ? [first.w.id] : []);
}

function picked() { return ticked ? rows().filter((r) => r.step && ticked.has(r.w.id)) : []; } // nothing until the cart has loaded

// The blind in the cart made at other sizes than the window now has: say so (amber, "check this").
function stillNote(r) {
  const mm = r.blind && blindMismatch(r.w, r.blind, ORDER_LABELS);
  return mm ? `<span class="mt-1 block rounded px-2 py-1 bg-amber-50 border border-amber-300 text-xs">${esc(fmt(T.still, { size: `${bare(mm.line.width, mm.line.unit)} × ${display(mm.line.height, mm.line.unit)}` }))}</span>` : '';
}

function blindLine(r, on) {
  const img = (src, faded) => src ? `<img src="${esc(src)}" alt="" width="44" height="44" loading="lazy" class="w-11 h-11 rounded-md object-cover shrink-0${faded ? ' opacity-40' : ''}">` : '';
  const old = r.blind;
  if (on && old) {
    return `<div class="flex items-center gap-2 text-sm"><span class="text-content-secondary">${esc(T.replaces)}</span></div>` +
      `<div class="mt-1 flex items-center gap-2 text-sm">${img(old.image, true)}<s class="text-content-secondary">${esc(old.product_title)}</s>` +
      `<span aria-hidden="true">→</span>${img(product.image)}<span>${esc(product.title)}</span></div>` + stillNote(r);
  }
  if (on) return `<div class="flex items-center gap-2 text-sm">${img(product.image)}<span><span class="text-content-secondary">${esc(T.picked)}</span><br>${esc(product.title)}</span></div>`;
  if (old) return `<div class="flex items-center gap-2 text-sm">${img(old.image)}<span><span class="text-content-secondary">${esc(T.in_cart)}</span><br>${esc(old.product_title)}</span></div>` + stillNote(r);
  return '';
}

function row(r) {
  const { w, fit, step } = r;
  const n = name(w);
  const edit = `<button type="button" class="shrink-0 self-center inline-flex items-center justify-center w-10 h-10 rounded-full text-content-secondary hover:bg-surface-100 hover:text-content rz-focus" data-yw-edit="${esc(w.id)}" aria-label="${esc(fmt(T.edit, { name: n }))}" title="${esc(fmt(T.edit, { name: n }))}">${PENCIL}</button>`;
  if (fit.reason === 'unfinished') {
    const next = resumeAt(w) || 'name';
    return `<li class="flex items-center gap-2 rounded-md border border-dashed border-content-tertiary p-3">` +
      `<div class="grow min-w-0"><div class="font-medium">${esc(n)}</div><div class="text-sm text-content-secondary">${esc(fmt(T.next_step, { step: T.steps[next] || next }))}</div>${stillNote(r)}</div>` +
      `<button type="button" class="text-sm font-medium underline underline-offset-2 rz-focus" data-yw-continue="${esc(w.id)}">${esc(T.continue)}${ARROW}</button></li>`;
  }
  const line = w.mount === 'curtain' ? `${sizes(w)} · ${w.track === 'ceiling' ? T.track_ceiling : T.track_wall}`
    : `${sizes(w)} · ${w.mount === 'inside' ? T.inside : T.outside}${w.covers === 'patio' ? ' · ' + T.patio : ''}`;
  if (fit.reason === 'not-online') {
    // The card says it once, above the list: each window is just its sizes (kept for when it can be ordered).
    return `<li class="flex items-start gap-2 rounded-md border border-content-light p-3">` +
      `<div class="grow min-w-0"><div class="font-medium">${esc(n)}</div><div class="text-sm text-content-secondary">${esc(line)}</div>` +
      `${blindLine(r, false) ? '<div class="mt-2">' + blindLine(r, false) + '</div>' : ''}</div>${edit}</li>`;
  }
  if (!fit.ok) {
    const lo = product.ladder[0], hi = product.ladder[product.ladder.length - 1];
    const why = fit.reason === 'depth'
      ? fmt(T.fit_depth, { name: n, mm: mm(w.depth, w.unit), need: Math.round((product.rules.depthMinIn * 25.4) / 5) * 5 })
      : fit.reason === 'too-long' ? fmt(T.fit_long, { name: n, max: dropText(w.unit) })
      : fit.reason === 'too-narrow' ? fmt(T.fit_narrow, { name: n, min: lo ? lo.width : '' })
      : fmt(T.fit_wide, { name: n, max: hi ? hi.width : '' });
    const fix = fit.reason === 'depth' ? `<button type="button" class="mt-1 text-sm font-medium underline underline-offset-2 rz-focus text-left" data-yw-outside="${esc(w.id)}">${esc(fmt(T.fix_depth, { name: n }))}${ARROW}</button>` : '';
    return `<li class="flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 p-3">` +
      `<div class="grow min-w-0"><div class="font-medium">${esc(n)} <span class="font-normal text-sm text-content-secondary">· ${esc(line)}</span></div>` +
      `<p class="mt-1 text-sm">${esc(why)}</p>${fix}${blindLine(r, false) ? '<div class="mt-2">' + blindLine(r, false) + '</div>' : ''}</div>${edit}</li>`;
  }
  const on = ticked.has(w.id);
  return `<li class="flex items-stretch gap-2">` +
    `<label class="rz-option-tile rz-option-tile-text grow min-w-0 flex flex-col gap-2 p-3">` +
    `<span class="flex items-start gap-3"><input type="checkbox" class="mt-1 h-5 w-5 shrink-0 accent-brand-500" data-yw-tick value="${esc(w.id)}" ${on ? 'checked' : ''}>` +
    `<span class="grow min-w-0"><span class="block font-medium">${esc(n)}</span><span class="block text-sm text-content-secondary">${esc(line)}</span></span>` +
    `<span class="font-medium shrink-0">${esc(formatMoney(step.priceCents))}</span></span>` +
    (blindLine(r, on) ? `<span class="block pl-8">${blindLine(r, on)}</span>` : '') +
    `</label>${edit}</li>`;
}

// The step's number, from the page ("2. "), so the heading reads like the color step above it.
const step = () => (root.dataset.ywStep ? root.dataset.ywStep + ' ' : '');

function render() {
  const list = rows();
  if (ticked === null) ticked = startTicks(list); // first render waits for the cart (refresh)
  for (const id of [...ticked]) if (!list.some((r) => r.w.id === id && r.step)) ticked.delete(id);
  const off = typeof store.available === 'function' ? !store.available() : store.available === false;
  const quiet = off ? `<p class="mt-3 text-xs text-content-secondary">${esc(T.storage_off)}</p>` : '';
  // A curtain whose widths aren't in the store yet: measuring still works (and is kept), ordering is by phone.
  const offline = product.kind === 'curtain' && !product.ladder.length
    ? `<p class="mt-3 px-3 py-2.5 rounded-md bg-amber-50 border border-amber-300 text-sm" role="status">${esc(T.not_online)}</p>` : '';
  // A curtain page: the windows already measured for a blind, to add a curtain to (same window, same name).
  const forList = product.kind === 'curtain' ? curtainCandidates(store.list()) : [];
  const sameWindow = forList.length
    ? `<div class="mt-4 pt-3 border-t border-content/10"><p class="text-sm font-medium">${esc(T.same_window)}</p><div class="mt-2 flex flex-wrap gap-1.5">` +
      forList.map((w) => `<button type="button" class="inline-flex items-center gap-1.5 min-h-9 px-3 rounded-full border border-content-tertiary bg-surface-white text-sm rz-focus hover:border-brand-500" data-yw-for="${esc(w.id)}">${PLUS}<span>${esc(name(w))}</span></button>`).join('') + '</div></div>'
    : '';
  const buttons = (primaryLabel) => `<button type="button" class="rz-btn-md rz-btn-outline w-full inline-flex items-center justify-center gap-2" data-yw-measure>${RULER}<span>${esc(primaryLabel)}</span></button>`;

  if (!list.length) {
    root.innerHTML = `<div class="font-medium text-lg">${esc(step())}${esc(T.heading_one)}</div>` +
      `<div class="mt-3 rounded-md bg-surface-100 p-4"><div class="font-medium">${esc(T.empty_title)}</div>` +
      `<p class="mt-1 text-sm text-content-secondary">${esc(T.empty_text)}</p><div class="mt-3">${buttons(T.measure)}</div>` +
      // Typed-in sizes are a blind's (inside or outside); a curtain is measured step by step.
      (product.kind === 'curtain' ? '' : `<button type="button" class="mt-3 text-sm font-medium underline underline-offset-2 rz-focus" data-yw-quick>${esc(T.have_sizes)}${ARROW}</button>`) + `${sameWindow}</div>${offline}${quiet}`;
  } else {
    const inCart = list.filter((r) => r.blind).length;
    const sel = picked();
    const total = sel.reduce((s, r) => s + r.step.priceCents, 0);
    const leaving = sel.filter((r) => r.blind);
    const summary = sel.length
      ? `<div class="mt-4 pt-3 border-t border-content/10"><div class="font-medium">${esc(T.summary)}: ${esc(fmt(sel.length === 1 ? T.order_total_one : T.order_total, { n: sel.length, total: formatMoney(total, { full: true }) }))}</div>` +
        `<ul class="mt-1 text-sm text-content-secondary">${sel.map((r) => `<li>${esc(fmt(T.order_line, { name: name(r.w), price: formatMoney(r.step.priceCents) }))}</li>`).join('')}</ul>` +
        leaving.map((r) => `<p class="mt-1 text-sm">${esc(fmt(T.leaves, { name: name(r.w), price: formatMoney(r.blind.final_line_price) }))}</p>`).join('') + '</div>'
      : '';
    root.innerHTML = `<div class="font-medium text-lg">${esc(step())}${esc(list.length === 1 ? T.heading_one : T.heading_many)}</div>` +
      `<p class="mt-1 text-sm text-content-secondary">${esc(inCart ? fmt(T.coverage, { n: inCart, total: list.length }) : T.tick)}</p>` +
      offline + `<ul class="mt-3 flex flex-col gap-2">${list.map(row).join('')}</ul>` +
      `<button type="button" class="mt-3 inline-flex items-center gap-2 text-sm font-medium rz-focus" data-yw-measure>${PLUS}<span>${esc(T.another)}</span></button>` + sameWindow +
      summary + quiet;
  }
  updateBuyArea();
}

// The buy state the main button and the buy bar share (src/js/rz/buy-bar.js reads it).
function partialRow() { return rows().find((r) => r.fit.reason === 'unfinished') || null; }
function buyState() {
  const sel = picked();
  const part = partialRow();
  const after = phase === 'added' || phase === 'failed' ? lastAdded : null;
  return {
    n: after ? after.n : sel.length,
    totalCents: after ? after.totalCents : sel.reduce((s, r) => s + r.step.priceCents, 0),
    fromCents: product.ladder.length ? product.ladder[0].priceCents : 0,
    names: after ? after.names : sel.map((r) => name(r.w)),
    partial: part ? { id: part.w.id, name: name(part.w), step: resumeAt(part.w) || 'name' } : null,
    phase, windows: true, kind: product.kind, oneSize: product.oneSize,
  };
}

function updateBuyArea() {
  const sel = picked();
  const total = sel.reduce((s, r) => s + r.step.priceCents, 0);
  const n = sel.length;
  const st = buyState();
  document.querySelectorAll('[data-rz-windows]').forEach((btn) => {
    const label = btn.querySelector('[data-add-state="default"]');
    const compact = btn.hasAttribute('data-rz-windows-compact');
    // Windows measured but none ticked: the button keeps its own words, and a tap says to tick one.
    const waiting = !n && rows().some((r) => r.step);
    if (label) label.textContent = waiting ? btn.getAttribute('data-rz-windows-label')
      : compact && n ? fmt(n === 1 ? T.short_one : T.short_many, { n }) : mainLabel({ ...st, n, phase: 'idle' }, T);
    const loading = btn.querySelector('[data-add-state="loading"]');
    if (loading && label) loading.textContent = label.textContent;
  });
  const lowest = product.ladder.length ? formatMoney(product.ladder[0].priceCents, { full: true }) : '';
  const from = !lowest ? '' : product.oneSize ? lowest : fmt(T.from, { price: lowest });
  document.querySelectorAll('[data-yw-price]').forEach((el) => { el.textContent = n ? formatMoney(total, { full: true }) : from; });
  if (total > 0) updateCharityDonationAmounts(total);
  document.dispatchEvent(new CustomEvent('rz:buy-state', { detail: st }));
}

function setPhase(p) { phase = p; updateBuyArea(); }

// The next measuring step: the window left half-measured, else a new one.
function measureNext() {
  const part = partialRow();
  setPhase('idle');
  open(part ? { windowId: part.w.id } : {});
}

function say(text) {
  document.querySelectorAll('[data-yw-status]').forEach((el) => { el.textContent = text; });
}

async function refresh() {
  try { cartItems = (await fetch(((window.Shopify && Shopify.routes && Shopify.routes.root) || '/') + 'cart.js').then((r) => r.json())).items || []; }
  catch (e) { /* keep what we had */ }
  render();
}

function open(opts) { if (phase !== 'adding') phase = 'idle'; openMeasuring({ from: 'product', product, ...opts }); }

function bind() {
  root.addEventListener('change', (e) => {
    const t = e.target.closest('[data-yw-tick]');
    if (!t) return;
    if (t.checked) ticked.add(t.value); else ticked.delete(t.value);
    phase = 'idle';
    say('');
    render();
    const again = root.querySelector(`[data-yw-tick][value="${CSS.escape(t.value)}"]`);
    if (again) again.focus({ preventScroll: true });
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !root.contains(b)) return;
    if (b.hasAttribute('data-yw-measure')) open({});
    else if (b.hasAttribute('data-yw-quick')) open({ startAt: 'quick' });
    else if (b.dataset.ywEdit) open({ windowId: b.dataset.ywEdit });
    else if (b.dataset.ywContinue) open({ windowId: b.dataset.ywContinue });
    else if (b.dataset.ywFor) open({ forWindow: b.dataset.ywFor });
    else if (b.dataset.ywOutside) {
      const w = store.get(b.dataset.ywOutside);
      if (!w) return;
      store.save(toOutside(w));
      open({ windowId: w.id, startAt: 'width' });
    }
  });
  store.onChange(() => { if (ticked !== null) render(); });
  const drawer = document.getElementById('measure-drawer');
  if (drawer) drawer.addEventListener('rz:drawer-close', refresh);
  // Coming back to this tab: the cart may have changed elsewhere.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refresh(); });

  const install = document.getElementById('install-check');
  if (install) {
    if (store.installPref() && !install.checked) { install.checked = true; install.dispatchEvent(new Event('change', { bubbles: true })); }
    install.addEventListener('change', () => { if (install.checked !== store.installPref()) store.setInstallPref(install.checked); });
  }
}

export function initYourWindows() {
  root = document.querySelector('[data-yw-root]');
  if (!root) return;
  T = json('rz-your-windows-strings');
  H = (json('rz-measure-strings') || {}).head || {};
  P = json('rz-product-ladder');
  if (!T || !P) return;
  const kind = productKind(P.tags || []);
  T = wordsFor(T, kind);
  // A curtain goes as wide as its own width steps, or takes its one size; a blind stops at 90 in.
  const curtain = kind === 'curtain';
  const ladder = curtain ? curtainLadder(P.variants) : ladderFromVariants(P.variants);
  const dropMaxIn = curtain ? curtainDropMaxIn(P.variants) : null;
  product = { kind, ladder, oneSize: oneSize(ladder), rules: { ...productRules(P.tags || []), kind, ...(dropMaxIn ? { dropMaxIn } : {}) }, title: P.title, image: P.image };

  window.RZYourWindows = {
    // Can Add to cart go ahead? If not, it says what's missing.
    ready() {
      if (phase === 'adding') return false; // a second tap while adding adds nothing
      if (picked().length) return true;
      if (rows().some((r) => r.step)) say(T.pick_one);
      else measureNext(); // nothing measured yet: the button measures first
      return false;
    },
    measureNext,
    state: () => buyState(),
    variantIds: () => picked().map((r) => String(r.step.id)),
    async add() {
      const sel = picked();
      const install = document.getElementById('install-check');
      let cart;
      lastAdded = { n: sel.length, totalCents: sel.reduce((t, r) => t + r.step.priceCents, 0), names: sel.map((r) => name(r.w)) };
      setPhase('adding');
      try {
        cart = await addBlindsToCart(sel.map((r) => ({ win: r.w, variantId: r.step.id })), { install: !!(install && install.checked) });
      } catch (e) {
        say(T.add_failed);
        phase = 'failed';
        refresh();
        throw e;
      }
      cartItems = cart.items || [];
      const names = sel.map((r) => name(r.w)).join('; ');
      ticked = new Set();
      phase = 'added';
      render();
      say(fmt(sel.length === 1 ? T.added_one : T.added, { n: sel.length, names }));
      return cart;
    },
  };

  bind();
  refresh().then(() => {
    if (new URLSearchParams(location.search).get('window')) {
      const btn = document.querySelector('[data-overlay-listen] [data-rz-windows]');
      if (btn) btn.scrollIntoView({ block: 'center' });
    }
  });
}
