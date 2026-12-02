/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  The things in every guide, built in inches for scene3d.js: the room, a window with its trim and sill,
  the zebra blind, the tape. One window everywhere, so the guides feel like one room.

  Layers (drawn in this order; far to near inside each):
    0   floor and ceiling          1   inside the opening: window, sides, top of the frame
    0.5 floor boards, light        2   an inside-mount blind (sits inside the opening)
    3   the wall (with the opening cut out), baseboard
    4   trim, sill, apron          5   tape, outside-mount blind, anything in front of the wall
*/
(function (root) {
  'use strict';
  var Z = root.RZ3D;

  // The window. Opening 35 wide by 48 high, its bottom 30 in off the floor, 3 3/8 deep from the
  // front of the trim to the window.
  var WIN = { w: 35, h: 48, y0: 30, y1: 78, front: 0.75, back: -2.625, trim: 3.25 };

  var EDGE = '#b5afa9';

  function room(s) {
    var X0 = -110, X1 = 145, ZR = 230;
    s.face([[X0, 0, ZR], [X1, 0, ZR], [X1, 0, 0], [X0, 0, 0]], [0, 1, 0], { fill: '#e6dccd', shade: false, layer: 0 });
    s.face([[X0, 100, 0], [X1, 100, 0], [X1, 100, ZR], [X0, 100, ZR]], [0, -1, 0], { fill: '#efedea', shade: false, layer: 0 });
    for (var x = X0 + 4; x < X1; x += 6.5) s.line([x, 0.01, 0], [x, 0.01, ZR], { stroke: '#d4c7b3', sw: 0.7, layer: 0.5, sort: false });
    // sun through the window on the floor
    s.face([[3, 0.02, 8], [37, 0.02, 8], [48, 0.02, 58], [-6, 0.02, 58]], [0, 1, 0], { fill: '#ffffff', opacity: 0.45, shade: false, layer: 0.5, sort: false, filter: 'url(#rz-blur)' });
    // the wall, with the opening cut out
    s.face([[X0, 0, 0], [X1, 0, 0], [X1, 100, 0], [X0, 100, 0]], [0, 0, 1], {
      fill: '#f8f7f5', shade: false, layer: 3,
      holes: [[[0, WIN.y0, 0], [0, WIN.y1, 0], [WIN.w, WIN.y1, 0], [WIN.w, WIN.y0, 0]]]
    });
    // where the wall meets the ceiling, and the baseboard
    s.line([X0, 99.9, 0.05], [X1, 99.9, 0.05], { stroke: '#d6d3d1', sw: 0.8, layer: 3.5 });
    s.box([X0, 0, 0], [X1, 4.5, 0.55], { fill: '#ffffff', stroke: '#d6d3d1', sw: 0.5, layer: 3.5, skip: ['back', 'bottom', 'left', 'right'] });
  }

  // The window and everything that frames it. Inside-mount guides look into the opening, so its
  // sides and top are real faces: the tape and the blind sit against them.
  // o.sill false: a window with no sill (and no apron): the opening has a plain flat bottom, and the trim
  // runs round all four sides, its bottom piece like the top one.
  function windowFrame(s, o) {
    o = o || {};
    var noSill = o.sill === false;
    var w = WIN.w, y0 = WIN.y0, y1 = WIN.y1, f = WIN.front, b = WIN.back, t = WIN.trim, i = 1.75, g = b - 0.375;
    var inner = { stroke: EDGE, sw: 0.6, layer: 1 };
    // the window: glass, the returns of its frame, its frame
    s.face([[i, y0 + i, g], [w - i, y0 + i, g], [w - i, y1 - i, g], [i, y1 - i, g]], [0, 0, 1], { fill: '#e1e7ec', shade: false, stroke: EDGE, sw: 0.5, layer: 1 });
    s.face([[9, y0 + i, g + 0.01], [15, y0 + i, g + 0.01], [27, y1 - i, g + 0.01], [21, y1 - i, g + 0.01]], [0, 0, 1], { fill: '#ffffff', opacity: 0.42, shade: false, layer: 1, sort: false });
    s.face([[17.5, y0 + i, g + 0.01], [19, y0 + i, g + 0.01], [31, y1 - i, g + 0.01], [29.5, y1 - i, g + 0.01]], [0, 0, 1], { fill: '#ffffff', opacity: 0.32, shade: false, layer: 1, sort: false });
    s.face([[i, y1 - i, b], [w - i, y1 - i, b], [w - i, y1 - i, g], [i, y1 - i, g]], [0, -1, 0], { fill: '#f4f3f1', stroke: EDGE, sw: 0.4, layer: 1 });
    s.face([[i, y0 + i, g], [w - i, y0 + i, g], [w - i, y0 + i, b], [i, y0 + i, b]], [0, 1, 0], { fill: '#f4f3f1', stroke: EDGE, sw: 0.4, layer: 1 });
    s.face([[i, y0 + i, g], [i, y0 + i, b], [i, y1 - i, b], [i, y1 - i, g]], [1, 0, 0], { fill: '#f4f3f1', stroke: EDGE, sw: 0.4, layer: 1 });
    s.face([[w - i, y0 + i, b], [w - i, y0 + i, g], [w - i, y1 - i, g], [w - i, y1 - i, b]], [-1, 0, 0], { fill: '#f4f3f1', stroke: EDGE, sw: 0.4, layer: 1 });
    s.face([[0, y0, b], [w, y0, b], [w, y1, b], [0, y1, b]], [0, 0, 1], {
      fill: '#fbfbfa', stroke: EDGE, sw: 0.6, layer: 1,
      holes: [[[i, y0 + i, b], [i, y1 - i, b], [w - i, y1 - i, b], [w - i, y0 + i, b]]]
    });
    // the top of the frame and the sides, from the front of the trim back to the window
    s.face([[0, y1, f], [w, y1, f], [w, y1, b], [0, y1, b]], [0, -1, 0], { fill: '#ebe8e4', stroke: EDGE, sw: 0.6, layer: 1 });
    s.face([[0, y0, b], [0, y0, f], [0, y1, f], [0, y1, b]], [1, 0, 0], { fill: '#f1efec', stroke: EDGE, sw: 0.6, layer: 1 });
    s.face([[w, y0, f], [w, y0, b], [w, y1, b], [w, y1, f]], [-1, 0, 0], { fill: '#f1efec', stroke: EDGE, sw: 0.6, layer: 1 });

    // trim round the opening
    var trim = { fill: '#ffffff', stroke: EDGE, sw: 0.6, layer: 4 };
    var tb = noSill ? y0 - t : y0; // where the trim stops at the bottom
    s.face([[-t, tb, f], [w + t, tb, f], [w + t, y1 + t, f], [-t, y1 + t, f]], [0, 0, 1], {
      fill: '#ffffff', stroke: EDGE, sw: 0.6, layer: 4,
      holes: [[[0, y0, f], [0, y1, f], [w, y1, f], [w, y0, f]]]
    });
    s.face([[-t, tb, 0], [-t, tb, f], [-t, y1 + t, f], [-t, y1 + t, 0]], [-1, 0, 0], trim);
    s.face([[w + t, tb, f], [w + t, tb, 0], [w + t, y1 + t, 0], [w + t, y1 + t, f]], [1, 0, 0], trim);
    s.face([[-t, y1 + t, f], [w + t, y1 + t, f], [w + t, y1 + t, 0], [-t, y1 + t, 0]], [0, 1, 0], trim);
    if (noSill) {
      // the flat bottom of the opening, from the front of the trim back to the window, and the underside
      // of the bottom piece of trim
      s.face([[0, y0, b], [w, y0, b], [w, y0, f], [0, y0, f]], [0, 1, 0], { fill: '#f6f4f1', stroke: EDGE, sw: 0.6, layer: 1 });
      s.face([[-t, tb, 0], [w + t, tb, 0], [w + t, tb, f], [-t, tb, f]], [0, -1, 0], trim);
      return;
    }
    // the sill: runs back into the opening, sticks out in front of the trim
    var sx = t + 1.5, sz = 2;
    s.face([[-sx, y0, sz], [w + sx, y0, sz], [w + sx, y0, 0], [w, y0, 0], [w, y0, b], [0, y0, b], [0, y0, 0], [-sx, y0, 0]], [0, 1, 0], { fill: '#fdfdfc', stroke: EDGE, sw: 0.6, layer: 4 });
    s.box([-sx, y0 - 1, 0], [w + sx, y0, sz], { fill: '#ffffff', stroke: EDGE, sw: 0.6, layer: 4, skip: ['top', 'back'] });
    s.box([-t, y0 - 4.5, 0], [w + t, y0 - 1, 0.6], { fill: '#ffffff', stroke: EDGE, sw: 0.6, layer: 4, skip: ['top', 'back'] });
  }

  // A zebra blind: cassette at the top, fabric of opaque and sheer bands, a slim bottom rail.
  // o: x0, x1, top (y of the cassette's top), zf/zb (front and back of the cassette), drop (fabric
  // showing below the cassette), layer, opacity, ghost (an outline of the space it needs, not the blind).
  function blind(s, o) {
    var op = o.opacity === undefined ? 1 : o.opacity;
    if (op <= 0.001) return;
    var ch = 3.1, cy = o.top - ch, layer = o.layer || 2;
    if (o.ghost) {
      s.prism(Z.roundRect(o.zb, cy, o.zf, o.top, 0.9), o.x0, o.x1, { fill: '#c7d2fe', group: 'ghost', groupOpacity: op * 0.45, layer: layer + 0.2, sort: false });
      return;
    }
    var fz = o.zf - 0.7, drop = Math.max(0, o.drop || 0), yb = cy - drop;
    // fabric: bands are fixed to the fabric, so they travel with it as it unrolls
    if (drop > 0.05) {
      // from the rail up: an opaque band, then a sheer one, repeating; cut off at the cassette
      var P = 4.6, OPQ = 2.8, base = yb + 1.1, a0 = o.x0 + 0.35, a1 = o.x1 - 0.35;
      var band = function (lo, hi, st) {
        hi = Math.min(hi, cy);
        if (hi - lo > 0.01) s.face([[a0, lo, fz], [a1, lo, fz], [a1, hi, fz], [a0, hi, fz]], [0, 0, 1], st);
      };
      for (var lo = base; lo < cy; lo += P) {
        band(lo, lo + OPQ, { fill: '#e9e2d7', opacity: op * 0.96, layer: layer, sort: false });
        band(lo + OPQ, lo + P, { fill: '#ffffff', opacity: op * 0.4, shade: false, layer: layer, sort: false });
      }
    }
    // bottom rail
    s.prism(Z.roundRect(fz - 0.45, yb, fz + 0.45, yb + 1.1, 0.4), o.x0 + 0.25, o.x1 - 0.25, { fill: '#ebe8e3', stroke: EDGE, sw: 0.45, opacity: op, layer: layer, sort: false });
    // cassette: rounded front, flat back
    s.prism([[o.zb, cy], [o.zf - 1.0, cy], [o.zf - 0.35, cy + 0.25], [o.zf, cy + 0.9], [o.zf, o.top - 0.6], [o.zf - 0.35, o.top - 0.15], [o.zf - 0.9, o.top], [o.zb, o.top]],
      o.x0, o.x1, { fill: '#f6f5f2', stroke: EDGE, sw: 0.55, opacity: op, layer: layer, sort: false });
  }

  // A tape case: a plain rounded body in matte graphite. Along x (its width), outline in (z, y).
  function tapeCase(s, x0, x1, z0, y0, z1, y1, o) {
    s.prism(Z.roundRect(z0, y0, z1, y1, 0.75, 4), x0, x1, { fill: '#3b3734', stroke: '#1c1917', sw: 0.4, opacity: o.opacity, layer: o.layer || 5, sort: false });
  }

  root.RZModels = { WIN: WIN, room: room, windowFrame: windowFrame, blind: blind, tapeCase: tapeCase, EDGE: EDGE };
})(typeof window !== 'undefined' ? window : globalThis);

