/*
  Installing the brackets for an outside mount, the way it is done for real. Seven steps, from the person's
  side: the L brackets, screws and wall anchors in the box, a tape, a pencil, a drill and a screwdriver. The
  pencil line from the outside height guide (2 1/2 in, 6 cm, above the trim, as wide as the blind) is on the
  wall already. Unhurried, on the shared pace of the guides.
    1 Measure out from the trim: from the room, one camera move to the top left corner of the trim. The end of
      the tape is pressed against the trim's outer edge, the tape runs out along the wall beside it; a
      close-up reads 3/4 in (1.5 cm); it stays as a line with its value; the pencil draws a line straight up
      from there, across the pencil line (longer than a bracket, so it shows with one over it).
    2 Mark the other end: the camera moves along to the right corner, and it goes the same way.
    3 Find the middle: back to see the whole top; the end of the tape held on the left mark, the tape to the
      right mark; a close-up reads it; its line and value, then it goes. The pencil comes to where the tape
      reads half of it (a close-up shows the reading and the sum), draws the middle mark, and a line from the
      left mark to it keeps that value ("Halfway").
    4 Mark through each bracket: close on each mark in turn; a bracket comes to the wall, centred on the mark,
      a little low, and slides up until its top meets the pencil line (the line lights up: "Top on the
      line"); the pencil marks the wall through its two screw holes; the bracket comes away, two dots stay.
      The first slowly, the others quicker, each with the pencil.
    5 Drill: the camera follows the drill to each pair of dots; each dot becomes a hole. The bit's size shows
      by it on the first hole.
    6 Wall anchors: at each hole an anchor goes in by hand, its point in the hole; the end of the screwdriver
      handle taps it in until it sits flush with the wall.
    7 Screw in: each bracket back over its holes; for each hole a screw comes up on the tip of the
      screwdriver, goes through the bracket into the anchor and turns in until its head sits on the bracket.
      Then back out, and the space the blind takes shows faintly under them (it clips on in the next guide).
  Inches or centimetres: frame(t, copy, units). Words in the drawing: copy (halfway, topLine).
  Needs root.RZInstall (the pencil, drill, screwdriver, screw and the clip-in part of the bracket), which
  install-brackets.scene.js and install-clip-in.scene.js define: load one of them before this file. The L
  bracket is in RZOutsideInstall, shared with install-clip-in-outside.scene.js (keep the two copies identical).
*/
(function (root) {
  'use strict';
  var Z = root.RZ3D, M = root.RZModels, W = M.WIN, I = root.RZInstall, OI = root.RZOutsideInstall;
  var VW = 480, VH = 400;

  // ---- the wall above the window ----
  var TRIM_TOP = OI.TRIM_TOP, TOP = OI.TOP, EDGE_L = OI.EDGE_L, EDGE_R = OI.EDGE_R, X0 = OI.X0, X1 = OI.X1;
  var XS = OI.XS, HY = OI.HY;                   // the end brackets 3/4 in out past the trim (1 3/4 in in from the blind's ends)
  var END_TAPE_Y = TRIM_TOP - 0.8;              // the tape beside the top of the trim (its end against the trim)
  var SPAN_Y = TOP - 0.8;                       // the tape between the marks, just under the pencil line
  var SUM_Y = TOP + 0.75;                       // its line, just over the pencil line
  var MARK_TOP = TOP + 1.4, MID_LO = TOP - 2.45; // the marks reach this far up (and the middle one down)

  // This window's numbers. Out past the trim: 3/4 in (1.5 cm). Between the end marks: 43 in (108.4 cm);
  // half of it: 21 1/2 in (54.2 cm). The drill bit for the wall anchors: 3/16 in (5 mm).
  var UNITS = {
    in: { bitText: '3/16″ bit', out: 0.75, outText: '¾″', outCenter: 1.1, span: 43, spanText: '43″', half: 21.5, halfText: '21 ½″' },
    cm: { bitText: '5 mm bit', out: 1.5, outText: '1.5 cm', outCenter: 2.1, span: 108.4, spanText: '108.4 cm', half: 54.2, halfText: '54.2 cm' }
  };

  // ---- a tool visiting points in turn: up to the wall, a dwell, back, then a move to the next ----
  // pts: [{ x, y, dwell, move, up }]. Returns { x, y, up (0 back in the room .. 1 at the wall) }.
  function tour(t, t0, pts) {
    var cur = t0;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], u = p.up || 300, a = cur, b = a + u, c = b + p.dwell, d = c + u;
      if (t <= d) return { x: p.x, y: p.y, up: t < a ? 0 : t < b ? Z.seg(t, a, b) : t <= c ? 1 : 1 - Z.seg(t, c, d) };
      if (i < pts.length - 1) {
        var e = d + p.move, q = pts[i + 1];
        if (t < e) return { x: Z.lerp(p.x, q.x, Z.seg(t, d, e)), y: Z.lerp(p.y, q.y, Z.seg(t, d, e)), up: 0 };
        cur = e;
      }
    }
    var l = pts[pts.length - 1];
    return { x: l.x, y: l.y, up: 0 };
  }
  function upAt(t0, pts, i) { var cur = t0; for (var j = 0; j < i; j++) cur += 2 * (pts[j].up || 300) + pts[j].dwell + pts[j].move; return cur; }
  function touchAt(t0, pts, i) { return upAt(t0, pts, i) + (pts[i].up || 300); }
  function downAt(t0, pts, i) { return touchAt(t0, pts, i) + pts[i].dwell + (pts[i].up || 300); }
  function tourEnd(t0, pts) { return downAt(t0, pts, pts.length - 1); }
  var MOVE = 800;
  // Both holes of each bracket, the first bracket slowly. up, dwell: (first bracket, the others).
  function holes(up, dwell) {
    var pts = [];
    XS.forEach(function (x, i) {
      var first = i === 0;
      pts.push({ x: x, y: HY[0], up: up[first ? 0 : 1], dwell: dwell[first ? 0 : 1], move: first ? 400 : 300 });
      pts.push({ x: x, y: HY[1], up: up[first ? 0 : 1], dwell: dwell[first ? 0 : 1], move: MOVE });
    });
    return pts;
  }
  var HT = holes([300, 180], [1400, 500]);   // the drill: in until the tape on the bit meets the wall
  var ST = holes([500, 350], [1100, 500]);   // the screwdriver, a screw on its tip
  // The anchors: for each hole, the screwdriver comes in with an anchor on its tip (u), pushes its point
  // into the hole (p), backs off and turns round (f), taps it flush with the end of its handle (tp), backs
  // off (d), then turns back round on the way to the next hole (move), a new anchor on its tip.
  var AH = [];
  XS.forEach(function (x, i) {
    var first = i === 0, q = first ? { u: 450, p: 500, f: 550, tp: 800, d: 300 } : { u: 250, p: 250, f: 350, tp: 500, d: 200 };
    [0, 1].forEach(function (j) {
      AH.push({ x: x, y: HY[j], u: q.u, p: q.p, f: q.f, tp: q.tp, d: q.d, move: j === 0 ? (first ? 400 : 300) : MOVE });
    });
  });
  function anchorTimes(a0) {
    var cur = a0;
    AH.forEach(function (h) { h.a = cur; h.pressed = cur + h.u + h.p; h.turned = h.pressed + h.f; h.flush = h.turned + h.tp; h.off = h.flush + h.d; cur = h.off + h.move; });
    return AH[AH.length - 1].off;
  }

  // ---- step times ----
  // 1 the left end: the tape out, its close-up, its line, the pencil line up across the pencil line
  var S2 = 13600;
  // 2 the right end, the same
  var R_TAPE = S2 + 1800, R_OUT = R_TAPE + 400, R_ZOOM = R_OUT + 1500, R_LINE = R_ZOOM + 3000, R_MARK = R_LINE + 2000;
  var S3 = R_MARK + 2400;
  // 3 the middle
  var TO = S3 + 1600, TO_END = TO + 1500, SPLIT = TO_END + 5300, M_MOVE = SPLIT + 600, M_MARK = M_MOVE + 1400;
  var S4 = M_MOVE + 5900;
  // 4 a bracket at each mark in turn, the pencil through its holes: the first slowly, the others quicker
  var BM = [];
  (function () {
    var t0 = S4 + 1200;
    XS.forEach(function (x, i) {
      var slow = i === 0, b = { x: x, slow: slow, up0: t0, up1: t0 + (slow ? 1000 : 600) };
      b.slide1 = b.up1 + (slow ? 800 : 400);           // up until its top meets the pencil line
      b.dot0 = b.slide1 + (slow ? 1900 : 700);
      b.dot1 = b.dot0 + (slow ? 2100 : 1000);
      b.away0 = b.dot1 + (slow ? 900 : 600);
      b.away1 = b.away0 + (slow ? 800 : 500);
      b.end = b.away1 + (slow ? 400 : 100);
      BM.push(b);
      t0 = b.end + MOVE;
    });
  })();
  var S5 = BM[2].end + 600;
  // 5 drill at the dots
  // before the first hole: the bit's size; an anchor held against the bit, tape wrapped on the bit at the
  // anchor's length, the anchor away: then every hole goes in until the tape meets the wall
  var BIT_ON = S5 + 1600, BIT_OFF = BIT_ON + 2900, HOLD_IN = S5 + 4700, TAPE0 = S5 + 5700, HOLD_OUT = S5 + 7200;
  var D0 = S5 + 7900, S6 = tourEnd(D0, HT) + 700;
  var DEPTH = 1.0;                                // the anchor's length: how deep each hole goes
  // 6 an anchor in each hole
  var A0 = S6 + 900, S7 = anchorTimes(A0) + 700;
  // 7 the brackets screwed on; then back out, and where the blind clips on shows faintly under them
  var SD0 = S7 + 900, OUT = tourEnd(SD0, ST) + 200, GHOST = OUT + 1700, END = GHOST + 800 + 2000 + 1000;
  var DURATIONS = [S2, S3 - S2, S4 - S3, S5 - S4, S6 - S5, S7 - S6, END - S7];

  // ---- the camera ----
  var side = function (x) { return x < (X0 + X1) / 2 ? -1 : 1; }; // look from outside the trim, so it never hides a bracket
  var CL = { eye: [XS[0] - 6, TRIM_TOP + 3, 17], target: [XS[0] + 0.4, TRIM_TOP + 0.3, 0], fov: 40 };
  var CR = { eye: [XS[2] + 6, TRIM_TOP + 3, 17], target: [XS[2] - 0.4, TRIM_TOP + 0.3, 0], fov: 40 };
  var WIDE = { eye: [17.5, TOP + 5, 62], target: [17.5, TOP - 1.5, 0], fov: 40 };
  function BC(x) { var s = side(x); return { eye: [x + s * 5, TOP + 0.35, 8.5], target: [x + s * 0.5, TOP - 1.15, 0.4], fov: 40 }; } // just over the plate: the leg's slots in view
  function DC(x) { var s = side(x); return { eye: [x + s * 12, TOP + 3, 9], target: [x + s * 1.2, TOP - 1.2, 2.4], fov: 42 }; } // beside the tools, to see them side on
  function shot(t, c) { return { t: t, eye: c.eye, target: c.target, fov: c.fov }; }
  var shots = [
    { t: 0, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    { t: 300, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    // one move, no stop: up and in to the top left corner of the trim
    shot(3800, CL), shot(S2, CL),
    // along to the right corner, then back to see the whole top for the middle
    shot(S2 + 2200, CR), shot(S3, CR),
    shot(S3 + 1600, WIDE), shot(S4, WIDE)
  ];
  BM.forEach(function (b) { shots.push(shot(b.up0, BC(b.x)), shot(b.end, BC(b.x))); });
  shots.push(shot(S5 + 1500, DC(XS[0])));
  XS.forEach(function (x, i) { shots.push(shot(upAt(D0, HT, 2 * i), DC(x)), shot(downAt(D0, HT, 2 * i + 1), DC(x))); });
  XS.forEach(function (x, i) { shots.push(shot(AH[2 * i].a, DC(x)), shot(AH[2 * i + 1].off, DC(x))); });
  XS.forEach(function (x, i) { shots.push(shot(upAt(SD0, ST, 2 * i), DC(x)), shot(downAt(SD0, ST, 2 * i + 1), DC(x))); });
  shots.push(shot(GHOST, WIDE));

  // ---- the pieces ----
  var HOOK = '#5f5852';
  var PEN = { stroke: '#44403c', sw: 1.3, cap: 'round', layer: 3.2, sort: false };
  var LINE = function (op) { return { stroke: '#4f46e5', sw: 1.4, cap: 'round', opacity: op, layer: 6.5, sort: false }; };
  var atWall = OI.atWall, bracketL = OI.bracketL;

  // A pencil dot on the wall, a drilled hole, and a wall anchor (off-white plastic, ribbed, its collar at az
  // out from the wall: the part in the wall is not drawn).
  function dot(s, x, y, op) {
    if (op <= 0.001) return;
    s.face(I.ring(x, y, 0.08, 8).map(function (p) { return [p[0], p[1], 0.01]; }), [0, 0, 1], { fill: '#292524', shade: false, opacity: op, layer: 3.25, sort: false });
  }
  function hole(s, x, y, op) {
    if (op <= 0.001) return;
    s.face(I.ring(x, y, 0.13, 8).map(function (p) { return [p[0], p[1], 0.012]; }), [0, 0, 1], { fill: '#44403c', shade: false, opacity: op, layer: 3.26, sort: false });
  }
  function anchor(s, x, y, az, op) {
    if (op <= 0.001) return;
    atWall(s, x, y, function (tmp) {
      var st = { fill: '#ece6da', stroke: '#a8a29e', sw: 0.3, opacity: op, layer: 4.9, sort: false }; // under the bracket and the blind
      var y0 = -az, end = Math.min(y0 + 1.0, 0);
      tmp.prism(I.ring(0, 0, 0.2, 10), y0, y0 + 0.06, st, 'y');
      if (end <= y0 + 0.06) return;
      tmp.prism(I.ring(0, 0, 0.12, 8), y0 + 0.06, Math.min(end, y0 + 0.85), st, 'y');
      for (var r = y0 + 0.2; r < Math.min(end, y0 + 0.8); r += 0.16) tmp.prism(I.ring(0, 0, 0.155, 8), r, r + 0.04, st, 'y');
      if (end > y0 + 0.85) tmp.prism(I.ring(0, 0, 0.07, 6), y0 + 0.85, end, st, 'y');
    });
  }

  // A tape lying flat on the wall along x, its end at hookX (a small tab standing out from the wall, pressed
  // against an edge or held on a mark), the blade to the case at caseX, the case beyond it.
  function tapeWall(s, hookX, caseX, y, units, op) {
    if (op <= 0.001) return;
    var dir = caseX > hookX ? 1 : -1, z = 0.03, lo = Math.min(hookX, caseX), hi = Math.max(hookX, caseX);
    s.face([[lo, y - 0.5, z], [hi, y - 0.5, z], [hi, y + 0.5, z], [lo, y + 0.5, z]], [0, 0, 1], { fill: '#f3efe8', stroke: '#c9c3ba', sw: 0.4, opacity: op, layer: 6, sort: false });
    var cm = units === 'cm', len = hi - lo, step, every;
    if (len < 12) { step = cm ? 0.5 / 2.54 : 0.125; every = cm ? 2 : 8; } else { step = cm ? 2 / 2.54 : 1; every = cm ? 5 : 6; }
    for (var k = 1; k * step < len; k++) {
      var x = hookX + dir * k * step, l = k % every === 0 ? 0.55 : (len < 12 && !cm && k % 4 === 0) ? 0.4 : 0.26;
      s.line([x, y + 0.5, z + 0.01], [x, y + 0.5 - l, z + 0.01], { stroke: '#57534e', sw: 0.6, opacity: op, layer: 6, sort: false });
    }
    // the end of the tape: a tab standing out from the wall
    var hk = { fill: HOOK, stroke: '#3b3734', sw: 0.4, opacity: op, layer: 6, sort: false, shade: false };
    s.face([[hookX, y - 0.6, 0], [hookX, y + 0.6, 0], [hookX, y + 0.6, 0.6], [hookX, y - 0.6, 0.6]], null, hk);
    // the case, seen face on
    var c0 = dir > 0 ? caseX : caseX - 3.1, c1 = c0 + 3.1;
    var cst = { fill: '#3b3734', stroke: '#1c1917', sw: 0.4, opacity: op, layer: 6.2, sort: false };
    var p = Z.roundRect(c0, y - 1.0, c1, y + 2.1, 0.8, 4), n = p.length, cx = (c0 + c1) / 2, cy = y + 0.55;
    for (var i = 0; i < n; i++) {
      var a = p[i], b = p[(i + 1) % n], q = [b[1] - a[1], -(b[0] - a[0])], m = [(a[0] + b[0]) / 2 - cx, (a[1] + b[1]) / 2 - cy];
      if (q[0] * m[0] + q[1] * m[1] < 0) q = [-q[0], -q[1]];
      s.face([[a[0], a[1], 0.05], [b[0], b[1], 0.05], [b[0], b[1], 1.7], [a[0], a[1], 1.7]], Z.norm([q[0], q[1], 0]), cst);
    }
    s.face(p.map(function (v) { return [v[0], v[1], 1.7]; }), [0, 0, 1], cst);
  }
  // A summary line on the wall from a to b (x), at height y, drawing itself over k; short upright end ticks.
  function summary(s, xa, xb, y, k, op) {
    if (op <= 0.001 || k <= 0) return;
    var st = LINE(op), z = 0.06, xe = Z.lerp(xa, xb, k);
    s.line([xa, y, z], [xe, y, z], st);
    s.line([xa, y - 0.5, z], [xa, y + 0.5, z], st);
    if (k >= 1) s.line([xb, y - 0.5, z], [xb, y + 0.5, z], st);
  }
  // A pencil line drawn straight up the wall at x, from y0 towards y1 over k.
  function upLine(s, x, y0, y1, k, op) {
    if (op <= 0.001 || k <= 0) return;
    var st = {}; for (var key in PEN) st[key] = PEN[key]; st.opacity = op;
    s.line([x, y0, 0.01], [x, Z.lerp(y0, y1, k), 0.01], st);
  }
  // The pencil on the wall: its point at (x, y), lifted off by up (0 touching .. 1 well clear).
  // Held as a hand holds it: the far end a little lower than the point.
  function pencilAt(s, x, y, off, op) {
    if (op <= 0.001) return;
    I.transformed(s, function (tmp) { I.pencil(tmp, 0, 0, -off, { opacity: op, layer: 5.6 }); },
      function (p) { var d = Math.max(0, -p[1] - off); return [x + p[0], y + p[2] - 0.35 * d, -p[1]]; });
  }
  // How far the bit's tip is into the wall at t, hole k (negative: still out from it, back in the room).
  function drillInto(t, k) {
    if (k < 0) return -1.6;
    var a = upAt(D0, HT, k), b = touchAt(D0, HT, k), c = b + HT[k].dwell, d = downAt(D0, HT, k);
    if (t < b) return -1.6 * (1 - Z.seg(t, a, b));
    if (t < c) return DEPTH * Z.seg(t, b, b + HT[k].dwell * 0.75);
    if (t < d) return DEPTH - (DEPTH + 1.6) * Z.seg(t, c, d);
    return -1.6;
  }
  // A flag of blue painter's tape wrapped on the bit (built pointing up), its edge towards the tip at y.
  function tapeFlag(tmp, y, k, op) {
    var st = { fill: '#4f8fd6', stroke: '#2f6db0', sw: 0.3, opacity: op * Math.min(1, k * 1.5), layer: 5.65, sort: false };
    tmp.prism(I.ring(0, 0, 0.13, 8), y - 0.28, y, st, 'y');
    tmp.face([[0.12, y - 0.27, 0], [0.12 + 0.5 * k, y - 0.27, 0], [0.12 + 0.5 * k, y - 0.01, 0], [0.12, y - 0.01, 0]], null, st);
  }
  function dab(t, t0) { return t < t0 - 300 ? 0 : t < t0 ? Z.seg(t, t0 - 300, t0) : t < t0 + 500 ? 1 : 1 - Z.seg(t, t0 + 500, t0 + 800); }
  // The close-up of the tape, below where it is read, joined to it, lying the way the tape lies: read at
  // (x, y) on the wall, its numbers growing towards +x (grow 1) or -x (-1). dx moves it to the side.
  // A hairline with a dot, from a point on the drawing to a label.
  function hair(p, x, y, op) {
    return '<g opacity="' + op.toFixed(2) + '"><line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#1c1917" stroke-width="1"/>' +
      '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.4" fill="#1c1917"/></g>';
  }
  function closeUp(cam, x, y, grow, o) {
    var at = cam.project([x, y + 0.5, 0.04]);
    if (!at || o.opacity <= 0) return '';
    var d = Z.dirOf(cam, [x - grow, y, 0.04], [x, y, 0.04]), dl = Math.sqrt(d[0] * d[0] + d[1] * d[1]) || 1;
    var ax = Math.abs(d[0] / dl), ay = Math.abs(d[1] / dl);
    var ex = ax * 108 + ay * 37 + 6, ey = ay * 108 + ax * 37 + 6;
    var zx = Math.max(ex, Math.min(VW - ex, at[0] - 40 + (o.dx || 0))), zy = Math.max(ey, Math.min(VH - ey - 18, at[1] + 92));
    o.from = at; o.dir = d;
    return Z.zoom(zx, zy, o);
  }

  function frame(t, copy, units) {
    copy = copy || {};
    units = units === 'cm' ? 'cm' : 'in';
    var u = UNITS[units];
    var cam = Z.cameraAt(shots, t, VW, VH);
    var s = new Z.Scene();
    M.room(s);
    M.windowFrame(s);

    // ---- the pencil line from the height guide, already on the wall, as wide as the blind ----
    s.line([X0, TOP, 0.01], [X1, TOP, 0.01], { stroke: '#57534e', sw: 1.1, cap: 'round', layer: 3.2, sort: false });

    // ---- 1, 2 the tape out from each side of the trim, its end pressed against the trim's outer edge ----
    var tapeLOp = Z.fade(t, 3800, 4300, 8800, 9200);
    if (tapeLOp > 0) tapeWall(s, EDGE_L, Z.lerp(EDGE_L - 0.6, EDGE_L - 4.2, Z.seg(t, 4300, 5800)), END_TAPE_Y, units, tapeLOp);
    var tapeROp = Z.fade(t, R_TAPE, R_OUT, R_ZOOM + 3000, R_ZOOM + 3400);
    if (tapeROp > 0) tapeWall(s, EDGE_R, Z.lerp(EDGE_R + 0.6, EDGE_R + 4.2, Z.seg(t, R_OUT, R_ZOOM)), END_TAPE_Y, units, tapeROp);
    // ---- 3 the tape from the left mark to the right one, held there until the middle is marked ----
    var spanOp = Z.fade(t, S3 + 1200, TO, M_MOVE + 3000, M_MOVE + 3400);
    if (spanOp > 0) tapeWall(s, XS[0], Z.lerp(XS[0] + 3, XS[2] + 0.02, Z.seg(t, TO, TO_END)), SPAN_Y, units, spanOp);

    // ---- the summary lines: out past the trim at each end; between the marks until it goes; to the middle ----
    var endsOff = 1 - Z.fade(t, S3, S3 + 400), spanOff = 1 - Z.fade(t, SPLIT, SPLIT + 400), linesOff = 1 - Z.fade(t, S4, S4 + 400);
    summary(s, EDGE_L, XS[0], END_TAPE_Y, Z.seg(t, 8800, 9600), endsOff);
    summary(s, EDGE_R, XS[2], END_TAPE_Y, Z.seg(t, R_LINE, R_LINE + 800), endsOff);
    summary(s, XS[0], XS[2], SUM_Y, Z.seg(t, TO_END + 3000, TO_END + 3800), spanOff);
    summary(s, XS[0], XS[1], SUM_Y, Z.seg(t, M_MOVE + 3000, M_MOVE + 3800), linesOff);

    // ---- the marks: a pencil line straight up across the pencil line at each end, then at the middle ----
    var L_DRAW = [10800, 12000], R_DRAW = [R_MARK, R_MARK + 1200], M_DRAW = [M_MARK, M_MARK + 1000];
    var END_LO = END_TAPE_Y - 0.5;
    upLine(s, XS[0], END_LO, MARK_TOP, Z.seg(t, L_DRAW[0], L_DRAW[1]), 1);
    upLine(s, XS[2], END_LO, MARK_TOP, Z.seg(t, R_DRAW[0], R_DRAW[1]), 1);
    upLine(s, XS[1], MID_LO, MARK_TOP, Z.seg(t, M_DRAW[0], M_DRAW[1]), 1);
    // the pencil drawing them: in, up the line, out
    var pens = [[XS[0], END_LO, L_DRAW], [XS[2], END_LO, R_DRAW], [XS[1], MID_LO, M_DRAW]];
    pens.forEach(function (p) {
      var a = p[2][0], b = p[2][1], op = Z.fade(t, a - 700, a - 400, b + 300, b + 600);
      if (op <= 0) return;
      var off = 1.4 * (1 - Z.seg(t, a - 400, a)) + 1.4 * Z.seg(t, b, b + 300);
      pencilAt(s, p[0], Z.lerp(p[1], MARK_TOP, Z.seg(t, a, b)), off, op);
    });

    // ---- 4 each bracket brought to the wall on its mark, slid up to the line; the pencil through its holes ----
    BM.forEach(function (b) {
      var o = Z.fade(t, b.up0 - 200, b.up0 + 100, b.away0 + 400, b.away1);
      var dz = 2.2 * (1 - Z.seg(t, b.up0, b.up1)) + 2.2 * Z.seg(t, b.away0, b.away1);
      var dy = -0.55 * (1 - Z.seg(t, b.up1, b.slide1));
      bracketL(s, b.x, { opacity: o, dz: dz, dy: dy });
      // the pencil line lit while the bracket's top comes up to it
      var lit = b.slow ? Z.fade(t, b.up1 + 300, b.slide1, b.dot0 - 600, b.dot0 - 200) : Z.fade(t, b.up1, b.slide1, b.slide1 + 500, b.slide1 + 800);
      if (lit > 0) s.line([b.x - 1.7, TOP, 0.03], [b.x + 1.7, TOP, 0.03], { stroke: '#4f46e5', sw: 1.6, cap: 'round', opacity: lit, layer: 3.3, sort: false });
      var hy = Z.lerp(HY[0], HY[1], Z.seg(t, b.dot0 + 800, b.dot1 - 300));
      var up = t < b.dot0 + 800 ? dab(t, b.dot0) : dab(t, b.dot1);
      // its point in the hole: drawn to the front of the bracket (the rest is hidden in the hole)
      pencilAt(s, b.x, hy, 0.075 + 1.4 * (1 - up), Z.fade(t, b.dot0 - 900, b.dot0 - 600, b.dot1 + 800, b.dot1 + 1100));
    });
    // the dots, until the drill makes them holes; the anchors, from when they go in
    var anchorIn = [];
    BM.forEach(function (b, i) {
      [b.dot0, b.dot1].forEach(function (made, j) {
        var k = 2 * i + j, drilled = touchAt(D0, HT, k) + 250;
        dot(s, b.x, HY[j], Z.fade(t, made, made + 100, drilled, drilled + 100));
        hole(s, b.x, HY[j], Z.fade(t, drilled, drilled + 100));
        anchorIn.push(k);
      });
    });

    // ---- 5 the drill, at each dot, in until the tape on its bit meets the wall ----
    var dr = tour(t, D0, HT), k5 = -1;
    for (var q5 = 0; q5 < HT.length; q5++) if (t >= upAt(D0, HT, q5)) k5 = q5;
    var into = drillInto(t, k5);
    var drOp = Z.fade(t, S5 + 300, S5 + 700, S6 - 700, S6 - 400);
    var flagK = Z.seg(t, TAPE0, TAPE0 + 400);
    if (drOp > 0) {
      // built pointing into the wall (built y = into the wall); what has gone into the wall is not drawn
      I.transformed(s, function (tmp) {
        I.drill(tmp, 0, 0, into, { opacity: drOp, layer: 5.6 });
        if (flagK > 0) tapeFlag(tmp, into - DEPTH, flagK, drOp);
      }, function (p) { return [dr.x + p[0], dr.y + p[2], -Math.min(p[1], -0.005)]; });
    }
    // an anchor from the box, held against the bit, its point level with the bit's tip, then away
    var holdOp = Z.fade(t, HOLD_IN, HOLD_IN + 400, HOLD_OUT, HOLD_OUT + 500);
    if (holdOp > 0) anchor(s, XS[0], HY[0] + 0.42 + 1.2 * (1 - Z.seg(t, HOLD_IN, HOLD_IN + 600)) + 1.2 * Z.seg(t, HOLD_OUT, HOLD_OUT + 500), 1.6 + DEPTH, holdOp);

    // ---- 6 an anchor into each hole: in on the tip of the screwdriver, its point pushed into the hole; then the
    //      screwdriver turned round and the end of its handle taps it in until it is flush ----
    // where hole k's anchor is (its collar's front, out from the wall) at time t
    var anchorZ = function (h) {
      if (t < h.a) return 2.6;
      if (t < h.a + h.u) return 1.0 + 1.6 * (1 - Z.seg(t, h.a, h.a + h.u));
      if (t < h.turned) return Z.lerp(1.0, 0.5, Z.seg(t, h.a + h.u, h.pressed));
      // two taps, each a push in
      var f = Z.clamp((t - h.turned) / h.tp, 0, 1) * 2, n = Math.min(1, Math.floor(f)), ph = f - n;
      return 0.5 - 0.47 * (n + Z.seg(ph, 0.4, 0.6)) / 2;
    };
    var hOp = Z.fade(t, S6 + 400, S6 + 700, S7 - 600, S7 - 300);
    AH.forEach(function (h, k) {
      // on the tip from when the screwdriver turns back round towards this hole (the first: from the start)
      var on = k === 0 ? A0 - 300 : AH[k - 1].off + AH[k - 1].move - 350;
      var op = (t < h.a ? hOp : 1) * Z.fade(t, on, on + 300);
      if (op > 0.001) anchor(s, h.x, h.y, anchorZ(h), op);
    });
    if (hOp > 0) {
      // the hole being worked on (or the next, while the screwdriver moves to it)
      var hk = 0;
      for (var i6 = 0; i6 < AH.length; i6++) if (t >= AH[i6].a) hk = i6;
      var h = AH[hk], hx = h.x, hy = h.y, zt, turn;
      var az = anchorZ(h);
      if (t < h.a) { zt = 2.35; turn = 0; }
      else if (t < h.pressed) { zt = az - 0.25; turn = 0; }
      else if (t < h.turned) {
        // back off, turn round, come back with the handle's end a little off the anchor
        var g = Z.seg(t, h.pressed, h.turned);
        zt = az + (g < 0.35 ? Z.lerp(-0.25, 1.6, Z.seg(g, 0, 0.35)) : Z.lerp(1.6, 0.7, Z.seg(g, 0.75, 1)));
        turn = Z.seg(g, 0.25, 0.85);
      } else if (t < h.flush) {
        var f2 = Z.clamp((t - h.turned) / h.tp, 0, 1) * 2, ph2 = f2 - Math.min(1, Math.floor(f2));
        zt = az + (ph2 < 0.4 ? 0.7 * (1 - ph2 / 0.4) : ph2 < 0.6 ? 0 : 0.7 * (ph2 - 0.6) / 0.4);
        turn = 1;
      } else if (t < h.off) { zt = az + Z.lerp(0.7, 2.35, Z.seg(t, h.flush, h.off)); turn = 1; }
      else {
        // on the way to the next hole, turned back round, a new anchor on the tip
        var nx = AH[Math.min(hk + 1, AH.length - 1)], m = Z.seg(t, h.off, h.off + h.move);
        hx = Z.lerp(h.x, nx.x, m); hy = Z.lerp(h.y, nx.y, m);
        zt = 2.35; turn = hk === AH.length - 1 ? 1 : 1 - m;
      }
      // the screwdriver, tip at zt pointing into the wall; turned about its middle (3.3 in back) round an
      // upright axis, so that turned all the way its handle's end is at zt
      var th = turn * Math.PI, c = Math.cos(th), sn = Math.sin(th), pz = zt + 3.3;
      I.transformed(s, function (tmp) { I.screwdriver(tmp, 0, 0, 0, 0, { opacity: hOp, layer: 5.6 }); }, function (p) {
        var wx = p[0], wz = zt - p[1] - pz;
        return [hx + wx * c + wz * sn, hy + p[2], pz - wx * sn + wz * c];
      });
    }

    // ---- 7 each bracket back on its holes as the screwdriver gets there; a screw turned into each ----
    var seated = function (k) { return touchAt(SD0, ST, k) + ST[k].dwell; };
    XS.forEach(function (x, i) {
      var a0 = upAt(SD0, ST, 2 * i) - 1300;
      var sc = HY.map(function (y, j) { return t >= seated(2 * i + j) ? 1 : 0; });
      bracketL(s, x, { opacity: Z.fade(t, a0, a0 + 300), dz: 2.2 * (1 - Z.seg(t, a0, a0 + 800)), screws: sc });
    });
    var sd = tour(t, SD0, ST);
    var sdOp = Z.fade(t, S7 + 400, S7 + 700, OUT, OUT + 400);
    var cur = -1;
    for (var k = 0; k < ST.length; k++) if (t >= upAt(SD0, ST, k)) cur = k;
    var sink = cur < 0 ? 0 : Z.seg(t, touchAt(SD0, ST, cur), seated(cur));
    var SL = 1.25, face = -0.075; // the screw's length; the front of the bracket (built: into the wall is +y)
    var headY = face - SL * (1 - sink) - 1.4 * (1 - sd.up);
    var turning = sd.up > 0.99 && sink < 1 ? sink * 6 * Math.PI : 0;
    if (sdOp > 0) {
      atWall(s, sd.x, sd.y, function (tmp) {
        if (cur >= 0 && sink < 1) I.screw(tmp, 0, 0, headY, face, turning, { opacity: sdOp * Z.fade(t, upAt(SD0, ST, cur), upAt(SD0, ST, cur) + 250), layer: 5.55 });
        I.screwdriver(tmp, 0, 0, headY - 0.06, turning, { opacity: sdOp, layer: 5.6 });
      });
    }

    // ---- then, faintly, where the blind will clip on ----
    var ghost = Z.fade(t, GHOST, GHOST + 800);
    if (ghost > 0) M.blind(s, { ghost: true, x0: X0, x1: X1, top: OI.CT, zb: OI.ZB, zf: OI.ZF, opacity: ghost, layer: 5.3 });

    var out = s.render(cam);

    // ---- labels and close-ups ----
    var marks = '';
    var lab = function (x, y, text, op, off, dark) {
      if (op <= 0) return;
      var p = cam.project([x, y, 0.06]);
      if (p) marks += Z.label(p[0] + off[0], p[1] + off[1], text, { opacity: op, dark: dark });
    };
    lab(XS[0], END_TAPE_Y, u.outText, Z.fade(t, 9200, 9600) * endsOff, [-30, 0]);
    lab(XS[2], END_TAPE_Y, u.outText, Z.fade(t, R_LINE + 400, R_LINE + 800) * endsOff, [30, 0]);
    lab((XS[0] + XS[2]) / 2, SUM_Y, u.spanText, Z.fade(t, TO_END + 3400, TO_END + 3800) * spanOff, [0, -18]);
    lab((XS[0] + XS[1]) / 2, SUM_Y, u.halfText, Z.fade(t, M_MOVE + 3400, M_MOVE + 3800) * linesOff, [0, -18]);
    var hw = Z.fade(t, M_DRAW[1], M_DRAW[1] + 400) * linesOff, pm = cam.project([XS[1], MARK_TOP, 0.06]);
    if (pm && hw > 0) marks += Z.tag(pm[0], pm[1] - 16, copy.halfway || 'Halfway', { opacity: hw });
    // the top of the first bracket on the line
    var b0 = BM[0], topOp = Z.fade(t, b0.slide1, b0.slide1 + 400, b0.dot0 - 600, b0.dot0 - 200), pt = cam.project([b0.x - 1.7, TOP, 0.03]);
    if (pt && topOp > 0) marks += Z.tag(pt[0] - 12, pt[1] - 26, copy.topLine || 'Top on the line', { opacity: topOp });

    // the drill bit's size, by the bit, while the first hole is drilled
    var pb = cam.project([XS[0], HY[0], 2.6]); // the middle of the bit, back from the first hole
    // first, large and dark, joined to the bit; then small beside it while the first hole is drilled
    var bigOp = Z.fade(t, BIT_ON, BIT_ON + 400, BIT_OFF, BIT_OFF + 400);
    if (pb && bigOp > 0) marks += hair(pb, pb[0] + 40, pb[1] + 62, bigOp) + Z.label(pb[0] + 40, pb[1] + 62, u.bitText, { dark: true, size: 16, opacity: bigOp });
    var bitOp = Z.fade(t, D0 - 300, D0 + 100, downAt(D0, HT, 0) + 300, downAt(D0, HT, 0) + 700), pb1 = cam.project([XS[0], HY[0] - 0.4, 1.6]);
    if (pb1 && bitOp > 0) marks += Z.label(pb1[0] + 26, pb1[1] + 20, u.bitText, { opacity: bitOp, size: 13 });
    // the tape at the anchor's length, until the first hole is in to it
    var tapeOp = Z.fade(t, TAPE0 + 200, TAPE0 + 600, touchAt(D0, HT, 0) + HT[0].dwell, touchAt(D0, HT, 0) + HT[0].dwell + 400);
    var pf = cam.project([dr.x, dr.y + 0.12, DEPTH - into + 0.14]); // the tape on the bit, wherever the drill is
    if (pf && tapeOp > 0) marks += hair(pf, pf[0] - 30, pf[1] - 46, tapeOp) + Z.label(pf[0] - 30, pf[1] - 46, copy.depthTape || 'Tape at the anchor\'s length', { opacity: tapeOp });

    var unit = units;
    marks += closeUp(cam, XS[0], END_TAPE_Y, -1, { id: 'iol', unit: unit, reading: u.out, text: u.outText, center: u.outCenter, opacity: Z.fade(t, 5800, 6300, 8800, 9200) });
    marks += closeUp(cam, XS[2], END_TAPE_Y, 1, { id: 'ior', unit: unit, reading: u.out, text: u.outText, center: u.outCenter, opacity: Z.fade(t, R_ZOOM, R_ZOOM + 500, R_ZOOM + 3000, R_ZOOM + 3400) });
    marks += closeUp(cam, XS[2], SPAN_Y, 1, { id: 'ios', unit: unit, reading: u.span, text: u.spanText, opacity: Z.fade(t, TO_END, TO_END + 500, TO_END + 3000, TO_END + 3400) });
    marks += closeUp(cam, XS[1], SPAN_Y, 1, { id: 'ioh', unit: unit, reading: u.half, text: u.spanText + ' ÷ 2 = ' + u.halfText, dx: -110, opacity: Z.fade(t, M_MOVE, M_MOVE + 500, M_MOVE + 3000, M_MOVE + 3400) });
    return out + marks;
  }

  root.RZScenes['install-outside'] = {
    viewBox: '0 0 ' + VW + ' ' + VH,
    durations: DURATIONS,
    units: ['in', 'cm'],
    title: 'Installing the brackets for an outside mount: on the wall above the window, using the pencil line 2 1/2 inches (6 cm) above the trim, measure 3/4 inch (1.5 cm) out from each outer edge of the trim and draw a line up across the pencil line; measure between those marks (here 43 inches, 108.4 cm) and mark the middle at half of it (21 1/2 inches, 54.2 cm); hold a bracket on each mark, its top on the pencil line, and mark through its two screw holes; drill a 3/16 inch (5 mm) hole at each dot, tap a wall anchor into each, then screw the brackets on.',
    frame: frame
  };
})(typeof window !== 'undefined' ? window : globalThis);
