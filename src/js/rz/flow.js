// The measuring drawer's screens for a window, and where an unfinished window picks up.

export function screensFor(win) {
  if (win && win.mount === 'curtain') return ['ready', 'track', 'width', 'height', 'name'];
  const all = ['ready', 'mount', 'depth', 'width', 'height', 'name'];
  return win && win.mount === 'outside' ? all.filter((s) => s !== 'depth') : all;
}

export function resumeAt(win) {
  if (!win.covers) return 'ready';
  if (!win.mount) return 'mount';
  if (win.mount === 'curtain' && !win.track) return 'track';
  if (win.mount === 'inside' && win.depth == null) return 'depth';
  if (win.width == null) return 'width';
  if (win.height == null) return 'height';
  if (!win.room) return 'name';
  return null;
}

export function nextAfter(win, screen) {
  const list = screensFor(win);
  const i = list.indexOf(screen);
  return i >= 0 && i < list.length - 1 ? list[i + 1] : null;
}

// "Measure Office for an outside mount": outside sizes are taken around the frame, so the inside ones can't be reused.
export function toOutside(win) {
  if (win.mount === 'curtain') return win; // a curtain hangs on a track: there is no outside mount to switch to
  const w = { ...win, mount: 'outside', width: null, height: null, depth: null, readings: { width: [], height: [] } };
  w.next = resumeAt(w);
  return w;
}

// Once anything is measured, a window's numbers belong to its unit: switching units then changes only the site's
// preference, never how the saved numbers are read.
export function unitLocked(win) {
  const r = win.readings || {};
  return win.width != null || win.height != null || win.depth != null
    || !!((r.width && r.width.length) || (r.height && r.height.length));
}

// Expert entry: a window saved through it (typing what was measured, or the blind's own size). The ungated 'quick'
// windows from before are not: they never passed the gate.
export function isExpert(win) {
  return !!win && (win.source === 'expert' || win.source === 'expert-size');
}

// Where the drawer opens. An expert window is edited in expert entry; the doors open it, or its gate the first time;
// a device that uses expert entry opens it for a new window, except on a curtain's page (expert entry is blinds only).
export function startScreen({ win = null, startAt, remembered, curtainProduct }) {
  if (isExpert(win)) return { screen: 'quick', edit: true };
  if (startAt === 'expert') return { screen: remembered ? 'quick' : 'expert-gate', edit: false };
  if (startAt) return { screen: startAt, edit: false };
  if (win) return { screen: resumeAt(win) || 'name', edit: false };
  return { screen: remembered && !curtainProduct ? 'quick' : 'ready', edit: false };
}

// What a window has left, as the cart and the bar name it. An expert window is finished in expert entry, so what it
// has left is its sizes, not a guided step.
export function stepLeft(win) {
  return isExpert(win) ? 'sizes' : resumeAt(win) || 'name';
}
