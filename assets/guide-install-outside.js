/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  Installing the brackets for an outside mount: on the trim, the way it is done for real. Five steps, with a tape,
  a pencil, a drill with a 1/8 in (3 mm) bit and a screwdriver (the UI lists them; the brackets and screws are in
  the box). No anchors: the screws go into the wood of the trim.
    1 Mark the brackets, 1 in (2.5 cm) in from each end of the trim: up to the top left corner of the trim; the tape
      hooked over its outer edge, in 1 in; a short pencil line down from the top of the trim there. The same at the
      right end.
    2 A middle mark: back to see the whole top; the tape from the left mark to the right one (here 39 1/2 in, more
      than 32 in); half of it, "Halfway"; the middle mark.
    3 Hold each bracket, mark its screw holes: close on each mark; a bracket comes to the trim, low, and slides up
      until its top is level with the top of the trim; the pencil marks through its two holes; it comes away. The
      first slowly, the others quicker.
    4 Drill a 1/8 in pilot hole at each mark: a screw held against the bit, tape wrapped on the bit at its length;
      the camera follows the drill from dot to dot, each hole in until the tape meets the trim.
    5 Screw the brackets on: each bracket back over its holes, a screw turned into each; then back out, and the
      space the blind's top takes shows faintly under them (it clips in next).
*/
(function (root) {
  'use strict';
  var W = root.RZModels.WIN, P = root.RZParts;
  var box = P.mountBox('outside', 'window'), F = box.face;
  var TRIM_TOP = box.top, EDGE_L = -W.trim, EDGE_R = W.w + W.trim;
  var XS = P.bracketMarks(box);                   // -2 1/4, 17 1/2, 37 1/4: 39 1/2 in between the ends
  var TAPE_Y = TRIM_TOP - 0.8, SPAN_Y = TRIM_TOP - 2.4;
  var side = function (x) { return x < 17.5 ? -1 : 1; }; // look from outside the trim, so nothing hides the bracket
  var SHOT = {
    left: { eye: [EDGE_L + 9, TRIM_TOP + 1, 30], target: [EDGE_L + 3.5, TRIM_TOP - 2.5, 0], fov: 40 },
    right: { eye: [EDGE_R - 9, TRIM_TOP + 1, 30], target: [EDGE_R - 3.5, TRIM_TOP - 2.5, 0], fov: 40 },
    wide: { eye: [17.5, TRIM_TOP + 5, 62], target: [17.5, TRIM_TOP - 3, 0], fov: 40 },
    finished: { eye: [46, 86, 52], target: [17.5, 77, 0], fov: 42 }
  };
  function atBracket(x) { var s = side(x); return { eye: [x + s * 8, TRIM_TOP - 2, 22], target: [x + s * 2, TRIM_TOP - 2.2, F], fov: 40 }; }
  // beside the tools, to see them side on (the approved guide's shot, on the trim)
  function atDrill(x) { var s = side(x); return { eye: [x + s * 12, TRIM_TOP + 3, 9], target: [x + s * 1.2, TRIM_TOP - 1.2, 2.4], fov: 42 }; }
  var holes = XS.map(function (x) { return P.bracketHoles(x, box); });

  root.RZGuide('install-outside', {
    title: 'Installing the brackets for an outside mount, on the window trim: measure 1 inch (2.5 cm) in from each outer edge of the trim and mark it; the marks are 39 1/2 inches (100.3 cm) apart, more than 32 inches (80 cm), so mark the middle too, at half (19 3/4 inches, 50.2 cm); hold a bracket on each mark, its top level with the top of the trim, and mark through its two screw holes; drill a 1/8 inch (3 mm) pilot hole at each dot, then screw the brackets on. No wall anchors.',
    setting: 'window', mount: 'outside',
    values: { in: { in: 1, cm: 2.5 }, gap: { in: 32, cm: 80 }, span: { in: 39.5, cm: 100.3 }, half: { in: 19.75, cm: 50.2 }, bit: { in: 0.125, cm: 0.3 } }
  })
    .step(function (b) {
      b.hold(300).look(SHOT.left)
        .measure({ name: 'inL', from: [EDGE_L, TAPE_Y, F], to: [XS[0], TAPE_Y, F], read: 'in', off: [0, 24] })
        .mark({ at: [XS[0], TRIM_TOP, F] })
        .look(SHOT.right)
        .measure({ name: 'inR', from: [EDGE_R, TAPE_Y, F], to: [XS[2], TAPE_Y, F], read: 'in', off: [0, 24] })
        .mark({ at: [XS[2], TRIM_TOP, F] });
    })
    .step(function (b) {
      b.clear({ lines: ['inL', 'inR'] }).look(SHOT.wide)
        .measure({ name: 'span', from: [XS[0], SPAN_Y, F], to: [XS[2], SPAN_Y, F], read: 'span', lip: 0.01, off: [0, 22] })
        .half({ line: 'span', value: 'half', tag: 'halfway', off: [0, 22] })
        .mark({ at: [XS[1], TRIM_TOP, F] });
    })
    .step(function (b) {
      b.clear({ lines: ['half'] });
      XS.forEach(function (x, i) { b.look(atBracket(x)).markHoles({ at: x, slow: i === 0 }); });
    })
    .step(function (b) {
      // the camera goes with the drill from bracket to bracket
      b.look(atDrill(XS[0])).bitTape({ at: holes[0][0] });
      XS.forEach(function (x, i) {
        b.drill({ at: holes[i][0], slow: i === 0, bit: i === 0 ? 'bit' : null, follow: i ? atDrill(x) : null })
          .drill({ at: holes[i][1], slow: i === 0 });
      });
    })
    .step(function (b) {
      // each bracket comes back as the screwdriver comes to it
      b.look(atDrill(XS[0]));
      XS.forEach(function (x, i) {
        b.together(function (e) { e.bracket({ at: x }); }, function (e) { e.screw({ at: holes[i][0], slow: i === 0, follow: i ? atDrill(x) : null }); })
          .screw({ at: holes[i][1], slow: i === 0 });
      });
      b.look(SHOT.finished).ghost({ top: true, stay: true });
    })
    .register();
})(typeof window !== 'undefined' ? window : globalThis);
