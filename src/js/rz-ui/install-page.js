// How to install (sections/rz-how-to-install.liquid): "Your mount" swaps both guides, the bracket step's words and the
// drill bits. Each guide shows as in the measuring panel: the picture, its steps beside it.
import { store } from './measure-drawer';
import { installGuides } from '../rz/guides.js';
import { mountGuide } from './guide-steps.js';
import { bindChoices } from './measure-page';

export function initInstallPage() {
  const root = document.querySelector('[data-install-page]');
  if (!root) return;
  const state = { mount: 'inside' };
  let guides = [];

  function render() {
    root.querySelectorAll('[data-for-mount]').forEach((el) => {
      const off = el.dataset.forMount !== state.mount;
      const was = el.hidden;
      el.hidden = off; el.classList.toggle('hidden', off); // flex ignores [hidden]
      if (was && !off) { el.classList.remove('rz-screen-in'); void el.offsetWidth; el.classList.add('rz-screen-in'); }
    });
    guides.forEach((g) => g.destroy());
    const again = guides.length > 0; // a new mount: the new steps rise in
    guides = installGuides(state.mount).map((id, i) => {
      const n = i + 1, list = root.querySelector(`[data-ip-list="${n}"]`);
      if (again) { list.classList.remove('rz-screen-in'); void list.offsetWidth; list.classList.add('rz-screen-in'); }
      return mountGuide(root.querySelector(`[data-ip-player="${n}"]`), list, { id, units: store.units(), start: 'in-view', now: root.querySelector(`[data-ip-now="${n}"]`) });
    });
  }

  bindChoices(root, state, render);
  store.onChange(() => guides.forEach((g) => g.setUnits(store.units())));
  root.querySelector('[data-open-cart]').addEventListener('click', () => window.RZDrawer && window.RZDrawer.open('cart-drawer'));
  render();
}
