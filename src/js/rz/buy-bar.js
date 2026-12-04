// The product page's buy bar (snippets/rz-buy-bar.liquid) and its main button: what they say, from the windows
// module's state (src/js/rz-ui/your-windows.js dispatches it as "rz:buy-state"). Words come from the your_windows
// locale block, so the bar, the main button and the measuring steps never disagree.
//   s = { n, totalCents, fromCents, names, partial: {name, step}|null, phase: 'idle'|'adding'|'added'|'failed', windows }

const fill = (str, vals) => String(str || '').replace(/\{(\w+)\}/g, (m, k) => (k in vals ? String(vals[k]) : m));

function stateOf(s) {
  if (s.windows === false) return 'simple';
  if (s.phase === 'adding' || s.phase === 'added' || s.phase === 'failed') return s.phase;
  if (s.n > 0) return 'ready';
  if (s.partial) return 'continue';
  return 'measure';
}

function addLabels(n, T) {
  return n === 1 ? { label: T.add_one, short: T.short_one } : { label: fill(T.add_many, { n }), short: fill(T.short_many, { n }) };
}

function totals(s, T, money) {
  const t = (full) => fill(s.n === 1 ? T.order_total_one : T.order_total, { n: s.n, total: money(s.totalCents, { full }) });
  return { price: t(true), priceShort: t(false) };
}

// A curtain's page says curtain where a blind's says blind: T.curtain's words over the others (steps merged).
// "1 of 3 windows has a blind in your cart": the line agrees with the count, and one window of one is "your window".
export function coverageLine(T, n, total) {
  return fill(total === 1 && n === 1 ? T.coverage_only : n === 1 ? T.coverage_one : T.coverage, { n, total });
}

export function wordsFor(T, kind) {
  if (kind !== 'curtain' || !T.curtain) return T;
  return { ...T, ...T.curtain, steps: { ...(T.steps || {}), ...(T.curtain.steps || {}) } };
}

// What the bar shows. lead/rest are the phone's first row; null lead means "the product's name".
export function buyView(s, T, money) {
  const state = stateOf(s);
  // No width to price yet (a curtain before its sizes are in the store): no price, never "From $0".
  const from = s.fromCents && s.oneSize ? { price: money(s.fromCents, { full: true }), priceShort: money(s.fromCents) }
    : s.fromCents ? { price: fill(T.from, { price: money(s.fromCents, { full: true }) }), priceShort: fill(T.from, { price: money(s.fromCents) }) } : { price: '', priceShort: '' };
  const quiet = { tone: 'quiet', sub: T.reassure, lead: null, rest: '' };
  switch (state) {
    case 'simple': {
      // Curtains (no windows flow): the main button's own add, with its progress in the bar too
      const p = { price: money(s.fromCents, { full: true }), priceShort: money(s.fromCents), label: T.add_to_cart, short: T.add_to_cart };
      if (s.phase === 'adding') return { state: 'adding', ...p, ...quiet, action: 'none' };
      if (s.phase === 'added') return { state: 'added', ...p, tone: 'good', sub: T.simple_added, lead: T.simple_added, rest: '', action: 'add' };
      if (s.phase === 'failed') return { state: 'failed', ...p, priceShort: '', tone: 'bad', sub: T.simple_failed, lead: T.simple_failed, rest: '', action: 'add' };
      return { state, ...p, ...quiet, action: 'add' };
    }
    case 'continue': {
      const steps = T.steps || {};
      const next = fill(T.next_step, { step: steps[s.partial.step] || s.partial.step }), sep = T.name_sep || ': ';
      return { state, ...from, tone: 'quiet', sub: s.partial.name + sep + next, lead: s.partial.name, rest: sep + next, label: T.continue, short: T.continue, action: 'continue' };
    }
    case 'ready':
      return { state, ...totals(s, T, money), ...quiet, ...addLabels(s.n, T), action: 'add' };
    case 'adding':
      return { state, ...totals(s, T, money), ...quiet, ...addLabels(s.n, T), action: 'none' };
    case 'added': {
      const msg = fill(s.n === 1 ? T.added_one : T.added, { n: s.n, names: (s.names || []).join(', ') });
      return { state, price: T.in_cart, priceShort: '', tone: 'good', sub: msg, lead: msg, rest: '', label: T.another, short: T.measure, action: 'measure' };
    }
    case 'failed':
      return { state, ...totals(s, T, money), priceShort: '', tone: 'bad', sub: T.add_failed, lead: T.add_failed, rest: '', ...addLabels(s.n, T), action: 'add' };
    default:
      return { state: 'measure', ...from, ...quiet, label: T.measure, short: T.measure, action: 'measure' };
  }
}

// The main button's label: the same state, the long words.
export function mainLabel(s, T) {
  const state = stateOf(s);
  if (state === 'simple') return T.add_to_cart;
  if (state === 'continue') return T.continue;
  if (state === 'measure') return T.measure;
  return addLabels(s.n, T).label;
}

// Which colors fit: all of them when they fit `places`; else the current one first, the first places-2 others, and
// the rest behind "+N" (which takes the last place).
export function colorSlots(count, current, places) {
  const all = Array.from({ length: count }, (_, i) => i);
  if (count <= places) return { shown: all, rest: 0 };
  const others = all.filter((i) => i !== current).slice(0, places - 2);
  const shown = [current].concat(others);
  return { shown, rest: count - shown.length };
}

// The bar shows whenever the main button is out of view: still below the screen (the top of the page, owner
// 2026-12-04) or gone up under the header (out of reach), so measuring or adding is always one press away.
export function barShows({ top, bottom }, headerBottom, screenBottom) {
  return bottom < headerBottom || top >= screenBottom;
}
