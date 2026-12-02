// A window can have a blind and a curtain: they are two saved windows (a blind's mount and sizes, a curtain's track,
// width and drop) that share the window's name. Names are unique within a kind, never across.
import { kindOf } from './fit.js';
import { displayName } from './naming.js';

const fold = (s) => String(s || '').trim().toLowerCase();
const nameKey = (w) => fold(displayName(w));

// The other named windows of the same kind (the naming screen checks a name against these).
export function othersOfKind(windows, win) {
  return windows.filter((w) => w.id !== win.id && w.room && kindOf(w) === kindOf(win));
}

// A new curtain for a blind's window: the window's name, and the trim reading when the blind was measured across
// the trim (an outside mount); an inside mount was measured inside the frame, so the curtain measures the trim.
export function curtainFrom(blind) {
  // A blind typed as its own size (expert entry's "the blind's size", or the old quick form) has no trim reading.
  const sizesOnly = blind.source === 'expert-size' || blind.source === 'quick';
  const trim = !sizesOnly && blind.mount === 'outside' && blind.readings && blind.readings.width && blind.readings.width.length ? [blind.readings.width[0]] : [];
  return { covers: blind.covers || 'window', mount: 'curtain', track: null, room: blind.room, which: blind.which || '', unit: blind.unit, sill: null, readings: { width: trim, height: [] }, source: 'guided' };
}

// Blind windows a curtain can be added to: named, and without a curtain of the same name yet.
export function curtainCandidates(windows) {
  const curtains = new Set(windows.filter((w) => kindOf(w) === 'curtain' && w.room).map(nameKey));
  return windows.filter((w) => kindOf(w) === 'blind' && w.room && !curtains.has(nameKey(w)));
}

// One key per window for counting: a blind and a curtain with the same name are the same window.
export function windowKey(w) {
  return w.room ? 'name:' + nameKey(w) : 'id:' + w.id;
}

// A new blind for a curtain's window: the window's name (inside or outside is the blind's own first question).
export function blindFrom(curtain) {
  return { covers: curtain.covers || 'window', mount: null, room: curtain.room, which: curtain.which || '', unit: curtain.unit, sill: null, readings: { width: [], height: [] }, source: 'guided' };
}

// Curtain windows a blind can be added to: named, and without a blind of the same name yet.
export function blindCandidates(windows) {
  const blinds = new Set(windows.filter((w) => kindOf(w) === 'blind' && w.room).map(nameKey));
  return windows.filter((w) => kindOf(w) === 'curtain' && w.room && !blinds.has(nameKey(w)));
}
