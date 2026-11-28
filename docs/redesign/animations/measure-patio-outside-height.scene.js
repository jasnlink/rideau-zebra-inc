/*
  Patio door, outside mount: the height. Three steps, from the person's side: the blind will hang on the wall
  above the door, so they mark where its top goes and measure from that line down to the floor; that is the
  height to order. Every reading has the shared beat: the tape goes out, a close-up of the tape holds the
  reading (2.5 s), then the close-up goes and a line with the value stays where it was measured.
    1 Mark where the top goes (14.9 s): from the room, in close above the casing; a short tape hooked on its
      top measures 2 1/2 in (6 cm) up the wall; its line; the camera eases back and a pencil draws the line
      across, as wide as the blind.
    2 Measure down to the floor (11.8 s): in close at the floor beside the casing; the tape's end on the floor,
      up the casing to the line, the camera going up with it; read at the line: 83 in (210.8 cm); its line,
      while the camera eases back to see it from the line to the floor.
    3 Order that height (10 s): the height beside the door, dark; the blind on the line comes down to the
      floor, rolls all the way up, and stops part way.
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
  var MARK_X = 10;                                // the short tape, up the wall above the casing
  var TAPE_X = D.w + D.trim / 2;                  // the long tape, up the right side of the casing
  var ORDER_X = X1 + 2.2;
  // The line is 83 in (210.8 cm) off the floor: 2 1/2 in (6 cm) above the casing, which is 80 1/2 in up.
  var UNITS = {
    in: { above: 2.5, aboveText: '2 ½″', reading: 83, text: '83″' },
    cm: { above: 6, aboveText: '6 cm', reading: 210.8, text: '210.8 cm' }
  };
  // 1 mark where the top goes (14.9 s); 2 measure down to the floor (11.8 s); 3 order that height: the blind (10 s)
  var S2 = 14900, S3 = S2 + 11800, END = S3 + 10000;
  var DURATIONS = [S2, S3 - S2, END - S3];
  var MARK = { eye: [MARK_X + 1, 89, 34], target: [MARK_X, 84.5, 0], fov: 40 };
  var MEDT = { eye: [35, 88, 122], target: [35, 79, 0], fov: 40 };
  var LOWO = { eye: [TAPE_X + 8, 9.5, 30], target: [TAPE_X + 1, 8.5, 0], fov: 40 };
  var HIGHO = { eye: [TAPE_X + 8, TOP - 1, 32], target: [TAPE_X + 1, TOP - 2.5, 0], fov: 40 };
  var MEDHO = { eye: [TAPE_X + 6, 48, 152], target: [TAPE_X - 9, 45, 0], fov: 42 };
  var shots = [at(0, ROOM), at(300, ROOM), at(3800, MARK), at(9900, MARK), at(11400, MEDT),
    at(S2, MEDT), at(S2 + 2500, LOWO), at(S2 + 2800, LOWO), at(S2 + 5800, HIGHO), at(S2 + 8800, HIGHO), at(S2 + 10300, MEDHO),
    at(S3, MEDHO), at(S3 + 2200, FIN)];

  function frame(t, copy, units) {
    copy = copy || {};
    units = units === 'cm' ? 'cm' : 'in';
    var u = UNITS[units];
    var cam = Z.cameraAt(shots, t, VW, VH);
    var s = new Z.Scene();
    P.room(s);
    P.door(s);

    // ---- 1 a short tape hooked on the top of the casing, up the wall; its line; the pencil line ----
    var t1 = Z.fade(t, 3500, 3800, 8600, 9000);
    if (t1 > 0) {
      var cb = Z.lerp(TRIM_TOP + 0.6, TOP + 1.4, Z.seg(t, 4100, 5600));
      P.blade(s, [MARK_X, TRIM_TOP, 0.06], [MARK_X, cb, 0.06], X, Zv, units, t1, 6);
      P.hook(s, [MARK_X, TRIM_TOP + 0.02, -0.05], X, Zv, t1, 6);
      caseUp(s, MARK_X, cb, 0.95, t1);
    }
    var early = 1 - Z.fade(t, S2, S2 + 500);
    P.sum(s, [MARK_X + 1.4, TRIM_TOP, 0.08], [MARK_X + 1.4, TOP, 0.08], { k: Z.seg(t, 8600, 9400), op: early, tick: X });
    var lineOp = Z.fade(t, 11200, 11400) * (1 - Z.fade(t, S3 + 1500, S3 + 2000));
    var drawn = Z.seg(t, 11400, 13400), penX = Z.lerp(X0, X1, drawn);
    if (lineOp > 0 && drawn > 0) s.line([X0, TOP, 0.02], [penX, TOP, 0.02], { stroke: '#57534e', sw: 1.2, opacity: lineOp * 0.9, layer: 3.6 });

    // ---- 2 the tape's end on the floor, up the right side of the casing to the line; its line ----
    var t2 = Z.fade(t, S2 + 2300, S2 + 2600, S2 + 8800, S2 + 9200);
    if (t2 > 0) {
      var ct = Z.lerp(5, TOP + 0.4, Z.seg(t, S2 + 2800, S2 + 5800));
      P.blade(s, [TAPE_X, 0.02, TZ], [TAPE_X, ct, TZ], X, Zv, units, t2, 6);
      P.hook(s, [TAPE_X, 0.02, TZ], X, Zv, t2, 6);
      caseUp(s, TAPE_X, ct, TZ + 0.9, t2);
    }
    var mid = 1 - Z.fade(t, S3, S3 + 500);
    P.sum(s, [TAPE_X, TOP, TZ + 0.03], [TAPE_X, 0.02, TZ + 0.03], { k: Z.seg(t, S2 + 8800, S2 + 9600), op: Z.fade(t, S2 + 8800, S2 + 8900) * mid, tick: X });

    // ---- 3 the height to order beside the blind, and the blind, from the line down to the floor ----
    var oOp = Z.fade(t, S3 + 500, S3 + 1000);
    P.sum(s, [ORDER_X, TOP, ZF], [ORDER_X, 0.1, ZF], { op: oOp, tick: X });
    M.blind(s, { x0: X0, x1: X1, top: TOP, zb: ZB, zf: ZF, drop: dropAt(t, S3), opacity: Z.fade(t, S3 + 500, S3 + 1300), layer: 5 });

    var out = s.render(cam);
    var marks = '';
    marks += P.closeUp(cam, [MARK_X, TOP - 1, 0.06], [MARK_X, TOP, 0.06], [1, 0], VW, VH,
      { id: 'mpoh1', unit: units, reading: u.above, text: u.aboveText, w: 150, opacity: Z.fade(t, 5600, 6100, 8600, 9000) });
    marks += P.value(cam, [MARK_X + 1.4, (TRIM_TOP + TOP) / 2, 0.08], u.aboveText, { op: Z.fade(t, 9000, 9400) * early, off: [34, 0], size: 13 });
    var pen = cam.project([penX, TOP, 0.05]), penOp = Z.fade(t, 11200, 11400, 13400, 13700);
    if (pen && penOp > 0) {
      marks += '<g opacity="' + penOp.toFixed(2) + '">' +
        '<line x1="' + pen[0].toFixed(1) + '" y1="' + pen[1].toFixed(1) + '" x2="' + (pen[0] + 14).toFixed(1) + '" y2="' + (pen[1] - 34).toFixed(1) + '" stroke="#44403c" stroke-width="5" stroke-linecap="round"/>' +
        '<line x1="' + pen[0].toFixed(1) + '" y1="' + pen[1].toFixed(1) + '" x2="' + (pen[0] + 2.5).toFixed(1) + '" y2="' + (pen[1] - 6).toFixed(1) + '" stroke="#d6c7ad" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="' + pen[0].toFixed(1) + '" cy="' + pen[1].toFixed(1) + '" r="1.2" fill="#292524"/></g>';
    }
    marks += P.closeUp(cam, [TAPE_X, TOP - 1, TZ], [TAPE_X, TOP, TZ], [1, 0], VW, VH,
      { id: 'mpoh2', unit: units, reading: u.reading, text: u.text, w: 150, opacity: Z.fade(t, S2 + 5800, S2 + 6300, S2 + 8800, S2 + 9200), dy: 40 });
    marks += P.value(cam, [TAPE_X, TOP / 2, TZ], u.text, { op: Z.fade(t, S2 + 9200, S2 + 9600) * mid, off: [-44, 0] });
    marks += P.value(cam, [ORDER_X, TOP / 2, ZF], u.text, { op: oOp, dark: true, off: [44, 0] });
    return out + marks;
  }

  root.RZScenes['measure-patio-outside-height'] = {
    viewBox: '0 0 ' + VW + ' ' + VH,
    durations: DURATIONS,
    units: ['in', 'cm'],
    title: 'Measuring the height of a sliding patio door for an outside mount: a pencil line 2 1/2 inches (6 cm) above the casing marks the top of the blind; from the floor up to that line the tape reads 83 inches (210.8 cm), the height to order; the blind then hangs on the line, comes down to the floor, rolls all the way up and stops anywhere in between.',
    frame: frame
  };
})(typeof window !== 'undefined' ? window : globalThis);
