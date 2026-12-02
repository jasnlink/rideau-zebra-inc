/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  Patio door, inside mount: is there room at the top? Three steps, as the window's: measured under the top of the
  frame, from the door's frame to the front edge; the same card, standard then premium; then the blind inside
  the frame, in front of the door, down to just above the floor and back up.
*/
(function (root) {
  'use strict';
  var D = root.RZPatio.D;
  var TX = 50, TOP = D.h - 0.02, back = D.back + 0.03, LX = TX - 2.6; // measured over the fixed panel
  var SHOT = {
    room: { eye: [35, 50, 215], target: [35, 44, 0], fov: 38 },
    up: { eye: [TX - 12, TOP - 7.5, 12.5], target: [TX, TOP - 0.6, -0.4], fov: 40 },
    finished: { eye: [-54, 47, 196], target: [D.w / 2 - 4, 44, 0], fov: 38 }
  };
  var zf = D.front - 0.15, inside = { x0: 0.25, x1: D.w - 0.25, top: TOP, zb: zf - 2.75, zf: zf, ch: 3.1, full: TOP - 3.1 - 1.6, layer: 2 };

  root.RZGuide('measure-patio-inside-depth', {
    title: 'Checking a sliding patio door frame is deep enough for an inside mount: under the top of the frame, from the door’s frame to the front edge, the tape reads 5 1/4 inches (13.3 cm); a standard blind needs 2 3/4 inches (7 cm) and a premium zebra blind 3 1/2 inches (9 cm), so both fit, and the blind hangs inside the frame in front of the door.',
    setting: 'patio', mount: 'inside', from: SHOT.room,
    values: { depth: { in: 5.25, cm: 13.3 }, min: { in: 2.75, cm: 7 }, premium: { in: 3.5, cm: 9 } }
  })
    .step(function (b) {
      b.hold(300).look(SHOT.up).measure({
        name: 'depth', from: [TX, TOP, back], to: [TX, TOP, D.front], face: [0, -1, 0], read: 'depth', lip: 0.01,
        lineAt: { a: [LX, TOP - 0.012, back], b: [LX, TOP - 0.012, D.front] }, tick: [1, 0, 0], valueAt: [LX, TOP - 0.012, (back + D.front) / 2], off: [-34, 10]
      });
    })
    .step(function (b) { b.compare({ line: 'depth', depth: 'depth', standard: 'min', premium: 'premium' }); })
    .step(function (b) { b.look(SHOT.finished).blind({ box: inside, roll: 'down-up' }); })
    .register();
})(typeof window !== 'undefined' ? window : globalThis);
