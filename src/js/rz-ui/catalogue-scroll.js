// Phones and tablets on the catalogue: once the icons (or, on a collection's or room's address, the head) scroll
// under the header, html[data-rz-scrolled] hides the promo strip (input.css), and on /collections the fixed bar of
// chips appears under the header until the collections end. On a collection's or room's address the bar is already
// in place (sticky), so only the strip changes. Desktop: nothing.
import { nextScrolled, barVisible } from '../rz/catalogue.js';

const PHONE = '(max-width: 1023px)';

export function initCatalogueScroll(root) {
  const mark = root.querySelector('[data-rz-top-icons-end]');
  const header = document.getElementById('main-header');
  if (!mark || !header) return;
  const html = document.documentElement;
  const promo = header.firstElementChild;
  const bar = root.querySelector('[data-rz-bar]');
  const end = document.querySelector('[data-rz-groups-end]');
  const fixedBar = !!(bar && root.querySelector('[data-rz-top-icons]')); // /collections: the bar comes and goes
  const mq = window.matchMedia(PHONE);
  let scrolled = false;
  let promoH = promo ? promo.getBoundingClientRect().height : 0;
  let queued = false;

  function setBar(show) {
    if (!fixedBar) return;
    if (show === !bar.hidden) return;
    bar.hidden = !show;
    if (show) bar.setAttribute('data-rz-bar-in', ''); else bar.removeAttribute('data-rz-bar-in');
  }

  function update() {
    queued = false;
    if (!mq.matches) {
      scrolled = false;
      html.removeAttribute('data-rz-scrolled');
      setBar(false);
      return;
    }
    if (!scrolled && promo) promoH = promo.getBoundingClientRect().height || promoH;
    const headerBottom = header.getBoundingClientRect().bottom;
    const markBefore = mark.getBoundingClientRect().bottom;
    const was = scrolled;
    scrolled = nextScrolled(scrolled, markBefore, headerBottom, promoH);
    if (scrolled !== was) {
      if (scrolled) html.setAttribute('data-rz-scrolled', ''); else html.removeAttribute('data-rz-scrolled');
      // The promo strip leaving (or coming back) changes the header's height in the flow. Browsers with scroll
      // anchoring keep the page still on their own; where one doesn't (iOS Safari), put it back so nothing jumps.
      const moved = mark.getBoundingClientRect().bottom - markBefore;
      if (Math.abs(moved) > 1) window.scrollBy(0, moved);
    }
    if (fixedBar) {
      const barH = bar.hidden ? 86 : bar.getBoundingClientRect().height;
      const endTop = end ? end.getBoundingClientRect().top : Infinity;
      setBar(barVisible(scrolled, endTop, header.getBoundingClientRect().bottom, barH));
    }
  }

  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  if (mq.addEventListener) mq.addEventListener('change', queue);
  update();
}
