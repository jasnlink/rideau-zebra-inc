/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  A curtain: the width of the track. Three steps, from the person's side: the curtain hangs from a track on the wall,
  above the window and past it each side, so they measure the trim and add a little each side. The same beat as every
  guide (the tape goes out, a close-up holds the reading, then the measurement stays as an indigo line with its value).
    1 Measure across the trim (11.2 s): from the room, one camera move to the top of the trim; the tape is hooked on
      the right outer edge and pulled to the left one; close-up; the trim's width stays as a line.
    2 Add 8 in (20 cm) each side (8.4 s): the camera eases back to see the wall from the floor to above the window;
      8 in is added at each end of the line; the outline of the track and the closed curtain shows what it covers;
      then the track's total, dark label.
    3 A track 57 1/2 in (145.4 cm) wide (10 s): the track and the curtain, gathered at the ends, appear on the wall;
      the curtain closes across the window, then opens part way.
  The numbers are common practice (RZCurtain in models3d.js); the owner will adjust them.
  Inches or centimetres: frame(t, copy, units).
*/
(function (root) {
  'use strict';

  var Z = root.RZ3D, M = root.RZModels, W = M.WIN, O = root.RZOutside, C = root.RZCurtain;
  var VW = 480, VH = 400;
  var DURATIONS = [11200, 8400, 10000];
  var TAPE_Y = W.y1 + W.trim / 2;
  var TZ = W.front + 0.03;
  var EDGE_L = -W.trim, EDGE_R = W.w + W.trim;
  var LINE_Z = TZ + 0.02;
  var TOT_Y = C.TRACK_Y + 1.8;

  var UNITS = {
    in: { reading: 41.5, text: '41 ½″', extra: '8″', total: '57 ½″' },
    cm: { reading: 105.4, text: '105.4 cm', extra: '20 cm', total: '145.4 cm' }
  };

  var shots = [
    { t: 0, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    { t: 300, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    // one move up and in to the top of the trim, both outer edges in view
    { t: 3800, eye: [17.5, 84, 66], target: [17.5, 73.5, 0], fov: 40 },
    { t: 11200, eye: [17.5, 84, 66], target: [17.5, 73.5, 0], fov: 40 },
    // step 2: back, the whole wall the curtain will cover, from the floor to above the window
    { t: 12900, eye: [17.5, 62, 150], target: [17.5, 56, 0], fov: 40 },
    { t: 19600, eye: [17.5, 62, 150], target: [17.5, 56, 0], fov: 40 },
    // step 3: round to a calm three-quarter view of the curtain on its track
    { t: 21600, eye: [72, 54, 148], target: [17.5, 50, 0], fov: 40 }
  ];

  // Gathered at the ends, then closed across the window, then open part way.
  function openAt(t) {
    if (t < 24600) return 1 - Z.seg(t, 21400, 24400);
    return 0.6 * Z.seg(t, 25400, 28400);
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
      var hk = { fill: O.HOOK, stroke: '#3b3734', sw: 0.4, opacity: tapeOp, layer: 6, sort: false, shade: false };
      s.face([[EDGE_R - 0.35, TAPE_Y - 0.75, TZ + 0.01], [EDGE_R + 0.22, TAPE_Y - 0.75, TZ + 0.01], [EDGE_R + 0.22, TAPE_Y + 0.75, TZ + 0.01], [EDGE_R - 0.35, TAPE_Y + 0.75, TZ + 0.01]], [0, 0, 1], hk);
      s.face([[EDGE_R + 0.22, TAPE_Y - 0.75, -0.1], [EDGE_R + 0.22, TAPE_Y - 0.75, TZ + 0.01], [EDGE_R + 0.22, TAPE_Y + 0.75, TZ + 0.01], [EDGE_R + 0.22, TAPE_Y + 0.75, -0.1]], null, hk);
      O.caseFront(s, caseR - 3.1, TAPE_Y - 1.0, caseR, TAPE_Y + 2.1, 0.05, 1.7, tapeOp);
    }

    // ---- the summaries: the trim, then 8 in added at each end of it, then the track's total ----
    var early = 1 - Z.fade(t, 19600, 20000);
    O.sum(s, [EDGE_R, TAPE_Y, LINE_Z], [EDGE_L, TAPE_Y, LINE_Z], { k: Z.seg(t, 8800, 9600), op: early, tick: [0, 1, 0] });
    var addK = Z.seg(t, 13100, 14100);
    O.sum(s, [EDGE_L, TAPE_Y, LINE_Z], [C.X0, TAPE_Y, LINE_Z], { k: addK, op: early, tick: [0, 1, 0] });
    O.sum(s, [EDGE_R, TAPE_Y, LINE_Z], [C.X1, TAPE_Y, LINE_Z], { k: addK, op: early, tick: [0, 1, 0] });
    O.sum(s, [C.X0, TOT_Y, C.ZT], [C.X1, TOT_Y, C.ZT], { k: Z.seg(t, 17600, 18400), tick: [0, 1, 0] });

    // ---- what the curtain will cover: the track and the closed curtain, outlined, held a while ----
    C.ghost(s, { op: Z.fade(t, 14400, 14900, 17200, 17700) });

    // ---- the track and the curtain they hang ----
    var hangOp = Z.fade(t, 20600, 21400);
    C.track(s, { op: hangOp });
    C.curtain(s, { open: openAt(t), op: hangOp });

    var out = s.render(cam);

    // ---- marks over the drawing ----
    var marks = '';
    var zoomOp = Z.fade(t, 5800, 6300, 8800, 9200);
    if (zoomOp > 0) {
      marks += Z.zoom(240, 292, { id: 'mcw', unit: units === 'cm' ? 'cm' : 'in', reading: u.reading, text: u.text, opacity: zoomOp,
        from: cam.project([EDGE_L, TAPE_Y, TZ]), dir: Z.dirOf(cam, [EDGE_L + 1, TAPE_Y, TZ], [EDGE_L, TAPE_Y, TZ]) });
    }
    marks += O.value(cam, [W.w / 2, TAPE_Y, LINE_Z], u.text, { op: Z.fade(t, 9300, 9700) * early, off: [0, 20] });
    var extraOp = Z.fade(t, 13800, 14200) * early;
    marks += O.value(cam, [(C.X0 + EDGE_L) / 2, TAPE_Y, LINE_Z], u.extra, { op: extraOp, off: [0, 18], size: 13 });
    marks += O.value(cam, [(C.X1 + EDGE_R) / 2, TAPE_Y, LINE_Z], u.extra, { op: extraOp, off: [0, 18], size: 13 });
    marks += O.value(cam, [W.w / 2, TOT_Y, C.ZT], u.total, { op: Z.fade(t, 18200, 18600), dark: true, off: [0, -16] });
    return out + marks;
  }

  root.RZScenes['measure-curtain-width'] = {
    viewBox: '0 0 ' + VW + ' ' + VH,
    durations: DURATIONS,
    units: ['in', 'cm'],
    title: 'Measuring the width of a curtain track: across the window trim from one outer edge to the other the tape reads 41 1/2 inches (105.4 cm); adding 8 inches (20 cm) on each side gives a track 57 1/2 inches (145.4 cm) wide, so the curtain closes across the whole window and opens clear of the glass.',
    frame: frame
  };
})(typeof window !== 'undefined' ? window : globalThis);
