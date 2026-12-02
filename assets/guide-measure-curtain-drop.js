/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  A curtain: the drop to the floor. Three steps, from the person's side: the track goes on the wall a little above
  the window, so they mark where it goes, measure from the floor up to the mark, and take a little off so the curtain
  clears the floor. The same beat as every guide (the tape goes out, a close-up holds the reading, then the
  measurement stays as an indigo line with its value).
    1 Mark the track 4 in (10 cm) above the trim (13 s): in close above the right of the trim; a short tape hooked on
      the top of the trim measures 4 in up the wall; close-up; a short line stays; the camera eases back and a pencil
      draws a short mark where the track goes.
    2 Measure up to the mark (13 s): down to the floor beside the window; the tape rests on the floor and runs up the
      wall to the mark, the camera going up with it; close-up at the mark; the measurement stays as a line while the
      camera eases back to show it from the floor to the mark.
    3 Take off 1/2 in (1 cm) (11 s): the length of the curtain goes beside where it will hang in a dark label; the
      track and the curtain appear; the curtain closes across the window, then opens part way.
  The numbers are common practice (RZCurtain in models3d.js); the owner will adjust them.
  Inches or centimetres: frame(t, copy, units).
*/
(function (root) {
  'use strict';

  var Z = root.RZ3D, M = root.RZModels, W = M.WIN, O = root.RZOutside, C = root.RZCurtain;
  var VW = 480, VH = 400;
  var DURATIONS = [13000, 13000, 11000];
  var S2 = 13000, S3 = 26000;
  var TRIM_TOP = W.y1 + W.trim;          // 81 1/4 in off the floor
  var SX = 35.5;                         // the short tape, over the right of the trim
  var TX = W.w + W.trim + 3.5;           // the long tape, on the wall beside the trim
  var TZ = 0.7;                          // in front of the baseboard
  var LX = C.X1 + 3;                     // where the curtain's length goes, beside it

  // From the floor up to the mark: 85 1/4 in (216.5 cm); 4 in (10 cm) above the trim; 1/2 in (1 cm) off the floor.
  var UNITS = {
    in: { reading: 85.25, text: '85 ¼″', above: 4, aboveText: '4″', gap: '½″', length: '84 ¾″' },
    cm: { reading: 216.5, text: '216.5 cm', above: 10, aboveText: '10 cm', gap: '1 cm', length: '215.5 cm' }
  };

  var shots = [
    { t: 0, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    { t: 300, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    { t: 3800, eye: [37, 87, 34], target: [36, 83, 0], fov: 40 },
    { t: 9700, eye: [37, 87, 34], target: [36, 83, 0], fov: 40 },
    { t: 10600, eye: [39, 87, 50], target: [39, 83.5, 0], fov: 40 },
    { t: S2, eye: [39, 87, 50], target: [39, 83.5, 0], fov: 40 },
    // step 2: down to the floor beside the window, up with the tape to the mark, held, then back
    { t: S2 + 2000, eye: [TX + 9, 8, 30], target: [TX + 1, 6, 0], fov: 40 },
    { t: S2 + 2300, eye: [TX + 9, 8, 30], target: [TX + 1, 6, 0], fov: 40 },
    { t: S2 + 6800, eye: [TX + 9, C.TRACK_Y - 1, 32], target: [TX + 1, C.TRACK_Y - 2.5, 0], fov: 40 },
    { t: S2 + 10200, eye: [TX + 9, C.TRACK_Y - 1, 32], target: [TX + 1, C.TRACK_Y - 2.5, 0], fov: 40 },
    { t: S2 + 11800, eye: [TX + 8, 50, 146], target: [TX - 8, 47, 0], fov: 42 },
    { t: S3, eye: [TX + 8, 50, 146], target: [TX - 8, 47, 0], fov: 42 },
    // step 3: a calm three-quarter view of the curtain on its track
    { t: S3 + 2000, eye: [74, 52, 156], target: [17.5, 48, 0], fov: 40 }
  ];

  // Gathered at the ends, then closed across the window, then open part way.
  function openAt(t) {
    if (t < S3 + 5200) return 1 - Z.seg(t, S3 + 2000, S3 + 5000);
    return 0.6 * Z.seg(t, S3 + 6000, S3 + 9000);
  }

  function floorHook(s, x, op) {
    var hk = { fill: O.HOOK, stroke: '#3b3734', sw: 0.4, opacity: op, layer: 6, sort: false, shade: false };
    s.face([[x - 0.6, 0.02, TZ], [x + 0.6, 0.02, TZ], [x + 0.6, 0.02, TZ + 0.9], [x - 0.6, 0.02, TZ + 0.9]], [0, 1, 0], hk);
    s.face([[x - 0.6, 0.02, TZ + 0.02], [x + 0.6, 0.02, TZ + 0.02], [x + 0.6, 0.7, TZ + 0.02], [x - 0.6, 0.7, TZ + 0.02]], [0, 0, 1], hk);
  }

  function frame(t, copy, units) {
    copy = copy || {};
    var u = UNITS[units] || UNITS.in;
    var cam = Z.cameraAt(shots, t, VW, VH);
    var s = new Z.Scene();
    M.room(s);
    M.windowFrame(s);
    var early = 1 - Z.fade(t, S3, S3 + 500);

    // ---- step 1: a short tape, hooked on the top of the trim, up the wall to where the track goes ----
    var shortOp = Z.fade(t, 4000, 4300, 8800, 9200);
    if (shortOp > 0) {
      var caseB = Z.lerp(TRIM_TOP + 0.6, C.TRACK_Y + 1.4, Z.seg(t, 4300, 5800));
      O.bladeY(s, TRIM_TOP, caseB, SX, 0.06, shortOp, units);
      var hk = { fill: O.HOOK, stroke: '#3b3734', sw: 0.4, opacity: shortOp, layer: 6, sort: false, shade: false };
      s.face([[SX - 0.6, TRIM_TOP + 0.02, -0.05], [SX + 0.6, TRIM_TOP + 0.02, -0.05], [SX + 0.6, TRIM_TOP + 0.02, W.front + 0.08], [SX - 0.6, TRIM_TOP + 0.02, W.front + 0.08]], null, hk);
      O.caseFront(s, SX - 1.5, caseB, SX + 1.6, caseB + 3.1, 0.05, 1.7, shortOp);
    }
    O.sum(s, [SX, TRIM_TOP, 0.08], [SX, C.TRACK_Y, 0.08], { k: Z.seg(t, 8800, 9600), op: early, tick: [1, 0, 0] });

    // ---- the pencil mark where the track goes, a short line ----
    var markOp = Z.fade(t, 10400, 10600) * early;
    var drawn = Z.seg(t, 10600, 11600);
    var penX = Z.lerp(SX - 2, TX + 2, drawn);
    if (markOp > 0 && drawn > 0) s.line([SX - 2, C.TRACK_Y, 0.02], [penX, C.TRACK_Y, 0.02], { stroke: '#57534e', sw: 1.2, opacity: markOp * 0.9, layer: 3.6 });

    // ---- step 2: the tape resting on the floor, run up the wall to the mark ----
    var tapeOp = Z.fade(t, S2 + 2000, S2 + 2300, S2 + 10200, S2 + 10600);
    if (tapeOp > 0) {
      var caseT = Z.lerp(5, C.TRACK_Y + 0.4, Z.seg(t, S2 + 2300, S2 + 6800));
      O.bladeY(s, 0, caseT, TX, TZ, tapeOp, units);
      floorHook(s, TX, tapeOp);
      O.caseFront(s, TX - 1.5, caseT, TX + 1.6, caseT + 3.1, TZ - 0.6, TZ + 1.1, tapeOp);
    }
    O.sum(s, [TX, C.TRACK_Y, TZ + 0.03], [TX, 0, TZ + 0.03], { k: Z.seg(t, S2 + 10200, S2 + 11000), op: early, tick: [1, 0, 0] });

    // ---- step 3: the curtain's length, beside it; then the track and the curtain ----
    O.sum(s, [LX, C.TRACK_Y - 1, C.ZT], [LX, C.GAP, C.ZT], { k: Z.seg(t, S3 + 500, S3 + 1300), tick: [1, 0, 0] });
    var hangOp = Z.fade(t, S3 + 1000, S3 + 1800);
    C.track(s, { op: hangOp });
    C.curtain(s, { open: openAt(t), op: hangOp });

    var out = s.render(cam);

    // ---- marks over the drawing ----
    var marks = '';
    var pen = cam.project([penX, C.TRACK_Y, 0.05]);
    var penOp = Z.fade(t, 10400, 10600, 11600, 11900);
    if (pen && penOp > 0) {
      marks += '<g opacity="' + penOp.toFixed(2) + '">' +
        '<line x1="' + pen[0].toFixed(1) + '" y1="' + pen[1].toFixed(1) + '" x2="' + (pen[0] + 14).toFixed(1) + '" y2="' + (pen[1] - 34).toFixed(1) + '" stroke="#44403c" stroke-width="5" stroke-linecap="round"/>' +
        '<line x1="' + pen[0].toFixed(1) + '" y1="' + pen[1].toFixed(1) + '" x2="' + (pen[0] + 2.5).toFixed(1) + '" y2="' + (pen[1] - 6).toFixed(1) + '" stroke="#d6c7ad" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="' + pen[0].toFixed(1) + '" cy="' + pen[1].toFixed(1) + '" r="1.2" fill="#292524"/></g>';
    }
    var z1 = Z.fade(t, 5800, 6300, 8800, 9200);
    if (z1 > 0) {
      var at1 = cam.project([SX, C.TRACK_Y, 0.06]);
      var zx1 = at1 ? Math.max(92, Math.min(at1[0] - 150, VW - 92)) : 130, zy1 = at1 ? Math.max(81, Math.min(VH - 81, at1[1])) : 200;
      marks += Z.zoom(zx1, zy1, { id: 'mcd1', unit: units === 'cm' ? 'cm' : 'in', reading: u.above, text: u.aboveText, w: 150, opacity: z1,
        from: at1, dir: Z.dirOf(cam, [SX, C.TRACK_Y - 1, 0.06], [SX, C.TRACK_Y, 0.06]) });
    }
    marks += O.value(cam, [SX, (TRIM_TOP + C.TRACK_Y) / 2, 0.08], u.aboveText, { op: Z.fade(t, 9300, 9700) * early, off: [-30, 0], size: 13 });
    var z2 = Z.fade(t, S2 + 6800, S2 + 7300, S2 + 10200, S2 + 10600);
    var at2 = cam.project([TX, C.TRACK_Y, TZ]);
    if (z2 > 0 && at2) {
      var zx2 = Math.max(92, Math.min(at2[0] - 140, VW - 92)), zy2 = Math.max(81, Math.min(VH - 81, at2[1] + 70));
      marks += Z.zoom(zx2, zy2, { id: 'mcd2', unit: units === 'cm' ? 'cm' : 'in', reading: u.reading, text: u.text, opacity: z2,
        from: at2, dir: Z.dirOf(cam, [TX, C.TRACK_Y - 1, TZ], [TX, C.TRACK_Y, TZ]) });
    }
    marks += O.value(cam, [TX, C.TRACK_Y / 2, TZ + 0.03], u.text, { op: Z.fade(t, S2 + 10900, S2 + 11300) * early, off: [34, 0] });
    marks += O.value(cam, [LX, C.TRACK_Y / 2, C.ZT], u.length, { op: Z.fade(t, S3 + 1000, S3 + 1400), dark: true, off: [36, 0] });
    marks += O.value(cam, [LX, C.GAP, C.ZT], u.gap, { op: Z.fade(t, S3 + 1200, S3 + 1600, S3 + 5000, S3 + 5400), off: [30, -10], size: 13 });
    return out + marks;
  }

  root.RZScenes['measure-curtain-drop'] = {
    viewBox: '0 0 ' + VW + ' ' + VH,
    durations: DURATIONS,
    units: ['in', 'cm'],
    title: 'Measuring the drop of a curtain: the track goes on the wall 4 inches (10 cm) above the window trim; from the floor up to that mark the tape reads 85 1/4 inches (216.5 cm); taking off 1/2 inch (1 cm) so the curtain clears the floor gives a curtain 84 3/4 inches (215.5 cm) long.',
    frame: frame
  };
})(typeof window !== 'undefined' ? window : globalThis);
