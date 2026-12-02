/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  A curtain on the ceiling: the drop. Three steps, from the person's side: the track goes on the ceiling, so they
  measure from the floor up to the ceiling and take a little off so the curtain clears the floor.
    1 Measure up to the ceiling (15 s): down to the floor beside the window; the tape rests on the floor and runs up
      the wall to the ceiling, the camera going up with it; close-up; the measurement stays as a line while the
      camera eases back to show it from the floor to the ceiling.
    2 Take off 1/2 in (1 cm) (8 s): the curtain's length goes beside where it will hang, in a dark label.
    3 It hangs from the ceiling (12 s): the track on the ceiling and the curtain appear; the curtain closes across the
      window, then opens part way.
  The numbers are common practice (RZCurtain in models3d.js); the owner will adjust them.
  Inches or centimetres: frame(t, copy, units).
*/
(function (root) {
  'use strict';

  var Z = root.RZ3D, M = root.RZModels, W = M.WIN, O = root.RZOutside, C = root.RZCurtain;
  var VW = 480, VH = 400;
  var DURATIONS = [15000, 8000, 12000];
  var S2 = 15000, S3 = 23000;
  var CEIL = 100;
  var TX = W.w + W.trim + 3.5;
  var TZ = 0.7;
  var LX = C.X1 + 3;

  // The room is 100 in (254 cm) floor to ceiling; 1/2 in (1 cm) off the floor.
  var UNITS = {
    in: { reading: 100, text: '100″', gap: '½″', length: '99 ½″' },
    cm: { reading: 254, text: '254 cm', gap: '1 cm', length: '253 cm' }
  };

  var shots = [
    { t: 0, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    { t: 300, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    { t: 3800, eye: [TX + 9, 8, 30], target: [TX + 1, 6, 0], fov: 40 },
    { t: 4100, eye: [TX + 9, 8, 30], target: [TX + 1, 6, 0], fov: 40 },
    { t: 9300, eye: [TX + 9, 92, 34], target: [TX + 1, 95, 0], fov: 40 },
    { t: 12600, eye: [TX + 9, 92, 34], target: [TX + 1, 95, 0], fov: 40 },
    { t: 14400, eye: [TX + 8, 52, 140], target: [TX - 8, 50, 0], fov: 42 },
    { t: S3, eye: [TX + 8, 52, 140], target: [TX - 8, 50, 0], fov: 42 },
    // step 3: a calm three-quarter view of the curtain from the ceiling
    { t: S3 + 2000, eye: [74, 54, 166], target: [17.5, 52, 0], fov: 40 }
  ];

  function openAt(t) {
    if (t < S3 + 4400) return 1 - Z.seg(t, S3 + 1200, S3 + 4200);
    return 0.6 * Z.seg(t, S3 + 5200, S3 + 8200);
  }

  function frame(t, copy, units) {
    copy = copy || {};
    var u = UNITS[units] || UNITS.in;
    var cam = Z.cameraAt(shots, t, VW, VH);
    var s = new Z.Scene();
    M.room(s);
    M.windowFrame(s);
    var early = 1 - Z.fade(t, S3, S3 + 500);

    // ---- step 1: the tape resting on the floor, run up the wall to the ceiling ----
    var tapeOp = Z.fade(t, 3800, 4100, 12600, 13000);
    if (tapeOp > 0) {
      // up the wall with the case just under the blade's end; at the top the blade runs on to the ceiling and bends
      // forward along it, the case held out in front under the ceiling, so the reading is at the ceiling itself
      var bend = Z.seg(t, 8800, 9300);
      var caseT = Z.lerp(5, CEIL - 3.3, Z.seg(t, 4100, 8800));
      var tip = Z.lerp(caseT, CEIL - 0.02, bend);
      O.bladeY(s, 0, tip, TX, TZ, tapeOp, units);
      if (bend > 0) s.face([[TX - 0.5, CEIL - 0.02, TZ], [TX + 0.5, CEIL - 0.02, TZ], [TX + 0.5, CEIL - 0.02, TZ + 3 * bend], [TX - 0.5, CEIL - 0.02, TZ + 3 * bend]], [0, -1, 0], { fill: '#f3efe8', stroke: '#c9c3ba', sw: 0.4, opacity: tapeOp, layer: 6, sort: false });
      var hk = { fill: O.HOOK, stroke: '#3b3734', sw: 0.4, opacity: tapeOp, layer: 6, sort: false, shade: false };
      s.face([[TX - 0.6, 0.02, TZ], [TX + 0.6, 0.02, TZ], [TX + 0.6, 0.02, TZ + 0.9], [TX - 0.6, 0.02, TZ + 0.9]], [0, 1, 0], hk);
      s.face([[TX - 0.6, 0.02, TZ + 0.02], [TX + 0.6, 0.02, TZ + 0.02], [TX + 0.6, 0.7, TZ + 0.02], [TX - 0.6, 0.7, TZ + 0.02]], [0, 0, 1], hk);
      var cz = Z.lerp(TZ - 0.6, TZ + 3, bend);
      O.caseFront(s, TX - 1.5, caseT, TX + 1.6, caseT + 3.1, cz, cz + 1.7, tapeOp);
    }
    O.sum(s, [TX, CEIL - 0.1, TZ + 0.03], [TX, 0, TZ + 0.03], { k: Z.seg(t, 12600, 13400), op: early, tick: [1, 0, 0] });

    // ---- step 2: the curtain's length, beside where it will hang ----
    O.sum(s, [LX, C.CEIL_Y - 1, C.ZT], [LX, C.GAP, C.ZT], { k: Z.seg(t, S2 + 500, S2 + 1300), tick: [1, 0, 0] });

    // ---- step 3: the track on the ceiling, and the curtain ----
    var hangOp = Z.fade(t, S3 + 300, S3 + 1100);
    C.track(s, { y: C.CEIL_Y, ceiling: true, op: hangOp });
    C.curtain(s, { y: C.CEIL_Y, open: openAt(t), op: hangOp });

    var out = s.render(cam);

    var marks = '';
    var z1 = Z.fade(t, 9300, 9800, 12600, 13000);
    var at1 = cam.project([TX, CEIL - 0.2, TZ]);
    if (z1 > 0 && at1) {
      var zx = Math.max(92, Math.min(at1[0] - 100, VW - 92)), zy = Math.max(81, Math.min(VH - 81, at1[1] + 60));
      marks += Z.zoom(zx, zy, { id: 'mcc1', unit: units === 'cm' ? 'cm' : 'in', reading: u.reading, text: u.text, opacity: z1,
        from: at1, dir: Z.dirOf(cam, [TX, CEIL - 1, TZ], [TX, CEIL, TZ]) });
    }
    marks += O.value(cam, [TX, CEIL / 2, TZ + 0.03], u.text, { op: Z.fade(t, 13300, 13700) * early, off: [-40, 0] });
    marks += O.value(cam, [LX, C.CEIL_Y / 2, C.ZT], u.length, { op: Z.fade(t, S2 + 1000, S2 + 1400), dark: true, off: [36, 0] });
    marks += O.value(cam, [LX, C.GAP, C.ZT], u.gap, { op: Z.fade(t, S2 + 1200, S2 + 1600, S3, S3 + 400), off: [30, -10], size: 13 });
    return out + marks;
  }

  root.RZScenes['measure-curtain-drop-ceiling'] = {
    viewBox: '0 0 ' + VW + ' ' + VH,
    durations: DURATIONS,
    units: ['in', 'cm'],
    title: 'Measuring the drop of a curtain on a ceiling track: from the floor up to the ceiling the tape reads 100 inches (254 cm); taking off 1/2 inch (1 cm) so the curtain clears the floor gives a curtain 99 1/2 inches (253 cm) long, hanging from a track on the ceiling.',
    frame: frame
  };
})(typeof window !== 'undefined' ? window : globalThis);
