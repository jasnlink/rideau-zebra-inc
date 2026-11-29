// A product's width ladder (one variant per inch step) and the price for a width.
import { DEPTH_MIN_IN, DEPTH_MIN_PREMIUM_IN } from './rules.js';

const MAX_STEP = 90; // the "91" extra-large step is beyond the store's limit and never reached

// Each step is a variant titled with its width in whole inches ("35"); any other title ("3.6 m wide x …", "Default
// Title") is not a step. Blinds stop at 90 in; curtains pass { max: Infinity } and go as wide as their steps.
export function ladderFromVariants(variants, { max = MAX_STEP } = {}) {
  return variants
    .filter((v) => /^\s*\d+\s*$/.test(String(v.title)))
    .map((v) => ({ width: parseInt(String(v.title), 10), id: v.id, priceCents: v.price }))
    .filter((s) => s.width <= max)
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

// Curtains and blinds never offer each other's windows (fitFor's rules.kind).
export function productKind(tags) {
  return tags.includes('product-type:curtains') ? 'curtain' : 'blind';
}
