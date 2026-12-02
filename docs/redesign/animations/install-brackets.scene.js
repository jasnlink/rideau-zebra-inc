/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  Installing the brackets (inside mount), the way it is done for real. Six steps, from the person's side:
  brackets and screws in the box, a tape, a pencil and a drill. Unhurried, on the shared pace of the guides.
    1 Measure in from the side (13.7 s): from the room, one camera move up to the left end of the top of the
      frame. The tape's hook goes against the side of the frame; a close-up shows 1 3/4 in (4.5 cm); the
      close-up goes and a line with that value stays; the pencil draws a mark across the top of the frame,
      the whole depth of the frame and crossed wider than a bracket, so it shows with a bracket over it.
    2 Mark the other end: the camera moves along the frame to the right end, and it goes the same way: the
      tape hooked on that side, a close-up of the reading, its line and value, the pencil mark.
    3 Find the middle: the end of the tape held on the left mark, the tape runs to the right mark; a
      close-up reads the distance between the marks; it stays as a line with its value, then goes. One
      thing at a time: the pencil comes to where the tape reads half of it (a close-up shows the reading
      and the sum, 31 1/2 / 2 = 15 3/4), marks the middle, and a line from the left mark to it keeps that
      value. The numbers are this window's: the words say so.
    4 Mark through each bracket: close on each mark in turn (the camera moves along the frame), a bracket
      goes up centred on it, a little back, and slides forward until its front lines up with the front edge
      of the frame (that edge lights up: this is how deep the bracket sits); the pencil dots the frame through its two screw holes, the bracket comes away
      and leaves two dots. The first slowly, the other two quicker, each with the pencil.
    5 Drill: the camera follows the drill to each pair of dots; each dot becomes a hole.
    6 Screw in: the camera follows again: each bracket goes back up over its holes; for each hole a screw
      comes up on the tip of the screwdriver, its point goes into the hole and it turns in until its head
      sits on the bracket; then back out, and the space the blind takes shows faintly under them.
  Inches or centimetres: frame(t, copy, units). Words in the drawing: copy (halfway, flush).
