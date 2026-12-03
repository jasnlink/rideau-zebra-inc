// The measuring drawer: one question per screen, each with its animated guide; every valid answer is saved at once.
// Open it with openMeasuring({ windowId?, startAt?, from: 'product'|'cart'|'page', product? }).
import { createStore } from '../rz/store.js';
import { parseLength, formatLength, toInches } from '../rz/units.js';
import { widthToMake, heightToMake, expertToMake, checkSize, checkDepth, OVERLAP, DEPTH_MIN_IN, CURTAIN, CURTAIN_DROP_MAX_IN } from '../rz/rules.js';
import { guideFor, stepRows, stepAnnouncement, stepRowLook } from '../rz/guides.js';
import { drawerWords } from '../rz/drawer-words.js';
import { othersOfKind, curtainFrom, blindFrom, curtainCandidates, blindCandidates } from '../rz/same-window.js';
import { screensFor, resumeAt, nextAfter, unitLocked, startScreen } from '../rz/flow.js';
import { ROOM_PICKS, whichPicksFor, displayName, whichTaken, nameIsFree, roomCounts, typedRooms, quickNameProblems, cardName } from '../rz/naming.js';
import { lineProperties } from '../rz/properties.js';
import { expertNameRivals, editBlock } from '../rz/expert.js';
import { planAdd, restoreItems } from '../rz/cart-pairs.js';
import { priceFor } from '../rz/ladder.js';
import { fitFor } from '../rz/fit.js';
import { syncCartUI, formatMoney } from '../lib';
import { loadGuides, guidesData } from './guide-loader.js';
import { mountPlayer } from './guide-player.js';
import { columnFor, COLUMN_CLASS } from '../rz/drawer-layout.js';
import { ICON_SPIN, busy } from './busy';

export const store = createStore();

const ICON_ARROW = '<svg viewBox="0 0 24 24" class="w-4 h-4" aria-hidden="true"><path fill="currentColor" d="M13.3 5.3a1 1 0 0 1 1.4 0l6 6a1 1 0 0 1 0 1.4l-6 6a1 1 0 0 1-1.4-1.4l4.29-4.3H4a1 1 0 1 1 0-2h13.59L13.3 6.7a1 1 0 0 1 0-1.4Z"/></svg>';
// A filled sheet: expert entry's form.
const ICON_SHEET = '<svg viewBox="0 0 24 24" class="w-4 h-4" aria-hidden="true"><path fill="currentColor" d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 1.5V8h4.5L14 3.5ZM7 12h10v2H7v-2Zm0 4h10v2H7v-2Zm0-8h5v2H7V8Z"/></svg>';
const ICON_PLUS = '<svg viewBox="0 0 24 24" class="w-5 h-5" aria-hidden="true"><path fill="currentColor" d="M11 5a1 1 0 1 1 2 0v6h6a1 1 0 1 1 0 2h-6v6a1 1 0 1 1-2 0v-6H5a1 1 0 1 1 0-2h6V5Z"/></svg>';
const ICON_CHECK = '<svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true"><path fill="currentColor" d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>';
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// A turning ring: in a button while its action runs, beside a line while something updates.
let S = null;           // strings (#rz-measure-strings)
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

export function setUnits(u) {
  store.setUnits(u);
  document.documentElement.setAttribute('data-units', u);
  if (state && state.draft && !unitLocked(state.draft)) state.draft.unit = u;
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
function primary(label, attrs = '', icon = ICON_ARROW) {
  return `<button type="button" class="rz-btn-md rz-btn-primary w-full inline-flex items-center justify-center gap-2" ${attrs}>${icon}<span>${esc(label)}</span></button>`;
}
function tile(key, label, desc, on, svgId) {
  return `<button type="button" class="rz-option-tile flex flex-col p-2 text-center min-w-0" aria-pressed="${on}" data-choice="${key}">` +
    `<span class="block w-full aspect-[6/5] overflow-hidden rounded-md ${svgId ? 'rz-skeleton' : 'bg-surface-white'}" data-frame="${svgId || ''}"></span>` +
    `<span class="mt-1.5 text-sm font-medium">${esc(label)}</span>` + (desc ? `<span class="text-xs text-content-secondary leading-snug">${esc(desc)}</span>` : '') + '</button>';
}
// What the shopper typed in each size field (kept across re-renders, so a typo stays visible with its message).
const okSize = (v) => v != null && v > 0;
function rawBad(name) {
  const t = state.raw && state.raw[name];
  return t != null && t.trim() !== '' && !okSize(parseLength(t));
}
// "Enter a size, like 35 or 35 1/8." under a screen's fields when one holds something that isn't a size, or after
// Next with a field still empty.
function sizeNote(prefix, values) {
  const bad = values.some((v, i) => rawBad(`${prefix}${i}`) || (state.tried && !okSize(v)));
  return bad ? problem(strings().limits.not_a_size) : '';
}
function field(name, label, value, unit, invalid) {
  const raw = state.raw && state.raw[name];
  if (raw != null) value = raw;
  invalid = invalid || rawBad(name);
  return `<label class="block min-w-0"><span class="block text-sm font-medium">${esc(label)}</span>` +
    `<span class="mt-1 flex items-center rz-input rz-input-wrap px-3 ${invalid ? 'border-danger' : ''}">` +
    `<input type="text" inputmode="text" autocomplete="off" class="min-w-0 grow bg-transparent py-2.5 focus:outline-none" data-field="${name}" value="${esc(value)}">` +
    `<span class="text-content-secondary">${esc(unit === 'cm' ? strings().head.unit_cm : strings().head.unit_in)}</span></span></label>`;
}
function answer(text, ok) {
  return `<p class="mt-3 flex gap-2 text-sm font-medium ${ok ? 'text-trust-700' : ''}" role="status">${ICON_CHECK}<span>${esc(text)}</span></p>`;
}
function problem(text) {
  return `<p class="mt-3 flex gap-2 px-3 py-2.5 rounded-md bg-danger/10 text-sm" role="alert">${esc(text)}</p>`;
}
function amber(text) {
  return `<p class="mt-3 px-3 py-2.5 rounded-md border border-amber-300 bg-amber-50 text-sm" role="status">${esc(text)}</p>`;
}
function title(t, extra = '') {
  return `<h2 class="font-serif font-bold text-2xl leading-tight ${extra}">${esc(t)}</h2>`;
}
// Next, on every screen: in the foot, and on a guided step also under the answer on desktop. That one sits under
// the answer line, which appears when a field is left: pressing it keeps the field's focus, so the line doesn't push
// it out from under the pointer before the click (its handler reads the fields itself).
function onNext(fn) {
  els.root.querySelectorAll('[data-next]').forEach((b) => { b.onclick = fn; });
  els.body.querySelectorAll('[data-next-col] [data-next]').forEach((b) => { b.onmousedown = (e) => e.preventDefault(); });
}

// ---- guides ----
function stopPlayer() { if (player) { player.destroy(); player = null; } }
function playGuide(container, id) {
  stopPlayer();
  if (!id || !container) return;
  loadGuides([id]).then(() => {
    if (!container.isConnected) return;
    const unit = state.draft.unit || store.units();
    player = mountPlayer(container, { id, units: unit, start: 'now', steps: 'outside', onStep: (i) => drawSteps(id, unit, i) });
  });
}
// A guided step: the question, the picture, the guide's steps by name, then the fields. On desktop the picture is on
// the left across the rows, the rest on the right, and Next sits under the answer instead of in the foot.
function guidedBody(sc) {
  return '<div class="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:grid-rows-[auto_auto_auto_1fr] lg:gap-x-10 lg:gap-y-0 lg:items-start">' +
    `<div class="lg:col-start-2">${sc.head}</div>` +
    // Until the guide's script arrives, a grey stand-in the guide's size (picture plus its controls row)
    '<div class="lg:col-start-1 lg:row-start-1 lg:row-span-4 w-full max-w-xl mx-auto lg:max-w-none" data-guide><div class="rz-skeleton w-full aspect-[607/558]"></div></div>' +
    '<div class="lg:mt-4 lg:col-start-2" data-steps><ol class="flex flex-col gap-1 -mx-1 lg:-mx-3" data-steps-list></ol>' +
    '<p class="sr-only" aria-live="polite" data-steps-now></p></div>' +
    `<div class="lg:col-start-2 lg:mt-2">${sc.body}<div class="hidden lg:block mt-8" data-next-col>${sc.foot || ''}</div></div>` +
    '</div>';
}
const ICON_TICK = ICON_CHECK.replace('w-4 h-4 shrink-0 mt-0.5', 'w-3.5 h-3.5');
// The guide's steps beside its picture: done ticked, the current one with its line, the rest to come. A step's row
// plays that step. The rows are drawn once per guide and only their look changes as it plays, so a row that has focus
// keeps it; one hidden line says the current step to a screen reader.
function drawSteps(id, unit, current) {
  const list = els.body.querySelector('[data-steps-list]');
  const words = guidesData().guides[id];
  if (!list || !words) return;
  const rows = stepRows(words.steps, words.values, unit, current);
  const key = `${id}|${unit}`;
  const rebuilt = list.dataset.key !== key;
  if (rebuilt) {
    const show = (guidesData().player || {}).show || 'Show step {n}: {label}';
    list.innerHTML = rows.map((r) => '<li>' +
      `<button type="button" class="w-full flex gap-3 text-left rz-focus" data-show-step="${r.n - 1}" aria-label="${esc(show.replace('{n}', r.n).replace('{label}', r.name))}"><span data-dot></span><span data-name>${esc(r.name)}</span></button>` +
      '<p class="mt-0.5 pl-9 text-sm" data-line hidden></p></li>').join('');
    list.dataset.key = key;
    list.querySelectorAll('[data-show-step]').forEach((b) => b.addEventListener('click', () => player && player.show(+b.getAttribute('data-show-step'))));
    // (its height is reserved below, once the rows have their padding)
  }
  rows.forEach((r, i) => {
    const li = list.children[i], look = stepRowLook(r.state);
    if (!li) return;
    li.className = look.row;
    const btn = li.querySelector('[data-show-step]');
    if (look.current) btn.setAttribute('aria-current', 'step'); else btn.removeAttribute('aria-current');
    const dot = li.querySelector('[data-dot]');
    dot.className = look.dot;
    dot.innerHTML = look.tick ? ICON_TICK : String(r.n);
    li.querySelector('[data-name]').className = look.name;
    const line = li.querySelector('[data-line]');
    const showing = !line.hidden;
    line.textContent = r.line || '';
    line.hidden = !r.line;
    if (r.line && !showing) { line.classList.remove('rz-fade-in'); void line.offsetWidth; line.classList.add('rz-fade-in'); }
  });
  if (rebuilt) reserveSteps(list, words, unit);
  const now = els.body.querySelector('[data-steps-now]');
  if (now) now.textContent = stepAnnouncement(rows);
}
// Only the current step shows its line, and lines differ in length: the list keeps the height of its tallest
// moment, so the fields and Next under it never move while the guide plays. Measured with each step current in
// turn (its line shown, its name in the current weight), again whenever the list's width changes.
let stepsObserver = null;
function reserveSteps(list, words, unit) {
  const measure = () => {
    const items = [...list.children];
    list.style.minHeight = '';
    const saved = items.map((li) => {
      const line = li.querySelector('[data-line]'), name = li.querySelector('[data-name]');
      return { line, name, text: line.textContent, hidden: line.hidden, cls: name.className };
    });
    saved.forEach((s) => { s.line.hidden = true; s.name.className = stepRowLook('next').name; });
    const base = list.getBoundingClientRect().height;
    let most = 0;
    saved.forEach((s, i) => {
      s.line.textContent = stepRows(words.steps, words.values, unit, i)[i].line || '';
      s.line.hidden = false;
      s.name.className = stepRowLook('now').name;
      most = Math.max(most, list.getBoundingClientRect().height - base);
      s.line.hidden = true;
      s.name.className = stepRowLook('next').name;
    });
    saved.forEach((s) => { s.line.textContent = s.text; s.line.hidden = s.hidden; s.name.className = s.cls; });
    list.style.minHeight = `${Math.ceil(base + most)}px`;
  };
  measure();
  if (stepsObserver) stepsObserver.disconnect();
  if (typeof ResizeObserver !== 'function') return;
  let width = list.getBoundingClientRect().width;
  stepsObserver = new ResizeObserver(() => {
    if (!list.isConnected) { stepsObserver.disconnect(); return; }
    const w = list.getBoundingClientRect().width;
    if (Math.abs(w - width) > 1) { width = w; measure(); }
  });
  stepsObserver.observe(list);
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
      f.innerHTML = `<svg viewBox="${sc.viewBox}" class="block w-full h-full rz-fade-in" aria-hidden="true">${sc.frame(total, {}, state.draft.unit || store.units())}</svg>`;
      f.classList.remove('rz-skeleton');
      f.classList.add('bg-surface-white');
    });
  });
}

