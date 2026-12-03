// The approved guide player (docs/redesign/animations/preview.template.html), as a module.
// Caption above the drawing (aria-live: "Step n of N", the step's name, its line), the drawing left clean, a numbered
// button per step, Pause / Resume and "Replay all steps". It draws the last frame first and plays once, either at
// once or when half of it is in view. With reduced motion, steps are still pictures.
// steps: 'outside' draws only the picture and Pause / Replay: the page lists the steps itself, told by onStep(i)
// which one is showing, and plays one with show(i).
import { guidesData } from './guide-loader.js';
import { fillValues } from '../rz/guides.js';

const ICON_PAUSE = '<svg viewBox="0 0 16 16" class="w-3 h-3" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1" fill="currentColor"/><rect x="9.5" y="2" width="3.5" height="12" rx="1" fill="currentColor"/></svg>';
const ICON_PLAY = '<svg viewBox="0 0 16 16" class="w-3 h-3" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor"/></svg>';
const ICON_REPLAY = '<svg viewBox="0 0 16 16" class="w-3 h-3" aria-hidden="true"><path d="M3 8a5 5 0 1 0 1.5-3.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><polyline points="3,1.5 3,5 6.5,5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const DEFAULT_STRINGS = { step: 'Step {n} of {total}', pause: 'Pause', resume: 'Resume', next: 'Next step', replay: 'Replay all steps', show: 'Show step {n}: {label}' };
// inline-flex would override the [hidden] attribute, so toggle the class too
const setHidden = (el, on) => { el.hidden = on; el.classList.toggle('hidden', on); };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// A guide whose drawing couldn't load: its box says so plainly instead of staying grey.
export function showGuideFailed(box) {
  if (!box || box.firstElementChild) return;
  const S = { failed: 'This drawing didn’t load. The steps beside it say what to do; reload the page to see it.', ...(guidesData().player || {}) };
  box.innerHTML = `<p class="rounded-md border border-content-light bg-surface-100 p-4 text-sm text-content-secondary rz-fade-in" role="status">${esc(S.failed)}</p>`;
}

