/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  Inside mount: the height, for a window with no sill (the opening has a plain flat bottom, and the trim
  runs round all four sides). The same guide as measure-inside-height; the end of the tape rests on the
  flat bottom of the frame instead of the sill, and the blind comes down to it. Five steps, seen from the
  person's side: they have a tape and a window, and need the one height to order. The camera stays close, the way the width guide does: it follows the tape
  up from the bottom of the frame to the top, where it is read, and only steps back to show the whole line. Every reading
  gets the same beat:
    end of the tape on the bottom of the frame -> the tape runs up to the top, the camera going up with it (2.5 s) ->
    close-up of the tape with the reading (held 2.5 s) -> the close-up goes and a summary line with the value
    draws itself beside the tape, while the camera eases back to show it bottom to top (then a 1.5 s hold).
    1 Measure on the left (12.8 s): from the room, one camera move (3.5 s) in close to the bottom of the frame on the left,
      then the beat.
    2 Measure in the middle (10.8 s): the tape comes back down and moves to the middle, the camera with it,
      in close to the bottom again; the same beat.
    3 Measure on the right (10.8 s): the same.
    4 Order the longest (4.2 s): the camera steps back to all three lines; the middle one is marked
      Longest, the others step back.
    5 The blind at that height (11.8 s): the camera comes out to a three-quarter view; the blind appears at
      the top inside the frame, comes down to the bottom of the frame (the height ordered, shown beside it), rolls all the
      way up, and comes part way down: it stops anywhere in between.
  Inches or centimetres: frame(t, copy, units). Words in the drawing come from the guide's copy (longest).

  The tape is measured inside the frame, on the measuring line halfway in: its hook rests on the bottom of the
  frame, the blade runs up to the case, held just in front of the frame; at the top it bends into the corner, out under
  the top to the case. The reading is where the blade meets the top: drawn by tapeUp() below.
