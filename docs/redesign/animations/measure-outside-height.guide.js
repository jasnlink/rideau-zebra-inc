/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  Outside mount: the height, with a sill. The blind goes on the trim, its top level with the top of the trim, and
  all the way down it rests on the sill: so they measure from the top of the trim to the sill and add a little.
    1 Measure from the top of the trim to the sill: in close to the top of the trim beside the window; the tape is
      hooked over the top of the trim and pulled down, the camera going down with it, to the top of the sill.
    2 Add 2 in (5 cm), so it rests on the sill: back to see the whole height; the extra under the line; the
      outline of the blind, resting on the sill; then the height to order beside it.
    3 A blind that high: round to a calm three-quarter view; it comes down onto the sill and rolls back up part way.
*/
(function (root) {
  'use strict';
  var W = root.RZModels.WIN, P = root.RZParts, B = root.RZGuide.BEAT;
  var TRIM_TOP = W.y1 + W.trim, TAPE_X = W.w + W.trim / 2; // the tape runs down the right side of the trim
  var M = B.measure, READ_AT = M.tapeIn + M.pull + M.bubbleIn + M.hold;
  var V = { height: { in: 51.25, cm: 130.2 }, extra: { in: 2, cm: 5 }, total: { in: 53.25, cm: 135.2 } };
  var box = P.mountBox('outside', 'window');
  var ORDER_X = box.x1 + 2.2; // the height to order, beside the blind
  var SHOT = {
    top: { eye: [TAPE_X + 8, TRIM_TOP + 3, 30], target: [TAPE_X + 1, TRIM_TOP - 2, 0], fov: 40 },
    sill: { eye: [TAPE_X + 8, 37, 30], target: [TAPE_X + 1, 32, 0], fov: 40 },
    back: { eye: [TAPE_X + 4, 52, 90], target: [TAPE_X - 5, 51, 0], fov: 42 },
    threeQuarter: { eye: [58, 56, 112], target: [17.5, 56, 0], fov: 38 }
  };

  root.RZGuide('measure-outside-height', {
    title: 'Measuring the height for an outside mount: from the top of the window trim down to the top of the sill the tape reads 51 1/4 inches (130.2 cm); adding 2 inches (5 cm) gives a blind 53 1/4 inches (135.2 cm) high, which rests on the sill when it is all the way down.',
    setting: 'window', mount: 'outside', sill: true, values: V
  })
    .step(function (b) {
      b.hold(300).look(SHOT.top).together(
        function (x) { x.measure({ name: 'height', from: [TAPE_X, TRIM_TOP, W.front], to: [TAPE_X, W.y0, W.front], read: 'height', past: 0, bendOut: 1.4, off: [-40, 0] }); },
        // down with the tape, held while it is read, then back to see the whole height and its value
        function (x) { x.hold(B.measure.tapeIn).look(SHOT.sill); x.hold(Math.max(0, READ_AT - (x.t - b.t))).look(SHOT.back); }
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
