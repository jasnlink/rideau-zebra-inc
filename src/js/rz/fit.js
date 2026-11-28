// Does a saved window fit this blind?
import { toInches } from './units.js';

export function fitFor(win, ladder, rules) {
  if (win.next || win.width == null || win.height == null) return { ok: false, reason: 'unfinished' };
  if (win.mount === 'inside' && !(toInches(win.depth, win.unit) >= rules.depthMinIn - 0.02)) return { ok: false, reason: 'depth' };
  const w = toInches(win.width, win.unit);
  if (!ladder.length || Math.ceil(w - 1e-9) < ladder[0].width) return { ok: false, reason: 'too-narrow' };
  if (Math.ceil(w - 1e-9) > ladder[ladder.length - 1].width) return { ok: false, reason: 'too-wide' };
  return { ok: true };
}
