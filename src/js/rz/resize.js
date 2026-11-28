// New sizes for a window whose blind is in the cart: keep the line, swap its width step, or refuse.
import { priceFor } from './ladder.js';
import { toInches } from './units.js';

export function resizePlan(oldItem, win, ladder) {
  const w = toInches(win.width, win.unit);
  const step = Math.ceil(w - 1e-9);
  if (!ladder.length || step < ladder[0].width) return { action: 'refuse', reason: 'too-narrow' };
  if (step > ladder[ladder.length - 1].width) return { action: 'refuse', reason: 'too-wide' };
  const s = priceFor(ladder, w);
  return s.id === oldItem.variant_id
    ? { action: 'keep', variantId: s.id, priceCents: s.priceCents }
    : { action: 'swap', variantId: s.id, priceCents: s.priceCents };
}
