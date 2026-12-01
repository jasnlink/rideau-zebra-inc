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

// A curtain's ladder. With width steps ("58"), those, as wide as they go. Without (today's curtain is one variant,
// "3.6 m wide x 304 cm height on 2 m curtain track"), its one size: every whole inch of track up to the track in its
// title, all at that variant and its price, since it is cut to the window. A size that can't be read: no ladder.
const TRACK_M = /on\s+(\d+(?:[.,]\d+)?)\s*m\b.*track/i;
const DROP_CM = /(\d+(?:[.,]\d+)?)\s*cm\s+(?:height|drop|long)/i;
const num = (s) => parseFloat(String(s).replace(',', '.'));
export function curtainLadder(variants) {
  const steps = ladderFromVariants(variants, { max: Infinity });
  if (steps.length) return steps;
  const v = variants.find((x) => TRACK_M.test(String(x.title)));
  if (!v) return [];
  const maxIn = Math.floor((num(String(v.title).match(TRACK_M)[1]) * 100) / 2.54 + 1e-9);
  return Array.from({ length: maxIn }, (_, i) => ({ width: i + 1, id: v.id, priceCents: v.price }));
}
// The one size's longest drop (its "304 cm height"), in inches; null with width steps or no size to read.
export function curtainDropMaxIn(variants) {
  if (ladderFromVariants(variants, { max: Infinity }).length) return null;
  const v = variants.find((x) => TRACK_M.test(String(x.title)) && DROP_CM.test(String(x.title)));
  return v ? num(String(v.title).match(DROP_CM)[1]) / 2.54 : null;
}
// One price for every width: the one-size curtain.
export function oneSize(ladder) {
  return ladder.length > 1 && ladder.every((s) => s.id === ladder[0].id);
}
