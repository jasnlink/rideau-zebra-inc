/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  Patio door, outside mount: the height. The blind goes on the casing, its top level with the top of the casing,
  and comes down to the floor: nothing is added.
    1 Measure from the top of the casing to the floor: down by the floor beside the door; the end of the tape on the
      floor, pulled up the casing, the camera going up with it, to the top of the casing; then back to see it all.
    2 A blind that high, down to the floor: round to the finished door; the height to order beside it; the blind
      comes down to the floor and back up part way.
*/
(function (root) {
  'use strict';
  var D = root.RZPatio.D, P = root.RZParts, B = root.RZGuide.BEAT;
  var TRIM_TOP = D.h + D.trim, TAPE_X = D.w + D.trim / 2; // up the right side of the casing, on its face
  var box = P.mountBox('outside', 'patio');
  var ORDER_X = box.x1 + 2.2;
  var SHOT = {
    room: { eye: [35, 50, 215], target: [35, 44, 0], fov: 38 },
    floor: { eye: [TAPE_X + 8, 9.5, 30], target: [TAPE_X + 1, 8.5, 0], fov: 40 },
    top: { eye: [TAPE_X + 8, TRIM_TOP - 1, 32], target: [TAPE_X + 1, TRIM_TOP - 2.5, 0], fov: 40 },
    side: { eye: [TAPE_X + 6, 46, 152], target: [TAPE_X - 9, 43, 0], fov: 42 },
    finished: { eye: [126, 50, 208], target: [38, 46, 0], fov: 38 }
  };
  var M = B.measure, READ_AT = M.tapeIn + M.pull + M.bubbleIn + M.hold;

  root.RZGuide('measure-patio-outside-height', {
    title: 'Measuring the height of a sliding patio door for an outside mount: from the floor up the casing to its top the tape reads 80 1/2 inches (204.5 cm), the height to order with nothing added; the blind goes on the casing and comes down to the floor.',
    setting: 'patio', mount: 'outside', from: SHOT.room,
    values: { height: { in: 80.5, cm: 204.5 } }
  })
    .step(function (b) {
      b.hold(300).look(SHOT.floor).together(
        function (x) { x.measure({ name: 'height', from: [TAPE_X, 0, D.front], to: [TAPE_X, TRIM_TOP, D.front], read: 'height', lip: 0.05, off: [-44, 0] }); },
        // up with the tape, held while it is read, then back to see the whole height
        function (x) { x.hold(M.tapeIn).look(SHOT.top); x.hold(Math.max(0, READ_AT - (x.t - b.t))).look(SHOT.side); }
      );
    })
    .step(function (b) {
      b.look(SHOT.finished)
        .total({ from: [ORDER_X, box.top, box.zf], to: [ORDER_X, 0, box.zf], tick: [1, 0, 0], value: 'height', off: [44, 0], clears: ['height'] })
        .blind({ roll: 'down-up' });
    })
    .register();
})(typeof window !== 'undefined' ? window : globalThis);
