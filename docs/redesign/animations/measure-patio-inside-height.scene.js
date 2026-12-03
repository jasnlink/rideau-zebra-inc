/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  Patio door, inside mount: the height. Four steps, seen from the person's side: a tape and a sliding patio
  door, no blind yet. Every reading has the shared beat: the tape goes out, a close-up of the tape holds the
  reading (2.5 s), then the close-up goes and a line with the value stays where it was measured. The camera
  stays close: it follows the tape up from the floor to the top, where it is read.
    1 On the left (12.8 s): from the room, in close at the floor on the left; the end of the tape on the floor,
      the tape up to the top with the camera; read; back to see the line from the floor to the top.
    2 In the middle (7.8 s): the tape moves across, seen whole; in close at the top to read it.
    3 On the right (7.8 s): the same.
    4 Order the shortest (13.6 s): all three lines; the right is marked Shortest (its tag beside its value),
      so the blind clears the floor; then the blind made to that height comes down to just above the floor,
      rolls up, and stops part way, the height to order beside the door.
  Inches or centimetres: frame(t, copy, units). Words in the drawing: copy (shortest).
*/
(function (root) {
  'use strict';
  var Z = root.RZ3D, P = root.RZPatio, D = P.D;
  var VW = 480, VH = 400;
  var F = D.front, TOP = D.h - 0.02;
  var ZM = (D.front + D.back) / 2;      // the measuring line, halfway into the opening
  var XS = [6, D.w / 2, D.w - 6];        // left, middle, right
  var SHORT = 2, LINE_DX = 1.4, LABEL_Y = [30, 40, 50];

  // This door in either unit. Doors are rarely square: the three readings differ a little.
  var UNITS = {
    in: { heights: [77.125, 77, 76.875], texts: ['77 ⅛″', '77″', '76 ⅞″'] },
    cm: { heights: [195.9, 195.6, 195.3], texts: ['195.9 cm', '195.6 cm', '195.3 cm'] }
  };
  // A French page writes the centimetre readings with a decimal comma.
  if (typeof document !== 'undefined' && document.documentElement && /^fr/.test(document.documentElement.lang || '')) {
    UNITS.cm.texts = UNITS.cm.texts.map(function (t) { return t.replace('.', ','); });
  }

  // ---- step times ----
  // 1 on the left: from the room in close at the floor; the tape's end on the floor, up to the top, the camera
  //   going up with it; read; back to see the line whole
  var H0 = 3800, HR = [H0 + 3000, H0 + 9000 + 1800, H0 + 16800 + 1800];
  var HMOVE = [H0 + 9000, H0 + 16800];
  // 2, 3 the middle and the right: the tape moves across to each, seen whole, then in close at the top
  var PICK = H0 + 24600;
  // 4 the shortest marked, so the blind clears the floor; then the blind made to it, down, up, part way
  var BL = PICK + 4200, END = BL + 9400;
  var DURATIONS = [HMOVE[0], HMOVE[1] - HMOVE[0], PICK - HMOVE[1], END - PICK];

  var ROOM = { eye: [35, 50, 215], target: [35, 44, 0], fov: 38 };
  function LOW(x) { return { eye: [x + 8, 9.5, 30], target: [x + 2, 8.5, -1], fov: 40 }; }
  function HIGH(x) { return { eye: [x + 8, TOP - 7.5, 32], target: [x + 2, TOP - 8.5, -1], fov: 40 }; }
  function MEDH(x) { return { eye: [x + 12, 42, 140], target: [x + 5, 41, -1], fov: 42 }; }
  // all three lines, the door left of centre: room on the right for the shortest's value and its tag
  var ALL = { eye: [D.w / 2 + 24, 44, 152], target: [D.w / 2 + 20, 41, -1], fov: 40 };
  var FIN = { eye: [122, 47, 196], target: [D.w / 2 + 4, 44, 0], fov: 38 };
  function at(t, c) { return { t: t, eye: c.eye, target: c.target, fov: c.fov }; }
  var shots = [at(0, ROOM), at(300, ROOM), at(H0, LOW(XS[0])), at(HR[0], HIGH(XS[0]))];
  HR.forEach(function (r, i) {
    if (i) shots.push(at(HMOVE[i - 1], MEDH(XS[i - 1])), at(r, HIGH(XS[i])));
    shots.push(at(r + 3000, HIGH(XS[i])), at(r + 4500, MEDH(XS[i])));
  });
  shots.push(at(PICK, MEDH(XS[2])), at(PICK + 1500, ALL), at(BL, ALL), at(BL + 2200, FIN));

  // The tape: its end on the floor, up to tip, bent forward under the top to the case.
  function tapeAt(t) {
    var x = Z.lerp(XS[0], XS[1], Z.seg(t, HMOVE[0], HMOVE[0] + 1800));
    x = Z.lerp(x, XS[2], Z.seg(t, HMOVE[1], HMOVE[1] + 1800));
    return { x: x, tip: Z.lerp(7, TOP, Z.seg(t, H0, HR[0])) };
  }
  function dropAt(t) {
    var full = TOP - 3.1 - 0.5;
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
    var X = [1, 0, 0], Zv = [0, 0, 1];

    var hOp = Z.fade(t, H0 - 300, H0, PICK, PICK + 400);
    if (hOp > 0) {
      var ht = tapeAt(t), x = ht.x;
      P.blade(s, [x, 0.02, ZM], [x, ht.tip, ZM], X, Zv, units, hOp, 2.5);
      P.blade(s, [x, ht.tip, ZM], [x, ht.tip, F], X, [0, -1, 0], units, hOp, 2.5, false);
      P.blade(s, [x, ht.tip, F], [x, ht.tip, F + 0.25], X, [0, -1, 0], units, hOp, 5, false);
      P.hook(s, [x, 0.02, ZM], X, Zv, hOp, 2.5);
      P.tapeCase(s, [x, ht.tip, F + 0.25], Zv, X, [0, -1, 0], hOp, 5);
    }
    var back = Z.fade(t, PICK + 1500, PICK + 2000), gone = 1 - Z.fade(t, BL, BL + 500);
    var lineOp = HR.map(function (r, i) {
      var op = (t >= r + 3000 ? 1 : 0) * gone * (i === SHORT ? 1 : 1 - 0.65 * back);
      P.sum(s, [XS[i] + LINE_DX, 0.05, ZM + 0.02], [XS[i] + LINE_DX, TOP - 0.03, ZM + 0.02], { k: Z.seg(t, r + 3000, r + 3800), op: op, tick: X, layer: 2.6, sw: i === SHORT ? 1.4 + 0.5 * back : 1.4 });
      return op;
    });
    // the height to order, beside the door, and the blind made to it
    var oOp = Z.fade(t, BL + 500, BL + 1000), OX = D.w + D.trim + 2.4;
    P.sum(s, [OX, 0, 0.1], [OX, D.h, 0.1], { op: oOp, tick: X, layer: 5 });
    var zf = F - 0.15;
    root.RZModels.blind(s, { x0: 0.25, x1: D.w - 0.25, top: TOP, zf: zf, zb: zf - 2.75, drop: dropAt(t), opacity: Z.fade(t, BL + 500, BL + 1300), layer: 2 });

    var out = s.render(cam);
    var marks = '';
    HR.forEach(function (r, i) {
      marks += P.closeUp(cam, [XS[i], TOP - 1, ZM], [XS[i], TOP, ZM], [1, 0], VW, VH,
        { id: 'mpih' + i, unit: units, reading: u.heights[i], text: u.texts[i], w: 150, opacity: Z.fade(t, r, r + 500, r + 3000, r + 3400), dy: 40 });
    });
    // the values to the right of their lines; the shortest's tag to the right of its value, with a gap
    HR.forEach(function (r, i) {
      var lop = lineOp[i] * Z.fade(t, r + 3400, r + 3800);
      if (lop <= 0) return;
      var p = cam.project([XS[i] + LINE_DX, LABEL_Y[i], ZM]);
      if (!p) return;
      var w = P.labelWidth(u.texts[i], 14), lx = p[0] + w / 2 + 7, dark = i === SHORT && back > 0;
      marks += Z.label(lx, p[1], u.texts[i], { opacity: lop, dark: dark });
      if (i === SHORT && back > 0) marks += P.tagBeside(lx, p[1], u.texts[i], copy.shortest || 'Shortest', back * gone, VW);
    });
    marks += P.value(cam, [OX, D.h / 2, 0.1], u.texts[SHORT], { op: oOp, dark: true, off: [44, 0] });
    return out + marks;
  }

  root.RZScenes['measure-patio-inside-height'] = {
    viewBox: '0 0 ' + VW + ' ' + VH,
    durations: DURATIONS,
    units: ['in', 'cm'],
    title: 'Measuring the height inside a sliding patio door frame, from the floor to the top, on the left, in the middle and on the right: 77 1/8, 77 and 76 7/8 inches (195.9, 195.6 and 195.3 cm). The shortest, 76 7/8 inches, is the height to order, so the blind clears the floor; it then comes down to just above the floor, rolls up and stops part way.',
    frame: frame
  };
})(typeof window !== 'undefined' ? window : globalThis);
