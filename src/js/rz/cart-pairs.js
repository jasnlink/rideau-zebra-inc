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

// What to change in the cart to add these blinds: any line already paired with the same window leaves first
// (one blind per window), then each blind, and its installation when asked, joins with the window's id.
export function planAdd(items, entries, installVariantId) {
  const ids = new Set(entries.map((e) => e.windowId));
  const remove = items.filter((i) => i.properties && ids.has(i.properties._window)).map((i) => i.key);
  const add = [];
  for (const e of entries) {
    add.push({ id: e.variantId, quantity: 1, properties: e.properties });
    if (e.install && installVariantId) add.push({ id: installVariantId, quantity: 1, properties: { _window: e.windowId } });
  }
  return { remove, add };
}

// The lines planAdd removed, as cart/add.js items, to put back as they were when the add that replaces them fails.
export function restoreItems(items, keys) {
  const gone = new Set(keys);
  return items.filter((i) => gone.has(i.key)).map((i) => ({ id: i.variant_id, quantity: i.quantity, properties: { ...(i.properties || {}) } }));
}
