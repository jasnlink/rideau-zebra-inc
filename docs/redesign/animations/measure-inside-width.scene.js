/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  Inside mount: the width. Four steps, seen from the person's side: a tape and a window, no blind yet.
  Every measurement gets the same unhurried beat: the tape goes out (1.5 s), a close-up of the tape shows the
  reading (held 2.5 s), then the close-up goes as a line across the frame draws itself at that height with
  its value, and that holds (1.5 s).
    1 Measure across the top (11.2 s): from the room, one camera move (3.5 s) in close to the top of the
      opening, both sides of the frame in view. The end of the tape goes against the left side, the blade runs
      across, inside the frame, and bends into the right corner. Then the beat.
    2 Across the middle (8 s): the tape moves down with the camera (1.2 s), then the beat.
    3 Across the bottom (8 s): the same.
    4 Order the narrowest (9.2 s): the camera eases back to see all three lines; the top is marked Narrowest,
      the others step back. Then round to the finished window: the blind, made to that width, comes down
      inside the frame, with the width to order on a line above the window.
  Inches or centimetres: frame(t, copy, units). Words in the drawing come from the guide's copy (narrowest).
*/
(function (root) {
  'use strict';
  var Z = root.RZ3D, M = root.RZModels, W = M.WIN;
  var VW = 480, VH = 400;
  var DURATIONS = [11200, 8000, 8000, 9200];
  var ZP = (W.front + W.back) / 2; // the tape runs halfway into the frame, where the blind will sit
  var ROWS = [72, 54, 36];         // top, middle, bottom

  // The same window in either unit. The frame is a little out of square: the top is the narrowest.
  var UNITS = {
    in: { readings: [34.875, 35.125, 35], texts: ['34 ⅞″', '35 ⅛″', '35″'] },
    cm: { readings: [88.6, 89.2, 88.9], texts: ['88.6 cm', '89.2 cm', '88.9 cm'] }
  };
  // A French page writes the centimetre readings with a decimal comma.
  if (typeof document !== 'undefined' && document.documentElement && /^fr/.test(document.documentElement.lang || '')) {
    UNITS.cm.texts = UNITS.cm.texts.map(function (t) { return t.replace('.', ','); });
  }

  // The beat for each reading: when its tape starts going out. The close-up, the line and its value follow.
  var OUT = [4300, 12400, 20400];
  var MOVES = [11200, 19200];      // moving the tape (and the camera) to the middle, then the bottom
  var END = 27200;                 // start of step 4

  // Close views: near enough that both sides of the frame and the whole tape read at a glance.
  var C_TOP = { eye: [17.5, 63, 46], target: [17.5, 68.5, -1], fov: 40 };
  var C_MID = { eye: [17.5, 47, 46], target: [17.5, 50.5, -1], fov: 40 };
  var C_BOT = { eye: [17.5, 41, 46], target: [17.5, 36.5, -1], fov: 40 };
  var C_ALL = { eye: [11, 55, 105], target: [18, 54, -1], fov: 38 };
  var C_FIN = { eye: [62, 54, 92], target: [17.5, 56.5, 0], fov: 38 };
  function at(t, c) { return { t: t, eye: c.eye, target: c.target, fov: c.fov }; }
  var shots = [
    { t: 0, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    { t: 300, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    at(3800, C_TOP), at(MOVES[0], C_TOP),
    at(MOVES[0] + 1200, C_MID), at(MOVES[1], C_MID),
    at(MOVES[1] + 1200, C_BOT), at(END, C_BOT),
    at(END + 1200, C_ALL), at(END + 3700, C_ALL),
    at(END + 5500, C_FIN)
  ];

  // Where the close-up sits for each reading: below the tape, or above it at the bottom (never over the tape).
  var ZOOM_Y = [300, 300, 104];

  // The height the tape is at: the top, then down to the middle, then the bottom.
  function rowAt(t) {
    return ROWS[0] + (ROWS[1] - ROWS[0]) * Z.seg(t, MOVES[0], MOVES[0] + 1200) + (ROWS[2] - ROWS[1]) * Z.seg(t, MOVES[1], MOVES[1] + 1200);
  }
  // Where the end of the tape is: out across the frame, back to the case while it moves, out again.
  function hookAt(t) {
    var home = W.w - 2.2, far = 0.03;
    if (t < MOVES[0]) return Z.lerp(home, far, Z.seg(t, OUT[0], OUT[0] + 1500));
    var r = t < MOVES[1] ? 1 : 2, mv = MOVES[r - 1];
    if (t < OUT[r]) return Z.lerp(far, home, Z.seg(t, mv, mv + 600));
    return Z.lerp(home, far, Z.seg(t, OUT[r], OUT[r] + 1500));
  }

  // The tape across the frame at height y: the end pushed against the left side (at x = hookX), the blade
  // across to the right side, bent into the corner and out to the case, held just in front of the frame.
  function tape(s, y, hookX, op, units) {
    var x1 = W.w - 0.03, b0 = y - 0.5, b1 = y + 0.5, caseZ = 0.25;
    var blade = { fill: '#f3efe8', stroke: '#c9c3ba', sw: 0.4, opacity: op, layer: 5, sort: false };
    // across the frame, its face to the room
    s.face([[hookX, b0, ZP], [x1, b0, ZP], [x1, b1, ZP], [hookX, b1, ZP]], [0, 0, 1], blade);
    // bent into the corner, along the right side to the case
    s.face([[x1, b0, caseZ], [x1, b0, ZP], [x1, b1, ZP], [x1, b1, caseZ]], [-1, 0, 0], blade);
    // marks from the end: every 1/4 in (longer at the half and the inch), or every 1/2 cm (longer at the cm and 10 cm)
    var cm = units === 'cm', step = cm ? 0.5 / 2.54 : 0.25;
    for (var k = 1; hookX + k * step < x1 - 0.05; k++) {
      var x = hookX + k * step;
      var len = cm ? (k % 20 === 0 ? 0.55 : k % 2 === 0 ? 0.36 : 0.2) : (k % 4 === 0 ? 0.45 : k % 2 === 0 ? 0.3 : 0.18);
      s.line([x, b1 - 0.02, ZP + 0.01], [x, b1 - 0.02 - len, ZP + 0.01], { stroke: '#57534e', sw: 0.5, opacity: op, layer: 5, sort: false });
    }
    // the end of the tape, pushed against the left side
    s.face([[hookX, b0 - 0.1, ZP], [hookX, b0 - 0.1, ZP + 0.45], [hookX, b1 + 0.1, ZP + 0.45], [hookX, b1 + 0.1, ZP]], [1, 0, 0], { fill: '#8a837c', stroke: '#57534e', sw: 0.4, opacity: op, layer: 5, sort: false });
    // the case, held against the right side, just in front of the frame
    M.tapeCase(s, W.w - 1.75, W.w - 0.05, caseZ, y - 0.7, caseZ + 2.9, y + 2.2, { opacity: op });
  }

  function frame(t, copy, units) {
    copy = copy || {};
    var cm = units === 'cm', u = cm ? UNITS.cm : UNITS.in;
    var cam = Z.cameraAt(shots, t, VW, VH);
    var s = new Z.Scene();
    M.room(s);
    M.windowFrame(s);

    // ---- the tape ----
    var tapeOp = Z.fade(t, 3600, 3900, END, END + 400);
    if (tapeOp > 0) tape(s, rowAt(t), hookAt(t), tapeOp, units);

    // ---- each reading's line across the frame, just above where the tape ran; it draws itself ----
    var pick = Z.fade(t, END + 1200, END + 1700);
    var away = Z.fade(t, END + 3700, END + 4200);
    var lineSt = function (op, sw) { return { stroke: '#4f46e5', sw: sw, opacity: op, layer: 5, sort: false }; };
    var lines = [];
    for (var r = 0; r < 3; r++) {
      var drawn = Z.seg(t, OUT[r] + 4500, OUT[r] + 5300);
      var op = (drawn > 0 ? 1 : 0) * (r === 0 ? 1 : 1 - 0.7 * pick) * (1 - away);
      lines.push(op);
      if (op <= 0.001) continue;
      var yl = ROWS[r] + 1.4, z = ZP + 0.02, x1 = Z.lerp(0.05, W.w - 0.05, drawn);
      var sw = r === 0 ? 1.4 + 0.5 * pick : 1.4;
      s.line([0.05, yl, z], [x1, yl, z], lineSt(op, sw));
      s.line([0.05, yl - 0.5, z], [0.05, yl + 0.5, z], lineSt(op, sw));
      if (drawn >= 1) s.line([W.w - 0.05, yl - 0.5, z], [W.w - 0.05, yl + 0.5, z], lineSt(op, sw));
    }

    // ---- at the end: the width to order, on the wall above the window ----
    var widthOp = Z.fade(t, END + 4800, END + 5300);
    var dimY = W.y1 + W.trim + 2.6;
    if (widthOp > 0) {
      s.line([0, dimY, 0.05], [W.w, dimY, 0.05], lineSt(widthOp, 1.4));
      s.line([0, dimY - 0.5, 0.05], [0, dimY + 0.5, 0.05], lineSt(widthOp, 1.4));
      s.line([W.w, dimY - 0.5, 0.05], [W.w, dimY + 0.5, 0.05], lineSt(widthOp, 1.4));
    }

    // ---- the blind they order, made to the narrowest width ----
    var top = W.y1 - 0.02, zf = W.front - 0.15, zb = zf - 2.75;
    var blindOp = Z.fade(t, END + 4200, END + 5000);
    var drop = (W.y1 - W.y0 - 3.1 - 1.1) * 0.55 * Z.seg(t, END + 5000, END + 8000);
    M.blind(s, { x0: 0.25, x1: W.w - 0.25, top: top, zf: zf, zb: zb, drop: drop, opacity: blindOp, layer: 2 });

    var out = s.render(cam);
    var marks = '';

    // ---- the close-up of the tape where it meets the right side, for each reading ----
    for (var i = 0; i < 3; i++) {
      var zoomOp = Z.fade(t, OUT[i] + 1500, OUT[i] + 2000, OUT[i] + 4500, OUT[i] + 4900);
      if (zoomOp <= 0) continue;
      var a = cam.project([W.w - 0.05, ROWS[i], ZP]);
      if (!a) continue;
      var zx = 240, zy = ZOOM_Y[i], below = zy > 200;
      marks += Z.zoom(zx, zy, { id: 'miw' + i, unit: cm ? 'cm' : 'in', reading: u.readings[i], text: u.texts[i], opacity: zoomOp,
        from: a, dir: Z.dirOf(cam, [W.w - 1, ROWS[i], ZP], [W.w, ROWS[i], ZP]) });
    }

    // ---- each reading's value on its line; then the narrowest marked ----
    for (var j = 0; j < 3; j++) {
      var vop = Z.fade(t, OUT[j] + 4900, OUT[j] + 5300) * (lines[j] > 0 ? 1 : 0) * (j === 0 ? 1 : 1 - 0.7 * pick) * (1 - away);
      if (vop <= 0.001) continue;
      // the value sits a fixed distance above its line on screen, whatever the camera's distance
      var p = cam.project([W.w / 2, ROWS[j] + 1.4, ZP + 0.02]);
      if (!p) continue;
      p = [p[0], p[1] - 19];
      if (j === 0 && pick > 0) {
        marks += Z.label(p[0], p[1], u.texts[0], { dark: true, opacity: vop * pick });
        if (pick < 1) marks += Z.label(p[0], p[1], u.texts[0], { opacity: vop * (1 - pick) });
        // beside the value, on its row, with a gap: never between the readings
        var tl = copy.narrowest || 'Narrowest', tw = tl.length * 11 * 0.72 + 34, lw = u.texts[0].length * 7.2 + 18;
        marks += Z.tag(p[0] + lw / 2 + 8 + tw / 2, p[1], tl, { opacity: pick * (1 - away) });
      } else {
        marks += Z.label(p[0], p[1], u.texts[j], { opacity: vop });
      }
    }
    var wl = cam.project([W.w / 2, dimY, 0.05]);
    if (wl && widthOp > 0) marks += Z.label(wl[0], wl[1] - 19, u.texts[0], { dark: true, opacity: widthOp });
    return out + marks;
  }

  root.RZScenes['measure-inside-width'] = {
    viewBox: '0 0 ' + VW + ' ' + VH,
    durations: DURATIONS,
    units: ['in', 'cm'],
    title: 'Measuring the width inside the window frame across the top, the middle and the bottom: 34 7/8, 35 1/8 and 35 inches (88.6, 89.2 and 88.9 cm). The narrowest, the top, is the width to order, and the blind then hangs inside the frame.',
    frame: frame
  };
})(typeof window !== 'undefined' ? window : globalThis);
