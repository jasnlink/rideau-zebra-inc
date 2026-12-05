// Desktop's Catalog menu (snippets/rz-shop-menu.liquid): the header's Catalog button opens it under the header; Escape,
// a click outside it or a pick closes it. window.RZShopMenu.close() lets the catalogue close it when it picks in place.
export function initShopMenu() {
  const menu = document.querySelector('[data-rz-shop-menu]');
  const toggle = document.querySelector('[data-rz-shop-menu-toggle]');
  if (!menu || !toggle) return;

  // Opening drops it in (input.css); closing lifts it away for 160ms, then hides it. Reduced motion hides it at once.
  const EXIT_MS = 160;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  let exitTimer = null;
  const isOpen = () => !menu.hidden && !menu.hasAttribute('data-closing');
  const close = (refocus) => {
    if (!isOpen()) return;
    toggle.setAttribute('aria-expanded', 'false');
    if (refocus) toggle.focus();
    if (still.matches) { menu.hidden = true; return; }
    menu.setAttribute('data-closing', '');
    exitTimer = setTimeout(() => {
      exitTimer = null;
      menu.hidden = true;
      menu.removeAttribute('data-closing');
    }, EXIT_MS);
  };
  const open = () => {
    if (exitTimer) { clearTimeout(exitTimer); exitTimer = null; }
    menu.removeAttribute('data-closing');
    menu.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
  };

  toggle.addEventListener('click', () => { if (isOpen()) close(false); else open(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) close(true); });
  document.addEventListener('click', (e) => {
    if (!isOpen() || toggle.contains(e.target)) return;
    if (!menu.contains(e.target) || e.target.closest('a')) close(false);
  });
  // Too narrow for the band: the menu drawer takes over
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => { if (!e.matches) close(false); });
  window.RZShopMenu = { close: () => close(false) };
}
