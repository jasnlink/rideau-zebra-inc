/*
  Outside mount: the height. Three steps, from the person's side: the blind will hang on the wall above the
  window, so they mark where its top goes, measure down to where it should stop, and order that height.
  Unhurried: every reading has the same beat (the tape goes out, a close-up of the tape holds the reading,
  then the close-up goes and the measurement stays in the scene as an indigo line with its value).
    1 Mark where the top goes (13.4 s): from the room, one camera move in close above the trim. A short tape
      hooked on the top of the trim measures 2 1/2 in (6 cm) up the wall; close-up; it stays as a short line.
      The camera eases back and a pencil draws the line across, as wide as the blind.
    2 Measure down to where it stops (11.3 s): the camera comes in close to the sill, beside the trim; the
      tape is hooked on the top of the sill and run up the trim to the line, the camera going up with it (as
      close as the width guide); close-up at the line; the close-up goes and the measurement stays as a line
      while the camera eases back to show it from the line to the sill.
    3 Order that height (10.1 s): the height goes beside the window in a dark label; the blind they order goes
      up on the line, comes all the way down to the sill, rolls all the way up, and stops part way.
  Inches or centimetres: frame(t, copy, units).
*/
(function (root) {
  'use strict';

  var Z = root.RZ3D, M = root.RZModels, W = M.WIN, O = root.RZOutside;
  var VW = 480, VH = 400;
  var DURATIONS = [13400, 11300, 10100];
  var S3 = 24700;                          // where step 3 starts
  var TRIM_TOP = W.y1 + W.trim;            // 81 1/4 in off the floor
  var MARK_X = 9;                          // the short tape, up the wall above the trim
  var TAPE_X = W.w + W.trim / 2;           // the long tape, up the right side of the trim, on its face
  var TZ = W.front + 0.03;
  var ORDER_X = O.X1 + 2.2;                // where the height ordered goes, beside the blind

  // From the pencil line down to the top of the sill: 53 3/4 in (2 1/2 in above trim + 51 1/4 in).
  // In centimetres: 6 cm above the trim + 130.2 cm = 136.2 cm.
  var UNITS = {
    in: { reading: 53.75, text: '53 ¾″', above: 2.5, aboveText: '2 ½″' },
    cm: { reading: 136.2, text: '136.2 cm', above: 6, aboveText: '6 cm' }
  };

  var shots = [
    { t: 0, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    { t: 300, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    // one move, no stop on the way: in close to the wall just above the trim, where the short tape goes
    { t: 3800, eye: [13, 88, 34], target: [12, 82.4, 0], fov: 40 },
    { t: 9700, eye: [13, 88, 34], target: [12, 82.4, 0], fov: 40 },
    // back a little, to see the whole width of the pencil line
    { t: 10900, eye: [17.5, 88, 64], target: [17.5, 81.2, 0], fov: 40 },
    { t: 13400, eye: [17.5, 88, 64], target: [17.5, 81.2, 0], fov: 40 },
    // step 2: in close to the sill beside the trim, up with the tape to the line, held while it is read,
    // then back to see the line from the pencil line to the sill
    { t: 15400, eye: [TAPE_X + 8, 37, 30], target: [TAPE_X + 1, 36, 0], fov: 40 },
    { t: 15700, eye: [TAPE_X + 8, 37, 30], target: [TAPE_X + 1, 36, 0], fov: 40 },
    { t: 18700, eye: [TAPE_X + 8, O.TOP - 1, 32], target: [TAPE_X + 1, O.TOP - 2.5, 0], fov: 40 },
    { t: 21700, eye: [TAPE_X + 8, O.TOP - 1, 32], target: [TAPE_X + 1, O.TOP - 2.5, 0], fov: 40 },
    { t: 23200, eye: [TAPE_X + 4, 58, 78], target: [TAPE_X - 5, 57, 0], fov: 42 },
    { t: S3, eye: [TAPE_X + 4, 58, 78], target: [TAPE_X - 5, 57, 0], fov: 42 },
    // step 3: a calm three-quarter view of the blind on the wall
    { t: S3 + 1800, eye: [58, 56, 112], target: [17.5, 57, 0], fov: 38 }
  ];

  // How far the blind is down: all the way to the sill, all the way up, then part way.
  function dropAt(t) {
    var d = S3 - 21900; // step 3 runs as it always has, from its own start
    if (t < 26900 + d) return O.FULL * Z.seg(t, 23700 + d, 26700 + d);
    if (t < 29500 + d) return O.FULL * (1 - Z.seg(t, 26900 + d, 29400 + d));
    return O.FULL * 0.62 * Z.seg(t, 29500 + d, 31000 + d);
  }

  function frame(t, copy, units) {
    copy = copy || {};
    var u = UNITS[units] || UNITS.in;
    var cam = Z.cameraAt(shots, t, VW, VH);
    var s = new Z.Scene();
    M.room(s);
    M.windowFrame(s);
    var early = 1 - Z.fade(t, S3, S3 + 500); // step 1 and 2 marks give way to the height ordered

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
    var lineOp = Z.fade(t, 10700, 10900) * (1 - Z.fade(t, S3, S3 + 500));
    var drawn = Z.seg(t, 10900, 12400);
    var penX = Z.lerp(O.X0, O.X1, drawn);
    if (lineOp > 0 && drawn > 0) s.line([O.X0, O.TOP, 0.02], [penX, O.TOP, 0.02], { stroke: '#57534e', sw: 1.2, opacity: lineOp * 0.9, layer: 3.6 });

    // ---- step 2: the tape hooked on the top of the sill, run up the trim to the line ----
    var tapeOp = Z.fade(t, 15000, 15300, 21700, 22100);
    if (tapeOp > 0) {
      var caseT = Z.lerp(W.y0 + 5, O.TOP + 0.4, Z.seg(t, 15700, 18700));
      O.bladeY(s, W.y0, caseT, TAPE_X, TZ, tapeOp, units);
      // hook, resting on the sill, its tab down the front
      var hk2 = { fill: O.HOOK, stroke: '#3b3734', sw: 0.4, opacity: tapeOp, layer: 6, sort: false, shade: false };
      s.face([[TAPE_X - 0.6, W.y0 + 0.02, TZ], [TAPE_X + 0.6, W.y0 + 0.02, TZ], [TAPE_X + 0.6, W.y0 + 0.02, TZ + 0.9], [TAPE_X - 0.6, W.y0 + 0.02, TZ + 0.9]], [0, 1, 0], hk2);
      s.face([[TAPE_X - 0.6, W.y0 + 0.02, TZ + 0.02], [TAPE_X + 0.6, W.y0 + 0.02, TZ + 0.02], [TAPE_X + 0.6, W.y0 + 0.7, TZ + 0.02], [TAPE_X - 0.6, W.y0 + 0.7, TZ + 0.02]], [0, 0, 1], hk2);
      O.caseFront(s, TAPE_X - 1.5, caseT, TAPE_X + 1.6, caseT + 3.1, 0.05, 1.7, tapeOp);
    }
    // its summary: from the pencil line down to the sill, where the tape was
    O.sum(s, [TAPE_X, O.TOP, TZ + 0.03], [TAPE_X, W.y0, TZ + 0.03], { k: Z.seg(t, 21700, 22500), op: early, tick: [1, 0, 0] });

    // ---- step 3: the height ordered, beside where the blind will hang ----
    O.sum(s, [ORDER_X, O.TOP, O.ZF], [ORDER_X, W.y0, O.ZF], { k: Z.seg(t, S3 + 500, S3 + 1300), tick: [1, 0, 0] });
    // the blind they order: up on the line, down to the sill, all the way up, then part way
    O.blind(s, dropAt(t), Z.fade(t, S3 + 1000, S3 + 1800));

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
      marks += Z.zoom(zx1, zy1, { id: 'moh1', unit: units === 'cm' ? 'cm' : 'in', reading: u.above, text: u.aboveText, w: 150, opacity: z1,
        from: at1, dir: Z.dirOf(cam, [MARK_X, O.TOP - 1, 0.06], [MARK_X, O.TOP, 0.06]) });
    }
    marks += O.value(cam, [MARK_X, (TRIM_TOP + O.TOP) / 2, 0.08], u.aboveText, { op: Z.fade(t, 9300, 9700) * early, off: [-30, 0], size: 13 });
    // step 2 close-up: the tape at the line, below it and to its left
    var z2 = Z.fade(t, 18700, 19200, 21700, 22100);
    var at2 = cam.project([TAPE_X, O.TOP, TZ]);
    if (z2 > 0 && at2) {
      var zx2 = Math.min(at2[0] + 70, VW - 92), zy2 = Math.max(81, Math.min(VH - 81, at2[1]));
      marks += Z.zoom(zx2, zy2, { id: 'moh2', unit: units === 'cm' ? 'cm' : 'in', reading: u.reading, text: u.text, w: 150, opacity: z2,
        from: at2, dir: Z.dirOf(cam, [TAPE_X, O.TOP - 1, TZ], [TAPE_X, O.TOP, TZ]) });
    }
    marks += O.value(cam, [TAPE_X, (O.TOP + W.y0) / 2, TZ], u.text, { op: Z.fade(t, 22100, 22500) * early, off: [-40, 0] });
    // step 3: the height ordered, dark
    marks += O.value(cam, [ORDER_X, (O.TOP + W.y0) / 2, O.ZF], u.text, { op: Z.fade(t, S3 + 1000, S3 + 1400), dark: true, off: [36, 0] });
    return out + marks;
  }

  root.RZScenes['measure-outside-height'] = {
    viewBox: '0 0 ' + VW + ' ' + VH,
    durations: DURATIONS,
    units: ['in', 'cm'],
    title: 'Measuring the height for an outside mount: measured up from the top of the window trim, a pencil line 2 1/2 inches (6 cm) above it marks the top of the blind; from the top of the sill up to that line the tape reads 53 3/4 inches (136.2 cm); the blind ordered at that height hangs on the line, comes down to the sill, rolls all the way up and stops anywhere in between.',
    frame: frame
  };
})(typeof window !== 'undefined' ? window : globalThis);
