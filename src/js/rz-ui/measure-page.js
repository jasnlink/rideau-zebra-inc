// How to measure (sections/rz-how-to-measure.liquid): one block per measuring step, each with its guide and its rule
// in words. "What are you covering", "Mount" and "At the bottom" swap every block, with the drawer's guide table.
import { store } from './measure-drawer';
import { guideFor, curtainGuides, fillValues } from '../rz/guides.js';
import { loadGuides, guidesData } from './guide-loader.js';
import { mountPlayer, showGuideFailed } from './guide-player.js';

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
  const state = { covers: 'window', mount: 'inside', sill: 'sill' };
  const steps = root.querySelector('[data-mp-steps]');
  let players = [];

  const frameIds = () => ({
    inside: state.covers === 'patio' ? 'measure-patio-inside-height' : 'measure-inside-height',
    outside: state.covers === 'patio' ? 'measure-patio-outside-width' : 'measure-outside-width',
  });

  function render() {
    const patio = state.covers === 'patio';
    const sillGroup = root.querySelector('[data-choice-group="sill"]');
    if (sillGroup) sillGroup.hidden = patio; // a patio door goes to the floor
    players.forEach((p) => p.destroy());
    players = [];
    const again = steps.childElementCount > 0; // a new choice: the new steps rise in
    const screens = state.mount === 'inside' ? ['depth', 'width', 'height'] : ['width', 'height'];
    const ids = screens.map((screen) => guideFor({ covers: state.covers, mount: state.mount, sill: patio ? null : state.sill === 'sill', screen }));
    steps.innerHTML = ids.map((id, i) => {
      const w = T.steps[id.replace(/-/g, '_')] || {};
      const isHeight = screens[i] === 'height' && !patio;
      const hint = isHeight ? `<p class="mt-3 text-sm text-content-secondary">${esc(state.sill === 'sill' ? T.sill_hint : T.no_sill_hint)}</p>` : '';
      return `<article class="${again ? 'rz-screen-in ' : ''}py-10 border-t border-content-tertiary grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 items-start">` +
        `<div class="lg:order-2"><p class="text-xs font-semibold tracking-widest uppercase text-brand-600">${esc(T.step.replace('{n}', i + 1))}</p>` +
        `<h2 class="mt-1 rz-h2">${esc(w.title)}</h2><p class="mt-3 text-content-secondary leading-relaxed">${esc(w.rule)}</p>${hint}</div>` +
        `<div class="lg:order-1 max-w-xl" data-mp-player="${esc(id)}"></div></article>`;
    }).join('');
    const frames = frameIds();
    loadGuides([...ids, frames.inside, frames.outside]).then(() => {
      steps.querySelectorAll('[data-mp-player]').forEach((box) => {
        players.push(mountPlayer(box, { id: box.dataset.mpPlayer, units: store.units(), start: 'in-view' }));
      });
      Object.entries(frames).forEach(([k, id]) => drawLastFrame(root.querySelector(`[data-mount-frame="${k}"]`), id));
    }).catch(() => steps.querySelectorAll('[data-mp-player]').forEach(showGuideFailed));
  }

  // A curtain on a track: its three guides, their steps in the chosen unit, each playing when it comes into view.
  const curtain = root.querySelector('[data-curtain-guides]');
  const curtainPlayers = [];
  function curtainSteps() {
    if (!curtain) return;
    curtainGuides().forEach((id) => {
      const words = guidesData().guides[id];
      const list = curtain.querySelector(`[data-cg-steps="${id}"]`);
      if (list && words) list.innerHTML = words.steps.map((s, k) => `<li class="flex gap-2"><span class="w-5 h-5 shrink-0 rounded-full border border-content-light text-xs flex items-center justify-center">${k + 1}</span><span>${esc(fillValues(s.label, words.values, store.units()))}</span></li>`).join('');
    });
  }
  if (curtain) {
    curtainSteps();
    loadGuides(curtainGuides()).then(() => {
      curtainGuides().forEach((id) => {
        const box = curtain.querySelector(`[data-cg-player="${id}"]`);
        if (box) curtainPlayers.push(mountPlayer(box, { id, units: store.units(), start: 'in-view' }));
      });
    }).catch(() => curtain.querySelectorAll('[data-cg-player]').forEach(showGuideFailed));
  }

  bindChoices(root, state, render);
  store.onChange(() => {
    players.forEach((p) => p.setUnits(store.units()));
    curtainPlayers.forEach((p) => p.setUnits(store.units()));
    curtainSteps();
    const frames = frameIds();
    Object.entries(frames).forEach(([k, id]) => drawLastFrame(root.querySelector(`[data-mount-frame="${k}"]`), id));
  });
  render();
}
