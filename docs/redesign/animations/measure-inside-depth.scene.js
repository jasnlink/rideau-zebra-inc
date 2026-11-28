/*
  Inside mount: is the frame deep enough? Three steps, seen from the person's side: they have a tape and a
  window, no blind yet, and want to know if a blind will fit inside the frame.
    1 Measure (11.2 s): from the room, one camera move (3.5 s) up into the top of the window frame, close on
      the tape. The tape goes out (1.5 s), its end against the window; a close-up of the tape shows the reading
      at the front edge and holds; then the close-up goes and a summary line draws itself along the top of
      the frame, from the window to the front edge, with the reading beside it.
    2 Compare (6.3 s): the close-up comes back and slides to show the least a blind needs (2 3/4 in / 7 cm)
      next to the reading; the tape up to that mark is tinted, on the close-up and on the tape in the frame.
      The outline of a blind's top shows on that stretch for a while, then goes. Then a second, lighter mark
      shows what a premium blind needs (3 1/2 in / 9 cm). The reading is past both: any blind fits.
    3 Decide (7.3 s): the camera comes back out and shows where the blind they order will hang.
  Pace shared by all the guides: camera from the room 3.5 s, tape 1.5 s, close-up held 2.5 s, summary line
  0.8 s then held 1.5 s, at least 1 s still at the end of every step.
  Inches or centimetres: frame(t, copy, units). Words in the drawing come from the guide's copy (fits).
*/
(function (root) {
  'use strict';
  var Z = root.RZ3D, M = root.RZModels, W = M.WIN;
  var VW = 480, VH = 400;
  var TAPE_X = 21; // the tape runs front to back under the top of the frame, 21 in from the left side
  var DURATIONS = [11200, 6300, 7300]; // steps end at 11.2, 17.5 and 24.8 s

  // The same frame in either unit: 3 3/4 in is 95 mm, deep enough for every blind. The least a standard blind
  // needs: 2 3/4 in, or 7 cm; a premium blind: 3 1/2 in, or 9 cm.
  var UNITS = {
    in: { reading: 3.75, text: '3 ¾″', min: 2.75, minText: '2 ¾″', minIn: 2.75, min2: 3.5, min2Text: '3 ½″', min2In: 3.5 },
    cm: { reading: 9.5, text: '9.5 cm', min: 7, minText: '7 cm', minIn: 7 / 2.54, min2: 9, min2Text: '9 cm', min2In: 9 / 2.54 }
  };

  var shots = [
    { t: 0, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    { t: 300, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    // one move, no stop on the way: up and in to the top of the frame, close on where the tape goes
    { t: 3800, eye: [9, 70.5, 12.5], target: [21, 77.4, -0.4], fov: 40 },
    { t: 17600, eye: [9, 70.5, 12.5], target: [21, 77.4, -0.4], fov: 40 },
    // back out to a calm three-quarter view of the window, where the blind will hang
    { t: 20800, eye: [62, 52, 92], target: [17.5, 53, 0], fov: 38 }
  ];

  function frame(t, copy, units) {
    copy = copy || {};
    var u = UNITS[units] || UNITS.in;
    var cam = Z.cameraAt(shots, t, VW, VH);
    var s = new Z.Scene();
    M.room(s);
    M.windowFrame(s);

    var top = W.y1 - 0.02;

    // ---- the tape: case in front of the frame, blade back along the top to the window ----
    var tapeOp = Z.fade(t, 3600, 3900, 17500, 17900);
    if (tapeOp > 0) {
      var caseBack = 1.7;
      var hook = Z.lerp(caseBack - 0.2, W.back + 0.03, Z.seg(t, 4300, 5800));
      var x0 = TAPE_X - 0.5, x1 = TAPE_X + 0.5;
      s.face([[x0, top, hook], [x1, top, hook], [x1, top, caseBack], [x0, top, caseBack]], [0, -1, 0], { fill: '#f3efe8', stroke: '#c9c3ba', sw: 0.4, opacity: tapeOp, layer: 5, sort: false });
      // the room a blind needs, tinted on the tape from the window out
      var zoneOp = Z.fade(t, 12500, 13000) * tapeOp;
      if (zoneOp > 0) {
        var zEnd = W.back + u.minIn;
        s.face([[x0, top - 0.004, W.back + 0.03], [x1, top - 0.004, W.back + 0.03], [x1, top - 0.004, zEnd], [x0, top - 0.004, zEnd]], [0, -1, 0], { fill: '#818cf8', opacity: zoneOp * 0.45, shade: false, layer: 5, sort: false });
        s.line([x0 - 0.15, top - 0.006, zEnd], [x1 + 0.15, top - 0.006, zEnd], { stroke: '#4f46e5', sw: 1.4, opacity: zoneOp, layer: 5, sort: false });
      }
      // what a premium blind needs: a lighter stretch on to its own mark
      var zone2Op = Z.fade(t, 14000, 14500) * tapeOp;
      if (zone2Op > 0) {
        var zA = W.back + u.minIn, zB = W.back + u.min2In;
        s.face([[x0, top - 0.004, zA], [x1, top - 0.004, zA], [x1, top - 0.004, zB], [x0, top - 0.004, zB]], [0, -1, 0], { fill: '#818cf8', opacity: zone2Op * 0.22, shade: false, layer: 5, sort: false });
        s.line([x0 - 0.15, top - 0.006, zB], [x1 + 0.15, top - 0.006, zB], { stroke: '#4f46e5', sw: 1.4, opacity: zone2Op, layer: 5, sort: false });
      }
      // marks every 1/4 in (or 1/2 cm) from the hook, longer at the inch (or cm)
      var step = units === 'cm' ? 0.5 / 2.54 : 0.25, every = units === 'cm' ? 2 : 4;
      for (var k = 1; k * step < caseBack - hook; k++) {
        var z = hook + k * step, len = k % every === 0 ? 0.6 : 0.3;
        s.line([x0, top - 0.008, z], [x0 + len, top - 0.008, z], { stroke: '#57534e', sw: 0.6, opacity: tapeOp, layer: 5, sort: false });
      }
      // hook against the window
      s.face([[x0 - 0.1, top - 0.75, hook], [x1 + 0.1, top - 0.75, hook], [x1 + 0.1, top, hook], [x0 - 0.1, top, hook]], [0, 0, 1], { fill: '#8a837c', stroke: '#57534e', sw: 0.4, opacity: tapeOp, layer: 5, sort: false });
      M.tapeCase(s, TAPE_X - 0.8, TAPE_X + 0.8, caseBack, top - 2.9, caseBack + 2.9, top, { opacity: tapeOp });
    }

    // ---- while comparing: the outline of a blind's top, on the tinted stretch of tape, so the
    //      2 3/4 in (7 cm) it needs is something to see; it shows, then goes ----
    var shadowOp = Z.fade(t, 13100, 13600, 15800, 16300);
    if (shadowOp > 0) {
      var sb = W.back + 0.03;
      M.blind(s, { ghost: true, x0: 0.6, x1: W.w - 0.6, top: top, zb: sb, zf: sb + u.minIn, opacity: shadowOp, layer: 2 });
    }

    // ---- the summary: a line along the top of the frame, from the window to the front edge, where it was
    //      measured (beside the tape, not on it), drawn from the window out once the close-up has gone ----
    var sumOp = Z.fade(t, 8900, 9000, 17500, 17900);
    var sumP = Z.seg(t, 8900, 9700);
    var LX = TAPE_X - 2.6, ly = top - 0.012, z0 = W.back + 0.03, z1 = Z.lerp(z0, W.front, sumP);
    if (sumOp > 0) {
      var line = { stroke: '#4f46e5', sw: 1.4, opacity: sumOp, layer: 5, sort: false, cap: 'round' };
      s.line([LX, ly, z0], [LX, ly, z1], line);
      s.line([LX - 0.5, ly, z0], [LX + 0.5, ly, z0], line);
      if (sumP >= 0.999) s.line([LX - 0.5, ly, W.front], [LX + 0.5, ly, W.front], line);
    }

    // ---- where the blind they order will hang ----
    var blindOp = Z.fade(t, 19800, 20600);
    var zf = W.front - 0.15, zb = zf - 2.75;
    var drop = (W.y1 - W.y0 - 3.1 - 1.1) * 0.62 * Z.seg(t, 20800, 23800);
    M.blind(s, { x0: 0.25, x1: W.w - 0.25, top: top, zf: zf, zb: zb, drop: drop, opacity: blindOp, layer: 2 });

    var out = s.render(cam);

    // ---- the close-up of the tape, joined to where it is read ----
    var marks = '';
    var at = cam.project([TAPE_X, top, W.front]);
    // the summary's reading, beside the middle of the line, away from the tape
    var sumLabelOp = Z.fade(t, 9300, 9700, 17500, 17900);
    var lm = cam.project([LX - 2.2, ly, (W.back + W.front) / 2]);
    if (lm && sumLabelOp > 0) marks += Z.label(lm[0], lm[1] + 16, u.text, { opacity: sumLabelOp });
    // close-up: first for the reading (5.9-9.3 s), then again to compare (11.3-17.9 s)
    var zoomOp = Math.max(Z.fade(t, 5900, 6400, 8900, 9300), Z.fade(t, 11300, 11800, 17500, 17900));
    if (at && zoomOp > 0) {
      var zx = 150, zy = 290;
      var center = Z.lerp(u.reading, (u.reading + u.min) / 2, Z.seg(t, 11900, 12700));
      marks += Z.zoom(zx, zy, {
        id: 'mid', unit: units === 'cm' ? 'cm' : 'in', reading: u.reading, text: u.text, center: center,
        from: at, dir: Z.dirOf(cam, [TAPE_X, top, W.front - 1], [TAPE_X, top, W.front]),
        min: u.min, minText: u.minText, minOp: Z.fade(t, 12500, 13000),
        min2: u.min2, min2Text: u.min2Text, min2Op: Z.fade(t, 14000, 14500), opacity: zoomOp
      });
      var fitsOp = Z.fade(t, 14800, 15200, 17500, 17900);
      if (fitsOp > 0) marks += Z.tag(zx, zy + 74, copy.fits || 'Fits', { opacity: fitsOp });
    }
    return out + marks;
  }

  root.RZScenes['measure-inside-depth'] = {
    viewBox: '0 0 ' + VW + ' ' + VH,
    durations: DURATIONS,
    units: ['in', 'cm'],
    title: 'Checking the window frame is deep enough for an inside mount: under the top of the frame, from the window to the front edge, the tape reads 3 3/4 inches (9.5 cm); a blind needs 2 3/4 inches (7 cm) and a premium blind 3 1/2 inches (9 cm), so any blind fits and hangs inside the frame.',
    frame: frame
  };
})(typeof window !== 'undefined' ? window : globalThis);
