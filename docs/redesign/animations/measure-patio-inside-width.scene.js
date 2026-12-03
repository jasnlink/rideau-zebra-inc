/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  Patio door, inside mount: the width. Four steps, seen from the person's side: a tape and a sliding patio
  door, no blind yet. Every reading has the shared beat: the tape goes out, a close-up of the tape holds the
  reading (2.5 s), then the close-up goes and a line with the value stays where it was measured. The door is
  twice as wide as the window, so the camera follows the tape across rather than stepping back to see it.
    1 Across the top (12.9 s): from the room, in close at the left side near the top; the end of the tape
      against that side, the camera follows the tape across to the right side, where it is read; back to see
      the line whole.
    2 Across the middle (7.8 s): the tape moves down, seen whole; in close at the right side to read it.
    3 Across the bottom (7.8 s): the same.
    4 Order the narrowest (13.6 s): all three lines; the middle is marked Narrowest (its tag beside its value),
      the others step back; then the blind made to that width comes down inside the frame, rolls up, and
      stops part way, the width to order above the door.
  Inches or centimetres: frame(t, copy, units). Words in the drawing: copy (narrowest).
*/
(function (root) {
  'use strict';
  var Z = root.RZ3D, P = root.RZPatio, D = P.D;
  var VW = 480, VH = 400;
  var F = D.front;
  var ZM = (D.front + D.back) / 2;      // the measuring line, halfway into the opening
  var ROWS = [76, 44, 6];                // top, middle, bottom
  var NARROW = 1, LINE_DX = 1.4;

  // This door in either unit. Doors are rarely square: the three readings differ a little.
  var UNITS = {
    in: { widths: [70, 69.875, 70.125], texts: ['70″', '69 ⅞″', '70 ⅛″'] },
    cm: { widths: [177.8, 177.5, 178.1], texts: ['177.8 cm', '177.5 cm', '178.1 cm'] }
  };
  // A French page writes the centimetre readings with a decimal comma.
  if (typeof document !== 'undefined' && document.documentElement && /^fr/.test(document.documentElement.lang || '')) {
    UNITS.cm.texts = UNITS.cm.texts.map(function (t) { return t.replace('.', ','); });
  }

  // ---- step times ----
  // 1 across the top: from the room in close at the left side; the camera follows the tape across to the right
  //   side, where it is read; then back to see the line whole
  var W0 = 3800, WR = [W0 + 3100, W0 + 9100 + 1800, W0 + 16900 + 1800]; // when each width is read
  var WMOVE = [W0 + 9100, W0 + 16900];
  // 2, 3 the middle and the bottom: the tape moves down to each, seen whole, then in close to read it
  var PICK = W0 + 24700;
  // 4 the narrowest marked; then the blind made to it, down, up, part way
  var BL = PICK + 4200, END = BL + 9400;
  var DURATIONS = [WMOVE[0], WMOVE[1] - WMOVE[0], PICK - WMOVE[1], END - PICK];

  var ROOM = { eye: [35, 50, 215], target: [35, 44, 0], fov: 38 };
  function CL(y) { return { eye: [9, y + 4, 30], target: [2.5, y, -1], fov: 40 }; }
  function CR(y) { return { eye: [D.w - 9, y + 4, 30], target: [D.w - 2.5, y, -1], fov: 40 }; }
  function MEDW(y) { return { eye: [D.w / 2, y + 6, 104], target: [D.w / 2, y, -1], fov: 42 }; }
  var ALL = { eye: [D.w / 2 + 6, 44, 152], target: [D.w / 2, 41, -1], fov: 40 };
  var FIN = { eye: [122, 47, 196], target: [D.w / 2 + 4, 44, 0], fov: 38 };
  function at(t, c) { return { t: t, eye: c.eye, target: c.target, fov: c.fov }; }
  var shots = [at(0, ROOM), at(300, ROOM), at(W0, CL(ROWS[0])), at(W0 + 600, CL(ROWS[0])), at(WR[0], CR(ROWS[0]))];
  WR.forEach(function (r, i) {
    if (i) shots.push(at(WMOVE[i - 1], MEDW(ROWS[i - 1])), at(r, CR(ROWS[i])));
    shots.push(at(r + 3000, CR(ROWS[i])), at(r + 4500, MEDW(ROWS[i])));
  });
  shots.push(at(PICK, MEDW(ROWS[2])), at(PICK + 1500, ALL), at(BL, ALL), at(BL + 2200, FIN));

  // The tape: its end against the left side, the blade across to tip, bent forward to the case.
  function tapeAt(t) {
    var y = Z.lerp(ROWS[0], ROWS[1], Z.seg(t, WMOVE[0], WMOVE[0] + 1800));
    y = Z.lerp(y, ROWS[2], Z.seg(t, WMOVE[1], WMOVE[1] + 1800));
    return { y: y, hook: Z.lerp(0.7, 0.03, Z.seg(t, W0, W0 + 600)), tip: Z.lerp(6, D.w - 0.03, Z.seg(t, W0 + 600, WR[0])) };
  }
  function dropAt(t) {
    var full = D.h - 0.02 - 3.1 - 0.5;
    if (t < BL + 4500) return full * Z.seg(t, BL + 1500, BL + 4000);
    if (t < BL + 6800) return full * (1 - Z.seg(t, BL + 4500, BL + 6500));
    return full * 0.55 * Z.seg(t, BL + 6800, BL + 8300);
  }

  function frame(t, copy, units) {
    copy = copy || {};
    units = units === 'cm' ? 'cm' : 'in';
    var u = UNITS[units];
    var cam = Z.cameraAt(shots, t, VW, VH);
    var s = new Z.Scene();
    P.room(s);
    P.door(s);
    var Y = [0, 1, 0], Zv = [0, 0, 1];

    var wOp = Z.fade(t, W0 - 300, W0, PICK, PICK + 400);
    if (wOp > 0) {
      var wt = tapeAt(t), y = wt.y;
      P.blade(s, [wt.hook, y, ZM], [wt.tip, y, ZM], Y, Zv, units, wOp, 2.5);
      P.blade(s, [wt.tip, y, ZM], [wt.tip, y, F], Y, [-1, 0, 0], units, wOp, 2.5, false);
      P.blade(s, [wt.tip, y, F], [wt.tip, y, F + 0.25], Y, [-1, 0, 0], units, wOp, 5, false);
      P.hook(s, [wt.hook, y, ZM], Y, Zv, wOp, 2.5);
      P.tapeCase(s, [wt.tip, y, F + 0.25], Zv, Y, [-1, 0, 0], wOp, 5);
    }
    // each reading's line, just above where the tape ran; the narrowest stays strong, the others step back
    var back = Z.fade(t, PICK + 1500, PICK + 2000), gone = 1 - Z.fade(t, BL, BL + 500);
    var lineOp = WR.map(function (r, i) {
      var op = (t >= r + 3000 ? 1 : 0) * gone * (i === NARROW ? 1 : 1 - 0.65 * back);
      P.sum(s, [0.05, ROWS[i] + LINE_DX, ZM + 0.02], [D.w - 0.05, ROWS[i] + LINE_DX, ZM + 0.02], { k: Z.seg(t, r + 3000, r + 3800), op: op, tick: Y, layer: 2.6, sw: i === NARROW ? 1.4 + 0.5 * back : 1.4 });
      return op;
    });
    // the width to order, above the door, and the blind made to it
    var oOp = Z.fade(t, BL + 500, BL + 1000), OY = D.h + D.trim + 2.6;
    P.sum(s, [0, OY, 0.05], [D.w, OY, 0.05], { op: oOp, tick: Y, layer: 5 });
    var zf = F - 0.15;
    root.RZModels.blind(s, { x0: 0.25, x1: D.w - 0.25, top: D.h - 0.02, zf: zf, zb: zf - 2.75, drop: dropAt(t), opacity: Z.fade(t, BL + 500, BL + 1300), layer: 2 });

    var out = s.render(cam);
    var marks = '';
    WR.forEach(function (r, i) {
      marks += P.closeUp(cam, [D.w - 1, ROWS[i], ZM], [D.w, ROWS[i], ZM], i === 0 ? [0, 1] : [0, -1], VW, VH,
        { id: 'mpiw' + i, unit: units, reading: u.widths[i], text: u.texts[i], opacity: Z.fade(t, r, r + 500, r + 3000, r + 3400), dx: -60 });
    });
    // the values on their lines; the narrowest's tag beside its value, with a gap
    WR.forEach(function (r, i) {
      var vop = lineOp[i] * Z.fade(t, r + 3400, r + 3800);
      if (vop <= 0) return;
      var p = cam.project([D.w / 2, ROWS[i] + LINE_DX, ZM]);
      if (!p) return;
      var dark = i === NARROW && back > 0;
      marks += Z.label(p[0], p[1] - 19, u.texts[i], { opacity: vop, dark: dark });
      if (i === NARROW && back > 0) marks += P.tagBeside(p[0], p[1] - 19, u.texts[i], copy.narrowest || 'Narrowest', back * gone, VW);
    });
    marks += P.value(cam, [D.w / 2, OY, 0.05], u.texts[NARROW], { op: oOp, dark: true, off: [0, -18] });
    return out + marks;
  }

  root.RZScenes['measure-patio-inside-width'] = {
    viewBox: '0 0 ' + VW + ' ' + VH,
    durations: DURATIONS,
    units: ['in', 'cm'],
    title: 'Measuring the width inside a sliding patio door frame across the top, the middle and the bottom: 70, 69 7/8 and 70 1/8 inches (177.8, 177.5 and 178.1 cm). The narrowest, the middle, is the width to order; the blind then hangs inside the frame, comes down, rolls up and stops part way.',
    frame: frame
  };
})(typeof window !== 'undefined' ? window : globalThis);