*/
(function (root) {
  'use strict';
  var Z = root.RZ3D, M = root.RZModels, W = M.WIN, I = root.RZInstall;
  var VW = 480, VH = 400;

  var top = W.y1 - 0.02;
  var zf = W.front - 0.15, zb = zf - 2.75, zc = (zf + zb) / 2; // where the blind's top will sit
  var G = I.geom(zb, zf), HZ = G.holes, PC = G.pc;               // a bracket's screw holes, its centre
  var EDGE_IN = 1.75;                                            // the end marks: 1 3/4 in (4.5 cm) in from each side
  var XS = [EDGE_IN, W.w / 2, W.w - EDGE_IN];                    // left end, middle, right end
  var SPAN_Z = W.front - 0.6;                                    // the tape between the end marks, near the front edge
  var SUM_Z = -0.95;                                             // its line, just behind the tape
  var SLIDE = 0.8;                                               // a bracket goes up this far back, then slides forward

  // This window's numbers. Between the end marks: 31 1/2 in (80 cm); half of it: 15 3/4 in (40 cm).
  var UNITS = {
    in: { edge: 1.75, edgeText: '1 ¾″', span: 31.5, spanText: '31 ½″', half: 15.75, halfText: '15 ¾″', bit: '⅛″ bit' },
    cm: { edge: 4.5, edgeText: '4.5 cm', span: 80, spanText: '80 cm', half: 40, halfText: '40 cm', bit: '3 mm bit' }
  };

  // ---- a tool visiting points in turn: up to the frame, a dwell, down, then a move to the next ----
  // pts: [{ x, z, dwell, move, up }]. Returns { x, z, up (0 hanging below .. 1 touching) }.
  function tour(t, t0, pts) {
    var cur = t0;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], u = p.up || 300, a = cur, b = a + u, c = b + p.dwell, d = c + u;
      if (t <= d) return { x: p.x, z: p.z, up: t < a ? 0 : t < b ? Z.seg(t, a, b) : t <= c ? 1 : 1 - Z.seg(t, c, d) };
      if (i < pts.length - 1) {
        var e = d + p.move, q = pts[i + 1];
        if (t < e) return { x: Z.lerp(p.x, q.x, Z.seg(t, d, e)), z: Z.lerp(p.z, q.z, Z.seg(t, d, e)), up: 0 };
        cur = e;
      }
    }
    var l = pts[pts.length - 1];
    return { x: l.x, z: l.z, up: 0 };
  }
  // When the tool starts up to point i, when it touches it, when it is back down, and when the tour ends.
  function upAt(t0, pts, i) { var cur = t0; for (var j = 0; j < i; j++) cur += 2 * (pts[j].up || 300) + pts[j].dwell + pts[j].move; return cur; }
  function touchAt(t0, pts, i) { return upAt(t0, pts, i) + (pts[i].up || 300); }
  function downAt(t0, pts, i) { return touchAt(t0, pts, i) + pts[i].dwell + (pts[i].up || 300); }
  function tourEnd(t0, pts) { return downAt(t0, pts, pts.length - 1); }
  // Both holes of each bracket: the first bracket in full, the others quicker; 1.2 s from one bracket to the next.
  var MOVE = 1200;
  function holesTour() {
    var pts = [];
    XS.forEach(function (x, i) {
      var first = i === 0;
      pts.push({ x: x, z: HZ[0], dwell: first ? 1400 : 500, move: first ? 400 : 300, up: first ? 300 : 200 });
      pts.push({ x: x, z: HZ[1], dwell: first ? 1400 : 500, move: MOVE, up: first ? 300 : 200 });
    });
    return pts;
  }
  var HT = holesTour();
  // The same holes for the screws, slower: up with a screw on the tip (up), turned in (dwell), away.
  var ST = HT.map(function (p, i) {
    var first = i < 2;
    return { x: p.x, z: p.z, up: first ? 800 : 500, dwell: first ? 1600 : 900, move: p.move };
  });

  // ---- step times ----
  // 1 measure in from the side and mark (13.7 s)
  var S2 = 13700;
  // 2 the other end the same way: along to it, the tape out, its close-up, its line, the pencil
  var R_TAPE = S2 + 2000, R_OUT = R_TAPE + 400, R_ZOOM = R_OUT + 1500, R_LINE = R_ZOOM + 3000, R_MARK = R_LINE + 2900;
  var S3 = R_MARK + 2000;
  // 3 the middle: back to see the whole top; the tape from mark to mark, read, its line; the line goes;
  //   the pencil where the tape reads half of it, its close-up, the mark, a line to it
  var TO = S3 + 1800, TO_END = TO + 1500, SPLIT = TO_END + 5300, M_MOVE = SPLIT + 600, M_MARK = M_MOVE + 1600;
  var S4 = M_MOVE + 6300;
  // 4 a bracket held at each mark in turn, the pencil through its holes: the first slowly, the others quicker
  var BM = [];
  (function () {
    var t0 = S4 + 1200;
    XS.forEach(function (x, i) {
      var slow = i === 0, b = { x: x, slow: slow, up0: t0, up1: t0 + (slow ? 1200 : 700) };
      b.slide1 = b.up1 + (slow ? 900 : 500);           // forward until its front meets the front edge
      b.dot0 = b.slide1 + (slow ? 2200 : 900);
      b.dot1 = b.dot0 + (slow ? 2100 : 1300);
      b.away0 = b.dot1 + (slow ? 1100 : 800);
      b.away1 = b.away0 + (slow ? 800 : 600);
      b.end = b.away1 + (slow ? 400 : 200);
      BM.push(b);
      t0 = b.end + MOVE;
    });
  })();
  var S5 = BM[2].end + 1000;
  // 5 drill at the dots, bracket by bracket
  //   before the first hole: the bit's size; a screw held against the bit, tape wrapped on the bit at the
  //   screw's length, the screw away: then every hole goes in until the tape meets the frame
  var BIT_ON = S5 + 1600, BIT_OFF = BIT_ON + 2900, HOLD_IN = S5 + 4700, TAPE0 = S5 + 5700, HOLD_OUT = S5 + 7200;
  var D0 = S5 + 7900, S6 = tourEnd(D0, HT) + 1200;
  var DEPTH = 1.25;                               // a screw's length: how deep each hole goes
  // 6 each bracket back up and screwed in; then back out, and where the blind clips on
  var SD0 = S6 + 1500, OUT = tourEnd(SD0, ST) + 200, GHOST = OUT + 1700, END = GHOST + 800 + 2000 + 1000;
  var DURATIONS = [S2, S3 - S2, S4 - S3, S5 - S4, S6 - S5, END - S6];

  var WIDE = { eye: [-5, 51, 29], target: [15.5, 73.5, -1], fov: 44 };          // the whole top of the frame
  var CLOSE = { eye: [8, 68, 11], target: [2.4, 77.4, -0.8], fov: 42 };          // the left end, close
  var CLOSE_R = { eye: [W.w - 8, 68, 11], target: [W.w - 2.4, 77.4, -0.8], fov: 42 }; // the right end, the same
  function BC(x) { return { eye: [x + 3.7, 72.6, 5.4], target: [x, 77.7, -1.25], fov: 40 }; } // a bracket and its holes
  function DC(x) { return { eye: [x + 6.5, 69.5, 10], target: [x + 0.4, 77.2, -1.1], fov: 40 }; }        // room for the drill below
  function shot(t, c) { return { t: t, eye: c.eye, target: c.target, fov: c.fov }; }
  var shots = [
    { t: 0, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    { t: 300, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    // one move, no stop: up and in, under the left end of the top of the frame, its side in view
    shot(3800, CLOSE), shot(S2, CLOSE),
    // along the frame to the right end, then back to see the whole top for the middle
    shot(S2 + 2200, CLOSE_R), shot(S3, CLOSE_R),
    shot(S3 + 1800, WIDE), shot(S4, WIDE)
  ];
  // in close on each bracket in turn
  BM.forEach(function (b) { shots.push(shot(b.up0, BC(b.x)), shot(b.end, BC(b.x))); });
  // with the drill (from the start of its step, at the first hole), then the screwdriver, from bracket to bracket
  shots.push(shot(S5 + 1500, DC(XS[0])));
  [[D0, HT], [SD0, ST]].forEach(function (a) {
    XS.forEach(function (x, i) { shots.push(shot(upAt(a[0], a[1], 2 * i), DC(x)), shot(downAt(a[0], a[1], 2 * i + 1), DC(x))); });
  });
  shots.push(shot(GHOST, WIDE));

  // A tape lying under the top of the frame along x at depth z: its end at hookX (pressed to the side, or held
  // on a mark), the blade to the case at caseX. The case is the shared tape case turned a quarter so its
  // round side faces the room; it sits on whichever side of the end the blade runs to.
  function tapeAlong(s, hookX, caseX, z, units, op) {
    var dir = caseX > hookX ? 1 : -1, z0 = z - 0.5, z1 = z + 0.5;
    s.face([[hookX, top, z0], [caseX, top, z0], [caseX, top, z1], [hookX, top, z1]], [0, -1, 0], { fill: '#f3efe8', stroke: '#c9c3ba', sw: 0.4, opacity: op, layer: 5, sort: false });
    var cm = units === 'cm', step = cm ? 1 / 2.54 : 0.25, every = cm ? 5 : 4;
    for (var k = 1; k * step < Math.abs(caseX - hookX); k++) {
      var x = hookX + dir * k * step, len = k % every === 0 ? 0.6 : 0.3;
      s.line([x, top - 0.008, z1], [x, top - 0.008, z1 - len], { stroke: '#57534e', sw: 0.6, opacity: op, layer: 5, sort: false });
    }
    // the end of the tape
    s.face([[hookX, top - 0.75, z0 - 0.1], [hookX, top - 0.75, z1 + 0.1], [hookX, top, z1 + 0.1], [hookX, top, z0 - 0.1]], [-dir, 0, 0], { fill: '#8a837c', stroke: '#57534e', sw: 0.4, opacity: op, layer: 5, sort: false });
    I.transformed(s, function (tmp) {
      M.tapeCase(tmp, -0.8, 0.8, 0, top - 2.9, 2.9, top, { opacity: op });
    }, function (p) { return [caseX + dir * p[2], p[1], z + p[0]]; });
  }

  // A summary line on the underside of the top of the frame, along x at depth z, drawn from x0 towards x1
  // over the progress k (0..1); short end ticks across it, the far one once the line gets there.
  var LINE = function (op) { return { stroke: '#4f46e5', sw: 1.4, cap: 'round', opacity: op, layer: 5, sort: false }; };
  function summary(s, x0, x1, z, k, op) {
    if (op <= 0 || k <= 0) return;
    var st = LINE(op), y = top - 0.012;
    var xe = Z.lerp(x0, x1, k);
    s.line([x0, y, z], [xe, y, z], st);
    s.line([x0, y, z - 0.5], [x0, y, z + 0.5], st);
    if (k >= 1) s.line([x1, y, z - 0.5], [x1, y, z + 0.5], st);
  }
  // The pencil coming up to touch at t0 (0 below .. 1 touching .. back down).
  // How far the bit's tip is up into the frame at t, hole k (negative: still below it).
  function drillInto(t, k) {
    if (k < 0) return -1.6;
    var a = upAt(D0, HT, k), b = touchAt(D0, HT, k), c = b + HT[k].dwell, d = downAt(D0, HT, k);
    if (t < b) return -1.6 * (1 - Z.seg(t, a, b));
    if (t < c) return DEPTH * Z.seg(t, b, b + HT[k].dwell * 0.75);
    if (t < d) return DEPTH - (DEPTH + 1.6) * Z.seg(t, c, d);
    return -1.6;
  }
  // A flag of blue painter's tape wrapped on the bit at (x, z), its edge towards the tip at y.
  function tapeFlag(s, x, z, y, k, op) {
    var st = { fill: '#4f8fd6', stroke: '#2f6db0', sw: 0.3, opacity: op * Math.min(1, k * 1.5), layer: 2.35, sort: false };
    s.prism(I.ring(x, z, 0.13, 8), y - 0.28, y, st, 'y');
    s.face([[x + 0.12, y - 0.27, z], [x + 0.12 + 0.5 * k, y - 0.27, z], [x + 0.12 + 0.5 * k, y - 0.01, z], [x + 0.12, y - 0.01, z]], null, st);
  }
  // A hairline with a dot, from a point on the drawing to a label.
  function hair(p, x, y, op) {
    return '<g opacity="' + op.toFixed(2) + '"><line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#1c1917" stroke-width="1"/>' +
      '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.4" fill="#1c1917"/></g>';
  }
  function dab(t, t0) { return t < t0 - 300 ? 0 : t < t0 ? Z.seg(t, t0 - 300, t0) : t < t0 + 500 ? 1 : 1 - Z.seg(t, t0 + 500, t0 + 800); }
  // The close-up of the tape, below where it is read, joined to it, lying the way the tape lies: the tape
  // read at x along the top of the frame at depth z, its numbers growing towards +x (grow 1) or -x (-1).
  // dx moves it to the side (to keep it clear of the pencil).
  function closeUp(cam, x, z, grow, id, units, reading, text, op, dx) {
    var at = cam.project([x, top, z]);
    if (!at || op <= 0) return '';
    var d = Z.dirOf(cam, [x - grow, top, z], [x, top, z]), dl = Math.sqrt(d[0] * d[0] + d[1] * d[1]) || 1;
    var ax = Math.abs(d[0] / dl), ay = Math.abs(d[1] / dl);
    // half its size on screen, turned (216 by 74, and the reading below it), to keep it all in view
    var ex = ax * 108 + ay * 37 + 6, ey = ay * 108 + ax * 37 + 6;
    var zx = Math.max(ex, Math.min(VW - ex, at[0] - 40 + (dx || 0))), zy = Math.max(ey, Math.min(VH - ey - 18, at[1] + 92));
    return Z.zoom(zx, zy, { id: id, unit: units, reading: reading, text: text, opacity: op, from: at, dir: d });
  }

  function frame(t, copy, units) {
    copy = copy || {};
    units = units === 'cm' ? 'cm' : 'in';
    var u = UNITS[units];
    var cam = Z.cameraAt(shots, t, VW, VH);
    var s = new Z.Scene();
    M.room(s);
    M.windowFrame(s);

    // ---- 1 the tape: in from the left side, read at the spot ----
    var tapeOp = Z.fade(t, 3800, 4300, 8800, 9200);
    if (tapeOp > 0) tapeAlong(s, Z.lerp(5.2 - 0.25, 0.03, Z.seg(t, 4300, 5800)), 5.2, zc, units, tapeOp);

    // ---- 2 the same at the right end: hooked on that side, read at the spot ----
    var tapeROp = Z.fade(t, R_TAPE, R_OUT, R_ZOOM + 3000, R_ZOOM + 3400);
    if (tapeROp > 0) tapeAlong(s, Z.lerp(W.w - 5.2 + 0.25, W.w - 0.03, Z.seg(t, R_OUT, R_ZOOM)), W.w - 5.2, zc, units, tapeROp);

    // ---- 3 the tape from the left mark to the right one, held there until the middle is marked ----
    var spanOp = Z.fade(t, S3 + 1400, TO, M_MOVE + 3000, M_MOVE + 3400);
    if (spanOp > 0) tapeAlong(s, XS[0], Z.lerp(XS[0] + 3, XS[2] + 0.02, Z.seg(t, TO, TO_END)), SPAN_Z, units, spanOp);

    // ---- the summary lines: each end (steps 1, 2); between the marks, until it goes; then to the middle (3) ----
    var endsOff = 1 - Z.fade(t, S3, S3 + 400), spanOff = 1 - Z.fade(t, SPLIT, SPLIT + 400), linesOff = 1 - Z.fade(t, S4, S4 + 400);
    summary(s, 0.03, XS[0], zc, Z.seg(t, 8800, 9600), endsOff);
    summary(s, W.w - 0.03, XS[2], zc, Z.seg(t, R_LINE, R_LINE + 800), endsOff);
    summary(s, XS[0], XS[2], SUM_Z, Z.seg(t, TO_END + 3000, TO_END + 3800), spanOff);
    summary(s, XS[0], XS[1], SUM_Z, Z.seg(t, M_MOVE + 3000, M_MOVE + 3800), linesOff);

    // ---- the pencil: marks the left end (1), the right end (2), then the middle at the half (3) ----
    var penX, penUp = 0, penOp;
    if (t < S2 + 1000) {
      penX = XS[0]; penUp = dab(t, 11700);
      penOp = Z.fade(t, 11100, 11400, 12600, 12900);
    } else if (t < S3) {
      penX = XS[2]; penUp = dab(t, R_MARK);
      penOp = Z.fade(t, R_MARK - 600, R_MARK - 300, R_MARK + 900, R_MARK + 1200);
    } else {
      penX = XS[1]; penUp = dab(t, M_MARK);
      penOp = Z.fade(t, M_MOVE + 400, M_MOVE + 700, M_MARK + 900, M_MARK + 1200);
    }
    I.pencil(s, penX, PC, top - 1.4 * (1 - penUp), { opacity: penOp });
    I.mark(s, XS[0], PC, top, { opacity: Z.fade(t, 11700, 11800) });
    I.mark(s, XS[2], PC, top, { opacity: Z.fade(t, R_MARK, R_MARK + 100) });
    I.mark(s, XS[1], PC, top, { opacity: Z.fade(t, M_MARK, M_MARK + 100) });

    // ---- 4 each bracket held up, centred on its mark; the pencil marks through its two holes ----
    BM.forEach(function (b) {
      var o = Z.fade(t, b.up0 - 200, b.up0 + 100, b.away0 + 400, b.away1);
      var dy = -1.6 * (1 - Z.seg(t, b.up0, b.up1)) - 1.6 * Z.seg(t, b.away0, b.away1);
      var dz = -SLIDE * (1 - Z.seg(t, b.up1, b.slide1));
      I.bracket(s, b.x, top, zb + dz, zf + dz, { opacity: o, dy: dy });
      // the front edge of the frame, lit while the bracket's front comes up to it
      var edgeOp = b.slow ? Z.fade(t, b.up1 + 300, b.slide1, b.dot0 - 600, b.dot0 - 200) : Z.fade(t, b.up1, b.slide1, b.slide1 + 500, b.slide1 + 800);
      if (edgeOp > 0) {
        // along the edge, and straight down from it beside the bracket, so its front is seen to meet it
        s.line([b.x - 1.6, top - 0.012, W.front - 0.02], [b.x + 1.6, top - 0.012, W.front - 0.02], LINE(edgeOp));
        s.line([b.x + 0.62, top - 0.012, W.front - 0.06], [b.x + 0.62, top - 1.5, W.front - 0.06], LINE(edgeOp));
      }
      var hz = Z.lerp(HZ[0], HZ[1], Z.seg(t, b.dot0 + 800, b.dot1 - 300));
      var up = t < b.dot0 + 800 ? dab(t, b.dot0) : dab(t, b.dot1);
      // its point in the hole: drawn to the underside of the plate (the rest of it is hidden in the hole)
      I.pencil(s, b.x, hz, top - 0.08 - 1.4 * (1 - up), { opacity: Z.fade(t, b.dot0 - 900, b.dot0 - 600, b.dot1 + 800, b.dot1 + 1100) });
    });
    // the dots, until the drill makes them holes
    BM.forEach(function (b, i) {
      [b.dot0, b.dot1].forEach(function (made, j) {
        var drilled = touchAt(D0, HT, 2 * i + j) + 250;
        I.dot(s, b.x, HZ[j], top, { opacity: Z.fade(t, made, made + 100, drilled, drilled + 100) });
        I.hole(s, b.x, HZ[j], top, { opacity: Z.fade(t, drilled, drilled + 100) });
      });
    });

    // ---- 5 the drill, at each dot, up until the tape on its bit meets the frame ----
    var dr = tour(t, D0, HT), k5 = -1;
    for (var q5 = 0; q5 < HT.length; q5++) if (t >= upAt(D0, HT, q5)) k5 = q5;
    var face5 = top - 0.02, tipY = face5 + drillInto(t, k5);
    var drOp = Z.fade(t, S5 + 300, S5 + 700, S6 - 1000, S6 - 600);
    var flagK = Z.seg(t, TAPE0, TAPE0 + 400);
    if (drOp > 0) {
      // what has gone up into the frame is not drawn
      I.transformed(s, function (tmp) {
        I.drill(tmp, dr.x, dr.z, tipY, { opacity: drOp });
        if (flagK > 0) tapeFlag(tmp, dr.x, dr.z, tipY - DEPTH, flagK, drOp);
      }, function (p) { return [p[0], Math.min(p[1], face5), p[2]]; });
    }
    // a screw from the box, held against the bit, its point level with the bit's tip, then away
    var holdOp = Z.fade(t, HOLD_IN, HOLD_IN + 400, HOLD_OUT, HOLD_OUT + 500);
    // beside the bit across the line of sight (on the side it always came from), so its point reads level with the
    // tip and its head with the tape from where the camera is
    if (holdOp > 0) {
      var hs = Z.norm(root.RZParts.cross([0, 1, 0], Z.sub(cam.eye, [XS[0], face5 - 1.6, HZ[0]])));
      if (hs[0] > 0) hs = [-hs[0], -hs[1], -hs[2]];
      var hd = 0.45 + 1.2 * (1 - Z.seg(t, HOLD_IN, HOLD_IN + 600)) + 1.2 * Z.seg(t, HOLD_OUT, HOLD_OUT + 500);
      I.screw(s, XS[0] + hs[0] * hd, HZ[0] + hs[2] * hd, face5 - 1.6 - DEPTH, 999, 0, { opacity: holdOp });
    }

    // ---- 6 each bracket back up on its holes as the screwdriver gets there; a screw turned into each hole ----
    // a screw is seated once it has turned all the way in: from then on its head stays on the bracket
    var seated = function (k) { return touchAt(SD0, ST, k) + ST[k].dwell; };
    XS.forEach(function (x, i) {
      var a0 = upAt(SD0, ST, 2 * i) - 1300;
      var b = Z.fade(t, a0, a0 + 300);
      var dy = -1.6 * (1 - Z.seg(t, a0, a0 + 800));
      var sc = HZ.map(function (z, j) { return t >= seated(2 * i + j) ? 1 : 0; });
      I.bracket(s, x, top, zb, zf, { opacity: b, dy: dy, screws: sc });
    });
    var sd = tour(t, SD0, ST);
    var sdOp = Z.fade(t, S6 + 900, S6 + 1200, OUT, OUT + 400);
    // the hole being worked on, and how far its screw has gone in (0 its point at the hole .. 1 head on the plate)
    var cur = -1;
    for (var k = 0; k < ST.length; k++) if (t >= upAt(SD0, ST, k)) cur = k;
    var sink = cur < 0 ? 0 : Z.seg(t, touchAt(SD0, ST, cur), seated(cur));
    var SL = 1.25, under = top - 0.075;                     // the screw's length; the underside of the bracket
    var headY = under - SL * (1 - sink) - 1.4 * (1 - sd.up);
    var turning = sd.up > 0.99 && sink < 1 ? sink * 6 * Math.PI : 0;
    if (cur >= 0 && sink < 1) {
      // on the tip from the start of the way up (it shows as the screwdriver comes back up from below)
      var scOp = sdOp * Z.fade(t, upAt(SD0, ST, cur), upAt(SD0, ST, cur) + 250);
      I.screw(s, sd.x, sd.z, headY, under, turning, { opacity: scOp });
    }
    I.screwdriver(s, sd.x, sd.z, headY - 0.06, turning, { opacity: sdOp });

    // ---- then, faintly, where the blind will clip on ----
    var ghost = Z.fade(t, GHOST, GHOST + 800);
    if (ghost > 0) M.blind(s, { ghost: true, x0: 0.25, x1: W.w - 0.25, top: top - I.DROP, zb: zb, zf: zf, opacity: ghost, layer: 2 });

    var out = s.render(cam);

    // ---- labels on the summary lines, and the close-ups of the tape ----
    var marks = '';
    var lab = function (x, z, text, op, dy) {
      if (op <= 0) return;
      var p = cam.project([x, top, z]);
      if (p) marks += Z.label(p[0], p[1] + (dy || -20), text, { opacity: op });
    };
    lab(XS[0] / 2 - 0.2, zc, u.edgeText, Z.fade(t, 9200, 9600) * endsOff);
    lab(W.w - XS[0] / 2 + 0.2, zc, u.edgeText, Z.fade(t, R_LINE + 400, R_LINE + 800) * endsOff);
    // the reading between the marks on its line, until it goes; then half of it, on the line to the middle
    lab((XS[0] + XS[2]) / 2, SUM_Z, u.spanText, Z.fade(t, TO_END + 3400, TO_END + 3800) * spanOff);
    lab((XS[0] + XS[1]) / 2, SUM_Z, u.halfText, Z.fade(t, M_MOVE + 3400, M_MOVE + 3800) * linesOff);
    // "Halfway" over the middle mark, from when it is made until the step ends
    var hw = Z.fade(t, M_MARK + 300, M_MARK + 700) * linesOff, pm = cam.project([XS[1], top, PC]);
    if (pm && hw > 0) marks += Z.tag(pm[0], pm[1] - 24, copy.halfway || 'Halfway', { opacity: hw });

    // close-ups: in from each side (1, 2), between the marks (3), and the half, where the middle is marked (3)
    marks += closeUp(cam, XS[0], zc, 1, 'ibr', units, u.edge, u.edgeText, Z.fade(t, 5800, 6300, 8800, 9200));
    marks += closeUp(cam, XS[2], zc, -1, 'ibr4', units, u.edge, u.edgeText, Z.fade(t, R_ZOOM, R_ZOOM + 500, R_ZOOM + 3000, R_ZOOM + 3400));
    marks += closeUp(cam, XS[2], SPAN_Z, 1, 'ibr2', units, u.span, u.spanText, Z.fade(t, TO_END, TO_END + 500, TO_END + 3000, TO_END + 3400));
    marks += closeUp(cam, XS[1], SPAN_Z, 1, 'ibr3', units, u.half, u.spanText + ' ÷ 2 = ' + u.halfText, Z.fade(t, M_MOVE, M_MOVE + 500, M_MOVE + 3000, M_MOVE + 3400), -110);
    // the drill bit's size: first large and dark, joined to the bit; then small beside it while the first
    // hole is drilled
    var bigOp = Z.fade(t, BIT_ON, BIT_ON + 400, BIT_OFF, BIT_OFF + 400), pbb = cam.project([XS[0], top - 0.02 - 1.6 - 1.1, HZ[0]]);
    if (pbb && bigOp > 0) marks += hair(pbb, pbb[0] - 70, pbb[1] + 40, bigOp) + Z.label(pbb[0] - 70, pbb[1] + 40, u.bit, { dark: true, size: 16, opacity: bigOp });
    // the tape at the screw's length
    // it gives way to the bit's size as the drill goes up to the first hole
    var tapeOp = Z.fade(t, TAPE0 + 200, TAPE0 + 600, D0 - 600, D0 - 200);
    // beside the tape, never over it (the kit's callout: its near edge clear of the tape, on the side with room)
    if (tapeOp > 0) marks += root.RZParts.callout(cam, { at: [dr.x + 0.12, tipY - DEPTH - 0.14, dr.z], text: copy.depthTape || 'Tape at the screw\'s length', side: 1, gap: 28, dy: 6, op: tapeOp });
    var bitOp = Z.fade(t, D0 - 300, D0 + 100, downAt(D0, HT, 0), downAt(D0, HT, 0) + 400);
    var pb = cam.project([XS[0], top - 1.2, HZ[0]]);
    if (pb && bitOp > 0) {
      var bw = u.bit.length * 7.2 + 18;
      marks += Z.label(pb[0] - 48 - bw / 2, pb[1] + 6, u.bit, { opacity: bitOp });
    }
    // how deep the bracket sits: its front lined up with the front edge of the frame (the first bracket)
    var b0 = BM[0], flushOp = Z.fade(t, b0.slide1, b0.slide1 + 400, b0.dot0 - 600, b0.dot0 - 200);
    var pf = cam.project([b0.x + 1.6, top, W.front]);
    if (pf && flushOp > 0) marks += Z.tag(pf[0] + 10, pf[1] - 24, copy.flush || 'Front lined up', { opacity: flushOp });
    return out + marks;
  }

  root.RZScenes['install-brackets'] = {
    viewBox: '0 0 ' + VW + ' ' + VH,
    durations: DURATIONS,
    units: ['in', 'cm'],
    title: 'Installing the brackets for an inside mount: under the top of the window frame, measure 1 3/4 inches (4.5 cm) in from each side and draw a pencil line across the frame there; measure between those two marks (here 31 1/2 inches, 80 cm) and mark the middle at half of it (15 3/4 inches, 40 cm); hold a bracket centred on each mark, its front lined up with the front edge of the frame, and mark through its two screw holes; drill a small hole at each dot; then screw each bracket up into the frame.',
    frame: frame
  };
})(typeof window !== 'undefined' ? window : globalThis);
