// The measuring drawer: one question per screen, each with its animated guide; every valid answer is saved at once.
// Open it with openMeasuring({ windowId?, startAt?, from: 'product'|'cart'|'page', product? }).
import { createStore } from '../rz/store.js';
import { parseLength, formatLength, toInches } from '../rz/units.js';
import { widthToMake, heightToMake, checkSize, checkDepth, OVERLAP, DEPTH_MIN_IN } from '../rz/rules.js';
import { guideFor } from '../rz/guides.js';
import { screensFor, resumeAt, nextAfter } from '../rz/flow.js';
import { loadGuides } from './guide-loader.js';
import { mountPlayer } from './guide-player.js';

export const store = createStore();

const ICON_ARROW = '<svg viewBox="0 0 24 24" class="w-4 h-4" aria-hidden="true"><path fill="currentColor" d="M13.3 5.3a1 1 0 0 1 1.4 0l6 6a1 1 0 0 1 0 1.4l-6 6a1 1 0 0 1-1.4-1.4l4.29-4.3H4a1 1 0 1 1 0-2h13.59L13.3 6.7a1 1 0 0 1 0-1.4Z"/></svg>';
const ICON_CHECK = '<svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true"><path fill="currentColor" d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>';
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let S = null;            // strings (#rz-measure-strings)
let els = null;          // drawer parts
let state = null;        // { draft, screen, from, product }
let player = null;

function strings() {
  if (!S) {
    const el = document.getElementById('rz-measure-strings');
    S = el ? JSON.parse(el.textContent) : null;
  }
  return S;
}
const fmt = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));

// A length for people to read, in their language: "35 ⅛ po", "88,6 cm".
export function display(value, unit) {
  const H = strings().head;
  const s = formatLength(value, unit);
  return unit === 'cm' ? s.replace('.', H.decimal) : s.replace(/ in$/, ' ' + H.unit_in);
}

function setUnits(u) {
  store.setUnits(u);
  document.documentElement.setAttribute('data-units', u);
  if (state && state.draft && !state.draft.width && !state.draft.depth) state.draft.unit = u;
  if (player) player.setUnits(u);
}

// ---- saving ----
function save(partial) {
  Object.assign(state.draft, partial);
  state.draft.next = resumeAt(state.draft);
  const saved = store.save(state.draft);
  state.draft.id = saved.id;
}

// ---- small parts ----
function primary(label, attrs = '') {
  return `<button type="button" class="rz-btn-md rz-btn-primary w-full inline-flex items-center justify-center gap-2" ${attrs}>${ICON_ARROW}<span>${esc(label)}</span></button>`;
}
function tile(key, label, desc, on, svgId) {
  return `<button type="button" class="rz-option-tile flex flex-col p-2 text-center min-w-0" aria-pressed="${on}" data-choice="${key}">` +
    `<span class="block w-full aspect-[6/5] overflow-hidden rounded-md bg-surface-white" data-frame="${svgId || ''}"></span>` +
    `<span class="mt-1.5 text-sm font-medium">${esc(label)}</span>` + (desc ? `<span class="text-xs text-content-secondary leading-snug">${esc(desc)}</span>` : '') + '</button>';
}
function field(name, label, value, unit, invalid) {
  return `<label class="block min-w-0"><span class="block text-sm font-medium">${esc(label)}</span>` +
    `<span class="mt-1 flex items-center rz-input px-3 ${invalid ? 'border-danger' : ''}">` +
    `<input type="text" inputmode="text" autocomplete="off" class="min-w-0 grow bg-transparent py-2.5 focus:outline-none" data-field="${name}" value="${esc(value)}">` +
    `<span class="text-content-secondary">${esc(unit === 'cm' ? strings().head.unit_cm : strings().head.unit_in)}</span></span></label>`;
}
function answer(text, ok) {
  return `<p class="mt-3 flex gap-2 text-sm font-medium ${ok ? 'text-trust-700' : ''}" role="status">${ICON_CHECK}<span>${esc(text)}</span></p>`;
}
function problem(text) {
  return `<p class="mt-3 flex gap-2 px-3 py-2.5 rounded-md bg-danger/10 text-sm" role="alert">${esc(text)}</p>`;
}
function title(t) {
  return `<h2 class="font-serif font-bold text-2xl leading-tight">${esc(t)}</h2>`;
}

