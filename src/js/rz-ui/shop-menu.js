// Desktop's Catalog menu (snippets/rz-shop-menu.liquid): the header's Catalog button opens it under the header; Escape,
// a click outside it or a pick closes it. window.RZShopMenu.close() lets the catalogue close it when it picks in place.
export function initShopMenu() {
  const menu = document.querySelector('[data-rz-shop-menu]');
  const toggle = document.querySelector('[data-rz-shop-menu-toggle]');
  if (!menu || !toggle) return;

  const isOpen = () => !menu.hidden;
  const close = (refocus) => {
    if (!isOpen()) return;
    menu.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    if (refocus) toggle.focus();
  };
  const open = () => {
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
