// Which cart lines belong to which saved window: the blind and its installation carry the window's id in `_window`.

const INSTALL_HANDLE = 'professional-window-blind-installation-service';

export function isInstall(item) {
  return item.handle === INSTALL_HANDLE;
}

export function pairLines(windows, items) {
  const ids = new Set(windows.map((w) => w.id));
  const pairs = new Map();
  for (const item of items) {
    const id = item.properties && item.properties._window;
    if (!id || !ids.has(id)) continue;
    const pair = pairs.get(id) || {};
    if (isInstall(item)) pair.install = item; else pair.blind = item;
    pairs.set(id, pair);
  }
  return pairs;
}