*/
(function (root) {
  'use strict';
  var Z = root.RZ3D, M = root.RZModels, W = M.WIN;
  var VW = 480, VH = 400;
  var DURATIONS = [12800, 10800, 10800, 4200, 11800];
  var S2 = 12800, S3 = 23600, S4 = 34400, S5 = 38600; // where steps 2-5 start
  var ZM = (W.front + W.back) / 2;    // the measuring line, halfway into the frame
  var XS = [4, W.w / 2, W.w - 4];     // left, middle, right
  var LONGEST = 1;
  var LINE_DX = 1.4;                  // each summary line runs just to the right of where its tape was
  var LABEL_Y = [46, 54, 62];         // labels step up the lines, so long centimetre readings never touch

  // The same window in either unit. Windows are rarely square: the three readings differ a little.
  var UNITS = {
    in: { readings: [48, 48.125, 47.875], texts: ['48″', '48 ⅛″', '47 ⅞″'] },
    cm: { readings: [121.9, 122.2, 121.6], texts: ['121.9 cm', '122.2 cm', '121.6 cm'] }
  };
  // A French page writes the centimetre readings with a decimal comma.
  if (typeof document !== 'undefined' && document.documentElement && /^fr/.test(document.documentElement.lang || '')) {
    UNITS.cm.texts = UNITS.cm.texts.map(function (t) { return t.replace('.', ','); });
  }

  // Each reading's beat, from the start of its step: tape out, close-up, summary line.
  // First reading: the tape goes out after the camera has settled.
  // r: the time the reading's step starts; up: when the tape runs up (the camera with it). The first one
  // starts once the camera is in close to the bottom; the others after the tape has come down and moved.
  function beat(r, up) {
    return { start: r, retract: r ? [r, r + 800] : null, move: r ? [r + 800, r + 2000] : null, out: [up, up + 2500],
      zoom: [up + 2500, up + 3000, up + 5500, up + 5900], line: [up + 5500, up + 6300], label: [up + 5900, up + 6300] };
  }
  var BEATS = [beat(0, 4300), beat(S2, S2 + 2300), beat(S3, S3 + 2300)];

  // Close views, as near as the width guide's: low at the bottom, high at the top of the frame (the tape is
  // read there), and a step back to see one line from bottom to top.
  function low(x) { return { eye: [x + 8, 39.5, 30], target: [x + 2, 38.5, -1], fov: 40 }; }
  function high(x) { return { eye: [x + 8, 70.5, 32], target: [x + 2, 69.5, -1], fov: 40 }; }
  function med(x) { return { eye: [x + 9, 55, 66], target: [x + 3.5, 54, -1], fov: 42 }; }
  var ALL = { eye: [32, 58, 96], target: [17.5, 55.5, 0], fov: 38 };
  function at(t, c) { return { t: t, eye: c.eye, target: c.target, fov: c.fov }; }
  var shots = [
    { t: 0, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    { t: 300, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 }
  ];
  BEATS.forEach(function (b, i) {
    // one move, no stop on the way: in close to the bottom (from the room, or from the last line)
    shots.push(at(i ? b.start + 2000 : 3800, low(XS[i])), at(b.out[0], low(XS[i])));
    // up with the tape, held while it is read, then back to see the line whole
    shots.push(at(b.out[1], high(XS[i])), at(b.line[0], high(XS[i])), at(b.line[0] + 1500, med(XS[i])), at(i < 2 ? BEATS[i + 1].start : S4, med(XS[i])));
  });
  // back to all three, then out to a calm three-quarter view, with room on the right for the height ordered
  shots.push(at(S4 + 1200, ALL), at(S5, ALL), { t: S5 + 2500, eye: [60, 53, 98], target: [21, 53, 0], fov: 38 });

  // The tape, inside the frame on the measuring line: the end rests on the bottom, the blade runs up to tipY,
  // then bends forward to the case, held just in front of the frame (at the top: into the corner, under it).
  function tapeUp(s, x, tipY, units, op) {
    var x0 = x - 0.5, x1 = x + 0.5, top = tipY, hookY = W.y0 + 0.02, caseBack = W.front + 0.25;
    var inside = { fill: '#f3efe8', stroke: '#c9c3ba', sw: 0.4, opacity: op, layer: 2.5, sort: false };
    // up the opening, facing the room
    if (top - hookY > 0.01) s.face([[x0, hookY, ZM], [x1, hookY, ZM], [x1, top, ZM], [x0, top, ZM]], [0, 0, 1], inside);
    // bent forward to the case: inside the opening, then in front of the trim
    s.face([[x0, top, ZM], [x1, top, ZM], [x1, top, W.front], [x0, top, W.front]], [0, -1, 0], inside);
    s.face([[x0, top, W.front], [x1, top, W.front], [x1, top, caseBack], [x0, top, caseBack]], [0, -1, 0], { fill: '#f3efe8', stroke: '#c9c3ba', sw: 0.4, opacity: op, layer: 5, sort: false });
    // marks from the hook up: every 1/2 in (longer at the inch), or every cm (longer at 5)
    var cm = units === 'cm', step = cm ? 1 / 2.54 : 0.5, every = cm ? 5 : 2;
    for (var k = 1; hookY + k * step < top - 0.2; k++) {
      var y = hookY + k * step, len = k % every === 0 ? 0.6 : 0.32;
      s.line([x0, y, ZM + 0.01], [x0 + len, y, ZM + 0.01], { stroke: '#57534e', sw: 0.5, opacity: op, layer: 2.5, sort: false });
    }
    // the hook, resting on the bottom of the frame
    s.face([[x0 - 0.1, hookY, ZM + 0.02], [x1 + 0.1, hookY, ZM + 0.02], [x1 + 0.1, hookY + 0.7, ZM + 0.02], [x0 - 0.1, hookY + 0.7, ZM + 0.02]], [0, 0, 1], { fill: '#8a837c', stroke: '#57534e', sw: 0.4, opacity: op, layer: 2.5, sort: false });
    // the case, held just in front of the frame, under the top
    M.tapeCase(s, x - 0.8, x + 0.8, caseBack, top - 2.9, caseBack + 2.9, top, { opacity: op });
  }

  // The blind's fabric below the cassette: down to the bottom, all the way up, then part way down.
  function dropAt(t) {
    var full = (W.y1 - 0.02) - 3.1 - W.y0;
    if (t < S5 + 5800) return full * Z.seg(t, S5 + 1800, S5 + 4800);
    if (t < S5 + 8800) return full * (1 - Z.seg(t, S5 + 5800, S5 + 8300));
    return full * 0.6 * Z.seg(t, S5 + 8800, S5 + 10800);
  }

  // Where the tape is (x) and how far up (0 the case down by the bottom, 1 at the top) at time t.
  function tapeAt(t) {
    var i = t < S2 ? 0 : t < S3 ? 1 : 2, b = BEATS[i];
    if (i === 0) return { x: XS[0], ext: Z.seg(t, b.out[0], b.out[1]) };
    if (t < b.move[0]) return { x: XS[i - 1], ext: 1 - Z.seg(t, b.retract[0], b.retract[1]) };
    if (t < b.out[0]) return { x: Z.lerp(XS[i - 1], XS[i], Z.seg(t, b.move[0], b.move[1])), ext: 0 };
    return { x: XS[i], ext: Z.seg(t, b.out[0], b.out[1]) };
  }

  function frame(t, copy, units) {
    copy = copy || {};
    units = units === 'cm' ? 'cm' : 'in';
    var u = UNITS[units];
    var cam = Z.cameraAt(shots, t, VW, VH);
    var s = new Z.Scene();
    M.room(s);
    M.windowFrame(s, { sill: false });

    // ---- the tape: comes in as the camera settles at the bottom, goes when the longest is picked ----
    var tapeOp = Z.fade(t, 3500, 3900, S4, S4 + 400);
    if (tapeOp > 0) {
      var tp = tapeAt(t);
      tapeUp(s, tp.x, Z.lerp(W.y0 + 7, W.y1 - 0.02, tp.ext), units, tapeOp);
    }

    // ---- each reading's summary: a line from the bottom to the top, drawing itself upward ----
    var back = Z.fade(t, S4 + 400, S4 + 1200);           // the shorter ones step back
    var gone = 1 - Z.fade(t, S5, S5 + 600);               // all go when the camera comes out
    var drawn = BEATS.map(function (b) { return Z.seg(t, b.line[0], b.line[1]); });
    var dimOp = BEATS.map(function (b, i) {
      var v = t >= b.line[0] ? 1 : 0;
      return v * gone * (i === LONGEST ? 1 : 1 - 0.65 * back);
    });
    dimOp.forEach(function (op, i) {
      if (op <= 0 || drawn[i] <= 0) return;
      var x = XS[i] + LINE_DX, z = ZM, y0 = W.y0 + 0.05, y1 = Z.lerp(y0, W.y1 - 0.05, drawn[i]);
      var st = { stroke: '#4f46e5', sw: 1.4, opacity: op, layer: 2.6, sort: false };
      s.line([x, y0, z], [x, y1, z], st);
      s.line([x - 0.5, y0, z], [x + 0.5, y0, z], st);
      if (drawn[i] > 0.98) s.line([x - 0.5, W.y1 - 0.05, z], [x + 0.5, W.y1 - 0.05, z], st);
    });

    // ---- the blind they order: at the top inside the frame, down to the bottom, up, part way ----
    var blindOp = Z.fade(t, S5 + 800, S5 + 1600);
    var zf = W.front - 0.15, zb = zf - 2.75;
    M.blind(s, { x0: 0.25, x1: W.w - 0.25, top: W.y1 - 0.02, zf: zf, zb: zb, drop: dropAt(t), opacity: blindOp, layer: 2 });

    // ---- the height ordered, beside the window, once the blind reaches the bottom ----
    var orderOp = Z.fade(t, S5 + 4500, S5 + 5000);
    var ox = W.w + W.trim + 2.2, oz = 0.1;
    if (orderOp > 0) {
      var ost = { stroke: '#4f46e5', sw: 1.4, opacity: orderOp, layer: 5, sort: false };
      s.line([ox, W.y0, oz], [ox, W.y1, oz], ost);
      s.line([ox - 0.5, W.y0, oz], [ox + 0.5, W.y0, oz], ost);
      s.line([ox - 0.5, W.y1, oz], [ox + 0.5, W.y1, oz], ost);
    }

    var out = s.render(cam);

    // ---- labels: to the right of each summary line, never on it or on the next line ----
    var marks = '';
    dimOp.forEach(function (op, i) {
      var lop = op * Z.fade(t, BEATS[i].label[0], BEATS[i].label[1]);
      if (lop <= 0) return;
      var p = cam.project([XS[i] + LINE_DX, LABEL_Y[i], ZM]);
      if (!p) return;
      var text = u.texts[i], w = text.length * 7.2 + 18, side = 1;
      var dark = i === LONGEST && back > 0;
      marks += Z.label(p[0] + side * (w / 2 + 7), p[1], text, { opacity: lop, dark: dark });
    });
    var longOp = back * gone;
    if (longOp > 0) {
      var pl = cam.project([XS[LONGEST] + LINE_DX, LABEL_Y[LONGEST], ZM]);
      var wl = u.texts[LONGEST].length * 7.2 + 18;
      // beside the value, on its row, with a gap: never under or over another reading
      var tl = copy.longest || 'Longest', tw = tl.length * 11 * 0.72 + 34;
      if (pl) marks += Z.tag(pl[0] + wl + 15 + tw / 2, pl[1], tl, { opacity: longOp });
    }

    // ---- the close-up of the tape for each reading, to the right of where it is read ----
    BEATS.forEach(function (b, i) {
      var zoomOp = Z.fade(t, b.zoom[0], b.zoom[1], b.zoom[2], b.zoom[3]);
      if (zoomOp <= 0) return;
      var at = cam.project([XS[i], W.y1, ZM]);
      if (!at) return;
      // the tape stands up, so the close-up stands up too: beside the tape, level with the reading
      var zl = 150, zt = 82, zx = Math.min(at[0] + 22 + zt / 2, VW - 52 - zt / 2), zy = Math.max(zl / 2 + 6, Math.min(VH - zl / 2 - 6, at[1]));
      marks += Z.zoom(zx, zy, { id: 'mihn' + i, unit: units, reading: u.readings[i], text: u.texts[i], w: zl, opacity: zoomOp,
        from: at, dir: Z.dirOf(cam, [XS[i], W.y1 - 1, ZM], [XS[i], W.y1, ZM]) });
    });

    if (orderOp > 0) {
      var po = cam.project([ox, (W.y0 + W.y1) / 2, oz]);
      var wo = u.texts[LONGEST].length * 7.2 + 18;
      if (po) marks += Z.label(po[0] + wo / 2 + 7, po[1], u.texts[LONGEST], { dark: true, opacity: orderOp });
    }
    return out + marks;
  }

  root.RZScenes['measure-inside-height-no-sill'] = {
    viewBox: '0 0 ' + VW + ' ' + VH,
    durations: DURATIONS,
    units: ['in', 'cm'],
    title: 'Measuring the height inside a window frame with no sill, from the flat bottom of the frame to the top, on the left, in the middle and on the right: 48, 48 1/8 and 47 7/8 inches (121.9, 122.2 and 121.6 cm). The longest, 48 1/8 inches, is the height to order; the blind then comes down to the bottom of the frame, rolls all the way up and stops anywhere in between.',
    frame: frame
  };
})(typeof window !== 'undefined' ? window : globalThis);