// ---- guides ----
function stopPlayer() { if (player) { player.destroy(); player = null; } }
function playGuide(container, id) {
  stopPlayer();
  if (!id || !container) return;
  loadGuides([id]).then(() => {
    if (!container.isConnected) return;
    player = mountPlayer(container, { id, units: state.draft.unit || store.units(), start: 'now' });
  });
}
// The last frame of a guide (the blind in place), as a picture for a choice tile.
function drawLastFrames() {
  const frames = els.body.querySelectorAll('[data-frame]');
  const ids = [...frames].map((f) => f.getAttribute('data-frame')).filter(Boolean);
  if (!ids.length) return;
  loadGuides(ids).then(() => {
    frames.forEach((f) => {
      const id = f.getAttribute('data-frame');
      const sc = window.RZScenes && window.RZScenes[id];
      if (!sc) return;
      const total = sc.durations.reduce((a, b) => a + b, 0);
      f.innerHTML = `<svg viewBox="${sc.viewBox}" class="block w-full h-full" aria-hidden="true">${sc.frame(total, {}, state.draft.unit || store.units())}</svg>`;
    });
  });
}

// ---- screens ----
function readings(name, count) {
  const list = (state.draft.readings && state.draft.readings[name]) || [];
  return Array.from({ length: count }, (_, i) => list[i]);
}
function parsedFields(prefix, count) {
  return [...els.body.querySelectorAll(`[data-field^="${prefix}"]`)].slice(0, count).map((i) => parseLength(i.value));
}

