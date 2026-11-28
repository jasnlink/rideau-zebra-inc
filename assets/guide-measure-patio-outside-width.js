/*
  Patio door, outside mount: the width. Three steps, from the person's side: the blind will hang on the wall
  over the door, so they measure the casing and add a little each side. Every reading has the shared beat: the
  tape goes out, a close-up of the tape holds the reading (2.5 s), then the close-up goes and a line with the
  value stays where it was measured.
    1 Across the casing (13.3 s): from the room, up to the right end of the top of the casing; the tape is
      hooked on its right edge and the camera follows the case to the left edge, where it is read: 77 in
      (195.6 cm); its line, while the camera eases back to see it whole.
    2 Add a little each side (7 s): 2 1/2 in (6 cm) at each end; the outline of what the blind covers; the
      total, 82 in (207.6 cm), on a line above.
    3 Order the total (10 s): the blind they order, on the wall over the door: down, up, part way.
  Inches or centimetres: frame(t, copy, units).
*/
(function (root) {
  'use strict';
  var Z = root.RZ3D, M = root.RZModels, P = root.RZPatio, D = P.D;
  var VW = 480, VH = 400;
  var F = D.front, TZ = F + 0.03, LINE_Z = TZ + 0.02;
  var EDGE_L = -D.trim, EDGE_R = D.w + D.trim;   // the casing's outer edges: 77 in apart
  var TRIM_TOP = D.h + D.trim;                    // 80 1/2 in off the floor
  var TAPE_Y = D.h + D.trim / 2;                  // across the top of the casing, on its face
  var X0 = EDGE_L - 2.5, X1 = EDGE_R + 2.5;       // 2 1/2 in past the casing each side: 82 in
  var TOP = TRIM_TOP + 2.5;                       // the pencil line, 2 1/2 in above the casing
  var ZB = 0.85, ZF = 3.75, CH = 3.1;             // the blind's cassette on the wall, clear of the casing
  var X = [1, 0, 0], Y = [0, 1, 0], Zv = [0, 0, 1];
  function at(t, c) { return { t: t, eye: c.eye, target: c.target, fov: c.fov }; }
  var ROOM = { eye: [35, 50, 215], target: [35, 44, 0], fov: 38 };
  var FIN = { eye: [126, 50, 208], target: [38, 46, 0], fov: 38 };
  // A tape case seen face on, standing on the blade's end at (x, y), held off the wall.
  function caseUp(s, x, y, z, op) { P.tapeCase(s, [x - 1.45, y, z], Y, Zv, X, op, 6); }
  // The blind on the wall, on the line: down to the floor, all the way up, then part way, from b.
  function dropAt(t, b) {
    var full = TOP - CH - 0.1;
    if (t < b + 4500) return full * Z.seg(t, b + 1500, b + 4000);
    if (t < b + 6800) return full * (1 - Z.seg(t, b + 4500, b + 6500));
    return full * 0.55 * Z.seg(t, b + 6800, b + 8300);
  }
  // The casing in either unit: 77 in is 195.6 cm; add 2 1/2 in (6 cm) each side.
  var UNITS = {
    in: { trim: 77, trimText: '77″', extra: '2 ½″', total: '82″' },
    cm: { trim: 195.6, trimText: '195.6 cm', extra: '6 cm', total: '207.6 cm' }
  };
  // 1 across the casing (13.3 s); 2 a little more each side (7 s); 3 order the total: the blind (10 s)
  var S2 = 13300, S3 = S2 + 7000, END = S3 + 10000;
  var DURATIONS = [S2, S3 - S2, END - S3];
  var CRT = { eye: [EDGE_R - 9, 89, 30], target: [EDGE_R - 3, 82, 0], fov: 40 };
  var CLT = { eye: [EDGE_L + 9, 89, 30], target: [EDGE_L + 3, 82, 0], fov: 40 };
  var MEDT = { eye: [35, 88, 122], target: [35, 79, 0], fov: 40 };
  var ALLO = { eye: [35, 48, 178], target: [35, 45, 0], fov: 40 };
  var shots = [at(0, ROOM), at(300, ROOM), at(3800, CRT), at(4300, CRT), at(7300, CLT), at(10300, CLT), at(11800, MEDT),
    at(S2 + 1300, MEDT), at(S2 + 2800, ALLO), at(S3, ALLO), at(S3 + 2200, FIN)];

  function frame(t, copy, units) {
    copy = copy || {};
    units = units === 'cm' ? 'cm' : 'in';
    var u = UNITS[units];
    var cam = Z.cameraAt(shots, t, VW, VH);
    var s = new Z.Scene();
    P.room(s);
    P.door(s);

    // ---- 1 the tape: hooked on the right edge of the casing, pulled across to the left edge ----
    var t1 = Z.fade(t, 3600, 4000, 10300, 10700);
    if (t1 > 0) {
      var cx = Z.lerp(EDGE_R - 2.6, EDGE_L - 0.4, Z.seg(t, 4300, 7300));
      P.blade(s, [EDGE_R, TAPE_Y, TZ], [cx, TAPE_Y, TZ], Y, Zv, units, t1, 6);
      var hk = { fill: '#5f5852', stroke: '#3b3734', sw: 0.4, opacity: t1, layer: 6, sort: false, shade: false };
      s.face([[EDGE_R - 0.35, TAPE_Y - 0.75, TZ + 0.01], [EDGE_R + 0.22, TAPE_Y - 0.75, TZ + 0.01], [EDGE_R + 0.22, TAPE_Y + 0.75, TZ + 0.01], [EDGE_R - 0.35, TAPE_Y + 0.75, TZ + 0.01]], [0, 0, 1], hk);
      s.face([[EDGE_R + 0.22, TAPE_Y - 0.75, -0.1], [EDGE_R + 0.22, TAPE_Y - 0.75, TZ + 0.01], [EDGE_R + 0.22, TAPE_Y + 0.75, TZ + 0.01], [EDGE_R + 0.22, TAPE_Y + 0.75, -0.1]], null, hk);
      P.tapeCase(s, [cx, TAPE_Y - 1.0, TZ + 0.85], [-1, 0, 0], Zv, Y, t1, 6);
    }
    var early = 1 - Z.fade(t, S3, S3 + 500);
    P.sum(s, [EDGE_R, TAPE_Y, LINE_Z], [EDGE_L, TAPE_Y, LINE_Z], { k: Z.seg(t, 10300, 11100), op: early, tick: Y });

    // ---- 2 a little more each side; the outline of what the blind covers; the total ----
    var addK = Z.seg(t, S2 + 300, S2 + 1100);
    P.sum(s, [EDGE_L, TAPE_Y, LINE_Z], [X0, TAPE_Y, LINE_Z], { k: addK, op: early, tick: Y });
    P.sum(s, [EDGE_R, TAPE_Y, LINE_Z], [X1, TAPE_Y, LINE_Z], { k: addK, op: early, tick: Y });
    var gh = Z.fade(t, S2 + 2800, S2 + 3300, S2 + 4800, S2 + 5300);
    if (gh > 0) {
      var gst = { fill: '#c7d2fe', group: 'rz-patio-ghost', groupOpacity: gh * 0.45, layer: 5.2, sort: false }, cy = TOP - CH, fz = ZF - 0.7;
      s.face([[X0 + 0.35, 0.1, fz], [X1 - 0.35, 0.1, fz], [X1 - 0.35, cy, fz], [X0 + 0.35, cy, fz]], [0, 0, 1], gst);
      s.prism(Z.roundRect(ZB, cy, ZF, TOP, 0.9), X0, X1, gst);
    }
    var TY = TOP + 1.6;
    P.sum(s, [X0, TY, ZF], [X1, TY, ZF], { k: Z.seg(t, S2 + 5000, S2 + 5800), tick: Y });

    // ---- 3 the blind they order, on the wall ----
    M.blind(s, { x0: X0, x1: X1, top: TOP, zb: ZB, zf: ZF, drop: dropAt(t, S3), opacity: Z.fade(t, S3 + 500, S3 + 1300), layer: 5 });

    var out = s.render(cam);
    var marks = '';
    marks += P.closeUp(cam, [EDGE_L + 1, TAPE_Y, TZ], [EDGE_L, TAPE_Y, TZ], [0, 1], VW, VH,
      { id: 'mpow', unit: units, reading: u.trim, text: u.trimText, opacity: Z.fade(t, 7300, 7800, 10300, 10700), dx: 40 });
    marks += P.value(cam, [D.w / 2, TAPE_Y, LINE_Z], u.trimText, { op: Z.fade(t, 10700, 11100) * early, off: [0, 20] });
    var exOp = Z.fade(t, S2 + 700, S2 + 1100) * early;
    marks += P.value(cam, [X0, TAPE_Y, LINE_Z], u.extra, { op: exOp, off: [-30, 0], size: 13 });
    marks += P.value(cam, [X1, TAPE_Y, LINE_Z], u.extra, { op: exOp, off: [30, 0], size: 13 });
    marks += P.value(cam, [D.w / 2, TY, ZF], u.total, { op: Z.fade(t, S2 + 5500, S2 + 5900), dark: true, off: [0, -16] });
    return out + marks;
  }

  root.RZScenes['measure-patio-outside-width'] = {
    viewBox: '0 0 ' + VW + ' ' + VH,
    durations: DURATIONS,
    units: ['in', 'cm'],
    title: 'Measuring the width of a sliding patio door for an outside mount: across the casing from one outer edge to the other the tape reads 77 inches (195.6 cm); adding 2 1/2 inches (6 cm) on each side gives a blind 82 inches (207.6 cm) wide, which hangs on the wall over the door.',
    frame: frame
  };
})(typeof window !== 'undefined' ? window : globalThis);