export function mountPlayer(root, { id, units = 'in', start = 'now', strings = {}, steps = 'inside', onStep = null }) {
  const S = { ...DEFAULT_STRINGS, ...(guidesData().player || {}), ...strings };
  const words = guidesData().guides[id];
  const scene = window.RZScenes && window.RZScenes[id];
  if (!words || !scene) return { play() {}, stop() {}, setUnits() {}, destroy() {}, show() {} };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = words.steps.length;
  const starts = [], ends = [];
  scene.durations.reduce((acc, d) => { starts.push(acc); ends.push(acc + d); return acc + d; }, 0);
  const TOTAL = ends[N - 1];
  let u = units;

  const outside = steps === 'outside';
  const controls =
    `<button type="button" class="inline-flex items-center gap-1 h-7 px-2.5 rounded-full border border-content-light ${outside ? 'bg-surface-white ' : ''}text-xs whitespace-nowrap" data-toggle></button>` +
    `<button type="button" class="inline-flex items-center gap-1 h-7 px-2.5 rounded-full border border-content-light ${outside ? 'bg-surface-white ' : ''}text-xs whitespace-nowrap" data-replay>${ICON_REPLAY}<span>${esc(S.replay)}</span></button>`;
  root.innerHTML = outside
    ? '<div class="rounded-md border border-content-light bg-surface-100 overflow-hidden rz-fade-in">' +
      `<svg viewBox="${scene.viewBox}" class="block w-full h-auto" role="img" aria-label="${esc(words.title)}"><g data-scene></g></svg>` +
      `<div class="flex items-center justify-end gap-2 p-3">${controls}</div></div>`
    : '<div class="rounded-md border border-content/10 bg-surface-white overflow-hidden rz-fade-in">' +
      '<div class="px-4 py-3 bg-surface-100 border-b border-content/10 min-h-[5.75rem]" aria-live="polite" data-head>' +
        '<span class="block text-xs font-semibold uppercase tracking-widest text-content-secondary" data-count></span>' +
        '<span class="block mt-1 text-sm font-semibold leading-snug" data-name></span>' +
        '<p class="mt-0.5 text-sm font-normal leading-snug" data-caption></p>' +
      '</div>' +
      `<svg viewBox="${scene.viewBox}" class="block w-full h-auto" role="img" aria-label="${esc(words.title)}"><g data-scene></g></svg>` +
      '<div class="flex items-center justify-between gap-1 px-2 pt-1.5 pb-2.5">' +
        '<div class="flex gap-1" data-steps>' +
          words.steps.map((s, i) => `<button type="button" class="w-6 h-6 rounded-full border border-content-light text-xs font-medium text-content-secondary aria-[current=step]:bg-content aria-[current=step]:border-content aria-[current=step]:text-content-inverse" aria-label="${esc(S.show.replace('{n}', i + 1).replace('{label}', fillValues(s.label, words.values, u)))}">${i + 1}</button>`).join('') +
        '</div>' +
        `<div class="flex gap-1">${controls}</div>` +
      '</div>' +
    '</div>';
  const stage = root.querySelector('[data-scene]');
  const count = root.querySelector('[data-count]');
  const caption = root.querySelector('[data-caption]');
  const name = root.querySelector('[data-name]');
  const toggle = root.querySelector('[data-toggle]');
  const replay = root.querySelector('[data-replay]');
  const buttons = [...root.querySelectorAll('[data-steps] button')];
  const head = root.querySelector('[data-head]');

  // The caption box keeps the height of its longest step, so the drawing below it never jumps as the steps play
  let headWidth = 0;
  function reserveHead() {
    if (!head) return;
    headWidth = head.offsetWidth;
    const keep = [name.textContent, caption.textContent];
    head.style.minHeight = '';
    let max = 0;
    words.steps.forEach((s) => {
      name.textContent = fillValues(s.label, words.values, u);
      caption.textContent = fillValues(s.text, words.values, u);
      max = Math.max(max, head.offsetHeight);
    });
    [name.textContent, caption.textContent] = keep;
    head.style.minHeight = `${max}px`;
  }
  const headObserver = head ? new ResizeObserver(() => { if (Math.abs(head.offsetWidth - headWidth) > 1) reserveHead(); }) : null;

  let t = TOTAL, stopAt = TOTAL, playing = false, last = null, shown = -1, started = false, raf = 0, io = null;
  const stepAt = (ms) => { for (let i = 0; i < N; i++) if (ms <= ends[i]) return i; return N - 1; };
  const atBoundary = (ms) => ms === 0 || ends.includes(ms);

  function render(force) {
    stage.innerHTML = scene.frame(t, words.copy || {}, u);
    const i = stepAt(t);
    if (i !== shown || force) {
      shown = i;
      if (count) {
        count.textContent = S.step.replace('{n}', i + 1).replace('{total}', N);
        name.textContent = fillValues(words.steps[i].label, words.values, u);
        caption.textContent = fillValues(words.steps[i].text, words.values, u);
      }
      if (onStep) onStep(i);
      buttons.forEach((b, j) => (j === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    }
    const atEnd = t >= TOTAL;
    toggle.innerHTML = playing ? `${ICON_PAUSE}<span>${esc(S.pause)}</span>`
      : `${ICON_PLAY}<span>${esc(reduce || atBoundary(t) ? S.next : S.resume)}</span>`;
    // At the end the toggle steps out of sight but keeps its place, so Replay doesn't slide over
    toggle.classList.toggle('invisible', atEnd);
    toggle.toggleAttribute('aria-hidden', atEnd);
    toggle.tabIndex = atEnd ? -1 : 0;
    setHidden(replay, reduce);
  }
  function frame(now) {
    if (!playing) return;
    if (last !== null) t += now - last;
    last = now;
    if (t >= stopAt) { t = stopAt; playing = false; }
    render();
    if (playing) raf = requestAnimationFrame(frame);
  }
  function run(from, until) {
    started = true;
    if (reduce) { t = until; playing = false; render(); return; }
    t = from; stopAt = until; playing = true; last = null;
    render();
    raf = requestAnimationFrame(frame);
  }
  function stop() { playing = false; cancelAnimationFrame(raf); render(); }

  buttons.forEach((b, i) => b.addEventListener('click', () => run(starts[i], ends[i])));
  toggle.addEventListener('click', () => {
    if (playing) { stop(); return; }
    const next = Math.min(N - 1, stepAt(t) + (atBoundary(t) && t > 0 ? 1 : 0));
    run(t, ends[next]);
  });
  replay.addEventListener('click', () => run(0, TOTAL));

  render(true);
  reserveHead();
  if (headObserver) headObserver.observe(head);
  const play = () => { if (!reduce) run(0, TOTAL); };
  if (start === 'now') play();
  else {
    io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { io.disconnect(); io = null; if (!started) play(); }
    }, { threshold: 0.5 });
    io.observe(root);
  }
  return {
    play,
    stop,
    setUnits(next) { u = next; render(true); reserveHead(); },
    show(i) { if (i >= 0 && i < N) run(starts[i], ends[i]); },
    destroy() { stop(); if (io) io.disconnect(); if (headObserver) headObserver.disconnect(); root.innerHTML = ''; },
  };
}
