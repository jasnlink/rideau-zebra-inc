/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  Inside mount: is the frame deep enough? Three steps, from the person's side: a tape and a window, no blind yet.
    1 Measure the depth: from the room, up under the top of the frame; the tape from the window to the front edge;
      the close-up holds the reading; its line stays along the top of the frame.
    2 Compare with standard and premium: the camera holds; the line moves off the frame into a card and becomes
      its top row; then a row for a standard blind, then one for a premium zebra, each with whether it fits. One
      thing at a time; which blinds are which is in the step's words, not the picture.
    3 Order an inside mount: back out to the window; the blind comes down inside the frame and rolls back up.
*/
(function (root) {
  'use strict';
  var W = root.RZModels.WIN;
  var TAPE_X = 21, top = W.y1 - 0.02, back = W.back + 0.03, LX = TAPE_X - 2.6; // the line beside the tape
  var SHOT = {
    up: { eye: [9, 70.5, 12.5], target: [21, 77.4, -0.4], fov: 40 },
    finished: { eye: [62, 52, 92], target: [17.5, 53, 0], fov: 38 }
  };
  var zf = W.front - 0.15, inside = { x0: 0.25, x1: W.w - 0.25, top: top, zb: zf - 2.75, zf: zf, ch: 3.1, full: top - 3.1 - W.y0 - 1.2, layer: 2 };

  root.RZGuide('measure-inside-depth', {
    title: 'Checking the window frame is deep enough for an inside mount: under the top of the frame, from the window to the front edge, the tape reads 3 3/4 inches (9.5 cm); a standard blind needs 2 3/4 inches (7 cm) and a premium zebra blind 3 1/2 inches (9 cm), so both fit, and the blind hangs inside the frame.',
    setting: 'window', mount: 'inside',
    values: { depth: { in: 3.75, cm: 9.5 }, min: { in: 2.75, cm: 7 }, premium: { in: 3.5, cm: 9 } }
  })
    .step(function (b) {
      b.hold(300).look(SHOT.up).measure({
        name: 'depth', from: [TAPE_X, top, back], to: [TAPE_X, top, W.front], face: [0, -1, 0], read: 'depth', lip: 0.01,
        lineAt: { a: [LX, top - 0.012, back], b: [LX, top - 0.012, W.front] }, tick: [1, 0, 0], valueAt: [LX - 2.2, top - 0.012, (back + W.front) / 2], off: [0, 16], bubbleAt: [150, 290]
      });
    })
    .step(function (b) { b.compare({ line: 'depth', depth: 'depth', standard: 'min', premium: 'premium' }); })
    .step(function (b) { b.look(SHOT.finished).blind({ box: inside, roll: 'down-up' }); })
    .register();
})(typeof window !== 'undefined' ? window : globalThis);
