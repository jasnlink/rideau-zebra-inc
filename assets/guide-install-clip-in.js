/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  Clipping the blind in (inside mount). Three steps, from the person's side: brackets are up, the blind is in
  their hands. Unhurried, on the shared pace of the guides.
    1 Lift it (8.6 s): from the room, one 3.5 s camera move up to below and in front of the top of the frame.
      The blind appears under the brackets, its front tipped slightly down, and is lifted slowly to them.
    2 Hook and click (10.1 s): a close-up of the left end, seen from beside the blind's end, shows what clips
      onto what. Each bracket has a fixed hook at the back and a spring clip at the front; the blind's top has
      a lip along its back and its front. The back lip slides onto the hook ("Hooked", held), then the front
      swings up, pushes the spring clip open and it snaps over the front lip ("Click", held). The close-up goes;
      all three brackets are clicked.
    3 Check (8.8 s): the camera comes back out; the blind is pulled all the way down (3 s), rolls back up
      (2.5 s) and stops part way.
  Which edge goes in first depends on the real brackets (still to confirm): HOOK_FIRST = 'back' or 'front'
  swaps the hook and the clip and the order with them. Words in the drawing: copy (hooked, click).
*/
(function (root) {
  'use strict';
  var Z = root.RZ3D, M = root.RZModels, W = M.WIN, I = root.RZInstall;
  var VW = 480, VH = 400;
  // Which edge goes in first depends on the real brackets (still to confirm). 'back': the fixed hook is at the
  // back and the spring clip at the front; 'front' swaps them, and the order of the close-up with them.
  var HOOK_FIRST = 'back';
  var TILT = 16; // degrees the blind is tipped while it goes up

  // Steps: 1 lift (8.6 s), 2 hook and click (10.1 s), 3 check (8.8 s).
  var S2 = 8600, S3 = S2 + 10100, END = S3 + 8800;
  var DURATIONS = [S2, S3 - S2, END - S3];
  // Step 2 beats
  var IN_ON = S2, SLIDE = S2 + 700, SLID = S2 + 1900, SET = S2 + 2200; // close-up in; the lip slides onto the hook
  var SWING = SET + 2600, CLICK = SWING + 1500;                       // hold "Hooked", then swing until it clicks
  var IN_OFF = CLICK + 2600;                                          // hold "Click", then the close-up goes

  var top = W.y1 - 0.02;
  var zf = W.front - 0.15, zb = zf - 2.75, zc = (zf + zb) / 2;
  var XS = [1.75, W.w / 2, W.w - 1.75];
  var ct = top - I.DROP;                 // the blind's top, clipped in
  var FULL = ct - 3.1 - W.y0 - 0.06;     // all the way down to the sill
  var G = I.geom(zb, zf);
  var BACK = HOOK_FIRST !== 'front';
  var sH = BACK ? -1 : 1, zH = BACK ? G.rb : G.rf;
  // The blind turns about where its lip rests on the hook's toe.
  var PIV_Y = ct + 0.22, PIV_Z = zH + sH * 0.2;

  var shots = [
    { t: 0, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    { t: 300, eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 },
    // one move, no stop: up and in, below and in front of the top of the frame
    { t: 3800, eye: [-11, 58, 22], target: [14, 72.5, -1], fov: 44 },
    { t: S3, eye: [-11, 58, 22], target: [14, 72.5, -1], fov: 44 },
    // back out to the finished window
    { t: S3 + 1800, eye: [62, 52, 92], target: [17.5, 53, 0], fov: 38 }
  ];

  // Where the blind is at t: lifted (dy), slid out from the hook (dz), tipped (deg), the spring clip's bend.
  function pose(t) {
    var lift = Z.lerp(-9, 0.08, Z.seg(t, 5100, 7600));            // up to just above the hook's toe
    var dy = lift - 0.08 * Z.seg(t, SLID, SET);                   // then rests on it
    var dz = -sH * 0.35 * (1 - Z.seg(t, SLIDE, SLID));            // the lip slides over the toe
    var k = Z.seg(t, SWING, CLICK);                               // swing the other side up
    var deg = -sH * TILT * (1 - k);
    var bump = t > SWING && t < CLICK ? Math.sin(Math.PI * Z.clamp(((t - SWING) / (CLICK - SWING) - 0.62) / 0.38, 0, 1)) : 0;
    var settle = t > CLICK && t < CLICK + 260 ? Math.sin((t - CLICK) / 260 * Math.PI) * 0.05 : 0;
    // what meets what: the hook and its lip while they hook, the clip and its lip as it clicks
    var hook = Z.fade(t, SLIDE, SLIDE + 400, SWING, SWING + 400), clip = Z.fade(t, SWING + 500, SWING + 900, IN_OFF, IN_OFF + 400);
    return { dy: dy + settle, dz: dz, deg: deg, bend: bump, hook: hook, clip: clip };
  }

  // The blind (with its end caps) at a pose, between x0 and x1, the fabric down by drop. The close-up also
  // draws the lips along its top (tinted as they meet the bracket); from below in the room they don't show.
  function blindAt(s, p, x0, x1, drop, op, only, tint) {
    var hi = tint ? (BACK ? { back: p.hook, front: p.clip } : { front: p.hook, back: p.clip }) : {};
    I.transformed(s, function (tmp) {
      M.blind(tmp, { x0: x0, x1: x1, top: ct, zf: zf, zb: zb, drop: drop, opacity: op, layer: 2 });
      if (tint) I.lips(tmp, x0 + 0.1, x1 - 0.1, ct, zb, zf, { opacity: op, hi: hi });
      I.endCaps(tmp, x0, x1, ct, zb, zf, { opacity: op, only: only });
    }, I.tiltX(p.deg, PIV_Y, PIV_Z, p.dy, p.dz));
  }

  // The close-up: one end of the blind at the left bracket, seen from beside the blind's end, in its own frame.
  var IW = 270, IH = 186, IX = 12, IY = 204;
  // level with the lips, beside the blind's end and a little in front: back on the left, front on the right
  // far enough back to see the whole end of the blind, the bracket over it and the frame above
  var cam2 = new Z.Camera([-12.5, ct + 0.35, zc + 1.4], [2, ct - 0.15, zc + 0.05], 23, IW, IH);
  function closeUp(t, p, copy, op) {
    var s2 = new Z.Scene();
    // the top of the window frame overhead, and the left bracket on it
    s2.face([[0, top, W.back], [9, top, W.back], [9, top, W.front], [0, top, W.front]], [0, -1, 0], { fill: '#ebe8e4', stroke: M.EDGE, sw: 0.6, layer: 0 });
    I.bracket(s2, XS[0], top, zb, zf, { hook: HOOK_FIRST, bend: p.bend, hi: { hook: p.hook, clip: p.clip } });
    blindAt(s2, p, 0.25, 24, 0, 1, 'left', true); // runs on out of view
    var inner = s2.render(cam2);
    var hooked = Z.fade(t, SET + 100, SET + 450, SWING, SWING + 300);
    var click = Z.fade(t, CLICK, CLICK + 350);
    // which side is which: the back (towards the window) and the front (towards the room)
    var tags = '<text x="' + (IX + 12) + '" y="' + (IY + 20) + '" font-family="' + Z.FONT + '" font-size="11" font-weight="600" letter-spacing=".08em" fill="#78716c">' + Z.esc((copy.back || 'Back').toUpperCase()) + '</text>' +
      '<text x="' + (IX + IW - 12) + '" y="' + (IY + 20) + '" text-anchor="end" font-family="' + Z.FONT + '" font-size="11" font-weight="600" letter-spacing=".08em" fill="#78716c">' + Z.esc((copy.front || 'Front').toUpperCase()) + '</text>';
    // "Hooked" under the hook's side, "Click" under the spring clip's side, along the bottom of the close-up
    var left = IX + 62, right = IX + IW - 62, ty = IY + IH - 20;
    if (hooked > 0) tags += Z.tag(BACK ? left : right, ty, copy.hooked || 'Hooked', { opacity: hooked });
    if (click > 0) tags += Z.tag(BACK ? right : left, ty, copy.click || 'Click', { opacity: click });
    return '<g opacity="' + op.toFixed(2) + '">' +
      '<rect x="' + IX + '" y="' + IY + '" width="' + IW + '" height="' + IH + '" rx="10" fill="#fff" filter="url(#rz-lift)"/>' +
      '<svg x="' + IX + '" y="' + IY + '" width="' + IW + '" height="' + IH + '" viewBox="0 0 ' + IW + ' ' + IH + '">' + inner + '</svg>' +
      '<rect x="' + IX + '" y="' + IY + '" width="' + IW + '" height="' + IH + '" rx="10" fill="none" stroke="#a8a29e" stroke-width="1"/>' +
      tags + '</g>';
  }

  function frame(t, copy) {
    copy = copy || {};
    var cam = Z.cameraAt(shots, t, VW, VH);
    var s = new Z.Scene();
    M.room(s);
    M.windowFrame(s);

    var p = pose(t);
    // the close-up shows the left bracket's clip; the others snap in with it
    XS.forEach(function (x) { I.bracket(s, x, top, zb, zf, { hook: HOOK_FIRST, bend: p.bend }); });

    // ---- the blind: lifted tipped, its lip hooked, swung level until it clicks; then pulled down to check ----
    var op = Z.fade(t, 4300, 5100);
    var drop = FULL * Z.seg(t, S3 + 1800, S3 + 4800) - FULL * 0.55 * Z.seg(t, S3 + 5300, S3 + 7800);
    blindAt(s, p, 0.25, W.w - 0.25, drop, op);

    var out = s.render(cam);

    // ---- the close-up, joined to the left bracket ----
    var marks = '';
    var inOp = Z.fade(t, IN_ON, IN_ON + 500, IN_OFF, IN_OFF + 400);
    if (inOp > 0) {
      var at = cam.project([XS[0], ct, zc]);
      if (at) marks += '<g opacity="' + inOp.toFixed(2) + '"><line x1="' + at[0].toFixed(1) + '" y1="' + at[1].toFixed(1) + '" x2="' + (IX + IW * 0.55) + '" y2="' + IY + '" stroke="#1c1917" stroke-width="1"/>' +
        '<circle cx="' + at[0].toFixed(1) + '" cy="' + at[1].toFixed(1) + '" r="2.6" fill="#1c1917"/></g>';
      marks += closeUp(t, p, copy, inOp);
    }
    return out + marks;
  }

  root.RZScenes['install-clip-in'] = {
    viewBox: '0 0 ' + VW + ' ' + VH,
    durations: DURATIONS,
    title: 'Clipping the blind onto the brackets at the top of the window frame: lift it with the front tipped slightly down, slide the lip along the back of its top onto the hooks at the back of the brackets, push the front up until the spring clips snap over the front lip, then pull the blind down and let it roll back up to check it.',
    frame: frame
  };
})(typeof window !== 'undefined' ? window : globalThis);
