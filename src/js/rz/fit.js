// Does a saved window fit this blind or curtain?
import { toInches } from './units.js';
import { CURTAIN_DROP_MAX_IN } from './rules.js';

export const kindOf = (win) => (win && win.mount === 'curtain' ? 'curtain' : 'blind');

export function fitFor(win, ladder, rules) {
  const kind = (rules && rules.kind) || 'blind';
  if (kindOf(win) !== kind) return { ok: false, reason: 'kind' };
  if (win.next || win.width == null || win.height == null) return { ok: false, reason: 'unfinished' };
  if (kind === 'curtain') {
    if (!ladder.length) return { ok: false, reason: 'not-online' };
    if (toInches(win.height, win.unit) > ((rules && rules.dropMaxIn) || CURTAIN_DROP_MAX_IN) + 0.02) return { ok: false, reason: 'too-long' };
  }
  if (win.mount === 'inside' && !(toInches(win.depth, win.unit) >= rules.depthMinIn - 0.02)) return { ok: false, reason: 'depth' };
  const w = toInches(win.width, win.unit);
  if (!ladder.length || Math.ceil(w - 1e-9) < ladder[0].width) return { ok: false, reason: 'too-narrow' };
  if (Math.ceil(w - 1e-9) > ladder[ladder.length - 1].width) return { ok: false, reason: 'too-wide' };
  return { ok: true };
}
