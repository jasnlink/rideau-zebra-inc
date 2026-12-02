/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  Patio door, outside mount: the width. As the window's, on the door's casing.
    1 Measure across the casing: up to the top right corner of the casing; the tape is hooked on its right edge and
      pulled to the left one, the camera going with it; then back to see the whole line.
    2 Add 2 in (5 cm) each side: further back; the extra at each end; the outline of the blind, on the casing, down
      to the floor; then the total's line, dark label.
    3 A blind that wide, on the casing: round to the finished door; it comes down to the floor and back up part way.
*/
(function (root) {
  'use strict';
  var D = root.RZPatio.D, P = root.RZParts, B = root.RZGuide.BEAT;
  var EDGE_L = -D.trim, EDGE_R = D.w + D.trim; // the casing's outer edges: 77 in apart
  var TAPE_Y = D.h + D.trim / 2;              // across the top of the casing, on its face
  var box = P.mountBox('outside', 'patio');
  var TY = box.top + 1.6;
  var SHOT = {
    room: { eye: [35, 50, 215], target: [35, 44, 0], fov: 38 },
    right: { eye: [EDGE_R - 9, 89, 30], target: [EDGE_R - 3, 82, 0], fov: 40 },
    left: { eye: [EDGE_L + 9, 89, 30], target: [EDGE_L + 3, 82, 0], fov: 40 },
    top: { eye: [35, 88, 122], target: [35, 79, 0], fov: 40 },
    all: { eye: [35, 48, 178], target: [35, 45, 0], fov: 40 },
    finished: { eye: [126, 50, 208], target: [38, 46, 0], fov: 38 }
  };

  root.RZGuide('measure-patio-outside-width', {
    title: 'Measuring the width of a sliding patio door for an outside mount: across the casing from one outer edge to the other the tape reads 77 inches (195.6 cm); adding 2 inches (5 cm) on each side gives a blind 81 inches (205.6 cm) wide, which goes on the casing above the door.',
    setting: 'patio', mount: 'outside', from: SHOT.room,
    values: { trim: { in: 77, cm: 195.6 }, extra: { in: 2, cm: 5 }, total: { in: 81, cm: 205.6 } }
  })
    .step(function (b) {
      b.hold(300).look(SHOT.right).together(
        function (x) { x.measure({ name: 'trim', from: [EDGE_R, TAPE_Y, D.front], to: [EDGE_L, TAPE_Y, D.front], read: 'trim' }); },
        // the camera goes with the tape to the left edge, holds while it is read, then backs off to see the line
        function (x) { x.hold(B.measure.tapeIn).look(SHOT.left).hold(B.measure.bubbleIn + B.measure.hold).look(SHOT.top); }
      );
    })
    .step(function (b) {
      b.look(SHOT.all)
        .addEachSide({ line: 'trim', amount: 'extra' })
        .ghost()
        .total({ from: [box.x0, TY, box.zf], to: [box.x1, TY, box.zf], value: 'total', clears: ['trim'] });
    })
    .step(function (b) { b.look(SHOT.finished).blind({ roll: 'down-up' }); })
    .register();
})(typeof window !== 'undefined' ? window : globalThis);
