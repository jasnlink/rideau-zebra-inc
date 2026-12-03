// The item page's logic (templates/product.item.liquid): quantity, the add button's words, the chosen variant.
// No DOM here; src/js/rz-ui/item-page.js wires it to the page.

export const QTY_MAX = 10;

// A whole number from 1 to 10: anything else typed or stepped comes back inside the range.
export function clampQty(value) {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(n, QTY_MAX);
}

// "Add to cart", "Add 3 to cart", or "Sold out" when the chosen variant can't be bought.
export function addLabel(T, n, available) {
  if (!available) return T.sold_out;
  return n > 1 ? String(T.add_qty).replace('{n}', n) : T.add;
}

// The add button for a variant (null: a combination that isn't sold) at quantity n. While an add is in progress
// (busy) its pressed state belongs to the add (lib.js setBtnState): disabled is null, leave it alone.
export function buttonState(T, n, variant, busy) {
  const unavailable = !variant || !variant.available;
  const label = variant ? addLabel(T, n, variant.available) : T.unavailable_btn;
  return { label, unavailable, disabled: busy ? null : unavailable };
}

const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

// The variant whose options are exactly the chosen ones, or null when that combination isn't sold.
export function variantFor(variants, chosen) {
  return variants.find((v) => same(v.options, chosen)) || null;
}

// What picking `value` for option `index` would give, the other choices kept.
export function optionState(variants, chosen, index, value) {
  const next = chosen.slice();
  next[index] = value;
  const v = variantFor(variants, next);
  if (!v) return 'missing';
  return v.available ? 'available' : 'sold_out';
}

// The cart/add.js lines: every id at the chosen quantity.
export function cartItems(ids, quantity) {
  return ids.map((id) => ({ id: parseInt(id, 10), quantity }));
}
