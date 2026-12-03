// How to measure (sections/rz-how-to-measure.liquid): one block per measuring step, each with its rule in words, then
// its guide as the measuring panel shows it (the picture, its steps beside it). "Measuring for" picks a blind or a
// curtain; a blind's covering, mount and sill, or a curtain's track, swap every block, with the drawer's guide table.
import { store } from './measure-drawer';
import { guideFor } from '../rz/guides.js';
import { loadGuides } from './guide-loader.js';
import { mountGuide } from './guide-steps.js';

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The last frame of a guide (the blind in place), as a still.
export function drawLastFrame(el, id) {
  const sc = window.RZScenes && window.RZScenes[id];
  if (!el || !sc) return;
  const total = sc.durations.reduce((a, b) => a + b, 0);
  el.innerHTML = `<svg viewBox="${sc.viewBox}" class="block w-full h-full" aria-hidden="true">${sc.frame(total, {}, store.units())}</svg>`;
}

// Pill choices ([data-choice]) on a guide page: reads and reflects { name: value }.
export function bindChoices(root, state, onChange) {
  const show = () => root.querySelectorAll('[data-choice]').forEach((b) => b.setAttribute('aria-pressed', String(state[b.dataset.choice] === b.dataset.v)));
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-choice]');
    if (!b || state[b.dataset.choice] === b.dataset.v) return;
    state[b.dataset.choice] = b.dataset.v;
    show();
    onChange();
  });
  show();
}

export function initMeasurePage() {
  const root = document.querySelector('[data-measure-page]');
  const el = document.getElementById('rz-measure-page-strings');
  if (!root || !el) return;
  const T = JSON.parse(el.textContent);
  // A link to #curtain lands with "A curtain" chosen.
  const state = { kind: location.hash === '#curtain' ? 'curtain' : 'blind', covers: 'window', mount: 'inside', sill: 'sill', track: 'wall' };
  const steps = root.querySelector('[data-mp-steps]');
  let guides = [];

  const frameIds = () => (state.kind === 'curtain'
    ? { wall: 'measure-curtain-drop', ceiling: 'measure-curtain-drop-ceiling' }
    : {
      inside: state.covers === 'patio' ? 'measure-patio-inside-height' : 'measure-inside-height',
      outside: state.covers === 'patio' ? 'measure-patio-outside-width' : 'measure-outside-width',
    });
  const drawFrames = () => Object.entries(frameIds()).forEach(([k, id]) => drawLastFrame(root.querySelector(`[data-mount-frame="${k}"]`), id));

  function guideIds() {
    if (state.kind === 'curtain') return ['measure-curtain-width', state.track === 'ceiling' ? 'measure-curtain-drop-ceiling' : 'measure-curtain-drop'];
    const patio = state.covers === 'patio';
    const screens = state.mount === 'inside' ? ['depth', 'width', 'height'] : ['width', 'height'];
    return screens.map((screen) => guideFor({ covers: state.covers, mount: state.mount, sill: patio ? null : state.sill === 'sill', screen }));
  }

  // What shows for a blind or for a curtain (choices, tiles, the tools line, entering measurements directly). The
  // class too: a display class like flex would win over the hidden attribute.
  function showKind() {
    const curtain = state.kind === 'curtain';
    root.querySelectorAll('[data-for-kind]').forEach((n) => {
      const off = n.dataset.forKind !== state.kind;
      n.hidden = off;
      n.classList.toggle('hidden', off);
    });
    ['covers', 'mount', 'sill'].forEach((g) => {
      const n = root.querySelector(`[data-choice-group="${g}"]`);
      if (n) n.hidden = curtain || (g === 'sill' && state.covers === 'patio'); // a patio door goes to the floor
    });
    // The page's measure buttons start a curtain when a curtain is chosen; entering measurements is blinds only.
    root.querySelectorAll('[data-measure-open]:not([data-start-at])').forEach((b) => {
      if (curtain) b.setAttribute('data-kind', 'curtain'); else b.removeAttribute('data-kind');
    });
  }

  function render() {
    showKind();
    guides.forEach((g) => g.destroy());
    guides = [];
    const again = steps.childElementCount > 0; // a new choice: the new steps rise in
    const patio = state.covers === 'patio';
    const ids = guideIds();
    steps.innerHTML = ids.map((id, i) => {
      const w = T.steps[id.replace(/-/g, '_')] || {};
      const isHeight = state.kind === 'blind' && i === ids.length - 1 && !patio;
      const hint = isHeight ? `<p class="mt-3 text-sm text-content-secondary">${esc(state.sill === 'sill' ? T.sill_hint : T.no_sill_hint)}</p>` : '';
      // As in the measuring panel: the picture on the left across the rows, the words and the guide's steps on the
      // right. Phones: the words, the picture, then the steps.
      return `<article class="${again ? 'rz-screen-in ' : ''}py-10 border-t border-content-tertiary grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-0 items-start">` +
        `<div class="lg:col-start-2"><p class="text-xs font-semibold tracking-widest uppercase text-brand-600">${esc(T.step.replace('{n}', i + 1))}</p>` +
        `<h2 class="mt-1 rz-h2">${esc(w.title)}</h2><p class="mt-3 text-content-secondary leading-relaxed">${esc(w.rule)}</p>${hint}</div>` +
        `<div class="lg:col-start-1 lg:row-start-1 lg:row-span-2 w-full max-w-xl mx-auto lg:max-w-none" data-mp-player="${esc(id)}"></div>` +
        '<div class="lg:col-start-2 lg:mt-6"><ol class="flex flex-col gap-1 -mx-1 lg:-mx-3" data-mp-list></ol><p class="sr-only" aria-live="polite" data-mp-now></p></div>' +
        '</article>';
    }).join('');
    steps.querySelectorAll('article').forEach((art) => {
      const box = art.querySelector('[data-mp-player]');
      guides.push(mountGuide(box, art.querySelector('[data-mp-list]'), { id: box.dataset.mpPlayer, units: store.units(), start: 'in-view', now: art.querySelector('[data-mp-now]') }));
    });
    loadGuides(Object.values(frameIds())).then(drawFrames).catch(() => {});
  }

  bindChoices(root, state, render);
  window.addEventListener('hashchange', () => {
    if (location.hash !== '#curtain' || state.kind === 'curtain') return;
    state.kind = 'curtain';
    render();
    root.querySelectorAll('[data-choice="kind"]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === 'curtain')));
  });
  store.onChange(() => {
    guides.forEach((g) => g.setUnits(store.units()));
    drawFrames();
  });
  render();
}