const SCREENS = {
  ready() {
    const T = strings().ready, d = state.draft;
    const covers = d.covers || 'window';
    return {
      body: title(T.title) +
        `<p class="mt-4 text-sm font-medium">${esc(T.covering)}</p>` +
        `<div class="mt-2 grid grid-cols-2 gap-2" data-group="covers">${tile('window', T.window, '', covers === 'window', 'measure-inside-height')}${tile('patio', T.patio, '', covers === 'patio', 'measure-patio-inside-height')}</div>` +
        `<p class="mt-5 text-sm font-medium">${esc(T.need)}</p>` +
        `<ul class="mt-2 flex flex-col gap-1.5 text-sm">${[T.tool_tape, T.tool_pencil, T.tool_paper].map((t) => `<li class="flex gap-2 text-content">${ICON_CHECK.replace('class="', 'class="text-brand-600 ')}<span>${esc(t)}</span></li>`).join('')}</ul>` +
        `<div class="mt-5 flex items-center justify-between"><span class="text-sm font-medium">${esc(T.units)}</span>` +
        `<span class="inline-flex p-0.5 rounded-full border border-content-light bg-surface-100">${['cm', 'in'].map((u) => `<button type="button" data-unit="${u}" aria-pressed="${(d.unit || store.units()) === u}" class="min-w-9 h-7 px-2.5 rounded-full text-sm aria-pressed:bg-surface-white aria-pressed:font-semibold aria-pressed:shadow-sm">${esc(u === 'cm' ? strings().head.unit_cm : strings().head.unit_in)}</button>`).join('')}</span></div>` +
        `<p class="mt-4 px-3 py-2.5 rounded-md bg-brand-50 text-sm">${esc(T.note)}</p>` +
        (store.available ? '' : `<p class="mt-3 text-sm text-content-secondary">${esc(strings().storage_off)}</p>`),
      foot: primary(T.next, 'data-next'),
      bind() {
        els.body.querySelectorAll('[data-group="covers"] [data-choice]').forEach((b) => b.addEventListener('click', () => {
          state.draft.covers = b.getAttribute('data-choice'); render();
        }));
        els.body.querySelectorAll('[data-unit]').forEach((b) => b.addEventListener('click', () => { setUnits(b.getAttribute('data-unit')); state.draft.unit = b.getAttribute('data-unit'); render(); }));
        els.foot.querySelector('[data-next]').addEventListener('click', () => {
          save({ covers: state.draft.covers || 'window', unit: state.draft.unit || store.units() });
          go('mount');
        });
        drawLastFrames();
      },
    };
  },
  mount() {
    const T = strings().mount, d = state.draft;
    const patio = d.covers === 'patio';
    return {
      body: title(T.title) +
        `<div class="mt-4 grid grid-cols-2 gap-2" data-group="mount">` +
        tile('inside', T.inside, T.inside_desc, d.mount === 'inside', patio ? 'measure-patio-inside-height' : 'measure-inside-height') +
        tile('outside', T.outside, T.outside_desc, d.mount === 'outside', patio ? 'measure-patio-outside-width' : 'measure-outside-width') + '</div>' +
        `<div class="mt-4 pt-3 border-t border-content-light"><p class="text-sm font-semibold">${esc(T.unsure_title)}</p><p class="mt-1 text-sm">${esc(T.unsure)}</p></div>`,
      foot: primary(d.mount === 'outside' ? T.next_width : T.next_depth, d.mount ? 'data-next' : 'data-next disabled'),
      bind() {
        els.body.querySelectorAll('[data-group="mount"] [data-choice]').forEach((b) => b.addEventListener('click', () => {
          const mount = b.getAttribute('data-choice');
          if (mount !== state.draft.mount) save({ mount, width: null, height: null, readings: { width: [], height: [] }, depth: mount === 'inside' ? state.draft.depth : null });
          render();
        }));
        els.foot.querySelector('[data-next]').addEventListener('click', () => go(nextAfter(state.draft, 'mount')));
        drawLastFrames();
      },
    };
  },
  depth() {
    const T = strings().depth, d = state.draft, u = d.unit;
    const patio = d.covers === 'patio';
    const minIn = (state.product && state.product.rules && state.product.rules.depthMinIn) || DEPTH_MIN_IN;
    const fieldsHtml = patio
      ? `<div class="mt-3 grid grid-cols-2 gap-2">${field('depth-0', T.field_top, d.depth != null ? display(d.depth, u).replace(/ \S+$/, '') : '', u)}${field('depth-1', T.field_handle, d.handle != null ? display(d.handle, u).replace(/ \S+$/, '') : '', u)}</div>`
      : `<div class="mt-3">${field('depth-0', T.field, d.depth != null ? display(d.depth, u).replace(/ \S+$/, '') : '', u)}</div>`;
    let result = '', ok = false;
    if (d.depth != null && (!patio || d.handle != null)) {
      const c = checkDepth({ covers: d.covers, depth: d.depth, handle: d.handle, unit: u, minIn });
      const mm = Math.round(toInches(d.depth, u) * 25.4);
      ok = c.fits;
      result = ok ? answer(patio ? T.fits_patio : fmt(T.fits, { mm }), true)
        : problem(c.short.includes('handle') ? T.short_handle : fmt(T.short, { mm })) +
          `<button type="button" class="mt-2 rz-btn-sm rz-btn-outline" data-outside>${esc(T.use_outside)}</button>`;
    }
    return {
      body: title(patio ? T.title_patio : T.title) + '<div class="mt-3" data-guide></div>' + fieldsHtml + `<div data-result>${result}</div>` +
        `<p class="mt-1.5 text-sm text-content-secondary">${esc(T.premium)}</p>`,
      foot: primary(T.next, ok ? 'data-next' : 'data-next disabled'),
      guide: guideFor({ covers: d.covers, mount: 'inside', sill: d.sill, screen: 'depth' }),
      bind() {
        const onInput = () => {
          const [depth, handle] = parsedFields('depth-', patio ? 2 : 1);
          if (depth != null && (!patio || handle != null)) { save({ depth, handle: patio ? handle : null }); renderKeepFocus(); }
        };
        els.body.querySelectorAll('[data-field^="depth-"]').forEach((i) => i.addEventListener('change', onInput));
        const out = els.body.querySelector('[data-outside]');
        if (out) out.addEventListener('click', () => { save({ mount: 'outside', depth: null, handle: null }); go('width'); });
        els.foot.querySelector('[data-next]').addEventListener('click', () => go('width'));
      },
    };
  },
  width() {
    const T = strings().width, d = state.draft, u = d.unit;
    const patio = d.covers === 'patio', inside = d.mount === 'inside';
    const n = inside ? 3 : 1;
    const vals = readings('width', n);
    const labels = inside ? [T.top, T.middle, T.bottom] : [patio ? T.across_casing : T.across_trim];
    const inputs = labels.map((l, i) => field(`width-${i}`, l, vals[i] != null ? display(vals[i], u).replace(/ \S+$/, '') : '', u)).join('');
    let result = '', ok = false;
    if (vals.every((v) => v != null)) {
      const w = widthToMake({ mount: d.mount, readings: vals, unit: u });
      const lim = checkSize({ width: w.value, height: null, unit: u });
      ok = !lim.length;
      result = ok ? answer(fmt(inside ? T.result_narrowest : T.result_overlap, { w: display(w.value, u), x: display(OVERLAP[u], u) }))
        : problem(strings().limits[lim[0].problem === 'too-large' ? 'width_large' : 'width_small']);
    }
    const ttl = inside ? (patio ? T.title_door : T.title) : (patio ? T.title_casing : T.title_trim);
    return {
      body: title(ttl) + '<div class="mt-3" data-guide></div>' +
        `<div class="mt-3 grid ${inside ? 'grid-cols-3' : 'grid-cols-1'} gap-2">${inputs}</div><div data-result>${result}</div>`,
      foot: primary(T.next, ok ? 'data-next' : 'data-next disabled'),
      guide: guideFor({ covers: d.covers, mount: d.mount, sill: d.sill, screen: 'width' }),
      bind() {
        els.body.querySelectorAll('[data-field^="width-"]').forEach((i) => i.addEventListener('change', () => {
          const list = parsedFields('width-', n);
          const readingsNow = { ...(state.draft.readings || {}), width: list };
          if (list.every((v) => v != null)) {
            const w = widthToMake({ mount: d.mount, readings: list, unit: u });
            save({ readings: readingsNow, width: checkSize({ width: w.value, unit: u }).length ? null : w.value });
          } else state.draft.readings = readingsNow;
          renderKeepFocus();
        }));
        els.foot.querySelector('[data-next]').addEventListener('click', () => go('height'));
      },
    };
  },
  height() {
    const T = strings().height, d = state.draft, u = d.unit;
    const patio = d.covers === 'patio', inside = d.mount === 'inside';
    const sill = patio ? null : d.sill !== false;
    const n = inside ? 3 : 1;
    const vals = readings('height', n);
    const labels = inside ? [T.left, T.middle, T.right] : [patio ? T.to_floor : sill ? T.to_sill : T.to_trim_bottom];
    const inputs = labels.map((l, i) => field(`height-${i}`, l, vals[i] != null ? display(vals[i], u).replace(/ \S+$/, '') : '', u)).join('');
    let result = '', ok = false;
    if (vals.every((v) => v != null)) {
      const h = heightToMake({ covers: d.covers, mount: d.mount, sill, readings: vals, unit: u });
      const lim = checkSize({ width: null, height: h.value, unit: u });
      ok = !lim.length;
      const key = { longest: 'result_longest', shortest: 'result_shortest', 'past-trim': 'result_past_trim' }[h.reason] || 'result_measured';
      result = ok ? answer(fmt(T[key], { h: display(h.value, u), x: display(OVERLAP[u], u) }))
        : problem(strings().limits[lim[0].problem === 'too-large' ? 'height_large' : 'height_small']);
    }
    const sillSwitch = patio ? '' :
      `<div class="mt-3 flex items-center justify-between gap-2"><span class="text-sm font-medium">${esc(T.sill_label)}</span>` +
      `<span class="inline-flex p-0.5 rounded-full border border-content-light bg-surface-100">${[[true, T.sill], [false, T.no_sill]].map(([v, l]) => `<button type="button" data-sill="${v}" aria-pressed="${sill === v}" class="h-7 px-3 rounded-full text-sm aria-pressed:bg-surface-white aria-pressed:font-semibold aria-pressed:shadow-sm">${esc(l)}</button>`).join('')}</span></div>`;
    const ttl = inside ? (patio ? T.title_door : T.title) : T.title_outside;
    return {
      body: title(ttl) + sillSwitch + '<div class="mt-3" data-guide></div>' +
        `<div class="mt-3 grid ${inside ? 'grid-cols-3' : 'grid-cols-1'} gap-2">${inputs}</div><div data-result>${result}</div>`,
      foot: primary(T.next, ok ? 'data-next' : 'data-next disabled'),
      guide: guideFor({ covers: d.covers, mount: d.mount, sill, screen: 'height' }),
      bind() {
        els.body.querySelectorAll('[data-sill]').forEach((b) => b.addEventListener('click', () => {
          save({ sill: b.getAttribute('data-sill') === 'true', height: null, readings: { ...(state.draft.readings || {}), height: [] } });
          render();
        }));
        els.body.querySelectorAll('[data-field^="height-"]').forEach((i) => i.addEventListener('change', () => {
          const list = parsedFields('height-', n);
          const readingsNow = { ...(state.draft.readings || {}), height: list };
          if (list.every((v) => v != null)) {
            const h = heightToMake({ covers: d.covers, mount: d.mount, sill, readings: list, unit: u });
            save({ readings: readingsNow, sill: patio ? null : sill, height: checkSize({ height: h.value, unit: u }).length ? null : h.value });
          } else state.draft.readings = readingsNow;
          renderKeepFocus();
        }));
        els.foot.querySelector('[data-next]').addEventListener('click', () => go('name'));
      },
    };
  },
};

