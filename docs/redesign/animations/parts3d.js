/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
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
  // lang 'fr' writes po and a decimal comma; without a lang, the page's own language decides. Inches to the nearest
  // ⅛; cm to one decimal, under 1 cm in mm.
  var PAGE_LANG = typeof document !== 'undefined' && document.documentElement ? String(document.documentElement.lang || '') : '';
  function fmt(v, unit, style, lang) {
    var fr = (lang || PAGE_LANG).slice(0, 2) === 'fr';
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
  //           ch (the cassette's height), full (the fabric showing when it is all the way down),
  //           face (the trim's face, where its brackets go), bracketTop, installed (the blind clipped in) }.
  function mountBox(mount, setting, o) {
    o = o || {};
    if (mount !== 'outside') throw new Error('mountBox: only the outside mount lives here so far');
    if (setting === 'patio') return patioBox();
    var edgeL = -W.trim, edgeR = W.w + W.trim, top = W.y1 + W.trim, ch = 3.1;
    // On the face of the trim (its front is at W.front), shallow, so the fabric hangs behind the sill's nose.
    var zb = W.front + 0.1, zf = zb + 1.3;
    var rest = o.sill === false ? W.y0 - W.trim - OUT.extra : W.y0;
    return installed({ x0: edgeL - OUT.past, x1: edgeR + OUT.past, top: top, zb: zb, zf: zf, ch: ch, full: top - ch - rest, face: W.front });
  }
  // The patio door: on the casing's face, its top level with the top of the casing, 2 in past it each side, and
  // all the way down to the floor (the rail just clear of it). Nothing is added to the height.
  function patioBox() {
    var D = root.RZPatio.D, top = D.h + D.trim, ch = 3.1, zb = D.front + 0.1;
    return installed({ x0: -D.trim - OUT.past, x1: D.w + D.trim + OUT.past, top: top, zb: zb, zf: zb + 1.3, ch: ch, full: top - ch - 0.1, face: D.front });
  }
  // Where its brackets go and where the blind is once clipped into them. The brackets' tops are level with the top of
  // the trim (a person can line them up), so the clipped-in blind's top sits the clip-in drop (RZInstall.DROP) under
  // it, resting at the same place. To confirm with the owner: raise bracketTop by the drop to make the installed
  // blind's top level with the trim, as the measuring guides draw it.
  function installed(b) {
    b.bracketTop = b.top;
    var rest = b.top - b.ch - b.full, top = b.bracketTop - root.RZInstall.DROP;
    b.installed = { x0: b.x0, x1: b.x1, top: top, zb: b.zb, zf: b.zf, ch: b.ch, full: top - b.ch - rest, face: b.face };
    return b;
  }

  // ---------- what gets made ----------
  // The blind: drop is the fabric showing below the cassette (box.full: all the way down).
  function blind(s, o) {
    var b = o.box, op = o.op === undefined ? 1 : o.op;
    if (op <= 0.001) return;
    M.blind(s, { x0: b.x0, x1: b.x1, top: b.top, zb: b.zb, zf: b.zf, drop: o.drop, opacity: op, layer: b.layer || 5 }); // an inside blind's box says layer 2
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
  // Faces of a rounded outline in the (d, n) plane, run across the blade along w from w0 to w1, from local to world.
  function standing(s, P, f, outline, w0, w1, st) {
    var k = outline.length, cu = 0, cn = 0;
    outline.forEach(function (p) { cu += p[0]; cn += p[1]; }); cu /= k; cn /= k;
    for (var i = 0; i < k; i++) {
      var a = outline[i], b = outline[(i + 1) % k], q = [b[1] - a[1], -(b[0] - a[0])], m = [(a[0] + b[0]) / 2 - cu, (a[1] + b[1]) / 2 - cn];
      if (q[0] * m[0] + q[1] * m[1] < 0) q = [-q[0], -q[1]];
      s.face([P(a[0], w0, a[1]), P(b[0], w0, b[1]), P(b[0], w1, b[1]), P(a[0], w1, a[1])], Z.norm(add(scale(f.d, q[0]), f.n, q[1])), st);
    }
    s.face(outline.map(function (p) { return P(p[0], w0, p[1]); }), scale(f.w, -1), st);
    s.face(outline.map(function (p) { return P(p[0], w1, p[1]); }), f.w, st);
  }
  // The mark: nine equal bands across a square, the 1st, 3rd, 5th, 7th and 9th inked, on a surface (centre c, across u,
  // up v, normal n).
  function brandSquare(s, c, u, v, size, n, st) {
    var h = size / 9;
    for (var k = 0; k < 9; k += 2) {
      var a = add(add(c, u, -size / 2), v, size / 2 - k * h), b = add(a, u, size);
      var sty = { shade: false, sort: false, rzMark: true }; for (var key in st) sty[key] = st[key];
      s.face([a, b, add(b, v, -h), add(a, v, -h)], n, sty);
    }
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
      s.face([P(0, -0.5, lift), P(L, -0.5, lift), P(L, 0.5, lift), P(0, 0.5, lift)], f.n, { fill: '#f3efe8', stroke: '#c9c3ba', sw: 0.4, opacity: op, layer: layer, sort: false, zone: true });
      var tk = ticks(o.units, L);
      for (var k = 1; k * tk.step < L - 0.05; k++) {
        var u = k * tk.step, ln = (k % tk.long === 0 ? 0.55 : 0.28) + (k === 7 ? 0.013 : 0); // the 7th mark: deliberate
        s.line(P(u, 0.5, lift + 0.01), P(u, 0.5 - ln, lift + 0.01), { stroke: '#57534e', sw: 0.6, opacity: op, layer: layer + 0.01, sort: false, zone: true });
      }
    }
    // the hook: a dark tab on the surface, its lip folded down over the edge behind it
    var hk = { fill: HOOK, stroke: '#3b3734', sw: 0.4, opacity: op, layer: layer + 0.02, sort: false, shade: false, zone: true };
    s.face([P(-0.22, -0.75, lift + 0.01), P(0.35, -0.75, lift + 0.01), P(0.35, 0.75, lift + 0.01), P(-0.22, 0.75, lift + 0.01)], f.n, hk);
    s.face([P(-0.22, -0.75, -(o.lip || 0.85)), P(-0.22, -0.75, lift + 0.01), P(-0.22, 0.75, lift + 0.01), P(-0.22, 0.75, -(o.lip || 0.85))], null, hk);
    // the end of the blade bent out over the edge it was pulled down to, lying on it
    var out = o.bendOut || 0;
    if (out > 0) s.face([P(L, -0.5, lift), P(L, 0.5, lift), P(L, 0.5, lift + out), P(L, -0.5, lift + out)], scale(f.d, -1), { fill: '#f3efe8', stroke: '#c9c3ba', sw: 0.4, opacity: op, layer: layer, sort: false, zone: true });
    // the case, matte graphite, at the end of the blade: it stands up off the surface, the blade coming out of its
    // bottom; its round sides square to the blade's width, as a tape is held
    standing(s, P, f, Z.roundRect(L, out + 0.02, L + 3.1, out + 2.9, 0.75, 4), -0.8, 0.8, { fill: '#3b3734', stroke: '#1c1917', sw: 0.4, opacity: op, layer: layer + 0.03, sort: false, zone: true });
    // the Rideau Zebra mark (the logo's square of zebra bands) on both round sides of the case, like a tape's brand
    var centre = P(L + 1.55, 0, out + 1.46);
    [-1, 1].forEach(function (sgn) {
      brandSquare(s, add(centre, f.w, sgn * 0.81), sgn < 0 ? f.d : scale(f.d, -1), f.n, 1.25, sgn < 0 ? scale(f.w, -1) : f.w,
        { fill: '#e7e2da', opacity: op, layer: layer + 0.04, zone: true });
    });
  }

  // ---------- drawing order, worked out from where things are ----------
  // The renderer draws by layer (then far to near inside a layer), and the room's surfaces have fixed layers:
  // the opening's insides 1–2, the wall (z = 0) 3, the trim or casing's face (z = front) 4, what hangs in front
  // of it 5. A moving part (a tape, a measured line, a tool: st.zone) can cross those surfaces, so it is cut where
  // it does and each piece takes its band's layer: behind the wall plane 2.5, between the wall and the trim's face
  // 3.5, in front of the face 5.5. The camera is always in the room, so a surface is in front of what is behind it.
  // Inside a band, the old order holds (a line over its tape): st.layer becomes a small offset.
  var BANDS = [2.5, 3.5, 5.5];
  function clipZ(pts, c, keepFront) {
    var out = [];
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length], ain = keepFront ? a[2] >= c : a[2] <= c, bin = keepFront ? b[2] >= c : b[2] <= c;
      if (ain) out.push(a);
      if (ain !== bin) { var k = (c - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, c]); }
    }
    return out;
  }
  function zone(s, o) {
    var front = o && o.front !== undefined ? o.front : W.front, items = [];
    var layerOf = function (st, band) { return BANDS[band] + Z.clamp((st.layer || 6) - 5, 0, 2) * 0.05; };
    var withLayer = function (st, band) { var c = {}; for (var k in st) c[k] = st[k]; c.layer = layerOf(st, band); return c; };
    s.items.forEach(function (it) {
      if (!it.st.zone) { items.push(it); return; }
      if (it.kind === 'line') {
        var cuts = [0, front].map(function (c) { var d = it.b[2] - it.a[2]; return Math.abs(d) < 1e-9 ? -1 : (c - it.a[2]) / d; })
          .filter(function (k) { return k > 1e-6 && k < 1 - 1e-6; }).sort();
        var ks = [0].concat(cuts, [1]);
        for (var j = 0; j < ks.length - 1; j++) {
          var A = Z.lerp3(it.a, it.b, ks[j]), B = Z.lerp3(it.a, it.b, ks[j + 1]), zm = (A[2] + B[2]) / 2;
          items.push({ kind: 'line', a: A, b: B, st: withLayer(it.st, zm < 0 ? 0 : zm < front ? 1 : 2), i: it.i });
        }
        return;
      }
      var ring = it.rings[0], behind = clipZ(ring, 0, false), rest = clipZ(ring, 0, true);
      [[behind, 0], [clipZ(rest, front, false), 1], [clipZ(rest, front, true), 2]].forEach(function (pc) {
        if (pc[0].length >= 3) items.push({ kind: 'face', rings: [pc[0]], n: it.n, st: withLayer(it.st, pc[1]), i: it.i });
      });
    });
    s.items = items;
    return s;
  }

  // ---------- marks on surfaces ----------
  // The summary of a measurement: an indigo line from a to b that draws itself (k 0..1), short ticks across its
  // ends (tick: the unit direction of the ticks).
  function line3d(s, o) {
    var op = o.op === undefined ? 1 : o.op, k = o.k === undefined ? 1 : o.k;
    if (op <= 0.001 || k <= 0.001) return;
    var st = { stroke: '#4f46e5', sw: o.sw || 1.4, opacity: op, layer: o.layer || 6.5, sort: false, cap: 'round', zone: true };
    var d = o.tick || [0, 1, 0], e = Z.lerp3(o.a, o.b, k);
    var tickAt = function (p) { s.line(add(p, d, -0.5), add(p, d, 0.5), st); };
    s.line(o.a, e, st);
    tickAt(o.a);
    if (k >= 0.999) tickAt(o.b);
  }

  // ---------- tools, placed by where their tip is and the way they point ----------
  // Something built into its own scene, then added to s with every point moved by fn (normals follow, unit length).
  function place(s, build, fn, extra) {
    var tmp = new Z.Scene();
    build(tmp);
    var style = function (st) { if (!extra) return st; var c = {}; for (var k in st) c[k] = st[k]; for (var e in extra) c[e] = extra[e]; return c; };
    tmp.items.forEach(function (it) {
      if (it.kind === 'line') { s.line(fn(it.a), fn(it.b), style(it.st)); return; }
      var p0 = it.rings[0][0], q0 = fn(p0), n = it.n;
      if (n) { var q1 = fn([p0[0] + n[0], p0[1] + n[1], p0[2] + n[2]]); n = Z.norm([q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]]); }
      var st = style(it.st);
      if (st === it.st) { st = {}; for (var k in it.st) st[k] = it.st[k]; }
      st.holes = it.rings.slice(1).map(function (r) { return r.map(fn); });
      s.face(it.rings[0].map(fn), n, st);
    });
  }
  // The models in models3d.js are built pointing up (+y), their tip at y = 0. This turns one to point along aim
  // with its tip at tip; sunk: how far the tip is into a surface (what has gone in is not drawn).
  function aimed(tip, aim, sunk) {
    var a = Z.norm(aim), up = Math.abs(a[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0];
    var r = Z.norm(cross(a, up)), q = cross(r, a), cut = -(sunk || 0);
    return function (p) { var y = sunk ? Math.min(p[1], cut) : p[1]; return add(add(add(tip, r, p[0]), a, y), q, p[2]); };
  }
  var I = root.RZInstall;
  function visible(o) { return o.op === undefined || o.op > 0.001; }
  var MOVING = { zone: true }; // a tool moves through the room: its drawing order is worked out (zone)
  function pencil(s, o) { if (visible(o)) place(s, function (t) { I.pencil(t, 0, 0, 0, { opacity: o.op, layer: 5.6 }); }, aimed(o.tip, o.aim), MOVING); }
  // The drill: sunk is how far its bit is into the wood. tapeAt: a flag of blue painter's tape wrapped on the bit that
  // far from its tip (tapeK 0..1 as it is wrapped on).
  function drill(s, o) {
    if (!visible(o)) return;
    place(s, function (t) {
      I.drill(t, 0, 0, 0, { opacity: o.op, layer: 5.6 });
      var k = o.tapeK === undefined ? 1 : o.tapeK;
      if (o.tapeAt && k > 0) {
        var y = -o.tapeAt, st = { fill: '#4f8fd6', stroke: '#2f6db0', sw: 0.3, opacity: (o.op === undefined ? 1 : o.op) * Math.min(1, k * 1.5), layer: 5.65, sort: false };
        t.prism(I.ring(0, 0, 0.13, 8), y - 0.28, y, st, 'y');
        t.face([[0.12, y - 0.27, 0], [0.12 + 0.5 * k, y - 0.27, 0], [0.12 + 0.5 * k, y - 0.01, 0], [0.12, y - 0.01, 0]], null, st);
      }
    }, aimed(o.tip, o.aim, o.sunk), MOVING);
  }
  function screwdriver(s, o) { if (visible(o)) place(s, function (t) { I.screwdriver(t, 0, 0, 0, o.turn || 0, { opacity: o.op, layer: 5.6 }); }, aimed(o.tip, o.aim), MOVING); }
  // A screw going in at `at` along aim: depth 0 its point touching, 1 its head home. Only what is out is drawn.
  function screw(s, o) {
    if (!visible(o)) return;
    var head = -1.25 * (1 - Z.clamp(o.depth === undefined ? 1 : o.depth, 0, 1));
    place(s, function (t) { I.screw(t, 0, 0, head, 0, o.turn || 0, { opacity: o.op, layer: o.layer || 5.55 }); }, aimed(o.at, o.aim));
  }

  // ---------- marks on a surface (face: its normal) ----------
  function onFace(at, face, r, n) {
    var f = frameOn(Math.abs(face[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], face), pts = [];
    for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n; pts.push(add(add(add(at, f.d, r * Math.cos(a)), f.w, r * Math.sin(a)), f.n, 0.01)); }
    return { pts: pts, n: f.n };
  }
  // A pencil mark: a short line from at along `along` (down the face, by default), drawn as far as k.
  function mark(s, o) {
    var k = o.k === undefined ? 1 : o.k;
    if (!visible(o) || k <= 0.001) return;
    var face = o.face || [0, 0, 1], a = add(o.at, face, 0.01), b = add(a, o.along || [0, -1, 0], (o.length || 1.6) * k);
    s.line(a, b, { stroke: '#44403c', sw: 1.3, cap: 'round', opacity: o.op, layer: 4.4, sort: false });
  }
  function dot(s, o) { if (visible(o)) { var c = onFace(o.at, o.face || [0, 0, 1], 0.08, 8); s.face(c.pts, c.n, { fill: '#292524', shade: false, opacity: o.op, layer: 4.45, sort: false }); } }
  function hole(s, o) { if (visible(o)) { var c = onFace(o.at, o.face || [0, 0, 1], 0.11, 10); s.face(c.pts, c.n, { fill: '#44403c', shade: false, opacity: o.op, layer: 4.46, sort: false }); } }

  // ---------- the outside bracket ----------
  // The L bracket of the approved install guides (RZOutsideInstall.bracketL), on the face of the trim at x = at[0],
  // its top at box.bracketTop (level with the top of the trim). Its clip-in part is made as shallow as the outside blind's top
  // (box.zb to box.zf), so the blind it holds is the one mountBox describes. dz: how far out from the trim (being
  // brought to it); dy: how far below its place; hook, bend, hi: as bracketL (the clip-in moment).
  var OI = root.RZOutsideInstall;
  function shallow(box) {
    var zb0 = OI.ZB, zf0 = OI.ZF, face = box.face === undefined ? W.front : box.face;
    return function (z) { return z <= zb0 ? face + z * (box.zb - face) / zb0 : box.zb + (z - zb0) * (box.zf - box.zb) / (zf0 - zb0); };
  }
  function bracket(s, o) {
    if (!visible(o)) return;
    var box = o.box, mz = shallow(box), dy = (box.bracketTop - OI.TOP) - (o.dy || 0), dz = o.dz || 0;
    place(s, function (t) { OI.bracketL(t, o.at[0], { opacity: o.op, hook: o.hook, bend: o.bend, hi: o.hi }); },
      function (p) { return [p[0], p[1] + dy, mz(p[2]) + dz]; });
  }
  // Where a bracket's two screw holes are on the trim, for a bracket at x.
  function bracketHoles(x, box) {
    var face = box.face === undefined ? W.front : box.face;
    return OI.HY.map(function (y) { return [x, y - OI.TOP + box.bracketTop, face]; });
  }
  // Where the brackets go: 1 in in from each outer edge of the trim, and the middle when those two are more than
  // 32 in apart.
  function bracketMarks(box) {
    var a = box.x0 + OUT.past + OUT.bracketIn, b = box.x1 - OUT.past - OUT.bracketIn;
    return b - a > OUT.middleOver ? [a, (a + b) / 2, b] : [a, b];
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
  // A label beside a small thing (tape on a bit), joined to it by a hairline: its near edge gap px to one side
  // (side 1 right, -1 left; the other side when that one has no room), dy px up or down, so it never covers the point.
  function callout(cam, o) {
    var q = cam.project(o.at), op = o.op === undefined ? 1 : o.op;
    if (!q || op <= 0.001) return '';
    var side = o.side || 1, w = Math.round(textWidth(o.text, 14) + 18), gap = o.gap || 24, y = q[1] + (o.dy || 0);
    var room = function (sd) { var c = q[0] + sd * (gap + w / 2); return c - w / 2 >= PAD && c + w / 2 <= VW - PAD; };
    var x;
    if (!room(side) && room(-side)) side = -side; // the other side, when this one has no room
    if (room(side)) x = q[0] + side * (gap + w / 2);
    else { // no room either side: above or below it, kept inside the drawing
      x = Z.clamp(q[0], PAD + w / 2, VW - PAD - w / 2);
      y = q[1] + ((o.dy || 0) >= 0 ? 1 : -1) * Math.max(Math.abs(o.dy || 0), gap + 12);
    }
    op *= edgeFade(x, y, w, 24);
    if (op <= 0.001) return '';
    var beside = Math.abs(y - q[1]) < 24, ex = beside ? x - side * w / 2 : Z.clamp(q[0], x - w / 2 + 6, x + w / 2 - 6), ey = beside ? y : y + (y > q[1] ? -12 : 12);
    return '<g opacity="' + (Math.round(op * 100) / 100) + '"><line x1="' + q[0].toFixed(1) + '" y1="' + q[1].toFixed(1) + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" stroke="#1c1917" stroke-width="1"/>' +
      '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="2.4" fill="#1c1917"/></g>' + Z.label(x, y, o.text, { dark: o.dark, opacity: op });
  }
  // The depth card: is the frame deep enough for each kind of blind? The line just measured (from { a, b }, world
  // points) moves off the frame into the card's top row, its value with it; then a row per blind: its name, a bar
  // from the front edge back as deep as it needs, and whether it fits ("Needs ¼″ more" when it doesn't).
  // depth and each row's need: { in, cm }. k: { box, fly, rows: [..] }, each 0..1 (the beat sets them).
  // words: { frame, fits, needs ("Needs {x} more") }. One idea at a time: the rows come in on their own.
  function depthCard(cam, o) {
    var k = o.k || {}, op = o.op === undefined ? 1 : o.op, u = o.units === 'cm' ? 'cm' : 'in', w = o.words || {};
    if (op <= 0.001 || !(k.box > 0.001)) return '';
    var scale = Math.max.apply(null, [4, o.depth.in].concat(o.rows.map(function (r) { return r.need.in; }))); // the deepest of them fits
    var BL = 44, F = 290, X = function (v) { return F - (F - BL) * v / scale; }, rowH = 44, n = o.rows.length;
    var h = 22 + (n + 1) * rowH, y0 = 392 - h, x0 = X(o.depth.in), fy = y0 + 30;
    var txt = function (x, y, t, st) {
      st = st || {};
      return '<text x="' + x + '" y="' + y + '"' + (st.end ? ' text-anchor="end"' : '') + ' font-family="' + Z.FONT + '" font-size="' + (st.size || 14) + '" font-weight="' + (st.w || 600) + '" fill="' + (st.fill || '#1c1917') + '"' + (st.op !== undefined && st.op < 1 ? ' opacity="' + (Math.round(st.op * 100) / 100) + '"' : '') + '>' + Z.esc(t) + '</text>';
    };
    var out = '<g opacity="' + (Math.round(op * k.box * 100) / 100) + '"><rect x="24" y="' + y0 + '" width="432" height="' + h + '" rx="10" fill="#fff" filter="url(#rz-lift)"/>' +
      '<rect x="24" y="' + y0 + '" width="432" height="' + h + '" rx="10" fill="none" stroke="#e7e5e4"/>' + txt(306, fy + 5, w.frame || 'Your frame') + '</g>';
    // the measured line, flying from where it was measured to the card's top row
    var A = cam.project(o.from.a), B = cam.project(o.from.b), f = Z.ease(Z.clamp(k.fly || 0, 0, 1));
    if (A && B) {
      var mix = function (p, q) { return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; };
      var a = mix(A, [x0, fy]), b = mix(B, [F, fy]), dx = b[0] - a[0], dy = b[1] - a[1], ln = Math.sqrt(dx * dx + dy * dy) || 1, px = -dy / ln * 6, py = dx / ln * 6;
      var mid = [(A[0] + B[0]) / 2 - 46, (A[1] + B[1]) / 2], lab = mix(mid, [(x0 + F) / 2, fy - 16]);
      var L = function (p, q, extra) { return '<line ' + (extra || '') + 'x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" stroke="#4f46e5" stroke-width="' + (1.6 + 0.4 * f).toFixed(2) + '" stroke-linecap="round"/>'; };
      out += '<g opacity="' + (Math.round(op * 100) / 100) + '">' + L(a, b, 'data-flying ') + L([a[0] - px, a[1] - py], [a[0] + px, a[1] + py]) + L([b[0] - px, b[1] - py], [b[0] + px, b[1] + py]) +
        Z.label(lab[0], lab[1], fmt(o.depth[u], u, 'mark')) + '</g>';
    }
    // the frame's limit: one dotted line straight down from the measured line's window end, as far as the rows shown
    var shown = (k.rows || []).filter(function (v) { return v > 0.001; }).length, land = Z.clamp(((k.fly || 0) - 0.85) / 0.15, 0, 1);
    if (shown && land > 0) {
      out += '<line x1="' + x0 + '" y1="' + (fy + 7) + '" x2="' + x0 + '" y2="' + (fy + shown * rowH + 12) + '" stroke="#4f46e5" stroke-width="1.3" stroke-dasharray="3 2.5" opacity="' + (Math.round(op * land * 100) / 100) + '"/>';
    }
    o.rows.forEach(function (r, i) {
      var kr = (k.rows || [])[i] || 0;
      if (kr <= 0.001) return;
      var y = fy + (i + 1) * rowH, fits = r.need.in <= o.depth.in + 1e-9, show = Z.clamp(kr / 0.15, 0, 1);
      var grow = Z.ease(Z.clamp((kr - 0.1) / 0.45, 0, 1)), verdict = Z.clamp((kr - 0.7) / 0.2, 0, 1);
      var col = fits ? '#6366f1' : '#d97706', ink = fits ? '#3730a3' : '#92400e', xb = F - (F - X(r.need.in)) * grow;
      var g = '<g opacity="' + (Math.round(op * show * 100) / 100) + '">' +
        (grow > 0.001 ? '<rect x="' + xb.toFixed(1) + '" y="' + (y - 7) + '" width="' + (F - xb).toFixed(1) + '" height="14" rx="3" fill="' + col + '" opacity=".4"/>' : '') +
        txt(F - 6, y - 10, fmt(r.need[u], u, 'mark'), { end: true, size: 12, fill: ink, op: grow }) + txt(306, y + 1, r.name) +
        (verdict > 0.001 ? txt(306, y + 17, fits ? '✓ ' + (w.fits || 'Fits') : '✕ ' + (w.needs || 'Needs {x} more').replace('{x}', fmt(r.need[u] - o.depth[u], u, 'mark')), { size: 12, fill: fits ? '#4338ca' : '#b45309', op: verdict }) : '') + '</g>';
      out += g;
    });
    return out;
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

  // ---------- watermarks, on every guide's frames ----------
  // Visible: the mark on the tape case (above) and the store's logo, small and quiet, in the top right corner.
  // Invisible: an ID in the tenths of the first 64 path coordinates (each moved by at most 0.1 px), which survives a
  // copied drawing or a saved SVG (watermark.mjs reads it back); "rideauzebra.ca" at 0.6% opacity across the frame,
  // which survives a screenshot (raise the contrast to see it); a copyright note in the drawing's metadata.
  // RZParts.foreign (set by the theme's guard on a site that isn't the store) draws "rideauzebra.ca" over it all.
  var WATERMARK_ID = 0x2026, WORD = ((0x525A << 16) | WATERMARK_ID) >>> 0, CODE_WORD = 'rz-guide-kit-4c1e7a';
  var BITS = []; for (var r = 0; r < 2; r++) for (var bi = 31; bi >= 0; bi--) BITS.push((WORD >>> bi) & 1);
  function markId(svg) {
    var k = 0;
    return svg.replace(/ d="([^"]*)"/g, function (m, d) {
      if (k >= BITS.length) return m;
      return ' d="' + d.replace(/-?\d+(?:\.\d+)?/g, function (num) {
        if (k >= BITS.length) return num;
        var tenths = Math.round(parseFloat(num) * 10);
        if (Math.abs(tenths) % 2 !== BITS[k++]) tenths += 1;
        return String(tenths / 10);
      }) + '"';
    });
  }
  function watermarkId(svg) {
    var bits = [];
    svg.replace(/ d="([^"]*)"/g, function (m, d) {
      (d.match(/-?\d+(?:\.\d+)?/g) || []).forEach(function (num) { if (bits.length < 64) bits.push(Math.abs(Math.round(parseFloat(num) * 10)) % 2); });
      return m;
    });
    if (bits.length < 64) return null;
    var word = function (o) { var w = 0; for (var i = 0; i < 32; i++) w = (w * 2) + bits[o + i]; return w; };
    var a = word(0), b = word(32);
    return a === b && Math.floor(a / 65536) === 0x525A ? a % 65536 : null;
  }
  // the store's logo (snippets/logo-main.liquid), its shapes only, for the corner: 6115 × 1764 units from (71, 243)
  var LOGO_S = 16 / 1764;
  var LOGO = "<g> <g> <path d=\"M2179.2,980.7V244.3h264.0c61.7,0,114.6,9.8,158.8,29.4s78.2,47.8,102.0,84.6s35.7,81.5,35.7,134.1 c0,51.2-11.9,95.2-35.7,132.0s-57.8,65.2-102.0,85.2c-44.1,20-97.1,29.9-158.8,29.9h-234.5l24.2-25.2v266.1 H2179.2z M2232.9,717.7l-24.2-25.2h234.5c79.2,0,139.3-17.5,180.4-52.5s61.5-84.1,61.5-147.2 c0-63.8-20.5-113.0-61.5-147.8s-101.1-52.0-180.4-52.0h-234.5l24.2-26.3V717.7z M2690.5,980.7l-191.4-267.2h61.0 l191.4,267.2H2690.5z\"/> <path d=\"M2928.2,980.7V244.3h53.6v736.4H2928.2z\"/> <path d=\"M3230.1,980.7V244.3h291.4c77.8,0,146.2,15.7,205.1,47.3s104.6,75.0,137.3,130.4 c32.6,55.4,48.9,118.8,48.9,190.4c0,71.5-16.3,135.0-48.9,190.4c-32.6,55.4-78.3,98.8-137.3,130.4 s-127.2,47.3-205.1,47.3H3230.1z M3283.8,932.3h233.5c69.4,0,129.7-13.6,180.9-41.0 c51.1-27.3,90.8-65.0,118.8-113.0c28.0-48.0,42.0-103.2,42.0-165.6c0-62.4-14.0-117.6-42.0-165.6 c-28.0-48.0-67.6-85.7-118.8-113.0c-51.2-27.3-111.5-41.0-180.9-41.0h-233.5V932.3z\"/> <path d=\"M4144.3,932.3h454.4v48.3h-508.1V244.3h492.3v48.3h-438.6V932.3z M4138.0,583.0h398.7v47.3h-398.7V583.0z\"/> <path d=\"M4662.9,980.7l338.7-736.4h53.6l338.7,736.4h-57.8l-319.8-702.7h23.1l-318.7,702.7H4662.9z M4787.1,773.4 l17.8-45.2h440.7l17.8,45.2H4787.1z\"/> <path d=\"M5791.7,985.9c-91.1,0-163.0-26.6-215.6-79.9c-52.5-53.3-78.8-132.5-78.8-237.7V244.3h53.6v421.8 c0,91.8,21.0,159.9,63.1,204.0s101.6,66.2,178.8,66.2c76.4,0,135.7-22.0,177.7-66.2s63.1-112.2,63.1-204.0V244.3 h53.6v423.9c0,105.2-26.3,184.4-78.9,237.7C5955.8,959.3,5883.6,985.9,5791.7,985.9z\"/> </g>  <g> <path fill=\"#333333\" d=\"M2172.4,2007.0v-96.9l503.5-614.9l16.7,54.5h-512.4v-122.5h642.7v96.9l-503.5,614.9l-17.8-54.5 h535.8v122.5H2172.4z\"/> <path fill=\"#333333\" d=\"M3132.7,1885.6h440.0v121.4h-584.8v-779.8h569.2v121.4h-424.4V1885.6z M3121.5,1551.4h387.6v119.2 h-387.6V1551.4z\"/> <path fill=\"#333333\" d=\"M3752.1,2007.0v-779.8h365.3c93.5,0,164.8,18.3,213.8,55.1c49.0,36.7,73.5,85.9,73.5,147.6 c0,41.5-9.6,77.0-28.9,106.3s-45.1,51.9-77.4,67.9s-67.3,23.9-105.2,23.9l20.0-40.0 c43.8,0,83.1,7.9,118.0,23.9s62.5,39.1,82.9,69.6s30.6,68.3,30.6,113.6c0,66.8-25.6,118.8-76.8,155.9 c-51.2,37.1-127.3,55.7-228.3,55.7H3752.1z M3896.9,1893.4h233.9c54.2,0,95.8-8.9,124.7-26.7 c28.9-17.8,43.4-46.4,43.4-85.7c0-38.6-14.4-67.0-43.4-85.2c-28.9-18.1-70.5-27.3-124.7-27.3H3885.8v-112.5 h216.1c50.5,0,89.3-8.9,116.4-26.7c27.1-17.8,40.6-44.5,40.6-80.2c0-36.3-13.5-63.5-40.6-81.3 c-27.1-17.8-65.9-26.7-116.4-26.7h-204.9V1893.4z\"/> <path fill=\"#333333\" d=\"M4617.6,2007.0v-779.8h320.8c69.0,0,128.3,11.1,177.6,33.4c49.3,22.2,87.4,54.2,114.1,95.8 s40.1,90.9,40.1,148.1s-13.3,106.3-40.1,147.5s-64.8,72.8-114.1,94.7c-49.3,21.9-108.6,32.8-177.6,32.8h-240.6 l64.6-65.7v292.9H4617.6z M4762.5,1729.6l-64.6-69.0h233.9c63.8,0,111.9-13.7,144.2-41.2 c32.3-27.4,48.4-65.7,48.4-114.7c0-49.7-16.1-88-48.4-114.7c-32.3-26.7-80.3-40.1-144.2-40.1h-233.9l64.6-71.3 V1729.6z M5127.8,2007.0l-197.1-282.9h154.8l198.3,282.9H5127.8z\"/> <path fill=\"#333333\" d=\"M5339.5,2007.0l350.9-779.8h142.5l352.0,779.8h-151.5l-301.8-702.9h57.9l-300.7,702.9H5339.5z M5501.0,1826.5l39-113.6h421.0l38.9,113.6H5501.0z\"/> </g> </g> <g> <path fill=\"#1a1a1a\" d=\"M1995,455.9H71V245.0c0-1.1,0.9-2,2-2h1920c1.1,0,2,0.9,2,2V455.9z\"/> <rect x=\"71\" y=\"638.4\" fill=\"#1a1a1a\" width=\"1924\" height=\"212.8\"/> <rect x=\"71\" y=\"1003.3\" fill=\"#1a1a1a\" width=\"1924\" height=\"212.8\"/> <rect x=\"71\" y=\"1398.7\" fill=\"#1a1a1a\" width=\"1924\" height=\"212.8\"/> <path fill=\"#1a1a1a\" d=\"M1993,2007H73c-1.1,0-2-0.9-2-2v-210.8h1924V2005C1995,2006.1,1994.1,2007,1993,2007z\"/>  </g> ";
  var FONT = Z.FONT;
  function rows(text, opacity, size, attrs, weight) {
    var line = new Array(9).join(text + '   '), out = '<g ' + attrs + ' opacity="' + opacity + '" fill="#1c1917" font-family="' + FONT + '" font-size="' + size + '" font-weight="' + (weight || 600) + '" transform="rotate(-24 240 200)">';
    for (var y = -160; y <= 560; y += size * 3.2) out += '<text x="-260" y="' + y.toFixed(0) + '">' + line + '</text>';
    return out + '</g>';
  }
  function brand(svg) {
    var out = markId(svg) +
      '<metadata data-rz="' + CODE_WORD + '">© Rideau Zebra Inc. rideauzebra.ca. Guide drawings and code: all rights reserved.</metadata>' +
      rows('rideauzebra.ca', 0.006, 14, 'data-rz-pattern', 500) +
      // the logo, 16 px tall, in the top right corner, quiet
      '<g data-rz-corner opacity=".42" transform="translate(' + (471 - 6115 * LOGO_S).toFixed(1) + ' 7) scale(' + LOGO_S + ') translate(-71 -243)">' + LOGO + '</g>';
    if (root.RZParts && root.RZParts.foreign) out += rows('rideauzebra.ca', 0.35, 30, 'data-rz-foreign');
    return out;
  }
  // Every guide registered in RZScenes, on the kit or not, is drawn through brand; rawFrame keeps the plain drawing.
  function wrapScene(sc) {
    if (!sc || typeof sc.frame !== 'function' || sc.rawFrame) return sc;
    var raw = sc.frame;
    sc.rawFrame = raw;
    sc.frame = function (t, copy, units) { return brand(raw.call(sc, t, copy, units)); };
    return sc;
  }
  var scenes = root.RZScenes || {};
  Object.keys(scenes).forEach(function (k) { wrapScene(scenes[k]); });
  if (typeof Proxy !== 'undefined' && !scenes.__rzBranded) {
    Object.defineProperty(scenes, '__rzBranded', { value: true });
    root.RZScenes = new Proxy(scenes, { set: function (o, k, v) { o[k] = wrapScene(v); return true; } });
  }
  function unbranded(sc, t, units, copy) { return (sc.rawFrame || sc.frame).call(sc, t, copy || {}, units); }

  root.RZParts = {
    OUT: OUT, fmt: fmt, textWidth: textWidth, add: add, cross: cross, frameOn: frameOn,
    mountBox: mountBox, blind: blind, blindGhost: blindGhost, tape: tape, line3d: line3d,
    value: value, tag: tag, bubble: bubble, callout: callout, depthCard: depthCard, VW: VW, VH: VH,
    zone: zone, place: place, aimed: aimed, shallow: shallow, brand: brand, watermarkId: watermarkId, unbranded: unbranded, WATERMARK_ID: WATERMARK_ID, CODE_WORD: CODE_WORD, pencil: pencil, drill: drill, screwdriver: screwdriver, screw: screw,
    mark: mark, dot: dot, hole: hole, bracket: bracket, bracketHoles: bracketHoles, bracketMarks: bracketMarks
  };
})(typeof window !== 'undefined' ? window : globalThis);
