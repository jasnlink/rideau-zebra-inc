// Lengths as people type them, and as the guides write them.

const FRACTIONS = { '⅛': 0.125, '¼': 0.25, '⅜': 0.375, '½': 0.5, '⅝': 0.625, '¾': 0.75, '⅞': 0.875 };
const EIGHTHS = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞'];
const CM_PER_IN = 2.54;

// "35", "35.125", "35,5", "35 1/8", "35⅛", "35 ⅛", "7/8" -> a positive number, or null.
export function parseLength(text) {
  if (typeof text !== 'string') return null;
  // People type the unit or an inch mark after the number: 35", 35 in, 35 1/8 in, 88,6 cm, 35 po.
  let s = text.trim().replace(/\s*(?:"|″|''|in\.?|inches|inch|po|pouces?|cm)$/i, '').trim().replace(',', '.');
  if (!s) return null;
  let extra = 0;
  const last = s.slice(-1);
  if (FRACTIONS[last] !== undefined) {
    extra = FRACTIONS[last];
    s = s.slice(0, -1).trim();
    if (!s) return extra;
  }
  let value;
  let m;
  if ((m = s.match(/^(\d+(?:\.\d+)?)$/))) value = parseFloat(m[1]);
  else if ((m = s.match(/^(?:(\d+)\s+)?(\d+)\/(\d+)$/))) {
    const den = parseInt(m[3], 10);
    if (!den) return null;
    value = (m[1] ? parseInt(m[1], 10) : 0) + parseInt(m[2], 10) / den;
  } else return null;
  if (extra && !Number.isInteger(value)) return null;
  value += extra;
  return value > 0 ? value : null;
}

export function toInches(value, unit) {
  return unit === 'cm' ? value / CM_PER_IN : value;
}

export function fromInches(inches, unit) {
  return unit === 'cm' ? Math.round(inches * CM_PER_IN * 1000) / 1000 : inches;
}

// Inches to the nearest eighth ("35 ⅛ in"); centimetres to one decimal ("88.6 cm").
export function formatLength(value, unit) {
  if (unit === 'cm') return `${Math.round(value * 10) / 10} cm`;
  const eighths = Math.round(value * 8);
  const whole = Math.floor(eighths / 8);
  const frac = EIGHTHS[eighths % 8];
  if (!whole) return `${frac} in`;
  return frac ? `${whole} ${frac} in` : `${whole} in`;
}
