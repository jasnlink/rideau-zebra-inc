/*
  The guide kit's components: the pieces every guide is drawn from, each with plain parameters and no state.
  Built on scene3d.js (the renderer) and models3d.js (the room, the window, the patio door, the blind's look).

  Two kinds:
    in the scene   (scene, params): blind, blindGhost, tape, line3d. Positions are world inches.
    over it, 2D    (camera, params) -> svg: value, tag, bubble. They stay the same size on screen.
  Opacity is always op. Numbers shown to the person go through fmt, in the unit they chose.

  mountBox is the one place the outside mount's geometry is decided (the owner's rule):
    on the face of the trim, its top level with the top of the trim, 2 in past the trim's outer edges,
    and long enough to rest on the sill, or to come 2 in under the trim when there is no sill.
*/
(function (root) {
  'use strict';
  var Z = root.RZ3D, M = root.RZModels, W = M.WIN;

  // The outside mount's numbers, in inches: past the trim each side; extra under the sill or the trim;
  // brackets in from the trim's outer edges; a middle bracket when the outer two are further apart than this.
  var OUT = { past: 2, extra: 2, bracketIn: 1, middleOver: 32 };

  // ---------- numbers, as the person reads them ----------
  var EIGHTHS = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞'];
  // v in unit ('in' or 'cm'); style 'mark' (41 ½″, drawn in the picture) or 'words' (41 ½ in, in the text);
  // lang 'fr' writes po and a decimal comma. Inches to the nearest ⅛; cm to one decimal, under 1 cm in mm.
  function fmt(v, unit, style, lang) {
    var fr = lang === 'fr';
    if (unit === 'cm') {
      if (v < 1) return Math.round(v * 10) + ' mm';
      var c = String(Math.round(v * 10) / 10);
      return (fr ? c.replace('.', ',') : c) + ' cm';
    }
    var n = Math.round(v * 8), whole = Math.floor(n / 8), f = EIGHTHS[n % 8];
    var t = whole ? (f ? whole + ' ' + f : String(whole)) : (f || '0');
    return style === 'mark' ? t + '″' : t + (fr ? ' po' : ' in');
  }
  // Rough width on screen of a reading at size px (as scene3d draws labels): fractions are narrower than digits.
  function textWidth(s, size) {
    var w = 0;
    for (var i = 0; i < s.length; i++) { var c = s.charAt(i); w += /[0-9]/.test(c) ? 0.58 : c === ' ' ? 0.28 : /[⅛¼⅜½⅝¾⅞]/.test(c) ? 0.62 : /[″"]/.test(c) ? 0.3 : 0.62; }
    return w * size;
  }

  // ---------- vectors ----------
  function add(a, v, k) { return [a[0] + v[0] * k, a[1] + v[1] * k, a[2] + v[2] * k]; }
  function scale(v, k) { return [v[0] * k, v[1] * k, v[2] * k]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function length(v) { return Math.sqrt(Z.dot(v, v)); }
  // An orthonormal frame for something lying along d on a surface whose normal is n: d, across (w) and n.
  // The across direction leans up (or left, for something running up and down), so marks sit on the top edge
  // of a tape across, and the left edge of one running up and down, as in the approved guides.
  function frameOn(d, n) {
    d = Z.norm(d);
    var nn = add(n, d, -Z.dot(n, d));
    if (length(nn) < 1e-6) nn = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1];
    nn = Z.norm(add(nn, d, -Z.dot(nn, d)));
    var w = Z.norm(cross(nn, d));
    if (Math.abs(w[1]) > 1e-6 ? w[1] < 0 : w[0] > 0) w = scale(w, -1);
    return { d: d, w: w, n: nn };
  }

  // ---------- where the blind goes ----------
  // mount 'outside', setting 'window' (o.sill: true by default) or 'patio'.
  // Returns { x0, x1 (its ends), top (the top of its cassette), zb, zf (the cassette's back and front),
  //           ch (the cassette's height), full (the fabric showing when it is all the way down) }.
  function mountBox(mount, setting, o) {
    o = o || {};
    if (mount !== 'outside') throw new Error('mountBox: only the outside mount lives here so far');
    if (setting === 'patio') return patioBox();
    var edgeL = -W.trim, edgeR = W.w + W.trim, top = W.y1 + W.trim, ch = 3.1;
    // On the face of the trim (its front is at W.front), shallow, so the fabric hangs behind the sill's nose.
    var zb = W.front + 0.1, zf = zb + 1.3;
    var rest = o.sill === false ? W.y0 - W.trim - OUT.extra : W.y0;
    return { x0: edgeL - OUT.past, x1: edgeR + OUT.past, top: top, zb: zb, zf: zf, ch: ch, full: top - ch - rest };
  }
  // The patio door: on the casing's face, its top level with the top of the casing, 2 in past it each side, and
  // all the way down to the floor (the rail just clear of it). Nothing is added to the height.
  function patioBox() {
    var D = root.RZPatio.D, top = D.h + D.trim, ch = 3.1, zb = D.front + 0.1;
    return { x0: -D.trim - OUT.past, x1: D.w + D.trim + OUT.past, top: top, zb: zb, zf: zb + 1.3, ch: ch, full: top - ch - 0.1 };
  }

  // ---------- what gets made ----------
  // The blind: drop is the fabric showing below the cassette (box.full: all the way down).
  function blind(s, o) {
    var b = o.box, op = o.op === undefined ? 1 : o.op;
    if (op <= 0.001) return;
    M.blind(s, { x0: b.x0, x1: b.x1, top: b.top, zb: b.zb, zf: b.zf, drop: o.drop, opacity: op, layer: 5 });
  }
  // A see-through outline of the whole blind, all the way down: what it will cover.
  function blindGhost(s, o) {
    var b = o.box, op = o.op === undefined ? 1 : o.op;
    if (op <= 0.001) return;
    var st = { fill: '#c7d2fe', group: 'rz-ghost', groupOpacity: op * 0.45, layer: 5.2, sort: false };
    var cy = b.top - b.ch, fz = b.zf - 0.7, yb = cy - b.full;
    s.face([[b.x0 + 0.35, yb, fz], [b.x1 - 0.35, yb, fz], [b.x1 - 0.35, cy, fz], [b.x0 + 0.35, cy, fz]], [0, 0, 1], st);
    s.prism(Z.roundRect(b.zb, cy, b.zf, b.top, 0.9), b.x0, b.x1, st);
  }

  // ---------- the tape ----------
  var HOOK = '#5f5852';
  // Marks from the hook: every inch (longer each 6) or every 2 cm (longer each 10); under a foot, every ¼ in
  // (longer at the inch) or every ½ cm.
  function ticks(units, L) {
    if (L < 12) return units === 'cm' ? { step: 0.5 / 2.54, long: 2 } : { step: 0.25, long: 4 };
    return units === 'cm' ? { step: 2 / 2.54, long: 5 } : { step: 1, long: 6 };
  }
  // Faces of a rounded outline in the (d, w) plane, raised along n from n0 to n1, from local to world.
  function slab(s, P, f, outline, n0, n1, st) {
    var k = outline.length, cu = 0, cv = 0;
    outline.forEach(function (p) { cu += p[0]; cv += p[1]; }); cu /= k; cv /= k;
    for (var i = 0; i < k; i++) {
      var a = outline[i], b = outline[(i + 1) % k], q = [b[1] - a[1], -(b[0] - a[0])], m = [(a[0] + b[0]) / 2 - cu, (a[1] + b[1]) / 2 - cv];
      if (q[0] * m[0] + q[1] * m[1] < 0) q = [-q[0], -q[1]];
      s.face([P(a[0], a[1], n0), P(b[0], b[1], n0), P(b[0], b[1], n1), P(a[0], a[1], n1)], Z.norm(add(scale(f.d, q[0]), f.w, q[1])), st);
    }
    s.face(outline.map(function (p) { return P(p[0], p[1], n1); }), f.n, st);
  }
  // One tape, any way: hooked at `hook` (folded over the edge there), running along `dir` on the surface whose
  // normal is `face`, pulled out `length` to its case. units sets the marks on the blade. bendOut: the blade's end
  // bends out toward the room that far, to a case held there (a tape pulled down onto a sill: the case clears it).
  function tape(s, o) {
    var op = o.op === undefined ? 1 : o.op;
    if (op <= 0.001) return;
    var f = frameOn(o.dir, o.face), L = Math.max(0, o.length || 0), lift = 0.03, layer = o.layer || 6;
    var P = function (u, v, n) { return add(add(add(o.hook, f.d, u), f.w, v), f.n, n); };
    // the blade, 1 in wide, its marks hanging from its +w edge
    if (L > 0.01) {
      s.face([P(0, -0.5, lift), P(L, -0.5, lift), P(L, 0.5, lift), P(0, 0.5, lift)], f.n, { fill: '#f3efe8', stroke: '#c9c3ba', sw: 0.4, opacity: op, layer: layer, sort: false });
      var tk = ticks(o.units, L), ls = { stroke: '#57534e', sw: 0.6, opacity: op, layer: layer, sort: false };
      for (var k = 1; k * tk.step < L - 0.05; k++) {
        var u = k * tk.step, ln = k % tk.long === 0 ? 0.55 : 0.28;
        s.line(P(u, 0.5, lift + 0.01), P(u, 0.5 - ln, lift + 0.01), ls);
      }
    }
    // the hook: a dark tab on the surface, its lip folded down over the edge behind it
    var hk = { fill: HOOK, stroke: '#3b3734', sw: 0.4, opacity: op, layer: layer, sort: false, shade: false };
    s.face([P(-0.22, -0.75, lift + 0.01), P(0.35, -0.75, lift + 0.01), P(0.35, 0.75, lift + 0.01), P(-0.22, 0.75, lift + 0.01)], f.n, hk);
    s.face([P(-0.22, -0.75, -(o.lip || 0.85)), P(-0.22, -0.75, lift + 0.01), P(-0.22, 0.75, lift + 0.01), P(-0.22, 0.75, -(o.lip || 0.85))], null, hk);
    // the end of the blade bent out over the edge it was pulled down to, lying on it
    var out = o.bendOut || 0;
    if (out > 0) s.face([P(L, -0.5, lift), P(L, 0.5, lift), P(L, 0.5, lift + out), P(L, -0.5, lift + out)], scale(f.d, -1), { fill: '#f3efe8', stroke: '#c9c3ba', sw: 0.4, opacity: op, layer: layer, sort: false });
    // the case, matte graphite, at the end of the blade
    slab(s, P, f, Z.roundRect(L, -1.0, L + 3.1, 2.1, 0.8, 4), out + 0.05, out + 1.7, { fill: '#3b3734', stroke: '#1c1917', sw: 0.4, opacity: op, layer: layer, sort: false });
  }

  // ---------- marks on surfaces ----------
  // The summary of a measurement: an indigo line from a to b that draws itself (k 0..1), short ticks across its
  // ends (tick: the unit direction of the ticks).
  function line3d(s, o) {
    var op = o.op === undefined ? 1 : o.op, k = o.k === undefined ? 1 : o.k;
    if (op <= 0.001 || k <= 0.001) return;
    var st = { stroke: '#4f46e5', sw: o.sw || 1.4, opacity: op, layer: o.layer || 6.5, sort: false, cap: 'round' };
    var d = o.tick || [0, 1, 0], e = Z.lerp3(o.a, o.b, k);
    var tickAt = function (p) { s.line(add(p, d, -0.5), add(p, d, 0.5), st); };
    s.line(o.a, e, st);
    tickAt(o.a);
    if (k >= 0.999) tickAt(o.b);
  }

  // ---------- marks over the drawing ----------
  var VW = 480, VH = 400, PAD = 8;
  // How much of a mark w × h centred at (x, y) to show: all of it well inside the drawing, fading over the last
  // 12 px before an edge, none once it would touch one (a camera move takes it out of view; never cut it).
  function edgeFade(x, y, w, h) {
    var m = Math.min(x - w / 2, VW - x - w / 2, y - h / 2, VH - y - h / 2);
    return Z.clamp(m / 12, 0, 1);
  }
  // A value label at a world point, moved off on screen by off (dx, dy) so it sits clear of what it labels.
  function value(cam, o) {
    var q = cam.project(o.at), op = o.op === undefined ? 1 : o.op;
    if (!q || op <= 0.001) return '';
    var off = o.off || [0, 0], x = q[0] + off[0], y = q[1] + off[1], size = o.size || 14;
    op *= edgeFade(x, y, Math.round(textWidth(o.text, size) + 18), size + 10);
    if (op <= 0.001) return '';
    return Z.label(x, y, o.text, { dark: o.dark, opacity: op, size: o.size });
  }
  // An indigo tag ("Fits") at a world point, moved off by off.
  function tag(cam, o) {
    var q = cam.project(o.at), op = o.op === undefined ? 1 : o.op;
    if (!q || op <= 0.001) return '';
    var off = o.off || [0, 0], x = q[0] + off[0], y = q[1] + off[1];
    op *= edgeFade(x, y, Math.round(o.text.length * 11 * 0.72 + 34), 22);
    if (op <= 0.001) return '';
    return Z.tag(x, y, o.text, { opacity: op });
  }
  // The close-up of the tape where it is read: at (the world point read), toward (a world point further along the
  // way the numbers grow). It lies the way the tape lies on screen, sits clear of the point on the side with more
  // room (or at o.place, a screen point), and keeps itself, and the reading under it, inside the drawing.
  function bubble(cam, o) {
    var q = cam.project(o.at);
    if (!q || (o.op !== undefined && o.op <= 0.001)) return '';
    var d = Z.dirOf(cam, o.at, o.toward), dl = Math.sqrt(d[0] * d[0] + d[1] * d[1]) || 1, ux = d[0] / dl, uy = d[1] / dl;
    var vx = -uy, vy = ux;
    if (Math.abs(ux) >= Math.abs(uy) ? vy < 0 : vx < 0) { vx = -vx; vy = -vy; } // as zoom turns it
    // its size, as zoom draws it: the close-up w × h, and the dark reading past its far (+v) edge
    var cm = o.unit === 'cm', sub = cm ? 10 : 8, px = cm ? 5.6 : 14, w = 216;
    var mw = textWidth(String(Math.ceil(o.reading + w / (sub * px))), 14);
    var extV = function (bw, bh) { return Math.abs(vx) * bw + Math.abs(vy) * bh; };
    var h = 23 + Math.max(34, Math.round(21 + extV(mw, 10) + 4)) + 17;
    var lw = Math.round(textWidth(o.text, 14) + 18), lh = 24, lv = h / 2 + extV(lw, lh) / 2 - 8;
    var ex = Math.abs(ux) * w / 2 + Math.abs(vx) * h / 2, ey = Math.abs(uy) * w / 2 + Math.abs(vy) * h / 2;
    var box = { x0: Math.min(-ex, vx * lv - lw / 2), x1: Math.max(ex, vx * lv + lw / 2), y0: Math.min(-ey, vy * lv - lh / 2), y1: Math.max(ey, vy * lv + lh / 2) };
    var fit = function (c) {
      return [Z.clamp(c[0], PAD - box.x0, VW - PAD - box.x1), Z.clamp(c[1], PAD - box.y0, VH - PAD - box.y1)];
    };
    var c;
    if (o.place) c = fit(o.place);
    else {
      var gap = h / 2 + (o.gap || 28), best = null;
      [1, -1].forEach(function (side) {
        var want = [q[0] + vx * gap * side, q[1] + vy * gap * side], got = fit(want);
        var miss = Math.hypot(got[0] - want[0], got[1] - want[1]);
        if (!best || miss < best.miss - 0.5) best = { c: got, miss: miss };
      });
      c = best.c;
    }
    return Z.zoom(c[0], c[1], { id: o.id, unit: cm ? 'cm' : 'in', reading: o.reading, text: o.text, opacity: o.op, from: q, dir: d, center: o.center });
  }

  root.RZParts = {
    OUT: OUT, fmt: fmt, textWidth: textWidth, add: add, frameOn: frameOn,
    mountBox: mountBox, blind: blind, blindGhost: blindGhost, tape: tape, line3d: line3d,
    value: value, tag: tag, bubble: bubble, VW: VW, VH: VH
  };
})(typeof window !== 'undefined' ? window : globalThis);
