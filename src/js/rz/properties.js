// Everything measured, as cart line properties in the store's language.
// Each number the shopper typed sits next to the size we make from it, with the reason.
// L is the locale's products.product.cordless_zebra_blinds.order object, as is.
import { formatLength, toInches } from './units.js';
import { widthToMake, heightToMake, OVERLAP, CURTAIN } from './rules.js';

const bare = (v, unit) => formatLength(v, unit).replace(/ (in|cm)$/, '');
const readings = (list, unit) => `${list.map((v) => bare(v, unit)).join(' · ')} ${unit}`;

function depthText(win) {
  const mm = Math.round(toInches(win.depth, win.unit) * 25.4);
  return win.unit === 'cm' ? `${mm} mm` : `${formatLength(win.depth, 'in')} (${mm} mm)`;
}

export function lineProperties(win, L) {
  const { keys: K, words: W, reasons: R } = L;
  const unit = win.unit;
  // Without the readings behind them (quick entry, or a window rebuilt from a cart line) only the sizes are written.
  const has = (list) => Array.isArray(list) && list.length > 0;
  const quick = win.source === 'quick' || win.source === 'expert-size' || !(win.readings && has(win.readings.width) && has(win.readings.height));
  const x = formatLength(OVERLAP[unit], unit);
  const reasonText = (reason) => ({
    narrowest: () => R.narrowest, longest: () => R.longest, shortest: () => R.shortest,
    overlap: () => R.overlap.replace('{x}', x), 'past-trim': () => R.past_trim.replace('{x}', x), 'on-sill': () => R.on_sill.replace('{x}', x),
    track: () => R.track.replace('{x}', formatLength(CURTAIN.past[unit], unit)),
    'off-floor': () => R.off_floor.replace('{x}', formatLength(CURTAIN.gap[unit], unit)),
    'below-trim-top': () => R.below_trim_top.replace('{x}', x),
  }[reason] || (() => null))();
  const withReason = (value, reason) => {
    const why = reasonText(reason);
    return why ? `${formatLength(value, unit)}, ${why}` : formatLength(value, unit);
  };
  const out = {};
  out[K.room] = win.room;
  if (win.which) out[K.which] = win.which;
  out[K.covers] = win.covers === 'patio' ? W.patio : W.window;
  const curtain = win.mount === 'curtain';
  out[K.mount] = curtain ? W.curtain : win.mount === 'inside' ? W.inside : W.outside;
  if (curtain) out[K.track] = win.track === 'ceiling' ? W.ceiling : W.wall;
  else out[K.depth] = win.mount === 'inside' && win.depth != null ? depthText(win) : W.na;

  const wr = win.readings && has(win.readings.width) ? win.readings.width : [win.width];
  const hr = win.readings && has(win.readings.height) ? win.readings.height : [win.height];
  const w = widthToMake({ mount: win.mount, readings: wr, unit, quick });
  const h = heightToMake({ covers: win.covers, mount: win.mount, sill: win.sill, readings: hr, unit, quick });

  if (!quick) {
    out[K.width_measured] = win.mount === 'inside'
      ? readings(wr, unit)
      : `${formatLength(wr[0], unit)} ${win.covers === 'patio' ? W.across_casing : W.across_trim}`;
  }
  out[K.width] = withReason(win.width, w.reason);
  if (!quick) {
    if (win.mount === 'inside') out[K.height_measured] = readings(hr, unit);
    else {
      const where = curtain ? (win.track === 'ceiling' ? W.ceiling_to_floor : W.mark_to_floor)
        : win.covers === 'patio' ? W.to_floor : win.sill === false ? W.to_trim_bottom : win.sill == null ? W.from_trim_top : W.to_sill;
      out[K.height_measured] = `${formatLength(hr[0], unit)}, ${where}`;
    }
  }
  out[K.height] = withReason(win.height, h.reason);
  if (!quick && !curtain && win.covers !== 'patio' && win.sill != null) out[K.sill] = win.sill ? W.yes : W.no;
  // Passed expert entry's gate: on record with the order, unless the window was since measured with the guide.
  if (win.entry === 'expert' && win.source !== 'guided') out[K.entry] = W.expert_entry;
  out._window = win.id;
  return out;
}

// The properties a shopper should see: never the "_" ones (the window link, Orbis consent) or donation_type.
export function visibleProperties(props) {
  return Object.entries(props || {}).filter(([k]) => k.charAt(0) !== '_' && k !== 'donation_type');
}