// Shared pieces for some guides, moved here from the scene files (they were copied identically in each).

(function (root) {
  'use strict';
  // ---- Outside-mount pieces, shared by the outside width and height guides (identical in both files;
  //      whichever loads first defines them). Candidates for models3d.js. ----
  if (!root.RZOutside) root.RZOutside = (function () {
    var Z = root.RZ3D, M = root.RZModels, W = M.WIN;
    var X0 = -W.trim - 2.5, X1 = W.w + W.trim + 2.5;  // 2 1/2 in past the trim each side: 46 1/2 in
    var TOP = W.y1 + W.trim + 2.5;                    // the pencil line, 2 1/2 in above the trim
    var ZB = 0.85, ZF = 3.75;                         // cassette on the wall, just clear of the trim
    var CH = 3.1, FULL = TOP - CH - W.y0;            // fabric drop that brings the rail down to the sill
    var HOOK = '#5f5852';                            // the tape's hook: dark enough to read on white trim

    // The blind on the wall, in front of the wall and trim.
    function blind(s, drop, op) {
      M.blind(s, { x0: X0, x1: X1, top: TOP, zb: ZB, zf: ZF, drop: drop, opacity: op, layer: 5 });
    }
    // A see-through outline of the whole blind, down to the sill: shows what it will cover, then goes.
    function ghost(s, op) {
      if (op <= 0.001) return;
      var st = { fill: '#c7d2fe', group: 'rz-out-ghost', groupOpacity: op * 0.45, layer: 5.2, sort: false };
      var cy = TOP - CH, fz = ZF - 0.7;
      s.face([[X0 + 0.35, W.y0, fz], [X1 - 0.35, W.y0, fz], [X1 - 0.35, cy, fz], [X0 + 0.35, cy, fz]], [0, 0, 1], st);
      s.prism(Z.roundRect(ZB, cy, ZF, TOP, 0.9), X0, X1, st);
    }
    // A tape case seen face on (outline in x, y; thickness along z), matte graphite.
    function caseFront(s, x0, y0, x1, y1, z0, z1, op) {
      var st = { fill: '#3b3734', stroke: '#1c1917', sw: 0.4, opacity: op, layer: 6, sort: false };
      var p = Z.roundRect(x0, y0, x1, y1, 0.8, 4), n = p.length, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      for (var i = 0; i < n; i++) {
        var a = p[i], b = p[(i + 1) % n], q = [b[1] - a[1], -(b[0] - a[0])], m = [(a[0] + b[0]) / 2 - cx, (a[1] + b[1]) / 2 - cy];
        if (q[0] * m[0] + q[1] * m[1] < 0) q = [-q[0], -q[1]];
        s.face([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], Z.norm([q[0], q[1], 0]), st);
      }
      s.face(p.map(function (v) { return [v[0], v[1], z1]; }), [0, 0, 1], st);
    }
    // Marks on a blade, measured from the hook: every inch (longer each 6) or every 2 cm (longer each 10).
    // Short blades (under a foot) get finer marks: every 1/4 in (longer at the inch) or every 1/2 cm.
    function ticks(units, len) {
      if (len < 12) return units === 'cm' ? { step: 0.5 / 2.54, long: 2 } : { step: 0.25, long: 4 };
      return units === 'cm' ? { step: 2 / 2.54, long: 5 } : { step: 1, long: 6 };
    }
    // A blade lying flat toward the room, along x from the hook at xh back to xc (the case end); 1 in wide.
    function bladeX(s, xh, xc, y, z, op, units) {
      var st = { fill: '#f3efe8', stroke: '#c9c3ba', sw: 0.4, opacity: op, layer: 6, sort: false };
      var lo = Math.min(xh, xc), hi = Math.max(xh, xc), dir = xc < xh ? -1 : 1, tk = ticks(units, hi - lo);
      s.face([[lo, y - 0.5, z], [hi, y - 0.5, z], [hi, y + 0.5, z], [lo, y + 0.5, z]], [0, 0, 1], st);
      for (var k = 1; k * tk.step < hi - lo; k++) {
        var x = xh + dir * k * tk.step, len = k % tk.long === 0 ? 0.55 : 0.28;
        s.line([x, y + 0.5, z + 0.01], [x, y + 0.5 - len, z + 0.01], { stroke: '#57534e', sw: 0.6, opacity: op, layer: 6, sort: false });
      }
    }
    // The same along y, hook at yh.
    function bladeY(s, yh, yc, x, z, op, units) {
      var st = { fill: '#f3efe8', stroke: '#c9c3ba', sw: 0.4, opacity: op, layer: 6, sort: false };
      var lo = Math.min(yh, yc), hi = Math.max(yh, yc), dir = yc < yh ? -1 : 1, tk = ticks(units, hi - lo);
      s.face([[x - 0.5, lo, z], [x + 0.5, lo, z], [x + 0.5, hi, z], [x - 0.5, hi, z]], [0, 0, 1], st);
      for (var k = 1; k * tk.step < hi - lo; k++) {
        var y = yh + dir * k * tk.step, len = k % tk.long === 0 ? 0.55 : 0.28;
        s.line([x - 0.5, y, z + 0.01], [x - 0.5 + len, y, z + 0.01], { stroke: '#57534e', sw: 0.6, opacity: op, layer: 6, sort: false });
      }
    }
    // The summary of a measurement, in the scene where it was taken: an indigo line from a to b that draws
    // itself (k: 0..1), with short end ticks across it (tick: unit direction of the ticks, about 1 in long).
    function sum(s, a, b, o) {
      var op = o.op === undefined ? 1 : o.op, k = o.k === undefined ? 1 : o.k;
      if (op <= 0.001 || k <= 0.001) return;
      var st = { stroke: '#4f46e5', sw: 1.4, opacity: op, layer: o.layer || 6.5, sort: false, cap: 'round' };
      var d = o.tick, h = 0.5, e = Z.lerp3(a, b, k);
      var tickAt = function (p) { s.line([p[0] - d[0] * h, p[1] - d[1] * h, p[2] - d[2] * h], [p[0] + d[0] * h, p[1] + d[1] * h, p[2] + d[2] * h], st); };
      s.line(a, e, st);
      tickAt(a);
      if (k >= 0.999) tickAt(b);
    }
    // Its value, a label at a world point moved off by (dx, dy) on screen so it sits clear of the line.
    function value(cam, p, text, o) {
      var q = cam.project(p);
      if (!q || (o.op !== undefined && o.op <= 0.001)) return '';
      return Z.label(q[0] + (o.off ? o.off[0] : 0), q[1] + (o.off ? o.off[1] : 0), text, { dark: o.dark, opacity: o.op, size: o.size });
    }
    return { X0: X0, X1: X1, TOP: TOP, ZB: ZB, ZF: ZF, CH: CH, FULL: FULL, HOOK: HOOK, blind: blind, ghost: ghost, caseFront: caseFront, bladeX: bladeX, bladeY: bladeY, sum: sum, value: value };
  })();
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  'use strict';
  // ---- A curtain on a track, for the curtain guides. The track hangs on the wall above the window (ABOVE the trim)
  //      or on the ceiling, and reaches PAST the trim on each side, so the open curtain gathers beside the window and
  //      leaves the glass clear. Two sheer panels, pleated, meet in the middle when closed. The numbers are common
  //      practice, not the store's (the owner will adjust them): 4 in above, 8 in past, 1/2 in off the floor. ----
  if (!root.RZCurtain) root.RZCurtain = (function () {
    var Z = root.RZ3D, M = root.RZModels, W = M.WIN;
    var ABOVE = 4, PAST = 8, GAP = 0.5;
    var X0 = -W.trim - PAST, X1 = W.w + W.trim + PAST;  // 57 1/2 in of track: the trim's 41 1/2 plus 8 twice
    var TRACK_Y = W.y1 + W.trim + ABOVE;               // 85 1/4 in off the floor: 4 in above the trim
    var CEIL_Y = 99.4;                                 // a track on the ceiling, just under it
    var ZT = 6.2;                                      // the track's front, clear of the sill (which reaches 2 in out)
    var ZB = 3.7, ZF = 5.2;                            // the pleats' back and front
    var RAIL = '#e9e6e2', EDGE = M.EDGE;

    // The track: a slim rail with end caps, on two wall brackets (or two clips up to the ceiling).
    function track(s, o) {
      o = o || {};
      var op = o.op === undefined ? 1 : o.op;
      if (op <= 0.001) return;
      var y = o.y === undefined ? TRACK_Y : o.y;
      var st = { fill: RAIL, stroke: EDGE, sw: 0.4, opacity: op, layer: 5.3 };
      s.box([X0 - 0.4, y - 1, ZT - 1.2], [X1 + 0.4, y, ZT], st);
      [X0 - 0.4, X1 + 0.4].forEach(function (x) {
        s.box([x - 0.35, y - 1.15, ZT - 1.35], [x + 0.35, y + 0.15, ZT + 0.15], { fill: '#dedad5', stroke: EDGE, sw: 0.4, opacity: op, layer: 5.35 });
      });
      [X0 + 5, X1 - 5].forEach(function (x) {
        if (o.ceiling) s.box([x - 0.6, y, ZT - 1], [x + 0.6, 100, ZT - 0.2], { fill: '#dedad5', stroke: EDGE, sw: 0.4, opacity: op, layer: 5.25 });
        else s.box([x - 0.6, y - 0.8, 0], [x + 0.6, y - 0.2, ZT - 1.2], { fill: '#dedad5', stroke: EDGE, sw: 0.4, opacity: op, layer: 5.25 });
      });
    }

    // One panel of sheer: n pleats from xa to xb (folds alternate between ZB and ZF), from the rail at y down to
    // bottom. The heading and the hem are a little denser than the fabric.
    function panel(s, xa, xb, y, bottom, op, n) {
      var top = y - 1.1, step = (xb - xa) / n;
      // Every pleat face is drawn (no back-face culling: a pleat turned away still shows through a sheer); the folds
      // read from two tones, the side facing the light and the side in shadow, and a soft crease at each fold.
      var lit = { fill: '#fdfcfa', opacity: 0.72 * op, layer: 5.1, shade: false };
      var dim = { fill: '#ebe7e1', opacity: 0.72 * op, layer: 5.1, shade: false };
      var head = { fill: '#f7f5f1', opacity: 0.9 * op, layer: 5.15, shade: false };
      var crease = { stroke: '#dcd6ce', sw: 0.45, opacity: 0.8 * op, layer: 5.16 };
      for (var i = 0; i < n; i++) {
        var xa_ = xa + i * step, xb_ = xa_ + step, za = i % 2 ? ZF : ZB, zb = i % 2 ? ZB : ZF, st = i % 2 ? dim : lit;
        s.face([[xa_, bottom, za], [xb_, bottom, zb], [xb_, top, zb], [xa_, top, za]], null, st);
        s.face([[xa_, top - 2.2, za + 0.02], [xb_, top - 2.2, zb + 0.02], [xb_, top, zb + 0.02], [xa_, top, za + 0.02]], null, head);
        s.face([[xa_, bottom, za + 0.02], [xb_, bottom, zb + 0.02], [xb_, bottom + 1.6, zb + 0.02], [xa_, bottom + 1.6, za + 0.02]], null, head);
        s.line([xb_, bottom, zb + 0.03], [xb_, top, zb + 0.03], crease);
      }
      s.line([xa, bottom, ZB + 0.03], [xa, top, ZB + 0.03], crease);
    }

    // The curtain: two panels meeting in the middle (open 0) or gathered at the ends (open 1).
    function curtain(s, o) {
      o = o || {};
      var op = o.op === undefined ? 1 : o.op;
      if (op <= 0.001) return;
      var y = o.y === undefined ? TRACK_Y : o.y, bottom = o.bottom === undefined ? GAP : o.bottom;
      var half = (X1 - X0) / 2, stack = half * 0.15, k = o.open || 0;
      var wp = Z.lerp(half, stack, k);
      panel(s, X0, X0 + wp, y, bottom, op, 10);
      panel(s, X1 - wp, X1, y, bottom, op, 10);
    }

    // A see-through outline of the whole curtain, closed: what it will cover.
    function ghost(s, o) {
      o = o || {};
      var op = o.op === undefined ? 1 : o.op;
      if (op <= 0.001) return;
      var y = o.y === undefined ? TRACK_Y : o.y, bottom = o.bottom === undefined ? GAP : o.bottom;
      var st = { fill: '#c7d2fe', group: 'rz-curtain-ghost', groupOpacity: op * 0.4, layer: 5.2, sort: false };
      s.face([[X0, bottom, 4.4], [X1, bottom, 4.4], [X1, y - 1, 4.4], [X0, y - 1, 4.4]], [0, 0, 1], st);
      s.box([X0 - 0.4, y - 1, ZT - 1.2], [X1 + 0.4, y, ZT], st);
    }

    return { ABOVE: ABOVE, PAST: PAST, GAP: GAP, X0: X0, X1: X1, TRACK_Y: TRACK_Y, CEIL_Y: CEIL_Y, ZT: ZT, ZB: ZB, ZF: ZF,
      track: track, curtain: curtain, ghost: ghost };
  })();
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  'use strict';
  // ---- Patio door pieces, shared by the patio inside and outside guides (identical in both files;
  //      whichever loads first defines them). Candidates for models3d.js. ----
  if (!root.RZPatio) root.RZPatio = (function () {
    var Z = root.RZ3D, M = root.RZModels, EDGE = M.EDGE;
    // A sliding patio door in the same room. The opening: 70 wide by 77 high, from the floor; 5 1/4 deep from
    // the front edge of its frame to the door. Casing 3 1/2 wide round the top and sides, down to the floor.
    var D = { w: 70, h: 77, front: 0.75, back: -4.5, trim: 3.5 };
    var FR = 1.75, SILL = 0.9;                       // the door's own frame round the opening; its threshold
    var IN_Z = -4.7, OUT_Z = -5.9;                   // faces of the sliding (room side) and fixed panels
    var SL = [FR, 36.5], FX = [33.5, D.w - FR];      // the sliding panel (left) and the fixed one (right)
    var HANDLE = { x: 2.9, y0: 31.25, y1: 40.75, front: -2.25 }; // a pull on the sliding panel, out to the room
    var GLASS = '#e1e7ec';

    // The room, with the door opening cut into the wall down to the floor, the baseboard stopping at the casing.
    function room(s) {
      var X0 = -130, X1 = 200, ZR = 260, w = D.w, h = D.h, b = D.back;
      var fl = { fill: '#e6dccd', shade: false, layer: 0 };
      s.face([[X0, 0, ZR], [X1, 0, ZR], [X1, 0, 0], [X0, 0, 0]], [0, 1, 0], fl);
      s.face([[0, 0, 0], [w, 0, 0], [w, 0, b], [0, 0, b]], [0, 1, 0], fl);
      s.face([[X0, 100, 0], [X1, 100, 0], [X1, 100, ZR], [X0, 100, ZR]], [0, -1, 0], { fill: '#efedea', shade: false, layer: 0 });
      for (var x = X0 + 4; x < X1; x += 6.5) {
        s.line([x, 0.01, 0], [x, 0.01, ZR], { stroke: '#d4c7b3', sw: 0.7, layer: 0.5, sort: false });
        if (x > 0 && x < w) s.line([x, 0.01, b], [x, 0.01, 0], { stroke: '#d4c7b3', sw: 0.7, layer: 0.5, sort: false });
      }
      // sun through the door on the floor
      s.face([[4, 0.02, 3], [66, 0.02, 3], [96, 0.02, 92], [-14, 0.02, 92]], [0, 1, 0], { fill: '#ffffff', opacity: 0.4, shade: false, layer: 0.5, sort: false, filter: 'url(#rz-blur)' });
      // the wall, the opening cut out of it
      s.face([[X0, 0, 0], [0, 0, 0], [0, h, 0], [w, h, 0], [w, 0, 0], [X1, 0, 0], [X1, 100, 0], [X0, 100, 0]], [0, 0, 1], { fill: '#f8f7f5', shade: false, layer: 3 });
      s.line([X0, 99.9, 0.05], [X1, 99.9, 0.05], { stroke: '#d6d3d1', sw: 0.8, layer: 3.5 });
      var bb = { fill: '#ffffff', stroke: '#d6d3d1', sw: 0.5, layer: 3.5, skip: ['back', 'bottom', 'left', 'right'] };
      s.box([X0, 0, 0], [-D.trim, 4.5, 0.55], bb);
      s.box([w + D.trim, 0, 0], [X1, 4.5, 0.55], bb);
    }

    // A panel of the door: its frame (stiles and rails) with the glass set in, at face depth z.
    function panel(s, x0, x1, z, layer) {
      var y0 = SILL, y1 = D.h - FR, st = 2.25, br = 3.25;
      var gi = [[x0 + st, y0 + br], [x1 - st, y0 + br], [x1 - st, y1 - st], [x0 + st, y1 - st]];
      var gz = z - 0.45;
      s.face(gi.map(function (p) { return [p[0], p[1], gz]; }), [0, 0, 1], { fill: GLASS, shade: false, stroke: EDGE, sw: 0.4, layer: layer, sort: false });
      // light on the glass
      var gx = x0 + st, gw = x1 - x0 - 2 * st, gb = y0 + br, gt = y1 - st;
      s.face([[gx + gw * 0.18, gb, gz + 0.01], [gx + gw * 0.34, gb, gz + 0.01], [gx + gw * 0.82, gt, gz + 0.01], [gx + gw * 0.66, gt, gz + 0.01]], [0, 0, 1], { fill: '#ffffff', opacity: 0.4, shade: false, layer: layer, sort: false });
      s.face([[gx + gw * 0.42, gb, gz + 0.01], [gx + gw * 0.47, gb, gz + 0.01], [gx + gw * 0.95, gt, gz + 0.01], [gx + gw * 0.9, gt, gz + 0.01]], [0, 0, 1], { fill: '#ffffff', opacity: 0.3, shade: false, layer: layer, sort: false });
      s.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], [0, 0, 1], {
        fill: '#fbfbfa', stroke: EDGE, sw: 0.5, layer: layer, sort: false,
        holes: [gi.map(function (p) { return [p[0], p[1], z]; })]
      });
    }

    // The door in its opening: the fixed panel behind, the sliding one in front with its handle, the door's
    // frame, the threshold; the opening's top and sides back to the door; the casing round it on the wall.
    function door(s) {
      var w = D.w, h = D.h, f = D.front, b = D.back, t = D.trim;
      // the threshold, between the door's frame at the bottom
      s.face([[FR, SILL, b], [w - FR, SILL, b], [w - FR, SILL, OUT_Z - 1.2], [FR, SILL, OUT_Z - 1.2]], [0, 1, 0], { fill: '#e7e4df', stroke: EDGE, sw: 0.4, layer: 1, sort: false });
      s.face([[FR, 0, b], [w - FR, 0, b], [w - FR, SILL, b], [FR, SILL, b]], [0, 0, 1], { fill: '#efedea', stroke: EDGE, sw: 0.4, layer: 1, sort: false });
      panel(s, FX[0], FX[1], OUT_Z, 1.05);
      panel(s, SL[0], SL[1], IN_Z, 1.1);
      // the sliding panel's edge where it passes the fixed one
      s.face([[SL[1], SILL, IN_Z], [SL[1], SILL, IN_Z - 1.1], [SL[1], h - FR, IN_Z - 1.1], [SL[1], h - FR, IN_Z]], [1, 0, 0], { fill: '#efedea', stroke: EDGE, sw: 0.4, layer: 1.1, sort: false });
      // the handle: a slim pull bar, 9 1/2 in long, on two short posts from a narrow plate on the panel's edge
      // (drawn after the opening's sides, which are behind it from the room)
      var H = HANDLE, mt = { fill: '#3f3b38', stroke: '#1c1917', sw: 0.35, layer: 1.35, sort: false };
      s.box([H.x - 0.42, H.y0 + 0.5, IN_Z], [H.x + 0.42, H.y1 - 0.5, IN_Z + 0.14], { fill: '#57524d', stroke: '#292524', sw: 0.35, layer: 1.35, sort: false });
      [H.y0 + 1.3, H.y1 - 1.3].forEach(function (y) {
        s.box([H.x - 0.2, y - 0.2, IN_Z + 0.14], [H.x + 0.2, y + 0.2, H.front - 0.7], mt);
      });
      s.prism(Z.roundRect(H.x - 0.3, H.front - 0.75, H.x + 0.3, H.front, 0.26, 3), H.y0, H.y1, mt, 'y');
      // the door's frame, round the panels
      s.face([[0, 0, b], [w, 0, b], [w, h, b], [0, h, b]], [0, 0, 1], {
        fill: '#fbfbfa', stroke: EDGE, sw: 0.6, layer: 1.2, sort: false,
        holes: [[[FR, SILL, b], [FR, h - FR, b], [w - FR, h - FR, b], [w - FR, SILL, b]]]
      });
      // the top of the opening and its sides, from the front edge back to the door
      s.face([[0, h, f], [w, h, f], [w, h, b], [0, h, b]], [0, -1, 0], { fill: '#ebe8e4', stroke: EDGE, sw: 0.6, layer: 1.3, sort: false });
      s.face([[0, 0, b], [0, 0, f], [0, h, f], [0, h, b]], [1, 0, 0], { fill: '#f1efec', stroke: EDGE, sw: 0.6, layer: 1.3, sort: false });
      s.face([[w, 0, f], [w, 0, b], [w, h, b], [w, h, f]], [-1, 0, 0], { fill: '#f1efec', stroke: EDGE, sw: 0.6, layer: 1.3, sort: false });
      // the casing on the wall, round the top and down both sides to the floor
      var cs = { fill: '#ffffff', stroke: EDGE, sw: 0.6, layer: 4 };
      s.face([[-t, 0, f], [0, 0, f], [0, h, f], [w, h, f], [w, 0, f], [w + t, 0, f], [w + t, h + t, f], [-t, h + t, f]], [0, 0, 1], cs);
      s.face([[-t, 0, 0], [-t, 0, f], [-t, h + t, f], [-t, h + t, 0]], [-1, 0, 0], cs);
      s.face([[w + t, 0, f], [w + t, 0, 0], [w + t, h + t, 0], [w + t, h + t, f]], [1, 0, 0], cs);
      s.face([[-t, h + t, f], [w + t, h + t, f], [w + t, h + t, 0], [-t, h + t, 0]], [0, 1, 0], cs);
    }

    // ---- the tape, in any direction ----
    function add(a, v, k) { return [a[0] + v[0] * k, a[1] + v[1] * k, a[2] + v[2] * k]; }
    function len(a, b) { var d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; return Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]); }
    // Marks from the end of the tape: short blades every 1/4 in (longer at the inch) or 1/2 cm (longer at the
    // cm); long ones every 1/2 in (longer at the inch) or every cm (longer at 5).
    function ticks(units, L) {
      if (L < 12) return units === 'cm' ? { step: 0.5 / 2.54, long: 2 } : { step: 0.25, long: 4 };
      return units === 'cm' ? { step: 1 / 2.54, long: 5 } : { step: 0.5, long: 2 };
    }
    // A blade 1 in wide from a to b, across wv, its face toward n; marks on its +wv edge, counted from `from`
    // (the end of the tape) when given.
    function blade(s, a, b, wv, n, units, op, layer, from) {
      var L = len(a, b);
      if (L < 0.01 || op <= 0.001) return;
      var d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L, (b[2] - a[2]) / L];
      s.face([add(a, wv, -0.5), add(b, wv, -0.5), add(b, wv, 0.5), add(a, wv, 0.5)], n, { fill: '#f3efe8', stroke: '#c9c3ba', sw: 0.4, opacity: op, layer: layer, sort: false });
      if (from === false) return;
      var tk = ticks(units, L), ls = { stroke: '#57534e', sw: 0.55, opacity: op, layer: layer, sort: false };
      for (var k = 1; k * tk.step < L - 0.1; k++) {
        var p = add(add(a, d, k * tk.step), n, 0.01), ln = k % tk.long === 0 ? 0.55 : 0.28;
        s.line(add(p, wv, 0.5), add(p, wv, 0.5 - ln), ls);
      }
    }
    // The end of the tape at a: a dark tab across the blade, bent toward n.
    function hook(s, a, wv, n, op, layer) {
      if (op <= 0.001) return;
      s.face([add(a, wv, -0.6), add(a, wv, 0.6), add(add(a, wv, 0.6), n, 0.7), add(add(a, wv, -0.6), n, 0.7)], null, { fill: '#5f5852', stroke: '#3b3734', sw: 0.4, opacity: op, layer: layer, sort: false, shade: false });
    }
    // The tape case at p, the blade going in along d, across wv, sitting on the surface its face n is on.
    function tapeCase(s, p, d, wv, n, op, layer) {
      if (op <= 0.001) return;
      var tmp = new Z.Scene();
      M.tapeCase(tmp, -0.8, 0.8, 0, -2.9, 2.9, 0, { opacity: op, layer: layer });
      var fn = function (q) { return add(add(add(p, wv, q[0]), d, q[2]), n, -q[1]); };
      tmp.items.forEach(function (it) {
        var p0 = it.rings[0][0], q0 = fn(p0), nn = it.n;
        if (nn) { var q1 = fn([p0[0] + nn[0], p0[1] + nn[1], p0[2] + nn[2]]); nn = [q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]]; }
        s.face(it.rings[0].map(fn), nn, it.st);
      });
    }

    // ---- the summary of a measurement, and its value ----
    function sum(s, a, b, o) {
      var op = o.op === undefined ? 1 : o.op, k = o.k === undefined ? 1 : o.k;
      if (op <= 0.001 || k <= 0.001) return;
      var st = { stroke: '#4f46e5', sw: o.sw || 1.4, opacity: op, layer: o.layer || 6.5, sort: false, cap: 'round' };
      var d = o.tick, h = 0.5, e = Z.lerp3(a, b, k);
      var tickAt = function (p) { s.line(add(p, d, -h), add(p, d, h), st); };
      s.line(a, e, st);
      tickAt(a);
      if (k >= 0.999) tickAt(b);
    }
    function value(cam, p, text, o) {
      var q = cam.project(p);
      if (!q || (o.op !== undefined && o.op <= 0.001)) return '';
      return Z.label(q[0] + (o.off ? o.off[0] : 0), q[1] + (o.off ? o.off[1] : 0), text, { dark: o.dark, opacity: o.op, size: o.size });
    }
    // How wide a value label is on screen (as scene3d draws it), and a tag beside a chosen value: to its right
    // with a gap, or to its left when the right has no room; never on the value.
    function labelWidth(text, size) {
      var w = 0;
      for (var i = 0; i < text.length; i++) { var c = text.charAt(i); w += /[0-9]/.test(c) ? 0.58 : c === ' ' ? 0.28 : /[⅛¼⅜½⅝¾⅞]/.test(c) ? 0.62 : /[″"]/.test(c) ? 0.3 : 0.62; }
      return Math.round(w * (size || 14) + 18);
    }
    function tagBeside(lx, ly, valueText, tagText, op, VW) {
      if (op <= 0.001) return '';
      var lw = labelWidth(valueText, 14), tw = Math.round(tagText.length * 11 * 0.72 + 34), gap = 10;
      var tx = lx + lw / 2 + gap + tw / 2;
      if (tx + tw / 2 > VW - 4) tx = lx - lw / 2 - gap - tw / 2;
      return Z.tag(tx, ly, tagText, { opacity: op });
    }
    // The close-up of the tape, beside where it is read: along the tape on screen (from world a to b, the way
    // the numbers grow), off to the side `side` (a screen direction), kept whole inside the picture.
    function closeUp(cam, a, b, side, VW, VH, o) {
      var at = cam.project(b);
      if (!at || o.opacity <= 0) return '';
      var d = Z.dirOf(cam, a, b), dl = Math.sqrt(d[0] * d[0] + d[1] * d[1]) || 1, ux = d[0] / dl, uy = d[1] / dl;
      var vx = -uy, vy = ux;
      if (vx * side[0] + vy * side[1] < 0) { vx = -vx; vy = -vy; }
      var L = o.w || 216, T = 82, off = T / 2 + (o.gap || 26);
      var ex = Math.abs(ux) * L / 2 + Math.abs(vx) * T / 2 + 8, ey = Math.abs(uy) * L / 2 + Math.abs(vy) * T / 2 + 8;
      var cx = Z.clamp(at[0] + vx * off + (o.dx || 0), ex, VW - ex), cy = Z.clamp(at[1] + vy * off + (o.dy || 0), ey, VH - ey - 16);
      var z = {}; for (var k in o) z[k] = o[k];
      z.from = at; z.dir = d;
      var out = Z.zoom(cx, cy, z);
      // a tag (Fits) past the reading, on the far side of the close-up from the tape: clear of the tape and case
      if (o.tagText && o.tagOp > 0) {
        var tx = Z.clamp(cx + vx * (T / 2 + 50), 70, VW - 70), ty = Z.clamp(cy + vy * (T / 2 + 50), 16, VH - 16);
        out += Z.tag(tx, ty, o.tagText, { opacity: o.tagOp });
      }
      return out;
    }
    return {
      D: D, FR: FR, SILL: SILL, IN_Z: IN_Z, HANDLE: HANDLE, room: room, door: door, add: add,
      blade: blade, hook: hook, tapeCase: tapeCase, sum: sum, value: value, closeUp: closeUp, labelWidth: labelWidth, tagBeside: tagBeside
    };
  })();
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  'use strict';
  // ---- Install pieces, shared by both install guides (whichever loads first defines them; keep the two
  //      copies identical). Candidates for models3d.js. Everything points up into the top of the frame. ----
  if (!root.RZInstall) root.RZInstall = (function () {
    var EDGE = '#57534e', METAL = '#a39d96';
    // A regular polygon outline in (x, z), for prisms that run along y.
    function ring(cx, cz, r, n, rot) {
      var pts = [];
      for (var i = 0; i < n; i++) { var a = (rot || 0) + i * 2 * Math.PI / n; pts.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); }
      return pts;
    }
    // Blend two #hex colours (k 0..1), to tint the parts that meet.
    function mix(a, b, k) {
      if (!k) return a;
      var h = function (c, i) { return parseInt(c.slice(1 + 2 * i, 3 + 2 * i), 16); };
      return '#' + [0, 1, 2].map(function (i) { var v = Math.round(h(a, i) + (h(b, i) - h(a, i)) * k); return (v < 16 ? '0' : '') + v.toString(16); }).join('');
    }
    var TINT = '#6366f1';
    function st(fill, o, extra) {
      var s = { fill: fill, stroke: EDGE, sw: 0.35, opacity: o.opacity, layer: o.layer || 2.3, sort: false };
      for (var k in extra) s[k] = extra[k];
      return s;
    }
    // Turn about a line along x through (y, z) by deg (positive tips the front, +z, down), then move by dy, dz.
    function tiltX(deg, py, pz, dy, dz) {
      var a = deg * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
      return function (p) {
        var y = p[1] - py, z = p[2] - pz;
        return [p[0], py + y * c - z * sn + (dy || 0), pz + y * sn + z * c + (dz || 0)];
      };
    }
    // A thin strip of sheet metal: a path of (y, z) points, as wide as x0..x1. Both sides drawn.
    function strip(s, path, x0, x1, sty) {
      for (var i = 0; i < path.length - 1; i++) {
        var a = path[i], b = path[i + 1];
        s.face([[x0, a[0], a[1]], [x1, a[0], a[1]], [x1, b[0], b[1]], [x0, b[0], b[1]]], null, sty);
      }
    }

    // How a clip-in blind meets its bracket. The blind's top (its cassette) has a lip along the back and one
    // along the front: each a small upright with its edge turned outward. The bracket is a small plate screwed
    // up into the frame, with a fixed hook on one side (its toe turned in under that lip) and a spring clip on
    // the other (it snaps over the other lip). Clipped in, the blind's top is DROP below the frame.
    var DROP = 0.78;
    function geom(zb, zf) {
      var p0 = zb - 0.02, p1 = zf - 1.05, pc = (p0 + p1) / 2;
      return { rb: zb + 0.4, rf: zf - 1.0, p0: p0, p1: p1, pc: pc, holes: [pc - 0.4, pc + 0.4] };
    }
    // The bracket, centred on xc. o: hook ('back', the default, or 'front': where the fixed hook is),
    // dy (lift it into place), bend (0..1, the spring clip pushed open), screws (0..1, or [a, b]: screw heads),
    // hi { hook, clip } (0..1, tint that part to show what meets what), opacity.
    function bracket(s, xc, top, zb, zf, o) {
      o = o || {};
      if (o.opacity !== undefined && o.opacity <= 0.001) return;
      var g = geom(zb, zf), y = top + (o.dy || 0), ct = y - DROP, w = 0.5, op = o.opacity;
      var hookBack = o.hook !== 'front';
      var sH = hookBack ? -1 : 1, zH = hookBack ? g.rb : g.rf; // the fixed hook's side and its lip
      var sS = -sH, zS = hookBack ? g.rf : g.rb;              // the spring clip's side and its lip
      var hi = o.hi || {};
      var mk = function (layer, k) { return st(mix(METAL, TINT, k), { opacity: op, layer: layer }); };
      var layerOf = function (side) { return side < 0 ? 1.95 : 2.3; }; // behind the blind at the back, over it at the front
      // the plate, with its two screw holes (or the screw heads once they are in)
      s.box([xc - w, y - 0.07, g.p0], [xc + w, y, g.p1], mk(1.9));
      g.holes.forEach(function (z, i) {
        s.face(ring(xc, z, 0.11, 10).map(function (p) { return [p[0], y - 0.075, p[1]]; }), [0, -1, 0], { fill: '#44403c', shade: false, opacity: op, layer: 1.91, sort: false });
        var sk = Array.isArray(o.screws) ? o.screws[i] : o.screws; // one value for both screws, or one each
        if (sk) s.face(ring(xc, z, 0.17, 10).map(function (p) { return [p[0], y - 0.08, p[1]]; }), [0, -1, 0], { fill: '#8a837c', stroke: EDGE, sw: 0.3, opacity: (op === undefined ? 1 : op) * sk, layer: 1.92, sort: false });
      });
      // the fixed hook: a leg down, a toe turned in under the lip
      var a = zH + sH * 0.35, b = zH + sH * 0.42, c = zH + sH * 0.12;
      s.box([xc - w, y - 0.64, Math.min(a, b)], [xc + w, y - 0.07, Math.max(a, b)], mk(layerOf(sH), hi.hook));
      s.box([xc - w, y - 0.64, Math.min(c, b)], [xc + w, y - 0.57, Math.max(c, b)], mk(layerOf(sH), hi.hook));
      // the spring clip: a leaf down and out, a catch turned in under the other lip; bend swings it open
      var rot = tiltX(-sS * 16 * (o.bend || 0), y - 0.07, zS - sS * 0.1);
      var R = function (path) { return path.map(function (q) { var p = rot([0, q[0], q[1]]); return [p[1], p[2]]; }); };
      var leaf = R([[y - 0.07, zS - sS * 0.1], [ct + 0.42, zS + sS * 0.36], [ct + 0.16, zS + sS * 0.40], [ct + 0.16, zS + sS * 0.22]]);
      var sty = st(mix(METAL, TINT, hi.clip), { opacity: op, layer: layerOf(sS) }, { shade: false });
      strip(s, leaf, xc - w * 0.8, xc + w * 0.8, sty);
      // at the front, a slim release tab follows the blind's rounded front and only just shows below it
      if (sS > 0) strip(s, R([[ct + 0.16, zS + 0.40], [ct + 0.02, zf - 0.38], [ct - 0.25, zf - 0.08], [ct - 0.45, zf + 0.08]]), xc - w * 0.5, xc + w * 0.5, sty);
    }
    // The two lips along the top of the blind (it moves with the blind: build it with the blind).
    // o.hi { back, front } (0..1) tints a lip.
    function lips(s, x0, x1, ct, zb, zf, o) {
      var g = geom(zb, zf), hi = o.hi || {};
      [[g.rb, -1, hi.back], [g.rf, 1, hi.front]].forEach(function (r) {
        var z = r[0], d = r[1], sty = { fill: mix('#efece7', '#a5b4fc', r[2]), stroke: EDGE, sw: 0.3, opacity: o.opacity, layer: 2.25, sort: false };
        s.box([x0, ct, Math.min(z, z + d * 0.1)], [x1, ct + 0.3, Math.max(z, z + d * 0.1)], sty);
        s.box([x0, ct + 0.22, Math.min(z, z + d * 0.3)], [x1, ct + 0.3, Math.max(z, z + d * 0.3)], sty);
      });
    }
    // The end caps of the blind's top, a shade darker, a touch larger than the cassette (o.only: 'left').
    function endCaps(s, x0, x1, ct, zb, zf, o) {
      var cy = ct - 3.1, e = 0.05;
      var prof = [[zb - e, cy - e], [zf - 1.0, cy - e], [zf - 0.33, cy + 0.22], [zf + e, cy + 0.9], [zf + e, ct - 0.6], [zf - 0.33, ct - 0.12], [zf - 0.9, ct + e], [zb - e, ct + e]];
      var sty = { fill: '#dedad4', stroke: EDGE, sw: 0.35, opacity: o.opacity, layer: 2.24, sort: false };
      s.prism(prof, x0 - 0.14, x0 + 0.01, sty);
      if (o.only !== 'left') s.prism(prof, x1 - 0.01, x1 + 0.14, sty);
    }
    // A pencil, plain graphite, sharpened end up.
    function pencil(s, x, z, tipY, o) {
      o = o || {};
      if (o.opacity !== undefined && o.opacity <= 0.001) return;
      s.prism(ring(x, z, 0.2, 6), tipY - 6, tipY - 0.75, st('#3b3734', o, { sw: 0.3 }), 'y');
      s.prism(ring(x, z, 0.13, 6), tipY - 0.75, tipY - 0.3, st('#d8c9b1', o, { sw: 0.25 }), 'y');
      s.prism(ring(x, z, 0.05, 6), tipY - 0.3, tipY, st('#292524', o, { sw: 0.2 }), 'y');
    }
    // A compact straight drill-driver: a rounded body, a battery base, a steel chuck and a thin bit.
    function drill(s, x, z, tipY, o) {
      o = o || {};
      if (o.opacity !== undefined && o.opacity <= 0.001) return;
      var Z = root.RZ3D;
      s.prism(Z.roundRect(x - 1.15, z - 1.25, x + 1.15, z + 1.25, 0.55, 3), tipY - 12.2, tipY - 10.6, st('#2f2b29', o), 'y');
      s.prism(Z.roundRect(x - 0.9, z - 1.0, x + 0.9, z + 1.0, 0.6, 3), tipY - 10.6, tipY - 3.3, st('#3b3734', o), 'y');
      s.prism(ring(x, z, 0.5, 8, Math.PI / 8), tipY - 3.3, tipY - 2.3, st('#8a837c', o), 'y');
      s.prism(ring(x, z, 0.09, 6), tipY - 2.3, tipY, st('#a8a29e', o, { sw: 0.2 }), 'y');
    }
    // A screwdriver: graphite handle with flat faces (rot turns it), steel shaft.
    function screwdriver(s, x, z, tipY, rot, o) {
      o = o || {};
      if (o.opacity !== undefined && o.opacity <= 0.001) return;
      s.prism(ring(x, z, 0.55, 6, rot), tipY - 6.6, tipY - 2.3, st('#3b3734', o), 'y');
      s.prism(ring(x, z, 0.32, 6, rot), tipY - 2.3, tipY - 1.9, st('#57534e', o), 'y');
      s.prism(ring(x, z, 0.09, 6, rot), tipY - 1.9, tipY, st('#a8a29e', o, { sw: 0.2 }), 'y');
    }
    // A screw for the brackets: a round head (a cross in it, turned by rot) and a threaded shank of length L
    // above it, pointing up. headY: the top of the head. Only the part below visTop is drawn (the rest is
    // already in the bracket and the frame).
    function screw(s, x, z, headY, visTop, rot, o) {
      o = o || {};
      if (o.opacity !== undefined && o.opacity <= 0.001) return;
      var L = 1.25, tipY = headY + L, end = Math.min(tipY, visTop), sty = st('#8a837c', o, { sw: 0.3 });
      s.prism(ring(x, z, 0.17, 10, rot), headY - 0.06, headY, sty, 'y');
      var c = Math.cos(rot) * 0.11, sn = Math.sin(rot) * 0.11, y = headY - 0.062, sl = { stroke: '#44403c', sw: 0.9, opacity: o.opacity, layer: o.layer || 2.3, sort: false };
      s.line([x - c, y, z - sn], [x + c, y, z + sn], sl);
      s.line([x + sn, y, z - c], [x - sn, y, z + c], sl);
      if (end <= headY) return;
      var shankTop = Math.min(end, tipY - 0.2);
      if (shankTop > headY) s.prism(ring(x, z, 0.065, 8, rot), headY, shankTop, sty, 'y');
      // the thread: thin rings along the shank
      for (var ty = headY + 0.12; ty < Math.min(end, tipY - 0.15); ty += 0.11) s.prism(ring(x, z, 0.085, 8, rot), ty, ty + 0.02, sty, 'y');
      // the point
      if (end > tipY - 0.2) s.prism(ring(x, z, 0.035, 6, rot), tipY - 0.2, end, sty, 'y');
    }
    // A pencil mark on the underside of the top of the frame: a line front to back, the whole depth of the
    // frame, crossed at z by a line twice as wide as a bracket, so a bracket centred on it leaves it showing
    // on every side.
    function mark(s, x, z, y, o) {
      o = o || {};
      if (o.opacity !== undefined && o.opacity <= 0.001) return;
      var WN = root.RZModels.WIN, l = { stroke: '#44403c', sw: 1.3, cap: 'round', opacity: o.opacity, layer: 1.85, sort: false };
      s.line([x, y - 0.01, WN.back + 0.15], [x, y - 0.01, WN.front - 0.08], l);
      s.line([x - 1, y - 0.01, z], [x + 1, y - 0.01, z], l);
    }
    // A pencil dot (through a bracket's screw hole), and a drilled hole.
    function dot(s, x, z, y, o) {
      o = o || {};
      if (o.opacity !== undefined && o.opacity <= 0.001) return;
      s.face(ring(x, z, 0.08, 8).map(function (p) { return [p[0], y - 0.009, p[1]]; }), [0, -1, 0], { fill: '#292524', shade: false, opacity: o.opacity, layer: 1.86, sort: false });
    }
    function hole(s, x, z, y, o) {
      o = o || {};
      if (o.opacity !== undefined && o.opacity <= 0.001) return;
      s.face(ring(x, z, 0.13, 8).map(function (p) { return [p[0], y - 0.008, p[1]]; }), [0, -1, 0], { fill: '#44403c', shade: false, opacity: o.opacity, layer: 1.87, sort: false });
    }
    // Build something into its own scene, then add it to s with every point moved by fn (to tilt it).
    function transformed(s, build, fn) {
      var tmp = new root.RZ3D.Scene();
      build(tmp);
      tmp.items.forEach(function (it) {
        if (it.kind === 'line') { s.line(fn(it.a), fn(it.b), it.st); return; }
        var p0 = it.rings[0][0], q0 = fn(p0), n = it.n;
        if (n) { var q1 = fn([p0[0] + n[0], p0[1] + n[1], p0[2] + n[2]]); n = [q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]]; }
        var stc = {}; for (var k in it.st) stc[k] = it.st[k];
        stc.holes = it.rings.slice(1).map(function (r) { return r.map(fn); });
        s.face(it.rings[0].map(fn), n, stc);
      });
    }
    return {
      DROP: DROP, geom: geom, bracket: bracket, lips: lips, endCaps: endCaps, pencil: pencil, drill: drill,
      screwdriver: screwdriver, screw: screw, mark: mark, dot: dot, hole: hole, transformed: transformed, tiltX: tiltX, ring: ring, strip: strip
    };
  })();
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  'use strict';
  // ---- Outside-mount install pieces, shared by the two outside install guides (whichever loads first defines
  //      them; keep the two copies identical). Needs root.RZInstall. ----
  if (!root.RZOutsideInstall) root.RZOutsideInstall = (function () {
    var Z = root.RZ3D, M = root.RZModels, W = M.WIN, I = root.RZInstall;
    var EDGE = '#57534e', METAL = '#a39d96';
    var TRIM_TOP = W.y1 + W.trim;                 // 81 1/4 in off the floor
    var TOP = TRIM_TOP + 2.5;                     // the pencil line: 2 1/2 in above the trim
    var EDGE_L = -W.trim, EDGE_R = W.w + W.trim;  // the trim's outer edges
    var X0 = EDGE_L - 2.5, X1 = EDGE_R + 2.5;     // the blind: 2 1/2 in past the trim each side (46 1/2 in)
    var XS = [EDGE_L - 0.75, (X0 + X1) / 2, EDGE_R + 0.75]; // 3/4 in past the trim; the middle
    var HY = [TOP - 1.05, TOP - 1.7];             // a bracket's two screw holes, low on its leg: clear of the hook
                                                  // and the clip that hang under its plate, so both always show
    var ZB = 0.85, ZF = ZB + 2.75;                // the blind's top, back and front: clear of the trim
    var CT = TOP - I.DROP;                        // the blind's top, clipped in under the brackets

    // Build into a scene of its own, then add it to s with every layer raised by d (the inside guides' parts
    // sit behind the wall's layer; on the wall they must come in front of it, in the same order).
    function lifted(s, build, d) {
      var tmp = new Z.Scene();
      build(tmp);
      tmp.items.forEach(function (it) {
        var st = {}; for (var k in it.st) st[k] = it.st[k];
        st.layer = (st.layer || 0) + d;
        if (it.kind === 'line') { s.line(it.a, it.b, st); return; }
        st.holes = it.rings.slice(1);
        s.face(it.rings[0], it.n, st);
      });
    }
    // Something built pointing up (+y) at x = z = 0, turned to point into the wall at (x, y): built y is how
    // far into the wall (-z). back: built pointing up but turned the other way (its +y toward the room).
    function atWall(s, x, y, build, back) {
      I.transformed(s, build, back
        ? function (p) { return [x + p[0], y - p[2], p[1]]; }
        : function (p) { return [x + p[0], y + p[2], -p[1]]; });
    }
    // The L bracket, its back flat on the wall, centred on xc, its top on the pencil line. Its upright leg
    // carries two slotted screw holes; the plate on top runs out from the wall to the clip-in part, the same
    // true-size hook (back) and spring clip (front) as the inside brackets, which the blind's top clips into.
    // o: dz (out from the wall), dy (below the line), screws [a, b] (0..1, the heads), hook, bend, hi, opacity.
    function bracketL(s, xc, o) {
      o = o || {};
      var op = o.opacity === undefined ? 1 : o.opacity;
      if (op <= 0.001) return;
      var dz = o.dz || 0, dy = o.dy || 0, yT = TOP + dy, w = 0.5, th = 0.07, zf = dz + th, legB = yT - 2.1;
      var st = { fill: METAL, stroke: EDGE, sw: 0.35, opacity: op, layer: 5.1 };
      var slot = function (y) { return Z.roundRect(xc - 0.1, y - 0.19, xc + 0.1, y + 0.19, 0.09, 2).map(function (p) { return [p[0], p[1], zf]; }); };
      s.face([[xc - w, legB, zf], [xc + w, legB, zf], [xc + w, yT - th, zf], [xc - w, yT - th, zf]], [0, 0, 1],
        { fill: METAL, stroke: EDGE, sw: 0.35, opacity: op, layer: 5.1, holes: [slot(HY[0] + dy), slot(HY[1] + dy)] });
      s.box([xc - w, legB, dz], [xc + w, yT - th, zf], { fill: METAL, stroke: EDGE, sw: 0.35, opacity: op, layer: 5.1, skip: ['front', 'back', 'top'] });
      s.box([xc - w, yT - th, dz], [xc + w, yT, dz + ZB], st);
      // the two small gussets between the leg and the plate
      [xc - w, xc + w].forEach(function (x) { s.face([[x, yT - th, zf], [x, yT - th, dz + 0.75], [x, yT - 0.75, zf]], null, st); });
      lifted(s, function (tmp) { I.bracket(tmp, xc, yT, ZB + dz, ZF + dz, { opacity: op, hook: o.hook, bend: o.bend, hi: o.hi }); }, 3.2);
      // screw heads, once they are in
      (o.screws || []).forEach(function (k, i) {
        if (k > 0) atWall(s, xc, HY[i] + dy, function (tmp) { I.screw(tmp, 0, 0, -zf - 0.005, -zf - 0.005, 0.6, { opacity: op * k, layer: 5.12 }); });
      });
    }
    return {
      TRIM_TOP: TRIM_TOP, TOP: TOP, EDGE_L: EDGE_L, EDGE_R: EDGE_R, X0: X0, X1: X1, XS: XS, HY: HY, ZB: ZB, ZF: ZF, CT: CT,
      lifted: lifted, atWall: atWall, bracketL: bracketL
    };
  })();
})(typeof window !== 'undefined' ? window : globalThis);
