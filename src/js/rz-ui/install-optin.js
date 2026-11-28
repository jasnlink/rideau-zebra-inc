// The Installation row's "Have us install it": one click, remembered on the device (rz-install) and applied when a
// blind is added (the drawer's last step and the buying area start ticked). It never changes what's already in the
// cart: each blind there keeps its own installation.
export function initInstallOptin(root, store) {
  if (!root) return;
  const off = root.querySelector('[data-optin-off]');
  const on = root.querySelector('[data-optin-on-panel]');
  const show = () => {
    const yes = store.installPref();
    off.hidden = yes;
    on.hidden = !yes;
    // The buying area's installation row follows the choice for the next blind.
    const box = document.getElementById('install-check');
    if (box && box.checked !== yes) { box.checked = yes; box.dispatchEvent(new Event('change', { bubbles: true })); }
  };
  root.querySelector('[data-optin-on]').addEventListener('click', () => {
    store.setInstallPref(true);
    on.querySelector('[data-optin-undo]').focus({ preventScroll: true });
  });
  root.querySelector('[data-optin-undo]').addEventListener('click', () => {
    store.setInstallPref(false);
    root.querySelector('[data-optin-on]').focus({ preventScroll: true });
  });
  store.onChange(show);
  show();
}
