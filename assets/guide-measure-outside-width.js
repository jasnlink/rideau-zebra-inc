/*
  Outside mount: the width. Three steps, from the person's side: the blind will hang on the wall over the
  window, so they measure the trim and add a little each side. Unhurried: every reading has the same beat
  (the tape goes out, a close-up of the tape holds the reading, then the close-up goes and the measurement
  stays in the scene as an indigo line with its value).
    1 Measure across the trim (11.2 s): from the room, one camera move to the top of the trim, close enough to
      see both outer edges. The tape is hooked on the right edge and pulled to the left one; close-up; the
      trim's width stays as a line across the top of the trim.
    2 Add a little each side (7.4 s): the camera eases back; 2 1/2 in (6 cm) is added at each end of that line;
      the outline of the blind shows the total on the wall for 2.5 s; then the total's line, dark label.
    3 Order the total (8.5 s): the blind they order appears on the wall, comes all the way down, and rolls
      back up part way.
  Inches or centimetres: frame(t, copy, units).
*/
(function (root) {
  'use strict';

  var Z = root.RZ3D, M = root.RZModels, W = M.WIN, O = root.RZOutside;
  var VW = 480, VH = 400;
  var DURATIONS = [11200, 7400, 8500];
  var TAPE_Y = W.y1 + W.trim / 2;          // across the top of the trim, on its face
  var TZ = W.front + 0.03;
  var EDGE_L = -W.trim, EDGE_R = W.w + W.trim; // the trim's outer edges: 41 1/2 in apart
  var LINE_Z = TZ + 0.02;

  // The same trim in either unit: 41 1/2 in is 105.4 cm; add 2 1/2 in (6 cm) each side.
  var UNITS = {
    in: { reading: 41.5, text: '41 ½″', extra: '2 ½″', total: '46 ½″' },
    cm: { reading: 105.4, text: '105.4 cm', extra: '6 cm', total: '117.4 cm' }
  };

  var shots = [
    { t: 0, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    { t: 300, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    // one move, no stop on the way: up and in to the top of the trim, both outer edges in view
    { t: 3800, eye: [17.5, 84, 66], target: [17.5, 73.5, 0], fov: 40 },
    { t: 11200, eye: [17.5, 84, 66], target: [17.5, 73.5, 0], fov: 40 },
    // step 2: back, to see the whole of what the blind will cover
    { t: 12700, eye: [17.5, 66, 104], target: [17.5, 60.5, 0], fov: 40 },
    { t: 18600, eye: [17.5, 66, 104], target: [17.5, 60.5, 0], fov: 40 },
    // step 3: round to a calm three-quarter view of the blind on the wall
    { t: 20400, eye: [64, 56, 100], target: [17.5, 57, 0], fov: 38 }
  ];

  // How far the blind is down: all the way, then back up part way.
  function dropAt(t) {
    if (t < 23600) return O.FULL * Z.seg(t, 20400, 23400);
    return O.FULL * (1 - 0.4 * Z.seg(t, 23600, 26100));
  }

  function frame(t, copy, units) {
    copy = copy || {};
    var u = UNITS[units] || UNITS.in;
    var cam = Z.cameraAt(shots, t, VW, VH);
    var s = new Z.Scene();
    M.room(s);
    M.windowFrame(s);

    // ---- the tape: hooked on the right outer edge of the trim, pulled across to the left one ----
    var tapeOp = Z.fade(t, 4000, 4300, 8800, 9200);
    if (tapeOp > 0) {
      var caseR = Z.lerp(EDGE_R - 2.6, EDGE_L - 1.1, Z.seg(t, 4300, 5800));
      O.bladeX(s, EDGE_R, caseR, TAPE_Y, TZ, tapeOp, units);
      // the hook: a dark tab folded round the right edge of the trim, its lip showing past the edge
      var hk = { fill: O.HOOK, stroke: '#3b3734', sw: 0.4, opacity: tapeOp, layer: 6, sort: false, shade: false };
      s.face([[EDGE_R - 0.35, TAPE_Y - 0.75, TZ + 0.01], [EDGE_R + 0.22, TAPE_Y - 0.75, TZ + 0.01], [EDGE_R + 0.22, TAPE_Y + 0.75, TZ + 0.01], [EDGE_R - 0.35, TAPE_Y + 0.75, TZ + 0.01]], [0, 0, 1], hk);
      s.face([[EDGE_R + 0.22, TAPE_Y - 0.75, -0.1], [EDGE_R + 0.22, TAPE_Y - 0.75, TZ + 0.01], [EDGE_R + 0.22, TAPE_Y + 0.75, TZ + 0.01], [EDGE_R + 0.22, TAPE_Y + 0.75, -0.1]], null, hk);
      O.caseFront(s, caseR - 3.1, TAPE_Y - 1.0, caseR, TAPE_Y + 2.1, 0.05, 1.7, tapeOp);
    }

    // ---- the summaries: the trim, then a little added at each end of it, then the total ----
    var early = 1 - Z.fade(t, 18600, 19000); // the trim and the extras give way to the total in step 3
    O.sum(s, [EDGE_R, TAPE_Y, LINE_Z], [EDGE_L, TAPE_Y, LINE_Z], { k: Z.seg(t, 8800, 9600), op: early, tick: [0, 1, 0] });
    var addK = Z.seg(t, 12900, 13700);
    O.sum(s, [EDGE_L, TAPE_Y, LINE_Z], [O.X0, TAPE_Y, LINE_Z], { k: addK, op: early, tick: [0, 1, 0] });
    O.sum(s, [EDGE_R, TAPE_Y, LINE_Z], [O.X1, TAPE_Y, LINE_Z], { k: addK, op: early, tick: [0, 1, 0] });
    var TY = O.TOP + 1.6;
    O.sum(s, [O.X0, TY, O.ZF], [O.X1, TY, O.ZF], { k: Z.seg(t, 16700, 17500), tick: [0, 1, 0] });

    // ---- what the blind will cover: its outline, the total width, held a while ----
    O.ghost(s, Z.fade(t, 13900, 14400, 16400, 16900));

    // ---- the blind they order, on the wall ----
    O.blind(s, dropAt(t), Z.fade(t, 19600, 20400));

    var out = s.render(cam);

    // ---- marks over the drawing ----
    var marks = '';
    // the close-up of the tape where it is read, below the tape, over the glass
    var zoomOp = Z.fade(t, 5800, 6300, 8800, 9200);
    if (zoomOp > 0) {
      var zx = 240, zy = 292;
      marks += Z.zoom(zx, zy, { id: 'mow', unit: units === 'cm' ? 'cm' : 'in', reading: u.reading, text: u.text, opacity: zoomOp,
        from: cam.project([EDGE_L, TAPE_Y, TZ]), dir: Z.dirOf(cam, [EDGE_L + 1, TAPE_Y, TZ], [EDGE_L, TAPE_Y, TZ]) });
    }
    marks += O.value(cam, [W.w / 2, TAPE_Y, LINE_Z], u.text, { op: Z.fade(t, 9300, 9700) * early, off: [0, 20] });
    var extraOp = Z.fade(t, 13400, 13800) * early;
    marks += O.value(cam, [O.X0, TAPE_Y, LINE_Z], u.extra, { op: extraOp, off: [-30, 0], size: 13 });
    marks += O.value(cam, [O.X1, TAPE_Y, LINE_Z], u.extra, { op: extraOp, off: [30, 0], size: 13 });
    marks += O.value(cam, [W.w / 2, TY, O.ZF], u.total, { op: Z.fade(t, 17200, 17600), dark: true, off: [0, -16] });
    return out + marks;
  }

  root.RZScenes['measure-outside-width'] = {
    viewBox: '0 0 ' + VW + ' ' + VH,
    durations: DURATIONS,
    units: ['in', 'cm'],
    title: 'Measuring the width for an outside mount: across the window trim from one outer edge to the other the tape reads 41 1/2 inches (105.4 cm); adding 2 1/2 inches (6 cm) on each side gives a blind 46 1/2 inches (117.4 cm) wide, which hangs on the wall over the window.',
    frame: frame
  };
})(typeof window !== 'undefined' ? window : globalThis);
