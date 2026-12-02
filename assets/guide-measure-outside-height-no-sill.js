/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  Outside mount: the height, no sill. The blind goes on the trim, its top level with the top of the trim, and
  comes a little past the trim's bottom edge: so they measure from the top of the trim to its bottom edge and add.
    1 Measure from the top of the trim to its bottom edge: in close to the top of the trim beside the window; the
      tape is hooked over the top and pulled down, the camera going down with it, past the trim's bottom edge.
    2 Add 2 in (5 cm), so it covers the trim: back to see the whole height; the extra under the line; the outline
      of the blind; then the height to order beside it.
    3 A blind that high: round to a calm three-quarter view; it comes down past the trim and rolls back up part way.
*/
(function (root) {
  'use strict';
  var W = root.RZModels.WIN, P = root.RZParts, B = root.RZGuide.BEAT;
  var TRIM_TOP = W.y1 + W.trim, TRIM_BOTTOM = W.y0 - W.trim, TAPE_X = W.w + W.trim / 2;
  var M = B.measure, READ_AT = M.tapeIn + M.pull + M.bubbleIn + M.hold;
  var V = { height: { in: 54.5, cm: 138.4 }, extra: { in: 2, cm: 5 }, total: { in: 56.5, cm: 143.4 } };
  var box = P.mountBox('outside', 'window', { sill: false });
  var ORDER_X = box.x1 + 2.2;
  var SHOT = {
    top: { eye: [TAPE_X + 8, TRIM_TOP + 3, 30], target: [TAPE_X + 1, TRIM_TOP - 2, 0], fov: 40 },
    bottom: { eye: [TAPE_X + 8, TRIM_BOTTOM + 7, 30], target: [TAPE_X + 1, TRIM_BOTTOM + 2, 0], fov: 40 },
    back: { eye: [TAPE_X + 4, 50, 94], target: [TAPE_X - 5, 49, 0], fov: 42 },
    threeQuarter: { eye: [58, 54, 116], target: [17.5, 54, 0], fov: 38 }
  };

  root.RZGuide('measure-outside-height-no-sill', {
    title: 'Measuring the height for an outside mount on a window with no sill: from the top of the window trim down to its bottom edge the tape reads 54 1/2 inches (138.4 cm); adding 2 inches (5 cm) gives a blind 56 1/2 inches (143.4 cm) high, which comes 2 inches past the bottom of the trim.',
    setting: 'window', mount: 'outside', sill: false, values: V
  })
    .step(function (b) {
      b.hold(300).look(SHOT.top).together(
        function (x) { x.measure({ name: 'height', from: [TAPE_X, TRIM_TOP, W.front], to: [TAPE_X, TRIM_BOTTOM, W.front], read: 'height', off: [-40, 0] }); },
        // down with the tape, held while it is read, then back to see the whole height and its value
        function (x) { x.hold(B.measure.tapeIn).look(SHOT.bottom); x.hold(Math.max(0, READ_AT - (x.t - b.t))).look(SHOT.back); }
      );
    })
    .step(function (b) {
      b.look(SHOT.back)
        .addBelow({ line: 'height', amount: 'extra', off: [30, 4] })
        .ghost()
        .total({ from: [ORDER_X, box.top, box.zf], to: [ORDER_X, box.top - V.total.in, box.zf], tick: [1, 0, 0], value: 'total', off: [40, 0], clears: ['height'] });
    })
    .step(function (b) { b.look(SHOT.threeQuarter).blind({ roll: 'down-up' }); })
    .register();
})(typeof window !== 'undefined' ? window : globalThis);
