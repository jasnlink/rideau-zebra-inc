/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  Outside mount: the width. The blind goes on the trim, around the window, so they measure across the trim and
  add a little each side.
    1 Measure across the trim: from the room, one camera move up and in to the top of the trim, both outer edges in
      view. The tape is hooked on the right edge and pulled to the left one; the trim's width stays as a line.
    2 Add 2 in (5 cm) each side: the camera eases back; the extra at each end of that line; the outline of the
      blind, on the trim; then the total's line, dark label.
    3 A blind that wide, on the trim: round to a calm three-quarter view; it comes all the way down to the sill
      and rolls back up part way.
*/
(function (root) {
  'use strict';
  var W = root.RZModels.WIN, P = root.RZParts;
  var EDGE_L = -W.trim, EDGE_R = W.w + W.trim; // the trim's outer edges: 41 1/2 in apart
  var TAPE_Y = W.y1 + W.trim / 2;             // across the top piece of the trim, on its face
  var box = P.mountBox('outside', 'window');
  var TY = box.top + 1.6;                     // the total, just above the blind's top
  var SHOT = {
    trimTop: { eye: [17.5, 84, 66], target: [17.5, 73.5, 0], fov: 40 },
    back: { eye: [17.5, 66, 104], target: [17.5, 60.5, 0], fov: 40 },
    threeQuarter: { eye: [64, 56, 100], target: [17.5, 57, 0], fov: 38 }
  };

  root.RZGuide('measure-outside-width', {
    title: 'Measuring the width for an outside mount: across the window trim from one outer edge to the other the tape reads 41 1/2 inches (105.4 cm); adding 2 inches (5 cm) on each side gives a blind 45 1/2 inches (115.4 cm) wide, which goes on the trim around the window.',
    setting: 'window', mount: 'outside',
    values: { trim: { in: 41.5, cm: 105.4 }, extra: { in: 2, cm: 5 }, total: { in: 45.5, cm: 115.4 } }
  })
    .step(function (b) {
      b.hold(300).look(SHOT.trimTop)
        .measure({ name: 'trim', from: [EDGE_R, TAPE_Y, W.front], to: [EDGE_L, TAPE_Y, W.front], read: 'trim', bubbleAt: [240, 292] });
    })
    .step(function (b) {
      b.look(SHOT.back)
        .addEachSide({ line: 'trim', amount: 'extra' })
        .ghost()
        .total({ from: [box.x0, TY, box.zf], to: [box.x1, TY, box.zf], value: 'total', clears: ['trim'] });
    })
    .step(function (b) { b.look(SHOT.threeQuarter).blind({ roll: 'down-up' }); })
    .register();
})(typeof window !== 'undefined' ? window : globalThis);
