// Windows, the installation choice and the unit, saved on this device.
// Falls back to memory for the visit when storage refuses (private mode), and never throws.

const KEYS = { windows: 'rz-windows', install: 'rz-install', units: 'rz-units', expert: 'rz-expert' };
const KEEP_MS = 180 * 864e5;

function randomId() {
  return 'w_' + Math.random().toString(36).slice(2, 8).padEnd(6, '0');
}

function probe(storage) {
  try {
    storage.setItem('rz-probe', '1');
    storage.removeItem('rz-probe');
    return true;
  } catch (e) {
    return false;
  }
}

// Reading window.localStorage itself throws when the browser blocks site data.
function deviceStorage() {
  try { return globalThis.localStorage; } catch (e) { return null; }
}

export function createStore({ storage = deviceStorage(), now = Date.now, newId = randomId } = {}) {
  const available = !!storage && probe(storage);
  const memory = {};
  const read = (k) => {
    if (k in memory) return memory[k];
    try { return storage ? storage.getItem(k) : null; } catch (e) { return null; }
  };
  const write = (k, v) => {
    if (available) {
      try { storage.setItem(k, v); return; } catch (e) { /* fall through to memory */ }
    }
    memory[k] = v;
  };
  const listeners = new Set();
  const emit = () => listeners.forEach((fn) => fn());

  let windows = load();

  function load() {
    let parsed;
    try { parsed = JSON.parse(read(KEYS.windows) || 'null'); } catch (e) { parsed = null; }
    const list = parsed && Array.isArray(parsed.windows) ? parsed.windows : [];
    const cutoff = now() - KEEP_MS;
    return list.filter((w) => w && w.id && (w.changedAt || 0) >= cutoff);
  }
  function persist() {
    write(KEYS.windows, JSON.stringify({ v: 1, windows }));
    emit();
  }

  if (typeof globalThis.addEventListener === 'function') {
    globalThis.addEventListener('storage', (e) => {
      if (e.key === KEYS.windows || e.key === KEYS.install || e.key === KEYS.units || e.key === KEYS.expert) {
        windows = load();
        emit();
      }
    });
  }

  return {
    available,
    list: () => windows.slice(),
    get: (id) => windows.find((w) => w.id === id),
    save(partial) {
      const at = now();
      const i = partial.id ? windows.findIndex((w) => w.id === partial.id) : -1;
      const win = i >= 0 ? { ...windows[i], ...partial, changedAt: at } : { ...partial, id: partial.id || newId(), changedAt: at };
      if (i >= 0) windows[i] = win; else windows.push(win);
      persist();
      return win;
    },
    remove(id) {
      windows = windows.filter((w) => w.id !== id);
      persist();
    },
    touch(id) {
      const w = windows.find((x) => x.id === id);
      if (!w) return;
      w.usedAt = now();
      persist();
    },
    installPref: () => read(KEYS.install) === '1',
    setInstallPref(on) { write(KEYS.install, on ? '1' : '0'); emit(); },
    units: () => (read(KEYS.units) === 'in' ? 'in' : 'cm'),
    setUnits(u) { write(KEYS.units, u === 'in' ? 'in' : 'cm'); emit(); },
    // Expert entry: on once someone passes its gate here, so Measure a window opens it next time.
    expert: () => read(KEYS.expert) === '1',
    // Whether this device keeps anything past the visit (private mode or blocked site data: it doesn't).
    remembers: () => available,
    setExpert(on) { write(KEYS.expert, on ? '1' : '0'); emit(); },
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
}
