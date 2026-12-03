// The one way a button says it is working: off, marked busy, its icon turned into a spinning ring.
export const ICON_SPIN = '<svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0 rz-spin" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".25"/><path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';
// A button whose action is running: off, marked busy, its icon turned into the ring (and back when it ends).
// corner: for a tile whose layout must not move (a donation amount), the ring sits in its top right corner instead.
export function busy(btn, on, { corner = false } = {}) {
  if (!btn) return;
  btn.disabled = on;
  if (on) {
    btn.setAttribute('aria-busy', 'true');
    if (btn.dataset.busyIcon != null) return;
    if (corner) {
      btn.dataset.busyIcon = '';
      btn.classList.add('relative');
      btn.insertAdjacentHTML('beforeend', `<span class="absolute top-1.5 right-1.5" data-busy-corner>${ICON_SPIN}</span>`);
      return;
    }
    const icon = btn.querySelector('svg');
    btn.dataset.busyIcon = icon ? icon.outerHTML : '';
    if (icon) icon.outerHTML = ICON_SPIN; else btn.insertAdjacentHTML('afterbegin', ICON_SPIN);
  } else {
    btn.removeAttribute('aria-busy');
    if (btn.dataset.busyIcon == null) return;
    const cornerRing = btn.querySelector('[data-busy-corner]');
    if (cornerRing) cornerRing.remove();
    else {
      const spin = btn.querySelector('.rz-spin');
      if (spin) { if (btn.dataset.busyIcon) spin.outerHTML = btn.dataset.busyIcon; else spin.remove(); }
    }
    delete btn.dataset.busyIcon;
  }
}
