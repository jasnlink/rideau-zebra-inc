// A product's width ladder (one variant per inch step) and the price for a width.
import { DEPTH_MIN_IN, DEPTH_MIN_PREMIUM_IN } from './rules.js';

const MAX_STEP = 90; // the "91" extra-large step is beyond the store's limit and never reached

export function ladderFromVariants(variants) {
  return variants
    .map((v) => ({ width: parseInt(String(v.title), 10), id: v.id, priceCents: v.price }))
    .filter((s) => Number.isFinite(s.width) && s.width <= MAX_STEP)
    .sort((a, b) => a.width - b.width);
}

export function priceFor(ladder, widthIn) {
  if (!ladder.length) return null;
  const step = Math.ceil(widthIn - 1e-9);
  if (step < ladder[0].width) return null;
  return ladder.find((s) => s.width >= step) || null;
}

export function productRules(tags) {
  return { depthMinIn: tags.includes('tier:premium') ? DEPTH_MIN_PREMIUM_IN : DEPTH_MIN_IN };
}
