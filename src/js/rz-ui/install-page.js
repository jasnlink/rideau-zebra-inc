// How to install (sections/rz-how-to-install.liquid): "Your mount" swaps both guides, their step names, the bracket
// step's words and the drill bits.
import { store } from './measure-drawer';
import { installGuides, fillValues } from '../rz/guides.js';
import { loadGuides, guidesData } from './guide-loader.js';
import { mountPlayer, showGuideFailed } from './guide-player.js';
import { bindChoices } from './measure-page';

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function initInstallPage() {
  const root = document.querySelector('[data-install-page]');
  if (!root) return;
  const state = { mount: 'inside' };
  let players = [];

  function steps() {
    const ids = installGuides(state.mount);
    ids.forEach((id, i) => {
      const words = guidesData().guides[id];
      const list = root.querySelector(`[data-ip-steps="${i + 1}"]`);
      if (list && words) list.innerHTML = words.steps.map((s, k) => `<li class="flex gap-2"><span class="w-5 h-5 shrink-0 rounded-full border border-content-light text-xs flex items-center justify-center">${k + 1}</span><span>${esc(fillValues(s.label, words.values, store.units()))}</span></li>`).join('');
    });
  }

  function render() {
    root.querySelectorAll('[data-for-mount]').forEach((el) => {
      const off = el.dataset.forMount !== state.mount;
      const was = el.hidden;
      el.hidden = off; el.classList.toggle('hidden', off); // flex ignores [hidden]
      if (was && !off) { el.classList.remove('rz-screen-in'); void el.offsetWidth; el.classList.add('rz-screen-in'); }
    });
    players.forEach((p) => p.destroy());
    players = [];
    const ids = installGuides(state.mount);
    steps();
    loadGuides(ids).then(() => {
      ids.forEach((id, i) => players.push(mountPlayer(root.querySelector(`[data-ip-player="${i + 1}"]`), { id, units: store.units(), start: 'in-view' })));
    }).catch(() => root.querySelectorAll('[data-ip-player]').forEach(showGuideFailed));
  }

  bindChoices(root, state, render);
  store.onChange(() => { players.forEach((p) => p.setUnits(store.units())); steps(); });
  root.querySelector('[data-open-cart]').addEventListener('click', () => window.RZDrawer && window.RZDrawer.open('cart-drawer'));
  render();
}
