/*
  Patio door, inside mount: is there room? Three steps, seen from the person's side: a tape and a sliding patio
  door, no blind yet. A blind inside the frame needs room at the top, and must hang clear of the door's
  handle, which sticks out toward the room. Every reading has the shared beat: the tape goes out, a close-up of
  the tape holds the reading (2.5 s), then the close-up goes and a line with the value stays where it was
  measured. One thing at a time.
    1 The depth at the top (15.7 s): from the room, up under the top of the frame; the tape from the door to
      the front edge reads 5 1/4 in (13.3 cm); its line and value hold, then go; the 2 3/4 in (7 cm) a blind
      needs shows, tinted on the tape from the door out; then what a premium blind needs (3 1/2 in, 9 cm), a
      lighter stretch on to its own mark; then Fits, below the tape.
    2 Clear of the handle (11 s): down to the handle; the tape from the handle's front out past the front
      edge reads 3 in (7.6 cm); the close-up shows 2 3/4 in (7 cm) beside it, then Fits past it; its line.
    3 The blind (9.6 s): seen from the handle's side, it comes down in front of the door, clear of the
      handle, to just above the floor, rolls up, and stops part way.
  Inches or centimetres: frame(t, copy, units). Words in the drawing: copy (fits).
*/
(function (root) {
  'use strict';
  var Z = root.RZ3D, P = root.RZPatio, D = P.D, H = P.HANDLE;
  var VW = 480, VH = 400;
  var F = D.front, TOP = D.h - 0.02;
  var TX = 50;                           // the depth is measured under the top, over the fixed panel
  var HY = (H.y0 + H.y1) / 2;            // the tape at the handle, halfway up it

  // This door in either unit: 5 1/4 in is 13.3 cm, 3 in is 7.6 cm; a blind needs 2 3/4 in, or 7 cm, and at the
  // top a premium blind needs 3 1/2 in, or 9 cm. Clear of the handle, every blind needs 2 3/4 in.
  var UNITS = {
    in: { depth: 5.25, depthText: '5 ¼″', clear: 3, clearText: '3″', min: 2.75, minText: '2 ¾″', minIn: 2.75, premText: '3 ½″', premIn: 3.5 },
    cm: { depth: 13.3, depthText: '13.3 cm', clear: 7.6, clearText: '7.6 cm', min: 7, minText: '7 cm', minIn: 7 / 2.54, premText: '9 cm', premIn: 9 / 2.54 }
  };

  // ---- step times ----
  // 1 the depth at the top: the beat (tape, close-up, line and value); the line goes; then the room a blind
  //   needs, tinted on the tape from the door out; then Fits. One thing at a time.
  var LINE_OFF = 11100, NEED = 11800, PREM = 12800, FITS = 13900, S2 = 15700;
  // 2 clear of the handle: the tape from the handle's front out to the room; the close-up shows the reading,
  //   then the least a blind needs beside it, then Fits; then the line and its value
  var S3 = S2 + 11000;
  // 3 the blind: in front of the door, clear of the handle; down to just above the floor, up, part way
  var END = S3 + 9600;
  var DURATIONS = [S2, S3 - S2, END - S3];

  var ROOM = { eye: [35, 50, 215], target: [35, 44, 0], fov: 38 };
  var DEPTH = { eye: [TX - 12, TOP - 7.5, 12.5], target: [TX, TOP - 0.6, -0.4], fov: 40 };
  var HANDLE_V = { eye: [19, 44, 6], target: [1.5, 35.5, -0.6], fov: 40 };
  var FIN = { eye: [-54, 47, 196], target: [D.w / 2 - 4, 44, 0], fov: 38 };
  function at(t, c) { return { t: t, eye: c.eye, target: c.target, fov: c.fov }; }
  var shots = [at(0, ROOM), at(300, ROOM), at(3800, DEPTH), at(S2, DEPTH), at(S2 + 2500, HANDLE_V), at(S3, HANDLE_V), at(S3 + 2200, FIN)];

  function dropAt(t) {
    var full = TOP - 3.1 - 0.5;
    if (t < S3 + 5000) return full * Z.seg(t, S3 + 2000, S3 + 4500);
    if (t < S3 + 7300) return full * (1 - Z.seg(t, S3 + 5000, S3 + 7000));
    return full * 0.55 * Z.seg(t, S3 + 7300, S3 + 8800);
  }

  function frame(t, copy, units) {
    copy = copy || {};
    units = units === 'cm' ? 'cm' : 'in';
    var u = UNITS[units];
    var cam = Z.cameraAt(shots, t, VW, VH);
    var s = new Z.Scene();
    P.room(s);
    P.door(s);
    var X = [1, 0, 0], Y = [0, 1, 0], Zv = [0, 0, 1];

    // ---- 1 the tape under the top, its end against the door, the case at the front ----
    var dOp = Z.fade(t, 3600, 3900, S2, S2 + 400);
    if (dOp > 0) {
      var caseZ = 1.7, hz = Z.lerp(caseZ - 0.2, D.back + 0.03, Z.seg(t, 4300, 5800));
      P.blade(s, [TX, TOP, hz], [TX, TOP, caseZ], X, [0, -1, 0], units, dOp, 2.5);
      P.hook(s, [TX, TOP, hz], X, [0, -1, 0], dOp, 2.5);
      P.tapeCase(s, [TX, TOP, caseZ], Zv, X, [0, -1, 0], dOp, 5);
      // the room a blind needs, tinted on the tape from the door out, once the line has gone
      var zone = Z.fade(t, NEED, NEED + 500) * dOp;
      if (zone > 0) {
        var ze = D.back + u.minIn;
        s.face([[TX - 0.5, TOP - 0.004, D.back + 0.03], [TX + 0.5, TOP - 0.004, D.back + 0.03], [TX + 0.5, TOP - 0.004, ze], [TX - 0.5, TOP - 0.004, ze]], [0, -1, 0], { fill: '#818cf8', opacity: zone * 0.45, shade: false, layer: 2.55, sort: false });
        s.line([TX - 0.65, TOP - 0.006, ze], [TX + 0.65, TOP - 0.006, ze], { stroke: '#4f46e5', sw: 1.4, opacity: zone, layer: 2.55, sort: false });
      }
      // what a premium blind needs: a lighter stretch on to its own mark
      var zone2 = Z.fade(t, PREM, PREM + 500) * dOp;
      if (zone2 > 0) {
        var za = D.back + u.minIn, zp = D.back + u.premIn;
        s.face([[TX - 0.5, TOP - 0.004, za], [TX + 0.5, TOP - 0.004, za], [TX + 0.5, TOP - 0.004, zp], [TX - 0.5, TOP - 0.004, zp]], [0, -1, 0], { fill: '#818cf8', opacity: zone2 * 0.22, shade: false, layer: 2.55, sort: false });
        s.line([TX - 0.65, TOP - 0.006, zp], [TX + 0.65, TOP - 0.006, zp], { stroke: '#4f46e5', sw: 1.4, opacity: zone2, layer: 2.55, sort: false });
      }
    }
    // its line, beside the tape, from the door to the front edge; it goes before the room a blind needs shows
    var lineOp = Z.fade(t, 8800, 8900, LINE_OFF, LINE_OFF + 400);
    P.sum(s, [TX - 2.6, TOP - 0.012, D.back + 0.03], [TX - 2.6, TOP - 0.012, F], { k: Z.seg(t, 8800, 9600), op: lineOp, tick: X, layer: 2.6 });

    // ---- 2 the tape from the handle's front out to the room ----
    var hOp = Z.fade(t, S2 + 2200, S2 + 2500, S3, S3 + 400);
    if (hOp > 0) {
      var cz = Z.lerp(H.front + 1, 2.1, Z.seg(t, S2 + 2600, S2 + 4100));
      P.blade(s, [H.x, HY, H.front], [H.x, HY, cz], X, Y, units, hOp, 5);
      P.hook(s, [H.x, HY, H.front], X, Y, hOp, 5);
      P.tapeCase(s, [H.x, HY, cz], Zv, X, Y, hOp, 5);
    }
    P.sum(s, [H.x + 1.4, HY, H.front], [H.x + 1.4, HY, F], { k: Z.seg(t, S2 + 8600, S2 + 9400), op: Z.fade(t, S2 + 8600, S2 + 8700, S3, S3 + 400), tick: X, layer: 6.5 });

    // ---- 3 the blind ----
    var zf = F - 0.15, zb = zf - 2.75;
    root.RZModels.blind(s, { x0: 0.25, x1: D.w - 0.25, top: TOP, zf: zf, zb: zb, drop: dropAt(t), opacity: Z.fade(t, S3 + 1000, S3 + 1800), layer: 2 });

    var out = s.render(cam);
    var marks = '';

    // 1: the close-up; the line's value; then the room a blind needs; then Fits, below the tape, away from the case
    marks += P.closeUp(cam, [TX, TOP, F - 1], [TX, TOP, F], [0, 1], VW, VH, { id: 'mpd1', unit: units, reading: u.depth, text: u.depthText, opacity: Z.fade(t, 5800, 6300, 8800, 9200) });
    marks += P.value(cam, [TX - 2.6, TOP, (D.back + F) / 2], u.depthText, { op: Z.fade(t, 9200, 9600, LINE_OFF, LINE_OFF + 400), off: [-34, 10] });
    var zm = cam.project([TX, TOP, D.back + u.minIn / 2]);
    var needOp = Z.fade(t, NEED + 300, NEED + 700, S2, S2 + 400), fitsOp = Z.fade(t, FITS, FITS + 400, S2, S2 + 400);
    if (zm && needOp > 0) marks += Z.label(zm[0], zm[1] + 24, u.minText, { opacity: needOp, size: 13 });
    // the premium label sits above the tape, at its own mark, clear of the standard one below
    var pm = cam.project([TX, TOP, D.back + u.premIn]);
    var premOp = Z.fade(t, PREM + 300, PREM + 700, S2, S2 + 400);
    if (pm && premOp > 0) marks += Z.label(pm[0] + 6, pm[1] - 24, u.premText, { opacity: premOp, size: 13 });
    if (zm && fitsOp > 0) marks += Z.tag(zm[0], zm[1] + 60, copy.fits || 'Fits', { opacity: fitsOp });

    // 2: the handle's close-up: the reading, then the least a blind needs beside it, then Fits past it
    marks += P.closeUp(cam, [H.x, HY, F - 1], [H.x, HY, F], [0, 1], VW, VH, {
      id: 'mpd2', unit: units, reading: u.clear, text: u.clearText, opacity: Z.fade(t, S2 + 4100, S2 + 4600, S2 + 8600, S2 + 9000),
      center: Z.lerp(u.clear, (u.clear + u.min) / 2, Z.seg(t, S2 + 5300, S2 + 6100)),
      min: u.min, minText: u.minText, minOp: Z.fade(t, S2 + 5900, S2 + 6400),
      tagText: copy.fits || 'Fits', tagOp: Z.fade(t, S2 + 6900, S2 + 7300)
    });
    marks += P.value(cam, [H.x + 1.4, HY, (H.front + F) / 2], u.clearText, { op: Z.fade(t, S2 + 9000, S2 + 9400, S3, S3 + 400), off: [36, 0] });
    return out + marks;
  }

  root.RZScenes['measure-patio-inside-depth'] = {
    viewBox: '0 0 ' + VW + ' ' + VH,
    durations: DURATIONS,
    units: ['in', 'cm'],
    title: 'Checking a sliding patio door for an inside mount: under the top of the frame, from the door to the front edge, the tape reads 5 1/4 inches (13.3 cm), more than the 2 3/4 inches (7 cm) a blind needs and the 3 1/2 inches (9 cm) a premium blind needs; from the front of the handle to the front edge it reads 3 inches (7.6 cm), so the blind hangs clear of the handle; the blind then comes down in front of the door, rolls up and stops part way.',
    frame: frame
  };
})(typeof window !== 'undefined' ? window : globalThis);
