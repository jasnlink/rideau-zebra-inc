// What the drawer works out from the readings, and the store's hard limits.
import { toInches } from './units.js';

export const OVERLAP = { in: 2.5, cm: 6 };
export const DEPTH_MIN_IN = 2.75;
export const DEPTH_MIN_PREMIUM_IN = 3.5;

const LIMITS_IN = { width: [52 / 2.54, 90], height: [52 / 2.54, 84] };
const TOLERANCE_IN = 0.02;

export function widthToMake({ mount, readings, unit, quick }) {
  if (quick) return { value: readings[0], reason: 'as-typed' };
  if (mount === 'outside') return { value: readings[0] + 2 * OVERLAP[unit], reason: 'overlap' };
  return { value: Math.min(...readings), reason: 'narrowest' };
}

export function heightToMake({ covers, mount, sill, readings, unit, quick }) {
  if (quick) return { value: readings[0], reason: 'as-typed' };
  if (mount === 'inside') {
    return covers === 'patio'
      ? { value: Math.min(...readings), reason: 'shortest' }
      : { value: Math.max(...readings), reason: 'longest' };
  }
  if (covers === 'patio') return { value: readings[0], reason: 'to-floor' };
  if (sill === false) return { value: readings[0] + OVERLAP[unit], reason: 'past-trim' };
  return { value: readings[0], reason: 'measured' };
}

export function checkSize({ width, height, unit }) {
  const problems = [];
  for (const [field, value] of [['width', width], ['height', height]]) {
    if (value == null) continue;
    const inches = toInches(value, unit);
    const [min, max] = LIMITS_IN[field];
    if (inches < min - TOLERANCE_IN) problems.push({ field, problem: 'too-small' });
    else if (inches > max + TOLERANCE_IN) problems.push({ field, problem: 'too-large' });
  }
  return problems;
}

export function checkDepth({ covers, depth, handle, unit, minIn = DEPTH_MIN_IN }) {
  const short = [];
  if (!(toInches(depth, unit) >= minIn - TOLERANCE_IN)) short.push('depth');
  if (covers === 'patio' && !(toInches(handle, unit) >= DEPTH_MIN_IN - TOLERANCE_IN)) short.push('handle');
  return { fits: short.length === 0, short };
}
