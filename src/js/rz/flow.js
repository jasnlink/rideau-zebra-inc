// The measuring drawer's screens for a window, and where an unfinished window picks up.

export function screensFor(win) {
  const all = ['ready', 'mount', 'depth', 'width', 'height', 'name'];
  return win && win.mount === 'outside' ? all.filter((s) => s !== 'depth') : all;
}

export function resumeAt(win) {
  if (!win.covers) return 'ready';
  if (!win.mount) return 'mount';
  if (win.mount === 'inside' && (win.depth == null || (win.covers === 'patio' && win.handle == null))) return 'depth';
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
