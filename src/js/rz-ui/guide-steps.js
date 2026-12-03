// A guide's steps beside its picture, as the measuring panel shows them: done ticked, the current one with its line,
// the rest to come. A step's row plays that step. Used by the panel and by the measuring and install pages, so what
// someone reads ahead on a page is what they then see while measuring.
import { stepRows, stepAnnouncement, stepRowLook } from '../rz/guides.js';
import { guidesData, loadGuides } from './guide-loader.js';
import { mountPlayer, showGuideFailed } from './guide-player.js';

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ICON_TICK = '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5" aria-hidden="true"><path fill="currentColor" d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>';

// The rows are drawn once per guide and unit, and only their look changes as it plays, so a row that has focus keeps
// it; one hidden line (`now`) says the current step to a screen reader. onShow(i) runs when a row is pressed.
export function drawStepList(list, { id, unit, current, onShow, now }) {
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
    list.querySelectorAll('[data-show-step]').forEach((b) => b.addEventListener('click', () => { if (list._onShow) list._onShow(+b.getAttribute('data-show-step')); }));
  }
  list._onShow = onShow;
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
  if (now) now.textContent = stepAnnouncement(rows);
}

// Only the current step shows its line, and lines differ in length: the list keeps the height of its tallest
// moment, so what sits under it never moves while the guide plays. Measured with each step current in turn (its line
// shown, its name in the current weight), again whenever the list's width changes.
const observers = new WeakMap();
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
  const old = observers.get(list);
  if (old) old.disconnect();
  if (typeof ResizeObserver !== 'function') return;
  let width = list.getBoundingClientRect().width;
  const ro = new ResizeObserver(() => {
    if (!list.isConnected) { ro.disconnect(); observers.delete(list); return; }
    const w = list.getBoundingClientRect().width;
    if (Math.abs(w - width) > 1) { width = w; measure(); }
  });
  ro.observe(list);
  observers.set(list, ro);
}

// A page's guide: the picture in `box`, its steps in `list` (an <ol>), the screen reader's line in `now`. Plays when
// half of it is in view (or at once). Returns { setUnits, destroy }.
export function mountGuide(box, list, { id, units = 'in', start = 'in-view', now = null }) {
  let unit = units, player = null, gone = false, shown = 0;
  const draw = (i) => { shown = i; drawStepList(list, { id, unit, current: i, now, onShow: (j) => player && player.show(j) }); };
  // The steps are there at once, at their full height, before the drawing's script arrives; the player starts on its
  // last frame, so the list does too.
  const words = guidesData().guides[id];
  if (words) draw(words.steps.length - 1);
  loadGuides([id]).then(() => {
    if (gone || !box.isConnected) return;
    player = mountPlayer(box, { id, units: unit, start, steps: 'outside', onStep: draw });
  }).catch(() => showGuideFailed(box));
  return {
    setUnits(u) { unit = u; if (player) player.setUnits(u); else draw(shown); },
    destroy() { gone = true; if (player) player.destroy(); player = null; const ro = observers.get(list); if (ro) ro.disconnect(); },
  };
}
