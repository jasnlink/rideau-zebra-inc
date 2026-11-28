// Every cm / in switch on the page (snippets/rz-unit-switch.liquid): one remembered choice, shared with the drawer.
import { store, setUnits } from './measure-drawer';

function show() {
  const u = store.units();
  document.querySelectorAll('[data-set-units]').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-set-units') === u)));
}

export function initUnitSwitches() {
  show();
  store.onChange(show);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-set-units]');
    if (b) setUnits(b.getAttribute('data-set-units'));
  });
}
