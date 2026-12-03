// Which animated guide plays on which measuring screen (the spec's guide table).

export function guideFor({ covers, mount, sill, track, screen }) {
  if (mount === 'curtain') {
    if (screen === 'width') return 'measure-curtain-width';
    if (screen === 'height') return track === 'ceiling' ? 'measure-curtain-drop-ceiling' : 'measure-curtain-drop';
    return null;
  }
  const patio = covers === 'patio';
  if (screen === 'depth') {
    if (mount !== 'inside') return null;
    return patio ? 'measure-patio-inside-depth' : 'measure-inside-depth';
  }
  const base = `measure-${patio ? 'patio-' : ''}${mount}-${screen}`;
  return screen === 'height' && !patio && sill === false ? `${base}-no-sill` : base;
}

export function installGuides(mount) {
  return mount === 'outside' ? ['install-outside', 'install-clip-in-outside'] : ['install-brackets', 'install-clip-in'];
}

// A curtain on a track (the How to measure page's curtain section): the track's width, then the drop from a track on
// the wall or on the ceiling.
export function curtainGuides() {
  return ['measure-curtain-width', 'measure-curtain-drop', 'measure-curtain-drop-ceiling'];
}

// A guide's caption with its example values ({top}, {depth}…) in the chosen unit.
export function fillValues(text, values, units) {
  return text.replace(/\{(\w+)\}/g, (m, k) => (values && values[k] ? values[k][units] : m));
}

// The guide's steps as a list beside its picture: the ones played are done, the current one shows its line.
export function stepRows(steps, values, unit, current) {
  return steps.map((s, i) => ({
    n: i + 1,
    name: fillValues(s.label, values, unit),
    line: i === current ? fillValues(s.text, values, unit) : null,
    state: i < current ? 'done' : i === current ? 'now' : 'next',
  }));
}

// What the live line under the list says: the current step's name and its line.
export function stepAnnouncement(rows) {
  const r = rows.find((x) => x.state === 'now');
  return r ? `${r.name}. ${r.line}` : '';
}

// How a step row looks in each state (classes for the row, its circle and its name). The list is drawn once per guide
// and only these change as the guide plays, so a row that has focus keeps it.
const DOT = 'w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-xs';
export function stepRowLook(state) {
  const now = state === 'now', done = state === 'done';
  return {
    current: now,
    tick: done,
    row: `rounded-md px-3 py-2 transition-colors duration-200${now ? ' bg-brand-50' : ''}`,
    dot: `${DOT} ${done ? 'bg-content text-content-inverse' : now ? 'border border-brand-600 text-brand-600 bg-surface-white font-semibold' : 'border border-content-light text-content-secondary'}`,
    name: `pt-0.5 ${now ? 'font-semibold' : done ? 'font-medium' : 'text-content-secondary'}`,
  };
}
