// Where the marks drawn over a guide (close-ups, value labels, tags) sit on screen: every <rect> in a frame is a
// mark (the scene itself is paths and lines), so each rect's corners, through the transform of the <g> it sits in,
// give its box. Used by check.mjs and the kit's tests.
const num = (s, k) => { const m = new RegExp(`\\b${k}="(-?[\\d.]+)"`).exec(s); return m ? Number(m[1]) : 0; };
const ID = [1, 0, 0, 1, 0, 0];
const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];

export function rectBoxes(svg) {
  // each open <g>: its transform, and whether what it holds is clipped (to a rect already counted)
  const stack = [{ M: ID, clipped: false }], out = [];
  let defs = 0;
  for (const m of svg.matchAll(/<(\/?)(\w+)([^>]*?)(\/?)>/g)) {
    const [, close, tag, attrs] = m;
    if (tag === 'clipPath') { defs += close ? -1 : 1; continue; }
    const top = stack[stack.length - 1];
    if (tag === 'g') {
      if (close) stack.pop();
      else {
        const t = /transform="matrix\(([^)]*)\)"/.exec(attrs);
        stack.push({ M: t ? mul(top.M, t[1].trim().split(/[\s,]+/).map(Number)) : top.M, clipped: top.clipped || /clip-path=/.test(attrs) });
      }
      continue;
    }
    if (tag !== 'rect' || close || defs || top.clipped) continue;
    const M = top.M, x = num(attrs, 'x'), y = num(attrs, 'y'), w = num(attrs, 'width'), h = num(attrs, 'height');
    const pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => [M[0] * a + M[2] * b + M[4], M[1] * a + M[3] * b + M[5]]);
    const fill = (/\bfill="([^"]*)"/.exec(attrs) || [])[1];
    out.push({ x0: Math.min(...pts.map((p) => p[0])), y0: Math.min(...pts.map((p) => p[1])), x1: Math.max(...pts.map((p) => p[0])), y1: Math.max(...pts.map((p) => p[1])), fill });
  }
  return out;
}

// Whether a box sits inside the drawing (w × h), at least pad from each edge.
export function inside(box, w = 480, h = 400, pad = 0) {
  return box.x0 >= pad - 0.5 && box.y0 >= pad - 0.5 && box.x1 <= w - pad + 0.5 && box.y1 <= h - pad + 0.5;
}

// A tag (the indigo "Fits") is the rect filled #eef2ff; a value label is filled white or near-black.
export const isTag = (b) => b.fill === '#eef2ff';
export const isLabel = (b) => b.fill === '#ffffff' || b.fill === '#1c1917';
export const overlap = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