// ---- screens ----
function readings(name, count) {
  const list = (state.draft.readings && state.draft.readings[name]) || [];
  return Array.from({ length: count }, (_, i) => list[i]);
}
function parsedFields(prefix, count) {
  return [...els.body.querySelectorAll(`[data-field^="${prefix}"]`)].slice(0, count).map((i) => { const v = parseLength(i.value); return okSize(v) ? v : null; });
}

const SCREENS = {
  ready() {
    const T = strings().ready, C = strings().curtain, d = state.draft;
    const covers = d.covers || 'window';
    const curtain = d.mount === 'curtain'; // a curtain covers a window or a door the same way: no choice to make
    const tools = curtain ? [T.tool_tape, C.tool_stool, T.tool_pencil, T.tool_paper] : [T.tool_tape, T.tool_pencil, T.tool_paper];
    // A new window: one quiet line for a window already measured for the other kind (a blind and a curtain on the
    // same window share its name; a curtain also takes an outside mount's trim reading).
    const fresh = !d.id && !unitLocked(d);
    const same = fresh ? (curtain ? curtainCandidates(store.list()) : blindCandidates(store.list())) : [];
    const sameWindow = same.length
      ? `<p class="mt-4 text-sm text-content-secondary">${esc(curtain ? C.same_window : T.same_window)} ` +
        same.map((w) => `<button type="button" class="underline underline-offset-2 text-content rz-focus" data-same="${esc(w.id)}">${esc(displayName(w))}</button>`).join(', ') + '</p>'
      : '';
    return {
      body: title(curtain ? C.ready_title : T.title) +
        (curtain ? '' : `<p class="mt-4 text-sm font-medium">${esc(T.covering)}</p>` +
        `<div class="mt-2 grid grid-cols-2 gap-2" data-group="covers">${tile('window', T.window, '', covers === 'window', 'measure-inside-height')}${tile('patio', T.patio, '', covers === 'patio', 'measure-patio-inside-height')}</div>`) +
        `<p class="${curtain ? 'mt-4' : 'mt-5'} text-sm font-medium">${esc(T.need)}</p>` +
        `<ul class="mt-2 flex flex-col gap-1.5 text-sm">${tools.map((t) => `<li class="flex gap-2 text-content">${ICON_CHECK.replace('class="', 'class="text-brand-600 ')}<span>${esc(t)}</span></li>`).join('')}</ul>` +
        `<div class="mt-5 flex items-center justify-between"><span class="text-sm font-medium">${esc(T.units)}</span>` +
        (unitLocked(d)
          ? `<span class="text-sm text-content-secondary">${esc(d.unit === 'cm' ? T.unit_locked_cm : T.unit_locked_in)}</span></div>`
          : `<span class="inline-flex p-0.5 rounded-full border border-content-light bg-surface-100">${['cm', 'in'].map((u) => `<button type="button" data-unit="${u}" aria-pressed="${(d.unit || store.units()) === u}" class="min-w-9 h-7 px-2.5 rounded-full text-sm aria-pressed:bg-surface-white aria-pressed:font-semibold aria-pressed:shadow-sm">${esc(u === 'cm' ? strings().head.unit_cm : strings().head.unit_in)}</button>`).join('')}</span></div>`) +
        `<p class="mt-4 px-3 py-2.5 rounded-md bg-brand-50 text-sm">${esc(T.note)}</p>` +
        sameWindow +
        (store.available ? '' : `<p class="mt-3 text-sm text-content-secondary">${esc(strings().storage_off)}</p>`) +
        // Expert entry's one door inside the guide: last on its opening screen, named for pros. Never for a curtain
        // (expert entry is blinds only), nor for a window already started.
        (curtain || d.id ? '' : `<p class="mt-6 pt-4 border-t border-content-light text-sm text-content-secondary">${esc(T.expert_lead)} ` +
          `<button type="button" data-expert class="font-semibold text-content underline underline-offset-2 rz-focus">${esc(T.expert_link)} →</button></p>`),
      foot: primary(curtain ? C.ready_next : T.next, 'data-next'),
      bind() {
        els.body.querySelectorAll('[data-group="covers"] [data-choice]').forEach((b) => b.addEventListener('click', () => {
          state.draft.covers = b.getAttribute('data-choice'); render();
        }));
        els.body.querySelectorAll('[data-unit]').forEach((b) => b.addEventListener('click', () => { setUnits(b.getAttribute('data-unit')); render(); }));
        els.body.querySelectorAll('[data-same]').forEach((b) => b.addEventListener('click', () => {
          const base = store.get(b.getAttribute('data-same'));
          if (!base) return;
          state.draft = curtain ? curtainFrom(base) : blindFrom(base);
          go(curtain ? 'track' : 'mount');
        }));
        const ex = els.body.querySelector('[data-expert]');
        if (ex) ex.addEventListener('click', () => go(store.expert() ? 'quick' : 'expert-gate'));
        els.foot.querySelector('[data-next]').addEventListener('click', () => {
          save({ covers: state.draft.covers || 'window', unit: state.draft.unit || store.units() });
          go(nextAfter(state.draft, 'ready'));
        });
        drawLastFrames();
      },
    };
  },
  // A curtain: where its track goes. The drop is measured from there, so a change clears the drop.
  track() {
    const C = strings().curtain, d = state.draft;
    return {
      body: title(C.track_title) +
        `<div class="mt-4 grid grid-cols-2 gap-2" data-group="track">` +
        tile('wall', C.wall, C.wall_desc, d.track === 'wall', 'measure-curtain-drop') +
        tile('ceiling', C.ceiling, C.ceiling_desc, d.track === 'ceiling', 'measure-curtain-drop-ceiling') + '</div>',
      foot: primary(C.track_next, d.track ? 'data-next' : 'data-next disabled'),
      bind() {
        els.body.querySelectorAll('[data-group="track"] [data-choice]').forEach((b) => b.addEventListener('click', () => {
          const track = b.getAttribute('data-choice');
          if (track !== state.draft.track) save({ track, height: null, readings: { ...(state.draft.readings || {}), height: [] } });
          render();
        }));
        els.foot.querySelector('[data-next]').addEventListener('click', () => go(nextAfter(state.draft, 'track')));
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
    const fieldsHtml = `<div class="mt-3">${field('depth-0', T.field, d.depth != null ? display(d.depth, u).replace(/ \S+$/, '') : '', u)}</div>`;
    let result = '', ok = false;
    if (d.depth != null) {
      const c = checkDepth({ depth: d.depth, unit: u, minIn });
      const mm = Math.round(toInches(d.depth, u) * 25.4);
      ok = c.fits;
      result = ok ? answer(fmt(T.fits, { mm }), true)
        : problem(fmt(T.short, { mm })) +
          `<button type="button" class="mt-2 rz-btn-sm rz-btn-outline" data-outside>${esc(T.use_outside)}</button>`;
    }
    return {
      head: title(patio ? T.title_patio : T.title, 'lg:text-3xl'),
      body: fieldsHtml + sizeNote('depth-', [d.depth]) + `<div data-result>${result}</div>` +
        `<p class="mt-1.5 text-sm text-content-secondary">${esc(T.premium)}</p>`,
      foot: primary(T.next, 'data-next'),
      guide: guideFor({ covers: d.covers, mount: 'inside', sill: d.sill, screen: 'depth' }),
      bind() {
        const onInput = () => {
          const [depth] = parsedFields('depth-', 1);
          if (depth != null) save({ depth });
          else state.draft.depth = depth;
        };
        els.body.querySelectorAll('[data-field^="depth-"]').forEach((i) => i.addEventListener('change', () => { onInput(); renderSoon(); }));
        const out = els.body.querySelector('[data-outside]');
        if (out) out.addEventListener('click', () => { save({ mount: 'outside', depth: null }); go('width'); });
        onNext(() => {
          onInput();
          const c = state.draft.depth != null && checkDepth({ depth: state.draft.depth, unit: u, minIn }).fits;
          if (c) go('width'); else { state.tried = true; renderKeepFocus(); }
        });
      },
    };
  },
  width() {
    const T = strings().width, C = strings().curtain, d = state.draft, u = d.unit;
    const patio = d.covers === 'patio', inside = d.mount === 'inside', curtain = d.mount === 'curtain';
    const kind = curtain ? 'curtain' : 'blind';
    const n = inside ? 3 : 1;
    const vals = readings('width', n);
    const labels = inside ? [T.top, T.middle, T.bottom] : [patio ? T.across_casing : T.across_trim];
    const inputs = labels.map((l, i) => field(`width-${i}`, l, vals[i] != null ? display(vals[i], u).replace(/ \S+$/, '') : '', u)).join('');
    let result = '', ok = false;
    if (vals.every((v) => v != null)) {
      const w = widthToMake({ mount: d.mount, readings: vals, unit: u });
      const lim = checkSize({ width: w.value, height: null, unit: u, kind });
      ok = !lim.length;
      result = ok ? answer(curtain ? fmt(C.result_track, { w: display(w.value, u), x: display(CURTAIN.past[u], u) })
        : fmt(inside ? T.result_narrowest : T.result_overlap, { w: display(w.value, u), x: display(OVERLAP[u], u) }))
        : problem(strings().limits[lim[0].problem === 'too-large' ? 'width_large' : 'width_small']);
    }
    // A curtain: its track against this curtain's own sizes, said here rather than only on the last step.
    const lad = curtain && state.product && state.product.ladder;
    if (ok && lad && lad.length) {
      const step = Math.ceil(toInches(widthToMake({ mount: d.mount, readings: vals, unit: u }).value, u) - 1e-9);
      const far = step > lad[lad.length - 1].width ? fmt(C.fit_wide, { max: lad[lad.length - 1].width }) : step < lad[0].width ? fmt(C.fit_narrow, { min: lad[0].width }) : '';
      if (far) result += amber(far);
    }
    const ttl = inside ? (patio ? T.title_door : T.title) : (patio ? T.title_casing : T.title_trim);
    return {
      head: title(ttl, 'lg:text-3xl'),
      body: `<div class="mt-3 grid ${inside ? 'grid-cols-3' : 'grid-cols-1'} gap-2">${inputs}</div>${sizeNote('width-', vals)}<div data-result>${result}</div>`,
      foot: primary(T.next, 'data-next'),
      guide: guideFor({ covers: d.covers, mount: d.mount, sill: d.sill, track: d.track, screen: 'width' }),
      bind() {
        const commit = () => {
          const list = parsedFields('width-', n);
          const readingsNow = { ...(state.draft.readings || {}), width: list };
          if (list.every((v) => v != null)) {
            const w = widthToMake({ mount: d.mount, readings: list, unit: u });
            save({ source: 'guided', readings: readingsNow, width: checkSize({ width: w.value, unit: u, kind }).length ? null : w.value });
          } else { state.draft.readings = readingsNow; state.draft.width = null; }
        };
        els.body.querySelectorAll('[data-field^="width-"]').forEach((i) => i.addEventListener('change', () => { commit(); renderSoon(); }));
        onNext(() => {
          commit();
          if (state.draft.width != null) go('height'); else { state.tried = true; renderKeepFocus(); }
        });
      },
    };
  },
  height() {
    const T = strings().height, C = strings().curtain, d = state.draft, u = d.unit;
    const patio = d.covers === 'patio', inside = d.mount === 'inside', curtain = d.mount === 'curtain';
    const ceiling = curtain && d.track === 'ceiling';
    const kind = curtain ? 'curtain' : 'blind';
    const sill = patio || curtain ? null : d.sill !== false;
    const n = inside ? 3 : 1;
    const vals = readings('height', n);
    const labels = curtain ? [ceiling ? C.field_ceiling : C.field_wall]
      : inside ? [T.left, T.middle, T.right] : [patio ? T.to_floor : sill ? T.to_sill : T.to_trim_bottom];
    const inputs = labels.map((l, i) => field(`height-${i}`, l, vals[i] != null ? display(vals[i], u).replace(/ \S+$/, '') : '', u)).join('');
    let result = '', ok = false;
    if (vals.every((v) => v != null)) {
      const h = heightToMake({ covers: d.covers, mount: d.mount, sill, readings: vals, unit: u });
      const lim = checkSize({ width: null, height: h.value, unit: u, kind });
      ok = !lim.length;
      const key = { longest: 'result_longest', shortest: 'result_shortest', 'past-trim': 'result_past_trim', 'on-sill': 'result_on_sill' }[h.reason] || 'result_measured';
      const dropMax = display(u === 'cm' ? Math.round(CURTAIN_DROP_MAX_IN * 25.4) / 10 : CURTAIN_DROP_MAX_IN, u);
      const dropMin = display(u === 'cm' ? 52 : 52 / 2.54, u);
      result = ok ? answer(curtain ? fmt(C.result_drop, { h: display(h.value, u), x: display(CURTAIN.gap[u], u) }) : fmt(T[key], { h: display(h.value, u), x: display(OVERLAP[u], u) }))
        : curtain ? problem(fmt(lim[0].problem === 'too-large' ? C.drop_large : C.drop_small, { max: dropMax, min: dropMin }))
        : problem(strings().limits[lim[0].problem === 'too-large' ? 'height_large' : 'height_small']);
    }
    const dropMaxIn = curtain && state.product && state.product.rules && state.product.rules.dropMaxIn;
    if (ok && dropMaxIn && toInches(heightToMake({ covers: d.covers, mount: d.mount, sill, readings: vals, unit: u }).value, u) > dropMaxIn + 0.02) {
      result += amber(fmt(C.drop_large, { max: display(u === 'cm' ? Math.round(dropMaxIn * 25.4) / 10 : dropMaxIn, u) }));
    }
    const mark = curtain && !ceiling ? `<p class="mt-3 text-sm">${esc(fmt(C.mark, { above: display(CURTAIN.above[u], u) }))}</p>` : '';
    const sillSwitch = patio || curtain ? '' :
      `<div class="mt-3 flex items-center justify-between gap-2"><span class="text-sm font-medium">${esc(T.sill_label)}</span>` +
      `<span class="inline-flex p-0.5 rounded-full border border-content-light bg-surface-100">${[[true, T.sill], [false, T.no_sill]].map(([v, l]) => `<button type="button" data-sill="${v}" aria-pressed="${sill === v}" class="h-7 px-3 rounded-full text-sm aria-pressed:bg-surface-white aria-pressed:font-semibold aria-pressed:shadow-sm">${esc(l)}</button>`).join('')}</span></div>`;
    const ttl = curtain ? (ceiling ? C.title_ceiling : C.title_wall) : inside ? (patio ? T.title_door : T.title) : T.title_outside;
    return {
      head: title(ttl, 'lg:text-3xl'),
      body: sillSwitch + mark +
        `<div class="mt-3 grid ${inside ? 'grid-cols-3' : 'grid-cols-1'} gap-2">${inputs}</div>${sizeNote('height-', vals)}<div data-result>${result}</div>`,
      foot: primary(T.next, 'data-next'),
      guide: guideFor({ covers: d.covers, mount: d.mount, sill, track: d.track, screen: 'height' }),
      bind() {
        els.body.querySelectorAll('[data-sill]').forEach((b) => b.addEventListener('click', () => {
          save({ sill: b.getAttribute('data-sill') === 'true', height: null, readings: { ...(state.draft.readings || {}), height: [] } });
          render();
        }));
        const commit = () => {
          const list = parsedFields('height-', n);
          const readingsNow = { ...(state.draft.readings || {}), height: list };
          if (list.every((v) => v != null)) {
            const h = heightToMake({ covers: d.covers, mount: d.mount, sill, readings: list, unit: u });
            save({ source: 'guided', readings: readingsNow, sill: patio || curtain ? null : sill, height: checkSize({ height: h.value, unit: u, kind }).length ? null : h.value });
          } else { state.draft.readings = readingsNow; state.draft.height = null; }
        };
        els.body.querySelectorAll('[data-field^="height-"]').forEach((i) => i.addEventListener('change', () => { commit(); renderSoon(); }));
        onNext(() => {
          commit();
          if (state.draft.height != null) go('name'); else { state.tried = true; renderKeepFocus(); }
        });
      },
    };
  },
};

// Filled in by the naming screen and quick entry (registerScreen).
export function registerScreen(name, fn) { SCREENS[name] = fn; }

// The cart (cart-windows.js) tells the drawer about a window's blind: { entryFor(id), syncBlind(id), removeBlind(id),
// chooseHtml(id), roomLink(win) -> { url, key } }. Without it the drawer only measures.
let cartHooks = null;
export function setCartHooks(h) { cartHooks = h; }

// ---- rendering ----
function header() {
  const H = strings().head, d = state.draft;
  const steps = screensFor(d).slice(1);
  const i = steps.indexOf(state.screen);
  els.step.textContent = i >= 0 ? fmt(H.step, { n: i + 1, total: steps.length }) : '';
  // The same segments from step to step, so the next one fills in instead of the bar being redrawn
  const count = i >= 0 ? steps.length : 0;
  if (els.bar.children.length !== count) els.bar.innerHTML = '<span class="flex-1 h-1 rounded-full transition-colors duration-300"></span>'.repeat(count);
  [...els.bar.children].forEach((seg, j) => { seg.classList.toggle('bg-brand-500', j <= i); seg.classList.toggle('bg-content-light', j > i); });
  const label = state.screen === 'quick' || state.screen === 'expert-gate' ? '' : d.room ? displayName(d)
    : (d.covers === 'patio' ? H.new_patio : H.new_window) + (d.mount ? ' · ' + H[d.mount] : '');
  els.win.textContent = label;
  const noBack = state.screen === 'ready' || state.screen === 'done' || state.screen === 'quick' || state.screen === 'expert-gate';
  els.back.hidden = noBack;
  els.back.classList.toggle('hidden', noBack); // inline-flex would override [hidden]
  els.backLabel.textContent = H.back;
}

// The column for this screen, on the body and the foot alike.
function setColumn(sc) {
  const cls = COLUMN_CLASS[columnFor(sc)];
  for (const el of [els.body, els.footCol]) {
    el.classList.remove(...Object.values(COLUMN_CLASS));
    el.classList.add(cls);
  }
}

function render() {
  const fn = SCREENS[state.screen];
  if (!fn) return;
  const sc = fn();
  header();
  stopPlayer();
  setColumn(sc);
  els.body.innerHTML = sc.guide ? guidedBody(sc) : sc.body;
  const nextCol = els.body.querySelector('[data-next-col]');
  if (nextCol) nextCol.dataset.src = sc.foot || '';
  els.foot.classList.toggle('lg:hidden', !!sc.guide);
  els.footCol.innerHTML = sc.foot || '';
  els.foot.dataset.src = sc.foot || '';
  els.foot.hidden = !sc.foot;
  // A new screen fades up into place; a re-render of the same screen (a message, a sync) doesn't move
  if (state.screen !== shownScreen) {
    shownScreen = state.screen;
    for (const el of [els.body, els.footCol]) { el.classList.remove('rz-screen-in'); void el.offsetWidth; el.classList.add('rz-screen-in'); }
  }
  sc.bind && sc.bind();
  if (sc.guide) {
    // The steps are there at once, at their full height, before the guide's script arrives
    drawSteps(sc.guide, state.draft.unit || store.units(), 0);
    playGuide(els.body.querySelector('[data-guide]'), sc.guide);
  }
}
let shownScreen = null;

// Re-render after a field changes, once focus has settled: a field left with Tab has handed focus to the next one,
// which is the one kept. Skipped if the screen moved on meanwhile (a tap on Next).
function renderSoon() {
  const screen = state.screen;
  setTimeout(() => { if (state.screen === screen) renderKeepFocus(); });
}
// Re-render after a field changes, keeping the guide playing and focus where it was.
function renderKeepFocus() {
  const fn = SCREENS[state.screen];
  const sc = fn();
  header();
  const active = document.activeElement && document.activeElement.getAttribute('data-field');
  const guide = els.body.querySelector('[data-guide]');
  const tmp = document.createElement('div');
  tmp.innerHTML = sc.guide ? guidedBody(sc) : sc.body;
  const newGuide = tmp.querySelector('[data-guide]');
  if (guide && newGuide) newGuide.replaceWith(guide);
  // The step list and, when it hasn't changed, the desktop Next stay the same nodes: a click on Next that blurred a
  // field lands on the button it started on.
  const steps = els.body.querySelector('[data-steps]'), newSteps = tmp.querySelector('[data-steps]');
  if (steps && newSteps) newSteps.replaceWith(steps);
  const next = els.body.querySelector('[data-next-col]'), newNext = tmp.querySelector('[data-next-col]');
  if (newNext) {
    if (next && next.dataset.src === (sc.foot || '')) newNext.replaceWith(next);
    else newNext.dataset.src = sc.foot || '';
  }
  els.body.replaceChildren(...tmp.childNodes);
  // Keep the footer when it hasn't changed: a tap on Next that blurred a field must land on the same button.
  if (els.foot.dataset.src !== (sc.foot || '')) { els.footCol.innerHTML = sc.foot || ''; els.foot.dataset.src = sc.foot || ''; }
  sc.bind && sc.bind();
  if (active) {
    const el = els.body.querySelector(`[data-field="${active}"]`);
    if (el) el.focus({ preventScroll: true });
  }
}

export function go(screen) {
  if (screen !== 'done') state.cartSync = null; // coming back to done after a change syncs its blind again
  if (screen !== 'name') state.confirmForget = false;
  state.raw = {};
  state.tried = false;
  state.addError = false;
  state.screen = screen;
  render();
  els.scroll.scrollTop = 0;
}

export function current() { return state; }

export function openMeasuring({ windowId, startAt, from = 'page', product = null } = {}) {
  if (!init()) return;
  shownScreen = null; // the first screen of each opening fades in
  const win = windowId ? store.get(windowId) : null;
  state = {
    from,
    product,
    existing: !!win,
    // A new window measured from a curtain's page is a curtain (its track, its width, its drop).
    draft: win ? JSON.parse(JSON.stringify(win)) : { covers: null, mount: product && product.rules && product.rules.kind === 'curtain' ? 'curtain' : null, unit: store.units(), sill: null, readings: { width: [], height: [] }, source: 'guided' },
  };
  // Expert entry: its own windows are edited there; its doors open it (or its gate, the first time on a device).
  const start = startScreen({ win, startAt, remembered: store.expert(), curtainProduct: !!(product && product.rules && product.rules.kind === 'curtain') });
  state.screen = start.screen;
  state.quickEdit = start.edit ? win.id : null;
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
    // body is the screen's column inside the scrolling area; footCol is the foot's column, foot the bar around it
    body: root.querySelector('[data-measure-col]'),
    scroll: root.querySelector('[data-measure-body]'),
    foot: root.querySelector('[data-measure-foot]'),
    footCol: root.querySelector('[data-measure-foot-col]'),
    step: root.querySelector('[data-measure-step]'),
    bar: root.querySelector('[data-measure-bar]'),
    win: root.querySelector('[data-measure-window]'),
    back: root.querySelector('[data-measure-back]'),
    backLabel: root.querySelector('[data-measure-back-label]'),
  };
  els.body.addEventListener('input', (e) => {
    const f = e.target.closest('[data-field]');
    if (f) { state.raw = state.raw || {}; state.raw[f.getAttribute('data-field')] = f.value; }
  });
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

// ---- adding to the cart ----
let L = null;
function orderLabels() {
  if (!L) { const el = document.getElementById('rz-order-labels'); L = el ? JSON.parse(el.textContent) : null; }
  return L;
}
const root = () => (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/';
async function cartJson() { return fetch(root() + 'cart.js').then((r) => r.json()); }

// Adds one blind per window (and its installation when asked). A window that already has a blind in the cart
// has it replaced. Re-reads the cart first, so a change made in another tab is never undone.
export async function addBlindsToCart(entries, { install }) {
  const labels = orderLabels();
  const cart = await cartJson();
  const plan = planAdd(cart.items, entries.map((e) => ({ windowId: e.win.id, variantId: e.variantId, properties: lineProperties(e.win, labels), install })), labels.install_variant);
  const post = (url, body) => fetch(root() + url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
    .then((r) => { if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); });
  if (plan.remove.length) await post('cart/update.js', { updates: Object.fromEntries(plan.remove.map((k) => [k, 0])) });
  try {
    await post('cart/add.js', { items: plan.add });
  } catch (e) {
    // The new blind couldn't be added (sold out, network…): put back what was removed for it, show the cart as it is.
    const back = restoreItems(cart.items, plan.remove);
    if (back.length) await post('cart/add.js', { items: back }).catch(() => {});
    syncCartUI(await cartJson(), true);
    throw e;
  }
  const updated = await cartJson();
  syncCartUI(updated, true);
  entries.forEach((e) => store.touch(e.win.id));
  return updated;
}

// ---- naming ----
// A blind and a curtain may share a window's name: names are checked against windows of the same kind.
function others() { return othersOfKind(store.list(), state.draft); }
function pill(label, attrs, on, taken, count) {
  return `<button type="button" ${attrs} aria-pressed="${on}" ${taken ? 'disabled' : ''} class="inline-flex items-center min-h-9 px-3 rounded-full text-sm border ${taken ? 'border-dashed border-content-tertiary bg-surface-100 text-content-tertiary' : on ? 'border-brand-500 bg-brand-50 font-semibold' : 'border-content-tertiary bg-surface-white'}">` +
    `${esc(label)}${count ? `<span class="ml-1.5 inline-flex items-center justify-center min-w-[1.125rem] h-[1.125rem] px-1 rounded-full bg-brand-600 text-surface-white text-xs font-semibold">${count}</span>` : ''}</button>`;
}
registerScreen('name', () => {
  const d = state.draft, T = drawerWords(strings(), d.mount === 'curtain' ? 'curtain' : 'blind').name;
  const ui = state.nameUi || (state.nameUi = {});
  const os = others();
  const counts = roomCounts(os);
  const pickLabels = ROOM_PICKS.map((k) => T.rooms[k]);
  const rooms = [...pickLabels, ...typedRooms(os, pickLabels)];
  const roomIsPick = d.room && rooms.some((r) => r.toLowerCase() === d.room.toLowerCase());
  const roomOther = ui.roomOther || (d.room && !roomIsPick);
  const inRoom = d.room ? os.filter((w) => w.room.toLowerCase() === d.room.toLowerCase()) : [];
  const taken = d.room ? whichTaken(os, d.room) : [];
  const whichLabels = whichPicksFor(d.covers).map((k) => T.which[k]);
  const whichIsPick = d.which && whichLabels.some((l) => l.toLowerCase() === d.which.toLowerCase());
  const whichOther = ui.whichOther || (d.which && !whichIsPick);
  const name = d.room ? displayName(d) : '';
  const free = !d.room || nameIsFree(os, d, d.id);

  let body = title(T.title) + `<p class="mt-3 text-sm font-medium">${esc(T.room)}</p><div class="mt-2 flex flex-wrap gap-1.5">` +
    rooms.map((r) => pill(r, `data-room="${esc(r)}"`, !roomOther && d.room && d.room.toLowerCase() === r.toLowerCase(), false, counts[r] || Object.entries(counts).find(([k]) => k.toLowerCase() === r.toLowerCase())?.[1])).join('') +
    pill(T.other, 'data-room-other', !!roomOther, false) + '</div>';
  if (roomOther) body += `<div class="mt-3">${textField('room-other', T.which_room, roomOther && !roomIsPick ? d.room || '' : '')}</div>`;
  // "Which one" is offered for every window, so a kitchen's first window can already be "Kitchen, above the sink".
  // It's needed once the room has another window; for the room's only window it may stay empty.
  if (d.room) {
    const takenList = taken.filter(Boolean);
    body += `<p class="mt-4 text-sm font-medium">${esc(fmt(inRoom.length ? T.which_in : T.which_optional, { room: d.room.toLowerCase() }))}</p>` +
      (takenList.length ? `<p class="text-sm text-content-secondary">${esc(fmt(T.taken, { list: takenList.join(', ') }))}</p>` : '') +
      '<div class="mt-2 flex flex-wrap gap-1.5">' +
      whichLabels.map((l) => pill(l, `data-which="${esc(l)}"`, !whichOther && d.which && d.which.toLowerCase() === l.toLowerCase(), taken.includes(l.toLowerCase()) && !(d.which && d.which.toLowerCase() === l.toLowerCase()))).join('') +
      pill(T.other, 'data-which-other', !!whichOther, false) + '</div>';
    if (whichOther) body += `<div class="mt-3">${textField('which-other', T.which_one, whichOther && !whichIsPick ? d.which || '' : '')}</div>`;
  }
  if (name) body += free ? `<p class="mt-4 text-sm">${esc(fmt(T.called, { name }))}</p>`
    : problem(fmt(T.taken_name, { name }));

  if (state.existing && d.id && store.get(d.id)) {
    body += forgetControl(displayName(store.get(d.id)) || name, T);
  }

  const ready = !!d.room && free && (!inRoom.length || !!d.which);
  state.nameReady = ready;
  if (state.addError) body += problem(T.add_failed);
  // A name being typed counts once the button is tapped (it commits first), so the button stays live while typing.
  const typing = !!(ui.roomOther || ui.whichOther);
  let foot;
  // Have us install it: the same $60 service for a blind or a curtain, remembered on the device.
  const installOn = state.install == null ? store.installPref() : state.install;
  const installToggle = () => `<button type="button" data-install aria-pressed="${installOn}" class="w-full flex gap-3 items-center p-3.5 mb-1 rounded-md border text-left ${installOn ? 'border-brand-200 bg-brand-50' : 'border-content-light bg-surface-white'}">` +
    `<span class="w-5 h-5 shrink-0 rounded-full ${installOn ? 'bg-brand-500' : 'border-2 border-content-tertiary'}"></span><span class="text-sm"><span class="block font-medium">${esc(T.install)}</span><span class="block text-content-secondary">${esc(T.install_area)}</span></span></button>` +
    (installOn && store.installPref() ? `<p class="mb-3 text-xs text-content-secondary">${esc(T.install_remembered)}</p>` : '<div class="mb-3"></div>');
  if (state.from === 'product' && state.product && d.mount === 'curtain') {
    // A curtain: its price for the track's width (or its one size). When it can't be added, say why rather than
    // leave a dead button.
    const C = strings().curtain;
    const step = priceFor(state.product.ladder, toInches(d.width, d.unit));
    const fit = fitFor({ ...d, next: null }, state.product.ladder, state.product.rules);
    const lad = state.product.ladder;
    const why = fit.ok || fit.reason === 'unfinished' ? ''
      : fit.reason === 'not-online' || fit.reason === 'kind' ? C.not_online
      : fit.reason === 'too-narrow' ? fmt(C.fit_narrow, { min: lad[0].width })
      : fit.reason === 'too-wide' ? fmt(C.fit_wide, { max: lad[lad.length - 1].width })
      : fmt(C.drop_large, { max: (() => { const m = state.product.rules.dropMaxIn || CURTAIN_DROP_MAX_IN; return display(d.unit === 'cm' ? Math.round(m * 25.4) / 10 : m, d.unit); })() });
    // Amber, as on the window card: something to check or call about, not an error.
    if (why) body += amber(why).replace('mt-3', 'mt-4');
    foot = installToggle() + primary(fmt(C.add, { price: step && fit.ok ? formatMoney(step.priceCents + (installOn ? 6000 : 0)) : '' }).replace(/,\s*$/, ''), (ready || typing) && step && fit.ok ? 'data-add' : 'data-add disabled');
  } else if (state.from === 'product' && state.product) {
    const step = priceFor(state.product.ladder, toInches(d.width, d.unit));
    const fit = fitFor({ ...d, next: null }, state.product.ladder, state.product.rules);
    foot = installToggle() +
      primary(fmt(T.add, { price: step ? formatMoney(step.priceCents + (installOn ? 6000 : 0)) : '' }).replace(/,\s*$/, ''), (ready || typing) && step && fit.ok ? 'data-add' : 'data-add disabled');
  // Until a room is picked the window has no name: the button still says what it saves.
  } else foot = primary(name ? fmt(T.save, { name }) : strings().quick.save_this, ready || typing ? 'data-save' : 'data-save disabled');

  return {
    body,
    foot,
    bind() {
      els.body.querySelectorAll('[data-room]').forEach((b) => b.addEventListener('click', () => { state.nameUi.roomOther = false; save({ room: b.getAttribute('data-room'), which: '' }); render(); }));
      const ro = els.body.querySelector('[data-room-other]');
      if (ro) ro.addEventListener('click', () => { state.nameUi.roomOther = true; render(); });
      els.body.querySelectorAll('[data-which]').forEach((b) => b.addEventListener('click', () => {
        // Tapping the chosen pick again clears it (a room's only window may go without one).
        const v = b.getAttribute('data-which');
        state.nameUi.whichOther = false; save({ which: (d.which || '').toLowerCase() === v.toLowerCase() ? '' : v }); render();
      }));
      const wo = els.body.querySelector('[data-which-other]');
      if (wo) wo.addEventListener('click', () => { state.nameUi.whichOther = true; render(); });
      const rf = els.body.querySelector('[data-text="room-other"]');
      if (rf) rf.addEventListener('change', () => { const v = rf.value.trim(); if (v) { save({ room: v, which: '' }); render(); } });
      const wf = els.body.querySelector('[data-text="which-other"]');
      if (wf) wf.addEventListener('change', () => { const v = wf.value.trim(); if (v) { save({ which: v }); render(); } });
      const inst = els.foot.querySelector('[data-install]');
      if (inst) inst.addEventListener('click', () => { state.install = !(state.install == null ? store.installPref() : state.install); render(); });
      // Commit a typed room / "which one" before acting on Save or Add; act only when the name is complete and free.
      const commitTyped = () => {
        let changed = false;
        if (rf) { const v = rf.value.trim(); if (v && v !== state.draft.room) { save({ room: v, which: '' }); changed = true; } }
        if (wf) { const v = wf.value.trim(); if (v && v !== state.draft.which) { save({ which: v }); changed = true; } }
        if (changed) render();
        return state.nameReady;
      };
      const add = els.foot.querySelector('[data-add]');
      if (add) add.addEventListener('click', async () => {
        if (!commitTyped()) return;
        busy(add, true);
        const step = priceFor(state.product.ladder, toInches(state.draft.width, state.draft.unit));
        try {
          const install = state.install == null ? store.installPref() : state.install;
          await addBlindsToCart([{ win: store.get(state.draft.id), variantId: step.id }], { install });
          state.added = { priceCents: step.priceCents };
          go('done');
        } catch (e) { state.addError = true; render(); }
      });
      const sv = els.foot.querySelector('[data-save]');
      if (sv) sv.addEventListener('click', () => { if (commitTyped()) go('done'); });
      bindForget();
    },
  };
});
// "Forget {name}", on the naming screen and on expert entry's edit: with a blind in the cart it asks first.
function forgetControl(forgetName, T = drawerWords(strings(), 'blind').name) {
  return state.confirmForget
    ? `<div class="mt-6 rounded-md border border-content-light p-3" role="alertdialog" aria-labelledby="rz-forget-q"><p id="rz-forget-q" class="text-sm font-medium">${esc(fmt(T.forget_confirm, { name: forgetName }))}</p>` +
      `<div class="mt-3 flex flex-wrap gap-2"><button type="button" class="rz-btn-sm rz-btn-outline text-danger border-danger" data-forget-yes>${esc(fmt(T.forget_yes, { name: forgetName }))}</button>` +
      `<button type="button" class="rz-btn-sm rz-btn-outline" data-forget-no>${esc(T.keep)}</button></div></div>`
    : `<p class="mt-6"><button type="button" class="text-sm text-content-secondary underline underline-offset-2 rz-focus" data-forget>${esc(fmt(T.forget, { name: forgetName }))}</button></p>`;
}
function bindForget() {
  const fg = els.body.querySelector('[data-forget]');
  if (fg) fg.addEventListener('click', () => {
    // With a blind in the cart, ask first; without, forget at once.
    if (cartHooks && cartHooks.entryFor(state.draft.id) && cartHooks.entryFor(state.draft.id).blind) { state.confirmForget = true; render(); }
    else forget(false);
  });
  const fy = els.body.querySelector('[data-forget-yes]');
  if (fy) fy.addEventListener('click', () => { busy(fy, true); forget(true).then((ok) => { if (!ok) busy(fy, false); }); });
  const fn = els.body.querySelector('[data-forget-no]');
  if (fn) fn.addEventListener('click', () => { state.confirmForget = false; render(); });
}
async function forget(withBlind) {
  const id = state.draft.id;
  try { if (withBlind && cartHooks) await cartHooks.removeBlind(id); } catch (e) { /* the window stays; the cart shows the blind */ return false; }
  store.remove(id);
  window.RZDrawer.close('measure-drawer');
  if (state.from === 'cart') window.RZDrawer.open('cart-drawer');
  return true;
}

function textField(name, label, value) {
  return `<label class="block"><span class="block text-sm font-medium">${esc(label)}</span><input type="text" class="mt-1 rz-input w-full px-3 py-2.5" data-text="${name}" value="${esc(value)}" autocomplete="off"></label>`;
}

// ---- done ----
registerScreen('done', () => {
  const d = state.draft, T = drawerWords(strings(), d.mount === 'curtain' ? 'curtain' : 'blind').done, labels = orderLabels();
  const name = displayName(d);
  const p = state.product;
  const added = state.from === 'product' && state.added;
  let body = `<div class="mt-4 flex justify-center"><span class="flex items-center justify-center w-14 h-14 rounded-full bg-brand-50 text-brand-600">${ICON_CHECK.replace('w-4 h-4', 'w-7 h-7')}</span></div>` +
    `<h2 class="mt-3 text-center font-serif font-bold text-2xl leading-tight">${esc(fmt(added ? T.in_cart : T.saved, { name }))}</h2>`;
  if (added && p) {
    body += `<div class="mt-4 flex gap-3 items-center pt-3 border-t border-content-light">${p.image ? `<img src="${esc(p.image)}" alt="" class="w-11 h-11 rounded-md object-cover">` : ''}` +
      `<span class="text-sm"><span class="block text-content-secondary">${esc(p.title)}</span><span class="block font-medium">${esc(display(d.width, d.unit))} × ${esc(display(d.height, d.unit))} · ${esc(formatMoney(state.added.priceCents))}</span></span></div>`;
  }
  const entry = !added && cartHooks ? cartHooks.entryFor(d.id) : null;
  if (entry && entry.blind) {
    // Its blind in the cart takes the new sizes (and name); a new width step swaps the variant.
    if (!state.cartSync) {
      state.cartSync = { action: 'pending' };
      cartHooks.syncBlind(d.id).then((r) => { state.cartSync = r; }, () => { state.cartSync = { action: 'error' }; })
        .then(() => { if (state.screen === 'done') render(); });
    }
    const r = state.cartSync;
    const size = `${display(d.width, d.unit)} × ${display(d.height, d.unit)}`;
    body += r.action === 'pending' ? `<p class="mt-4 flex items-center justify-center gap-2 text-sm text-content-secondary" role="status">${ICON_SPIN}<span>${esc(T.updating)}</span></p>`
      : r.action === 'keep' || r.action === 'swap' ? `<p class="mt-4 text-sm text-center" role="status">${esc(fmt(r.action === 'keep' || r.same ? T.updated_same : T.updated_new, { size, price: formatMoney(r.priceCents, { full: true }) }))}</p>`
      : r.action === 'refuse' ? `<p class="mt-4 px-3 py-2.5 rounded-md border border-amber-300 bg-amber-50 text-sm" role="status">${esc(fmt(r.reason === 'too-narrow' ? T.refused_narrow : T.refused_wide, r))}</p>`
      : r.action === 'error' ? problem(T.update_failed) : '';
  } else if (state.from === 'cart' && cartHooks && !added && d.mount === 'curtain') {
    // The cart's choices are blinds: a curtain is chosen on the curtains' page.
    const C = strings().curtain;
    body += `<div class="mt-5 pt-4 border-t border-content-light"><p class="text-sm text-content-secondary text-center">${esc(display(d.width, d.unit))} × ${esc(display(d.height, d.unit))}</p>` +
      `<p class="mt-3 font-medium">${esc(C.done_choose)}</p>` +
      `<p class="mt-2"><a class="rz-link font-semibold" href="${esc(root() + 'collections/curtains')}">${esc(C.done_see)} →</a></p></div>`;
  } else if (state.from === 'cart' && cartHooks && !added) {
    const link = cartHooks.roomLink(d);
    body += `<div class="mt-5 pt-4 border-t border-content-light"><p class="text-sm text-content-secondary text-center">${esc(display(d.width, d.unit))} × ${esc(display(d.height, d.unit))}</p>` +
      `<p class="mt-3 font-medium">${esc(T.choose)}</p><div class="mt-2" data-choose>${cartHooks.chooseHtml(d.id)}</div>` +
      `<p class="mt-3"><a class="rz-link font-semibold" href="${esc(link.url)}">${esc((link.key && T.see_all_rooms && T.see_all_rooms[link.key]) || T.see_all_any)} →</a></p></div>`;
  }
  if (labels && labels.install_url && d.mount !== 'curtain' && !(state.from === 'cart' && !entry)) {
    const mountWord = strings().head[d.mount] || d.mount;
    body += `<p class="mt-4 text-center"><a class="rz-link font-semibold" href="${esc(labels.install_url)}">${esc(fmt(T.install_link, { mount: mountWord }))} →</a></p>`;
  }
  const foot = (added ? primary(T.see_cart, 'data-see-cart') : state.from === 'cart' ? `<button type="button" class="rz-btn-md rz-btn-primary w-full" data-see-cart>${esc(T.back_to_cart)}</button>` : '') +
    `<button type="button" class="mt-2 rz-btn-md rz-btn-outline w-full" data-another>${esc(T.another)}</button>`;
  return {
    body,
    foot,
    bind() {
      const sc = els.foot.querySelector('[data-see-cart]');
      if (sc) sc.addEventListener('click', () => window.RZDrawer.open('cart-drawer'));
      els.foot.querySelector('[data-another]').addEventListener('click', () => openMeasuring({ from: state.from, product: state.product }));
    },
  };
});

// ---- expert entry's gate: what it leaves out, and a tick to say they know mounts ----
registerScreen('expert-gate', () => {
  const G = strings().gate, Q = strings().quick;
  const point = (lead, text) => `<li class="flex gap-3"><span class="mt-2 shrink-0 w-1.5 h-1.5 rounded-full bg-content" aria-hidden="true"></span><span><span class="font-semibold">${esc(lead)}</span> ${esc(text)}</span></li>`;
  return {
    body: title(G.title) + `<p class="mt-2 text-content-secondary">${esc(G.lede)}</p>` +
      `<ul class="mt-5 grid gap-3 text-sm">${point(G.no_guide_lead, G.no_guide)}${point(G.no_checks_lead, G.no_checks)}${point(G.cut_lead, G.cut)}</ul>` +
      `<label class="mt-6 flex gap-3 items-start rounded-md border border-content-light p-3 text-sm cursor-pointer">` +
      `<input type="checkbox" class="mt-0.5 w-5 h-5 shrink-0 accent-content rz-focus" data-gate-tick><span>${esc(G.tick)}</span></label>` +
      // "This device will remember it" only where it will: private mode and blocked site data keep nothing.
      (store.remembers() ? `<p class="mt-3 text-xs text-content-secondary">${esc(G.note)}</p>` : ''),
    foot: primary(G.open, 'data-gate-open disabled', ICON_SHEET) +
      `<p class="mt-3 text-center"><button type="button" class="rz-link text-sm font-semibold" data-gate-guided>${esc(Q.guided)} →</button></p>`,
    bind() {
      const tick = els.body.querySelector('[data-gate-tick]'), open = els.foot.querySelector('[data-gate-open]');
      tick.addEventListener('change', () => { open.disabled = !tick.checked; });
      open.addEventListener('click', () => { if (!tick.checked) return; store.setExpert(true); go('quick'); });
      els.foot.querySelector('[data-gate-guided]').addEventListener('click', () => go('ready'));
    },
  };
});

// ---- quick entry (expert entry) ----
registerScreen('quick', () => {
  const T = strings().quick, N = strings().name;
  // Editing a window saved through expert entry: one block, filled from it, in its own unit and its own way of typing.
  const editing = state.quickEdit ? store.get(state.quickEdit) : null;
  if (editing && !state.quick) {
    const typed = (v) => display(v, editing.unit).replace(new RegExp('\\s*' + (editing.unit === 'cm' ? strings().head.unit_cm : strings().head.unit_in) + '$'), '');
    const { mode: was, ...block } = editBlock(editing, { rooms: ROOM_PICKS.map((k) => N.rooms[k]), typed });
    state.quickUnit = editing.unit;
    state.quickMode = was;
    state.quick = [block];
  }
  const q = state.quick || (state.quick = [{ covers: 'window', mount: 'inside', room: '', which: '', w: '', h: '', d: '' }]);
  const u = state.quickUnit || (state.quickUnit = store.units());
  // What the numbers mean, for the whole form: what the tape read (we make the blind the way the guide would), or
  // the blind's own size (made as typed).
  const mode = state.quickMode || (state.quickMode = typingForVisit() || 'measured');
  const unitWord = u === 'cm' ? strings().head.unit_cm : strings().head.unit_in;
  const labelsFor = (b) => {
    if (mode === 'size') return [T.width, T.height];
    const patio = b.covers === 'patio';
    return b.mount === 'inside' ? [T.w_inside, patio ? T.h_inside_patio : T.h_inside]
      : [patio ? T.w_outside_patio : T.w_outside, patio ? T.h_outside_patio : T.h_outside];
  };
  // "We'll make it 45 ½ × 62 in." in the foot of a card whose two sizes read, when typing what was measured.
  const madeLine = (b) => {
    if (mode !== 'measured') return '';
    const w = parseLength(b.w), h = parseLength(b.h);
    if (!okSize(w) || !okSize(h)) return '';
    const made = expertToMake({ covers: b.covers, mount: b.mount, w, h, unit: u });
    const bare = display(made.width, u).replace(new RegExp('\\s*' + unitWord + '$'), '');
    return fmt(T.answer, { w: bare, h: display(made.height, u) });
  };
  const madeBand = (i, line) => `<div data-qmade="${i}" class="border-t border-content-light bg-brand-50 px-4 sm:px-5 py-3 text-sm${line ? '' : ' hidden'}" role="status"><span class="font-semibold">${esc(line)}</span></div>`;
  const seg = 'inline-flex p-0.5 rounded-full border border-content-light bg-surface-100';
  const rooms = ROOM_PICKS.map((k) => N.rooms[k]);
  const opts = (list, val, empty) => (empty != null ? `<option value="">${esc(empty)}</option>` : '') + list.map((l) => `<option ${l === val ? 'selected' : ''}>${esc(l)}</option>`).join('');
  const sel = (name, i, label, inner) => `<label class="block min-w-0"><span class="block text-sm font-medium">${esc(label)}</span><select class="mt-1 rz-input w-full px-2 py-2.5" data-q="${name}" data-i="${i}">${inner}</select></label>`;
  const box = (name, i, label, val) => `<label class="block min-w-0"><span class="block text-sm font-medium">${esc(label)}</span><span class="mt-1 flex items-center rz-input rz-input-wrap px-2"><input type="text" class="min-w-0 grow bg-transparent py-2.5 focus:outline-none" data-q="${name}" data-i="${i}" value="${esc(val)}"><span class="text-content-secondary text-sm">${esc(u === 'cm' ? strings().head.unit_cm : strings().head.unit_in)}</span></span></label>`;
  const blocks = q.map((b, i) => {
    const roomCtl = b.roomOther ? `<label class="block min-w-0"><span class="block text-sm font-medium">${esc(T.room)}</span><input type="text" class="mt-1 rz-input w-full px-2 py-2.5" data-q="room-text" data-i="${i}" value="${esc(b.room)}"></label>`
      : sel('room', i, T.room, opts([...rooms, N.other], b.room, ''));
    const picks = whichPicksFor(b.covers === T.patio ? 'patio' : b.covers).map((k) => N.which[k]);
    const whichCtl = sel('which', i, T.which, opts(b.which && !picks.includes(b.which) ? [...picks, b.which] : picks, b.which, T.only_one));
    const coversCtl = sel('covers', i, T.covers, opts([T.window, T.patio], b.covers === 'patio' ? T.patio : T.window));
    const mount = `<span class="inline-flex p-0.5 rounded-full border border-content-light bg-surface-100">${['inside', 'outside'].map((m) => `<button type="button" data-q="mount" data-i="${i}" data-v="${m}" aria-pressed="${b.mount === m}" class="h-8 px-3 rounded-full text-sm aria-pressed:bg-surface-white aria-pressed:font-semibold aria-pressed:shadow-sm">${esc(T[m])}</button>`).join('')}</span>`;
    const problems = b.problems ? b.problems.map(problem).join('') : '';
    const [wl, hl] = labelsFor(b);
    // One card per window: its name as typed (or "Window 2") and, with two or more, where it is in the list.
    const name = cardName(b, i, T.window_n);
    return `<section class="mt-4 rounded-md border border-content-light bg-surface-white overflow-hidden shadow-sm">` +
      `<h3 class="flex items-baseline justify-between gap-3 px-4 sm:px-5 py-3 bg-surface-50 border-b border-content-light"><span class="font-serif font-bold text-xl min-w-0" data-qname="${i}">${esc(name)}</span>` +
      (q.length > 1 ? `<span class="shrink-0 text-sm text-content-secondary">${esc(fmt(T.window_of, { n: i + 1, total: q.length }))}</span>` : '') + `</h3>` +
      `<div class="p-4 sm:p-5 flex flex-col gap-4"><div class="grid grid-cols-2 sm:grid-cols-3 gap-3">${roomCtl}${whichCtl}${coversCtl}</div>` +
      `<div>${mount}</div><div class="grid grid-cols-2 sm:grid-cols-3 gap-3 items-end">${box('w', i, wl, b.w)}${box('h', i, hl, b.h)}${b.mount === 'inside' ? box('d', i, T.depth, b.d) : `<span class="text-xs text-content-secondary pb-3">${esc(T.no_depth)}</span>`}</div>` +
      (problems ? `<div>${problems}</div>` : '') + `</div>` + madeBand(i, madeLine(b)) + `</section>`;
  }).join('');
  return {
    body: title(T.title) + `<p class="mt-2 text-sm text-content-secondary">${esc(T.lede)}</p>` +
      // For every window: the unit and what the numbers mean, with what that means for the cards below.
      `<div class="mt-4 rounded-md border border-content-light bg-surface-200/60 p-4 sm:p-5">` +
      `<div class="text-xs font-semibold tracking-widest uppercase text-content-secondary">${esc(T.every)}</div>` +
      `<div class="mt-3 flex flex-wrap gap-x-8 gap-y-3">` +
      `<div><div class="text-sm font-medium mb-1">${esc(strings().ready.units)}</div><span class="${seg}">${['cm', 'in'].map((x) => `<button type="button" data-qunit="${x}" aria-pressed="${u === x}" class="min-w-9 h-8 px-3 rounded-full text-sm aria-pressed:bg-surface-white aria-pressed:font-semibold aria-pressed:shadow-sm">${esc(x === 'cm' ? strings().head.unit_cm : strings().head.unit_in)}</button>`).join('')}</span></div>` +
      `<div><div class="text-sm font-medium mb-1">${esc(T.typing)}</div><span class="${seg}">` +
      [['measured', T.typing_measured], ['size', T.typing_size]].map(([m, l]) => `<button type="button" data-qmode="${m}" aria-pressed="${mode === m}" class="h-8 px-3 rounded-full text-sm aria-pressed:bg-surface-white aria-pressed:font-semibold aria-pressed:shadow-sm">${esc(l)}</button>`).join('') + `</span></div></div>` +
      `<p class="mt-3 text-xs text-content-secondary">${esc(mode === 'measured' ? T.note_measured : T.note)}</p></div>` +
      blocks +
      (editing ? forgetControl(displayName(editing)) : `<button type="button" class="mt-4 w-full rounded-md border-2 border-dashed border-content-subtle p-4 flex items-center justify-center gap-2 font-semibold rz-focus" data-qadd>${ICON_PLUS}<span>${esc(T.add)}</span></button>` +
      `<p class="mt-4"><button type="button" class="rz-link text-sm font-semibold" data-qguided>${esc(T.guided)} →</button></p>`),
    width: 'form',
    foot: primary(editing ? T.save_this : q.length === 1 ? T.save_one : fmt(T.save, { n: q.length }), 'data-qsave'),
    bind() {
      const set = (i, k, v) => { q[i][k] = v; };
      els.body.querySelectorAll('[data-q]').forEach((el) => {
        const i = +el.getAttribute('data-i'), k = el.getAttribute('data-q');
        if (k === 'mount') el.addEventListener('click', () => { set(i, 'mount', el.getAttribute('data-v')); render(); });
        // Sizes keep up as they're typed: the "we'll make it" line changes in place, so Save is never re-drawn
        // under the pointer.
        else if (k === 'w' || k === 'h' || k === 'd') el.addEventListener('input', () => {
          set(i, k, el.value);
          const band = els.body.querySelector(`[data-qmade="${i}"]`);
          if (band) { const line = madeLine(q[i]); band.firstChild.textContent = line; band.classList.toggle('hidden', !line); }
        });
        else el.addEventListener('change', () => {
          if (k === 'room' && el.value === N.other) { q[i].roomOther = true; q[i].room = ''; render(); return; }
          if (k === 'covers') { set(i, 'covers', el.value === T.patio ? 'patio' : 'window'); render(); return; }
          if (k === 'room-text') set(i, 'room', el.value.trim());
          else set(i, k, el.value);
          // The card's header follows its room and which, changed in place so focus stays on the field.
          const head = els.body.querySelector(`[data-qname="${i}"]`);
          if (head) head.textContent = cardName(q[i], i, T.window_n);
        });
      });
      // Switching what the numbers mean (or their unit) makes the last Save's complaints stale: they go until the next.
      const fresh = () => q.forEach((b) => { b.problems = null; });
      els.body.querySelectorAll('[data-qunit]').forEach((b) => b.addEventListener('click', () => { state.quickUnit = b.getAttribute('data-qunit'); setUnits(state.quickUnit); fresh(); render(); }));
      els.body.querySelectorAll('[data-qmode]').forEach((b) => b.addEventListener('click', () => { state.quickMode = b.getAttribute('data-qmode'); typingForVisit(state.quickMode); fresh(); render(); }));
      if (editing) bindForget();
      if (!editing) els.body.querySelector('[data-qadd]').addEventListener('click', () => { q.push({ covers: 'window', mount: 'inside', room: '', which: '', w: '', h: '', d: '' }); render(); });
      // Choosing the guide: this device forgets expert entry, so Measure a window opens the guide next time.
      if (!editing) els.body.querySelector('[data-qguided]').addEventListener('click', () => { store.setExpert(false); openMeasuring({ from: state.from, product: state.product }); });
      els.foot.querySelector('[data-qsave]').addEventListener('click', () => {
        const Lm = strings().limits;
        let bad = false;
        // An edited window doesn't clash with its own name.
        const names = quickNameProblems(q.map((b) => ({ room: b.room, which: b.which || '' })), expertNameRivals(store.list(), state.quickEdit));
        const parsed = q.map((b, i) => {
          const w = parseLength(b.w), h = parseLength(b.h), dp = b.mount === 'inside' ? parseLength(b.d) : null;
          // The limits apply to the blind we'll make: an outside reading of 87 in makes a 91-in blind.
          const made = mode === 'measured' && w != null && h != null ? expertToMake({ covers: b.covers, mount: b.mount, w, h, unit: u }) : null;
          const problems = [];
          if (!b.room) problems.push(T.room);
          else if (names[i] === 'which') problems.push(fmt(T.need_which, { room: b.room.toLowerCase() }));
          else if (names[i] === 'taken') problems.push(fmt(T.name_taken, { name: displayName(b) }));
          if (w == null || h == null) problems.push(Lm.not_a_size);
          else checkSize({ width: made ? made.width : w, height: made ? made.height : h, unit: u }).forEach((p) => problems.push(Lm[`${p.field}_${p.problem === 'too-large' ? 'large' : 'small'}`]));
          if (b.mount === 'inside' && dp == null) problems.push(T.missing_depth);
          b.problems = problems;
          if (problems.length) bad = true;
          return { b, w, h, dp, made };
        });
        if (bad) { render(); return; }
        // Saved as expert entries: 'expert' keeps what was measured (the order line shows it and why), 'expert-size'
        // only the sizes. Both carry the mark that they came through the gate.
        parsed.forEach(({ b, w, h, dp, made }) => store.save({ ...(editing ? { id: editing.id } : {}), room: b.room, which: b.which || '', covers: b.covers, mount: b.mount, unit: u, sill: null,
          width: made ? made.width : w, height: made ? made.height : h, depth: dp, readings: { width: [w], height: [h] },
          source: made ? 'expert' : 'expert-size', entry: 'expert', next: null }));
        state.quick = null;
        // An edited window whose blind is in the cart: the done screen moves the blind to the new size (or says why
        // it can't), as it does after the guided steps.
        if (editing && cartHooks && (cartHooks.entryFor(editing.id) || {}).blind) {
          state.draft = JSON.parse(JSON.stringify(store.get(editing.id)));
          state.quickEdit = null;
          go('done');
          return;
        }
        window.RZDrawer.close('measure-drawer');
        // Opened from the cart: back to it, where the windows just saved now show.
        if (state.from === 'cart') window.RZDrawer.open('cart-drawer');
      });
    },
  };
});

// The way of typing chosen in expert entry, kept for the visit (this tab), not on the device.
let typingHere = null;
function typingForVisit(set) {
  if (set) {
    typingHere = set;
    try { sessionStorage.setItem('rz-expert-typing', set); } catch (e) { /* this page keeps it */ }
    return set;
  }
  try { const v = sessionStorage.getItem('rz-expert-typing'); if (v === 'measured' || v === 'size') return v; } catch (e) { /* fall back */ }
  return typingHere;
}
