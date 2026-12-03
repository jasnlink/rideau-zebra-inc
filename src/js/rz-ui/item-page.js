// The item page (templates/product.item.liquid): option pills pick the variant, the quantity stepper keeps 1 to 10,
// and the add button, the price and Orbis follow both. Adding itself stays in lib.js (handleAddCart reads
// data-add-cart and data-add-cart-quantity from the button).
import { clampQty, variantFor, optionState, buttonState } from '../rz/item.js';
import { formatMoney, updateCharityDonationAmounts } from '../lib';

function readJSON(id) {
  const el = document.getElementById(id);
  try { return el ? JSON.parse(el.textContent) : null; } catch (e) { return null; }
}

export function initItemPage() {
  const qtyBox = document.querySelector('[data-item-qty]');
  if (!qtyBox) return;
  const T = readJSON('rz-item-strings') || {};
  const input = qtyBox.querySelector('[data-item-qty-input]');
  const less = qtyBox.querySelector('[data-item-less]');
  const more = qtyBox.querySelector('[data-item-more]');
  const btn = document.querySelector('[data-overlay-listen] [data-add-cart-quantity]');
  const priceEl = document.querySelector('[data-product-display-price]');
  const status = document.querySelector('[data-item-status]');
  const variants = readJSON('rz-item-variants');
  const fieldsets = Array.from(document.querySelectorAll('[data-item-option]'));

  // The chosen value per option, from the pills the page rendered as pressed
  const chosen = fieldsets.map((fs) => {
    const on = fs.querySelector('[data-item-value][aria-pressed="true"]') || fs.querySelector('[data-item-value]');
    return on ? on.getAttribute('data-item-value') : null;
  });
  // A product without pills has one variant (the template lists it alone)
  let variant = !variants ? null : fieldsets.length ? variantFor(variants, chosen) : variants[0] || null;
  let qty = 1;

  function paintPills() {
    if (!variants) return;
    fieldsets.forEach((fs, i) => {
      fs.querySelectorAll('[data-item-value]').forEach((pill) => {
        const value = pill.getAttribute('data-item-value');
        const state = optionState(variants, chosen, i, value);
        pill.setAttribute('aria-pressed', chosen[i] === value ? 'true' : 'false');
        pill.dataset.state = state;
        if (state === 'missing') {
          pill.setAttribute('aria-disabled', 'true');
          pill.title = T.unavailable || '';
        } else {
          pill.removeAttribute('aria-disabled');
          pill.removeAttribute('title');
        }
      });
    });
  }

  // An add in progress (lib.js setBtnState) owns the button's pressed state until it settles
  const busy = () => !!btn && ['rz-btn-loading', 'rz-btn-success', 'rz-btn-error'].some((c) => btn.classList.contains(c));

  function paint() {
    const adding = busy();
    if (input) input.value = String(qty);
    if (less) less.disabled = qty <= 1;
    if (more) more.disabled = qty >= 10;
    if (btn) {
      // A combination that isn't sold carries no id: nothing stale can reach the cart (handleAddCart needs one)
      btn.setAttribute('data-add-cart', variant ? String(variant.id) : '');
      btn.setAttribute('data-add-cart-selected-product-variant-id', variant ? String(variant.id) : '');
      btn.setAttribute('data-add-cart-quantity', String(qty));
      const s = buttonState(T, qty, variant, adding);
      btn.querySelectorAll('[data-add-state="default"], [data-add-state="loading"]').forEach((el) => { el.textContent = s.label; });
      // setBtnState (lib.js) puts disabled back from this when an add settles; the buy bar reads it too
      btn.dataset.itemUnavailable = String(s.unavailable);
      if (s.disabled !== null) btn.disabled = s.disabled;
      // Says why the button is off when the picked options aren't sold together (empty hides it)
      if (status) status.textContent = s.note;
    }
    if (variant && priceEl) {
      priceEl.setAttribute('data-product-display-price-cents', String(variant.price));
      priceEl.textContent = formatMoney(variant.price, { full: true });
    }
    if (variant) updateCharityDonationAmounts(variant.price * qty);
    paintPills();
    // The buy bar (src/js/rz-ui/buy-bar.js) re-reads the button's words and shows this variant's price.
    // Not while an add is in progress: the bar is showing "Adding…" / "Added" from lib.js.
    if (!adding) document.dispatchEvent(new CustomEvent('rz:buy-state', { detail: Object.assign({ windows: false, phase: 'idle' }, variant ? { fromCents: variant.price } : {}) }));
  }

  function setQty(value) { qty = clampQty(value); paint(); }
  if (less) less.addEventListener('click', () => setQty(qty - 1));
  if (more) more.addEventListener('click', () => setQty(qty + 1));
  if (input) {
    input.addEventListener('change', () => setQty(input.value));
    // Enter in the field picks the number; it never submits the form
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); setQty(input.value); } });
  }

  fieldsets.forEach((fs, i) => fs.addEventListener('click', (e) => {
    const pill = e.target.closest('[data-item-value]');
    if (!pill || !fs.contains(pill)) return;
    chosen[i] = pill.getAttribute('data-item-value');
    variant = variantFor(variants, chosen);
    if (variant) {
      const url = new URL(window.location.href);
      url.searchParams.set('variant', String(variant.id));
      history.replaceState(history.state, '', url);
    }
    paint();
  }));

  paint();
}