// Filled in by the naming screen and quick entry (registerScreen).
export function registerScreen(name, fn) { SCREENS[name] = fn; }

// ---- rendering ----
function header() {
  const H = strings().head, d = state.draft;
  const steps = screensFor(d).slice(1);
  const i = steps.indexOf(state.screen);
  els.step.textContent = i >= 0 ? fmt(H.step, { n: i + 1, total: steps.length }) : '';
  els.bar.innerHTML = i >= 0 ? steps.map((s, j) => `<span class="flex-1 h-1 rounded-full ${j <= i ? 'bg-brand-500' : 'bg-content-light'}"></span>`).join('') : '';
  const label = d.room ? d.room + (d.which ? ', ' + d.which.charAt(0).toLowerCase() + d.which.slice(1) : '')
    : (d.covers === 'patio' ? H.new_patio : H.new_window) + (d.mount ? ' · ' + H[d.mount] : '');
  els.win.textContent = label;
  const noBack = state.screen === 'ready' || state.screen === 'done';
  els.back.hidden = noBack;
  els.back.classList.toggle('hidden', noBack); // inline-flex would override [hidden]
  els.backLabel.textContent = H.back;
}

function render() {
  const fn = SCREENS[state.screen];
  if (!fn) return;
  const sc = fn();
  header();
  stopPlayer();
  els.body.innerHTML = sc.body;
  els.foot.innerHTML = sc.foot || '';
  els.foot.hidden = !sc.foot;
  sc.bind && sc.bind();
  if (sc.guide) playGuide(els.body.querySelector('[data-guide]'), sc.guide);
}

