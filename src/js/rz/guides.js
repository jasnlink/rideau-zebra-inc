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
