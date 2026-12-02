/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  Clipping the blind in (outside mount): the brackets are on the trim, their tops level with the top of the trim;
  the blind is in their hands. The same clip-in parts as the inside mount, made as shallow as the outside blind.
    1 Lift it: from the room, one camera move up to below and in front of the brackets; the blind appears under
      them, its front tipped slightly down, and is lifted to them.
    2 Hook and click: a close-up of the left end shows what clips onto what: the back lip onto the hooks
      ("Hooked"), then the front swings up and the spring clip snaps over the front lip ("Click").
    3 Check: the camera comes back out; the blind is pulled all the way down to the sill and rolls back up part way.
*/
(function (root) {
  'use strict';
  var SHOT = {
    under: { eye: [-14, 64, 34], target: [14, 77, 1], fov: 44 },
    finished: { eye: [62, 54, 100], target: [17.5, 56, 0], fov: 38 }
  };
  root.RZGuide('install-clip-in-outside', {
    title: 'Clipping the blind onto the brackets on the window trim: lift it with the front tipped slightly down, slide the lip along the back of its top onto the hooks at the back of the brackets, push the front up until the spring clips snap over the front lip, then pull the blind down and let it roll back up to check it.',
    setting: 'window', mount: 'outside', values: {}
  })
    .step(function (b) { b.bracketsUp().hold(300).look(SHOT.under).lift(); })
    .step(function (b) { b.clipIn(); })
    .step(function (b) { b.look(SHOT.finished).blind({ roll: 'down-up' }); })
    .register();
})(typeof window !== 'undefined' ? window : globalThis);
