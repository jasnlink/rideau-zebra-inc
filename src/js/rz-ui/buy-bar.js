// The product page's buy bar (snippets/rz-buy-bar.liquid): shown once the main button has scrolled above the screen,
// kept to the end of the page. Its words come from the windows module's state ("rz:buy-state") through buyView, so the
// bar and the main button always say the same thing. "Add" presses the main button: adding, Orbis, errors and the
// cart drawer stay in one place, and a second tap while adding does nothing (RZYourWindows.ready()).
import { buyView, barShows, wordsFor } from '../rz/buy-bar.js';
import { productKind } from '../rz/ladder.js';
import { formatMoney } from '../lib';

const RULER = '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 15.5 15.5 3l5.5 5.5L8.5 21zM7 11.5l1.8 1.8M10 8.5l1.8 1.8M13 5.5l1.8 1.8"/></svg>';
const CART = '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 4h2.2l2.2 10.5h10.4L20 7.5H6.6M9 19.5a1 1 0 1 0 0 .01M17 19.5a1 1 0 1 0 0 .01"/></svg>';

function readJSON(id) {
  const el = document.getElementById(id);
  try { return el ? JSON.parse(el.textContent) : null; } catch (e) { return null; }
}

export function initBuyBar() {
  const bars = Array.from(document.querySelectorAll('[data-buy-bar]'));
  const anchor = document.querySelector('[data-overlay-listen]');
  if (!bars.length || !anchor) return;
  const mainBtn = anchor.querySelector('button');
  const bottom = bars.find((b) => b.getAttribute('data-buy-bar') === 'bottom');
  const html = document.documentElement;
  const B = readJSON('rz-buy-bar-strings') || {};
  const P = readJSON('rz-product-ladder');
  const T = Object.assign({}, wordsFor(readJSON('rz-your-windows-strings') || {}, productKind((P && P.tags) || [])), { reassure: B.reassure, simple_added: B.simple_added, simple_failed: B.simple_failed, add_to_cart: mainBtn ? (mainBtn.querySelector('[data-add-state="default"]') || mainBtn).textContent.trim() : '' });
  let view = null;

  // ── Visibility: whenever the main button is out of view, below the screen or scrolled past
  let shown = false;
  function setShown(on) {
    if (on === shown) return;
    shown = on;
    bars.forEach((b) => { b.hidden = !on; });
    if (on) html.setAttribute('data-rz-buy-bar', ''); else html.removeAttribute('data-rz-buy-bar');
    if (!on) closeTrays(false);
  }
  // Re-checked on every (throttled) scroll, resize, load and back-navigation: an observer alone misses a jump that
  // steps over the button (a restored scroll position, a long smooth scroll to the reviews).
  const header = document.getElementById('main-header');
  let queued = false;
  const check = () => {
    queued = false;
    const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
    setShown(barShows(anchor.getBoundingClientRect(), headerBottom, window.innerHeight));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(check); } };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  window.addEventListener('load', queue);
  window.addEventListener('pageshow', queue);
  check();
  // The page keeps room for the phone bar at its end (input.css reads --rz-buy-bar-h)
  if (bottom && 'ResizeObserver' in window) {
    new ResizeObserver(() => html.style.setProperty('--rz-buy-bar-h', bottom.getBoundingClientRect().height + 'px')).observe(bottom);
  }

  // ── Words: from the windows module's state
  function render(s) {
    // The main button's words can change (an item page's quantity: "Add 3 to cart"); the bar says the same
    if (mainBtn) T.add_to_cart = (mainBtn.querySelector('[data-add-state="default"]') || mainBtn).textContent.trim();
    view = buyView(s, T, formatMoney);
    const busy = view.state === 'adding';
    bars.forEach((bar) => {
      const set = (sel, text) => bar.querySelectorAll(sel).forEach((el) => { el.textContent = text; });
      set('[data-bb-price]', view.price);
      bar.querySelectorAll('[data-bb-sub]').forEach((el) => { el.textContent = view.sub || ''; el.title = view.sub || ''; el.dataset.tone = view.tone; });
      bar.querySelectorAll('[data-bb-price-short]').forEach((el) => { el.textContent = view.priceShort; el.hidden = !view.priceShort; });
      bar.querySelectorAll('[data-bb-line]').forEach((el) => {
        el.dataset.tone = view.tone;
        const lead = el.querySelector('[data-bb-lead]'), rest = el.querySelector('[data-bb-rest]');
        if (lead) lead.textContent = view.lead == null ? el.dataset.name : view.lead;
        if (rest) rest.textContent = view.rest || '';
      });
      set('[data-bb-label]', view.label);
      set('[data-bb-short]', view.short);
      bar.querySelectorAll('[data-bb-icon]').forEach((el) => { el.innerHTML = view.action === 'add' || view.state === 'adding' ? CART : RULER; el.hidden = busy; });
      bar.querySelectorAll('[data-bb-spinner]').forEach((el) => { el.hidden = !busy; });
      bar.querySelectorAll('[data-bb-action]').forEach((el) => {
        el.setAttribute('aria-busy', busy ? 'true' : 'false');
        // Item pages: sold out or not sold in this combination, like the main button (src/js/rz-ui/item-page.js)
        el.disabled = !!mainBtn && mainBtn.dataset.itemUnavailable === 'true';
      });
    });
  }
  const fromCents = Number(bars[0].getAttribute('data-from-cents')) || 0;
  document.addEventListener('rz:buy-state', (e) => {
    const d = e.detail || {};
    render(d.windows === false ? { n: 0, totalCents: 0, names: [], partial: null, fromCents, ...d } : d);
  });
  if (window.RZYourWindows && window.RZYourWindows.state) render(window.RZYourWindows.state());

  // ── The button: the next step
  bars.forEach((bar) => bar.querySelectorAll('[data-bb-action]').forEach((btn) => btn.addEventListener('click', () => {
    const yw = window.RZYourWindows;
    const action = view ? view.action : (yw ? 'measure' : 'add');
    if (action === 'none') return;
    if ((action === 'measure' || action === 'continue') && yw) { yw.measureNext(); return; }
    if (mainBtn) mainBtn.click();
  })));

  // ── "+N": every color in a panel; Escape (first), a tap outside, the close button or a pick close it
  let openTray = null;
  function closeTrays(refocus) {
    if (!openTray) return;
    const { tray, more } = openTray;
    tray.hidden = true;
    more.setAttribute('aria-expanded', 'false');
    openTray = null;
    if (refocus) more.focus();
  }
  bars.forEach((bar) => {
    const more = bar.querySelector('[data-bb-more]');
    const tray = bar.querySelector('[data-bb-tray]');
    if (!more || !tray) return;
    more.addEventListener('click', (e) => {
      e.stopPropagation();
      if (openTray && openTray.tray === tray) { closeTrays(true); return; }
      closeTrays(false);
      tray.hidden = false;
      more.setAttribute('aria-expanded', 'true');
      openTray = { tray, more };
      const cur = tray.querySelector('[aria-current="true"]') || tray.querySelector('a');
      if (cur) cur.focus();
    });
    bar.querySelectorAll('[data-bb-tray-close]').forEach((b) => b.addEventListener('click', () => closeTrays(true)));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && openTray) { e.stopPropagation(); closeTrays(true); }
  }, true);
  document.addEventListener('click', (e) => {
    if (!openTray) return;
    if (openTray.tray.contains(e.target) || openTray.more.contains(e.target)) return;
    closeTrays(false);
  });
}
