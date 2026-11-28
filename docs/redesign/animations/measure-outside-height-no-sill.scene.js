/*
  Outside mount: the height, for a window with no sill (the opening has a plain flat bottom, and the trim
  runs round all four sides). Three steps, from the person's side: the blind hangs on the wall above the
  window, so they mark where its top goes, measure down to the bottom of the trim, and add a little below it
  so the blind covers the trim. Unhurried: every reading has the same beat (the tape goes out, a close-up of
  the tape holds the reading, then the close-up goes and the measurement stays in the scene as an indigo
  line with its value).
    1 Mark where the top goes (13.4 s): as in measure-outside-height. From the room, one camera move in close
      above the trim; a short tape hooked on the top of the trim measures 2 1/2 in (6 cm) up the wall;
      close-up; it stays as a short line. The camera eases back and a pencil draws the line across.
    2 Measure down to the bottom of the trim (11.3 s): the camera comes in close to the bottom of the trim on
      the right; the tape is hooked under its bottom edge and run up the trim to the line, the camera going
      up with it; close-up at the line; the close-up goes and the measurement stays as a line while the
      camera eases back to show it from the line to the bottom of the trim.
    3 Add 2 1/2 in below and order (14 s): the line grows 2 1/2 in (6 cm) past the bottom of the trim, its
      value beside it; then the height to order goes beside the window in a dark label, and the blind goes
      up on the line, comes all the way down past the trim, rolls all the way up, and stops part way.
  Inches or centimetres: frame(t, copy, units).
*/
(function (root) {
  'use strict';

  var Z = root.RZ3D, M = root.RZModels, W = M.WIN, O = root.RZOutside;
  var VW = 480, VH = 400;
  var DURATIONS = [13400, 11300, 14000];
  var S3 = 24700;                          // where step 3 starts
  var TRIM_TOP = W.y1 + W.trim;            // 81 1/4 in off the floor
  var BOT = W.y0 - W.trim;                 // the bottom edge of the bottom trim: 26 3/4 in off the floor
  var EXTRA = 2.5;                         // the blind comes this far below the trim
  var MARK_X = 9;                          // the short tape, up the wall above the trim
  var TAPE_X = W.w + W.trim / 2;           // the long tape, up the right side of the trim, on its face
  var TZ = W.front + 0.03;
  var ORDER_X = O.X1 + 2.2;                // where the height ordered goes, beside the blind
  var FULL = O.TOP - O.CH - (BOT - EXTRA); // fabric drop that brings the rail down past the trim

  // From the pencil line down to the bottom of the trim: 57 in (2 1/2 in above the trim + 54 1/2 in of trim
  // and opening); 2 1/2 in more below: 59 1/2 in. In centimetres: 6 cm + 138.4 cm = 144.4 cm; + 6 = 150.4 cm.
  var UNITS = {
    in: { reading: 57, text: '57″', above: 2.5, aboveText: '2 ½″', extra: '2 ½″', total: '59 ½″' },
    cm: { reading: 144.4, text: '144.4 cm', above: 6, aboveText: '6 cm', extra: '6 cm', total: '150.4 cm' }
  };

  var LOW = { eye: [TAPE_X + 8, BOT + 4, 30], target: [TAPE_X + 1, BOT + 3.5, 0], fov: 40 };
  var HIGH = { eye: [TAPE_X + 8, O.TOP - 1, 32], target: [TAPE_X + 1, O.TOP - 2.5, 0], fov: 40 };
  var WHOLE = { eye: [TAPE_X + 4, 55, 84], target: [TAPE_X - 5, 54, 0], fov: 42 };
  var END = { eye: [58, 54, 116], target: [17.5, 54, 0], fov: 38 };
  function at(t, c) { return { t: t, eye: c.eye, target: c.target, fov: c.fov }; }
  var shots = [
    { t: 0, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    { t: 300, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    // one move, no stop on the way: in close to the wall just above the trim, where the short tape goes
    { t: 3800, eye: [13, 88, 34], target: [12, 82.4, 0], fov: 40 },
    { t: 9700, eye: [13, 88, 34], target: [12, 82.4, 0], fov: 40 },
    // back a little, to see the whole width of the pencil line
    { t: 10900, eye: [17.5, 88, 64], target: [17.5, 81.2, 0], fov: 40 },
    { t: 13400, eye: [17.5, 88, 64], target: [17.5, 81.2, 0], fov: 40 },
    // step 2: in close to the bottom of the trim, up with the tape to the line, held while it is read,
    // then back to see the line from the pencil line to the bottom of the trim
    at(15400, LOW), at(15700, LOW), at(18700, HIGH), at(21700, HIGH), at(23200, WHOLE),
    // step 3: held while the line grows below the trim, then a calm three-quarter view of the blind
    at(S3 + 3400, WHOLE), at(S3 + 5400, END)
  ];

  // How far the blind is down: all the way past the trim, all the way up, then part way.
  function dropAt(t) {
    if (t < S3 + 8800) return FULL * Z.seg(t, S3 + 5600, S3 + 8600);
    if (t < S3 + 11400) return FULL * (1 - Z.seg(t, S3 + 8800, S3 + 11300));
    return FULL * 0.62 * Z.seg(t, S3 + 11400, S3 + 12900);
  }

  function frame(t, copy, units) {
    copy = copy || {};
    var u = UNITS[units] || UNITS.in;
    var cam = Z.cameraAt(shots, t, VW, VH);
    var s = new Z.Scene();
    M.room(s);
    M.windowFrame(s, { sill: false });
    var early = 1 - Z.fade(t, S3 + 3400, S3 + 3900); // steps 1 and 2 give way to the height ordered

    // ---- step 1: a short tape, hooked on the top of the trim, up the wall ----
    var shortOp = Z.fade(t, 4000, 4300, 8800, 9200);
    if (shortOp > 0) {
      var caseB = Z.lerp(TRIM_TOP + 0.6, O.TOP + 1.4, Z.seg(t, 4300, 5800));
      O.bladeY(s, TRIM_TOP, caseB, MARK_X, 0.06, shortOp, units);
      var hk = { fill: O.HOOK, stroke: '#3b3734', sw: 0.4, opacity: shortOp, layer: 6, sort: false, shade: false };
      // the hook: a lip over the top edge of the trim, and its tab in front of the trim's face
      s.face([[MARK_X - 0.6, TRIM_TOP + 0.02, -0.05], [MARK_X + 0.6, TRIM_TOP + 0.02, -0.05], [MARK_X + 0.6, TRIM_TOP + 0.02, TZ + 0.05], [MARK_X - 0.6, TRIM_TOP + 0.02, TZ + 0.05]], null, hk);
      s.face([[MARK_X - 0.6, TRIM_TOP - 0.45, TZ + 0.05], [MARK_X + 0.6, TRIM_TOP - 0.45, TZ + 0.05], [MARK_X + 0.6, TRIM_TOP + 0.02, TZ + 0.05], [MARK_X - 0.6, TRIM_TOP + 0.02, TZ + 0.05]], [0, 0, 1], hk);
      O.caseFront(s, MARK_X - 1.5, caseB, MARK_X + 1.6, caseB + 3.1, 0.05, 1.7, shortOp);
    }
    // its summary: a short line from the top of the trim up to where the pencil line goes
    O.sum(s, [MARK_X, TRIM_TOP, 0.08], [MARK_X, O.TOP, 0.08], { k: Z.seg(t, 8800, 9600), op: early, tick: [1, 0, 0] });

    // ---- the pencil line on the wall, drawn left to right, as wide as the blind ----
    var lineOp = Z.fade(t, 10700, 10900) * (1 - Z.fade(t, S3 + 3400, S3 + 3900));
    var drawn = Z.seg(t, 10900, 12400);
    var penX = Z.lerp(O.X0, O.X1, drawn);
    if (lineOp > 0 && drawn > 0) s.line([O.X0, O.TOP, 0.02], [penX, O.TOP, 0.02], { stroke: '#57534e', sw: 1.2, opacity: lineOp * 0.9, layer: 3.6 });

    // ---- step 2: the tape hooked under the bottom edge of the trim, run up the trim to the line ----
    var tapeOp = Z.fade(t, 15000, 15300, 21700, 22100);
    if (tapeOp > 0) {
      var caseT = Z.lerp(BOT + 5, O.TOP + 0.4, Z.seg(t, 15700, 18700));
      O.bladeY(s, BOT, caseT, TAPE_X, TZ, tapeOp, units);
      // the hook: a lip caught under the bottom edge of the trim, and its tab up the trim's face
      var hk2 = { fill: O.HOOK, stroke: '#3b3734', sw: 0.4, opacity: tapeOp, layer: 6, sort: false, shade: false };
      s.face([[TAPE_X - 0.6, BOT - 0.02, -0.05], [TAPE_X + 0.6, BOT - 0.02, -0.05], [TAPE_X + 0.6, BOT - 0.02, TZ + 0.05], [TAPE_X - 0.6, BOT - 0.02, TZ + 0.05]], null, hk2);
      s.face([[TAPE_X - 0.6, BOT - 0.02, TZ + 0.05], [TAPE_X + 0.6, BOT - 0.02, TZ + 0.05], [TAPE_X + 0.6, BOT + 0.45, TZ + 0.05], [TAPE_X - 0.6, BOT + 0.45, TZ + 0.05]], [0, 0, 1], hk2);
      O.caseFront(s, TAPE_X - 1.5, caseT, TAPE_X + 1.6, caseT + 3.1, 0.05, 1.7, tapeOp);
    }
    // its summary: from the pencil line down to the bottom of the trim, where the tape was
    O.sum(s, [TAPE_X, O.TOP, TZ + 0.03], [TAPE_X, BOT, TZ + 0.03], { k: Z.seg(t, 21700, 22500), op: early, tick: [1, 0, 0] });

    // ---- step 3: 2 1/2 in more, below the trim ----
    O.sum(s, [TAPE_X, BOT, TZ + 0.03], [TAPE_X, BOT - EXTRA, TZ + 0.03], { k: Z.seg(t, S3 + 600, S3 + 1400), op: early, tick: [1, 0, 0] });
    // the height ordered, beside where the blind will hang
    O.sum(s, [ORDER_X, O.TOP, O.ZF], [ORDER_X, BOT - EXTRA, O.ZF], { k: Z.seg(t, S3 + 4000, S3 + 4800), tick: [1, 0, 0] });
    // the blind they order: up on the line, down past the trim, all the way up, then part way
    O.blind(s, dropAt(t), Z.fade(t, S3 + 4600, S3 + 5400));

    var out = s.render(cam);

    // ---- marks over the drawing ----
    var marks = '';
    // the pencil, while drawing
    var pen = cam.project([penX, O.TOP, 0.05]);
    var penOp = Z.fade(t, 10700, 10900, 12400, 12700);
    if (pen && penOp > 0) {
      marks += '<g opacity="' + penOp.toFixed(2) + '">' +
        '<line x1="' + pen[0].toFixed(1) + '" y1="' + pen[1].toFixed(1) + '" x2="' + (pen[0] + 14).toFixed(1) + '" y2="' + (pen[1] - 34).toFixed(1) + '" stroke="#44403c" stroke-width="5" stroke-linecap="round"/>' +
        '<line x1="' + pen[0].toFixed(1) + '" y1="' + pen[1].toFixed(1) + '" x2="' + (pen[0] + 2.5).toFixed(1) + '" y2="' + (pen[1] - 6).toFixed(1) + '" stroke="#d6c7ad" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="' + pen[0].toFixed(1) + '" cy="' + pen[1].toFixed(1) + '" r="1.2" fill="#292524"/></g>';
    }
    // step 1 close-up: the short tape at the mark, to the right of it
    var z1 = Z.fade(t, 5800, 6300, 8800, 9200);
    if (z1 > 0) {
      var at1 = cam.project([MARK_X, O.TOP, 0.06]);
      var zx1 = at1 ? Math.min(at1[0] + 70, VW - 92) : 350, zy1 = at1 ? Math.max(81, Math.min(VH - 81, at1[1])) : 200;
      marks += Z.zoom(zx1, zy1, { id: 'mohn1', unit: units === 'cm' ? 'cm' : 'in', reading: u.above, text: u.aboveText, w: 150, opacity: z1,
        from: at1, dir: Z.dirOf(cam, [MARK_X, O.TOP - 1, 0.06], [MARK_X, O.TOP, 0.06]) });
    }
    marks += O.value(cam, [MARK_X, (TRIM_TOP + O.TOP) / 2, 0.08], u.aboveText, { op: Z.fade(t, 9300, 9700) * early, off: [-30, 0], size: 13 });
    // step 2 close-up: the tape at the line, beside it
    var z2 = Z.fade(t, 18700, 19200, 21700, 22100);
    var at2 = cam.project([TAPE_X, O.TOP, TZ]);
    if (z2 > 0 && at2) {
      var zx2 = Math.min(at2[0] + 70, VW - 92), zy2 = Math.max(81, Math.min(VH - 81, at2[1]));
      marks += Z.zoom(zx2, zy2, { id: 'mohn2', unit: units === 'cm' ? 'cm' : 'in', reading: u.reading, text: u.text, w: 150, opacity: z2,
        from: at2, dir: Z.dirOf(cam, [TAPE_X, O.TOP - 1, TZ], [TAPE_X, O.TOP, TZ]) });
    }
    marks += O.value(cam, [TAPE_X, (O.TOP + BOT) / 2, TZ], u.text, { op: Z.fade(t, 22100, 22500) * early, off: [-40, 0] });
    // step 3: the extra below the trim, then the height ordered, dark
    marks += O.value(cam, [TAPE_X, BOT - EXTRA / 2, TZ], u.extra, { op: Z.fade(t, S3 + 1000, S3 + 1400) * early, off: [-34, 0], size: 13 });
    marks += O.value(cam, [ORDER_X, (O.TOP + BOT - EXTRA) / 2, O.ZF], u.total, { op: Z.fade(t, S3 + 4400, S3 + 4800), dark: true, off: [40, 0] });
    return out + marks;
  }

  root.RZScenes['measure-outside-height-no-sill'] = {
    viewBox: '0 0 ' + VW + ' ' + VH,
    durations: DURATIONS,
    units: ['in', 'cm'],
    title: 'Measuring the height for an outside mount on a window with no sill: a pencil line 2 1/2 inches (6 cm) above the trim marks the top of the blind; from the bottom edge of the trim up to that line the tape reads 57 inches (144.4 cm); adding 2 1/2 inches (6 cm) below the trim gives a blind 59 1/2 inches (150.4 cm) high, which hangs on the line, comes down past the trim, rolls all the way up and stops anywhere in between.',
    frame: frame
  };
})(typeof window !== 'undefined' ? window : globalThis);