// Re-render after a field changes, keeping the guide playing and focus where it was.
function renderKeepFocus() {
  const fn = SCREENS[state.screen];
  const sc = fn();
  header();
  const active = document.activeElement && document.activeElement.getAttribute('data-field');
  const guide = els.body.querySelector('[data-guide]');
  const tmp = document.createElement('div');
  tmp.innerHTML = sc.body;
  const newGuide = tmp.querySelector('[data-guide]');
  if (guide && newGuide) newGuide.replaceWith(guide);
  els.body.replaceChildren(...tmp.childNodes);
  els.foot.innerHTML = sc.foot || '';
  sc.bind && sc.bind();
  if (active) {
    const el = els.body.querySelector(`[data-field="${active}"]`);
    if (el) el.focus({ preventScroll: true });
  }
}

export function go(screen) {
  state.screen = screen;
  render();
  els.body.scrollTop = 0;
}

export function current() { return state; }

export function openMeasuring({ windowId, startAt, from = 'page', product = null } = {}) {
  if (!init()) return;
  const win = windowId ? store.get(windowId) : null;
  state = {
    from,
    product,
    draft: win ? JSON.parse(JSON.stringify(win)) : { covers: null, mount: null, unit: store.units(), sill: null, readings: { width: [], height: [] }, source: 'guided' },
  };
  state.screen = startAt || (win ? resumeAt(win) || 'name' : 'ready');
  render();
  window.RZDrawer && window.RZDrawer.open('measure-drawer');
}

let ready = false;
function init() {
  if (ready) return true;
  const root = document.querySelector('[data-measure]');
  if (!root || !strings()) return false;
  els = {
    root,
    body: root.querySelector('[data-measure-body]'),
    foot: root.querySelector('[data-measure-foot]'),
    step: root.querySelector('[data-measure-step]'),
    bar: root.querySelector('[data-measure-bar]'),
    win: root.querySelector('[data-measure-window]'),
    back: root.querySelector('[data-measure-back]'),
    backLabel: root.querySelector('[data-measure-back-label]'),
  };
  els.back.addEventListener('click', () => {
    const list = screensFor(state.draft);
    const i = list.indexOf(state.screen);
    go(i > 0 ? list[i - 1] : 'ready');
  });
  document.getElementById('measure-drawer').addEventListener('rz:drawer-close', stopPlayer);
  ready = true;
  return true;
}

export function initMeasuring() {
  document.documentElement.setAttribute('data-units', store.units());
  window.RZMeasure = { open: openMeasuring };
  // Any element can open it: <button data-measure-open data-window-id="…" data-start-at="…">
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-measure-open]');
    if (!t) return;
    e.preventDefault();
    openMeasuring({ windowId: t.getAttribute('data-window-id') || undefined, startAt: t.getAttribute('data-start-at') || undefined, from: t.getAttribute('data-from') || 'page' });
  });
}
