// Product cards (home grid, carousels, collections) priced for the shopper's window: "$189.00 CAD for your Living room",
// using the most recently used window that blind fits. Without one, the card keeps its "From …" price.
import { store } from './measure-drawer';
import { bestWindowFor } from '../rz/cart-model.js';
import { priceFor, productRules } from '../rz/ladder.js';
import { displayName } from '../rz/naming.js';
import { toInches } from '../rz/units.js';
import { formatMoney } from '../lib';

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function strings() {
  const el = document.getElementById('rz-cart-windows-strings');
  return el ? JSON.parse(el.textContent) : null;
}

export function priceCards(root = document) {
  const T = strings();
  if (!T) return;
  const windows = store.list().filter((w) => w.room);
  root.querySelectorAll('[data-rz-card-price]').forEach((el) => {
    if (el.dataset.rzFrom == null) el.dataset.rzFrom = el.innerHTML;
    let win = null, step = null;
    if (windows.length) {
      try {
        const ladder = JSON.parse(el.dataset.rzLadder).map(([width, priceCents]) => ({ width, priceCents }));
        win = bestWindowFor(windows, ladder, productRules((el.dataset.rzTags || '').split(',')));
        step = win && priceFor(ladder, toInches(win.width, win.unit));
      } catch (e) { win = null; }
    }
    el.innerHTML = win && step
      ? `<span class="font-light text-xl">${esc(formatMoney(step.priceCents, { full: true }))}</span> <span class="text-sm text-content-secondary">${esc(T.card_for.replace('{name}', displayName(win)))}</span>`
      : el.dataset.rzFrom;
  });
}

export function initCardPrices() {
  priceCards();
  store.onChange(() => priceCards());
}
