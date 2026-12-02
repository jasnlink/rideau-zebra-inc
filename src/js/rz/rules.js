// What the drawer works out from the readings, and the store's hard limits.
import { toInches } from './units.js';

// Outside mount, on the trim: 2 in (5 cm) past it each side, and 2 in (5 cm) more under the sill or the trim.
export const OVERLAP = { in: 2, cm: 5 };
export const DEPTH_MIN_IN = 2.75;
export const DEPTH_MIN_PREMIUM_IN = 3.5;

// A curtain on a track: the track runs 8 in (20 cm) past the trim each side; the curtain stops ½ in (1 cm) off the
// floor. The same numbers as the curtain guides (RZCurtain in docs/redesign/animations/models3d.js).
// The track goes 4 in (10 cm) above the trim when it is on the wall.
export const CURTAIN = { above: { in: 4, cm: 10 }, past: { in: 8, cm: 20 }, gap: { in: 0.5, cm: 1 } };
export const CURTAIN_DROP_MAX_IN = 120; // the store's longest curtain today (304 cm), until the owner says otherwise

const LIMITS_IN = { width: [52 / 2.54, 90], height: [52 / 2.54, 84] };
const TOLERANCE_IN = 0.02;

export function widthToMake({ mount, readings, unit, quick }) {
  if (quick) return { value: readings[0], reason: 'as-typed' };
  if (mount === 'curtain') return { value: readings[0] + 2 * CURTAIN.past[unit], reason: 'track' };
  if (mount === 'outside') return { value: readings[0] + 2 * OVERLAP[unit], reason: 'overlap' };
  return { value: Math.min(...readings), reason: 'narrowest' };
}

export function heightToMake({ covers, mount, sill, readings, unit, quick }) {
  if (quick) return { value: readings[0], reason: 'as-typed' };
  if (mount === 'curtain') return { value: readings[0] - CURTAIN.gap[unit], reason: 'off-floor' };
  if (mount === 'inside') {
    return covers === 'patio'
      ? { value: Math.min(...readings), reason: 'shortest' }
      : { value: Math.max(...readings), reason: 'longest' };
  }
  if (covers === 'patio') return { value: readings[0], reason: 'to-floor' };
  if (sill === false) return { value: readings[0] + OVERLAP[unit], reason: 'past-trim' };
  // Expert entry never asks about the sill: the same overlap, worded without claiming where it ends.
  if (sill == null) return { value: readings[0] + OVERLAP[unit], reason: 'below-trim-top' };
  return { value: readings[0] + OVERLAP[unit], reason: 'on-sill' };
}

// Expert entry, typing what was measured: one reading each way, made into a blind the way the guide would.
export function expertToMake({ covers, mount, w, h, unit }) {
  const width = widthToMake({ mount, readings: [w], unit });
  const height = heightToMake({ covers, mount, sill: null, readings: [h], unit });
  return { width: width.value, height: height.value, widthReason: width.reason, heightReason: height.reason };
}

// A curtain's width is its own product's job (its width steps); only its drop has a limit here.
export function checkSize({ width, height, unit, kind = 'blind' }) {
  const problems = [];
  const curtain = kind === 'curtain';
  const fields = curtain ? [['height', height]] : [['width', width], ['height', height]];
  for (const [field, value] of fields) {
    if (value == null) continue;
    const inches = toInches(value, unit);
    const [min, max] = curtain ? [LIMITS_IN.height[0], CURTAIN_DROP_MAX_IN] : LIMITS_IN[field];
    if (inches < min - TOLERANCE_IN) problems.push({ field, problem: 'too-small' });
    else if (inches > max + TOLERANCE_IN) problems.push({ field, problem: 'too-large' });
  }
  return problems;
}

// The depth at the top of the frame, window or patio door alike (a patio door's handle isn't asked about).
export function checkDepth({ depth, unit, minIn = DEPTH_MIN_IN }) {
  const short = [];
  if (!(toInches(depth, unit) >= minIn - TOLERANCE_IN)) short.push('depth');
  return { fits: short.length === 0, short };
}
