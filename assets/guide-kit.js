/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  A very small 3D renderer for the measuring and installing guides.

  Why: a flat drawing can only zoom. Moving round the window (from the room to looking up into the top of the
  frame, then back out to see the blind) needs a real camera, so the shapes are kept in 3D (in inches) and drawn
  as SVG for each frame. The look stays the drawn one: flat faces, soft shading from one light, hairline edges.

  World: inches. x to the right along the wall, y up from the floor, z out of the wall toward the room.
  The wall is the plane z = 0.

  A scene script registers RZScenes[id] = { title, viewBox, frame(t, copy) -> SVG markup }. The player calls
  frame(t) on every tick; the build calls it once at the end time for the picture shown without script.
  Works in the browser and in Node (the build runs it with vm).
*/
(function (root) {
  'use strict';

  // ---------- vectors and timing ----------
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function lerp3(a, b, k) { return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  // Smooth start and stop, like a camera on a slider.
  function ease(k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  // Progress 0..1 of a move that runs from a to b (ms), eased.
  function seg(t, a, b) { return t <= a ? 0 : t >= b ? 1 : ease((t - a) / (b - a)); }
  // Fade in over a..b, out over c..d.
  function fade(t, a, b, c, d) {
    var v = t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a);
    if (c !== undefined && t > c) v = Math.min(v, t >= d ? 0 : 1 - (t - c) / (d - c));
    return v;
  }
  function round(v) { return Math.round(v * 10) / 10; }

  // ---------- colour ----------
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function shadeColor(c, k) {
    if (c.charAt(0) !== '#') return c;
    var h = hex(c);
    return 'rgb(' + h.map(function (v) { return Math.round(clamp(v * k, 0, 255)); }).join(',') + ')';
  }
  // Light from the upper left, in front of the wall (the room side).
  var LIGHT = norm([-0.35, 0.55, 0.75]);

  // ---------- camera ----------
  function Camera(eye, target, fov, w, h) {
    this.eye = eye; this.w = w; this.h = h;
    this.f = norm(sub(target, eye));
    this.r = norm(cross(this.f, [0, 1, 0]));
    this.u = cross(this.r, this.f);
    this.focal = (h / 2) / Math.tan(fov * Math.PI / 360);
  }
  Camera.prototype.toCam = function (p) { var d = sub(p, this.eye); return [dot(d, this.r), dot(d, this.u), dot(d, this.f)]; };
  Camera.prototype.toScreen = function (c) { return [this.w / 2 + this.focal * c[0] / c[2], this.h / 2 - this.focal * c[1] / c[2]]; };
  // Screen point of a world point, or null when it is behind the camera.
  Camera.prototype.project = function (p) { var c = this.toCam(p); return c[2] > NEAR ? this.toScreen(c) : null; };
  // Size on screen of one inch at a world point (for scaling marks).
  Camera.prototype.scaleAt = function (p) { var c = this.toCam(p); return this.focal / Math.max(c[2], NEAR); };

  // Camera along a list of shots { t, eye, target, fov }: held before the first and after the last,
  // eased between each pair, so two shots with the same pose make a hold.
  function cameraAt(shots, t, w, h) {
    var a = shots[0], b = shots[0], k = 0;
    if (t >= shots[shots.length - 1].t) { a = b = shots[shots.length - 1]; }
    else {
      for (var i = 0; i < shots.length - 1; i++) {
        if (t >= shots[i].t && t < shots[i + 1].t) { a = shots[i]; b = shots[i + 1]; k = ease((t - a.t) / (b.t - a.t)); break; }
      }
    }
    return new Camera(lerp3(a.eye, b.eye, k), lerp3(a.target, b.target, k), lerp(a.fov, b.fov, k), w, h);
  }

  var NEAR = 1;
  // Keep the part of a polygon (camera coordinates) in front of the near plane.
  function clipNear(pts) {
    var out = [];
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length];
      var ain = a[2] >= NEAR, bin = b[2] >= NEAR;
      if (ain) out.push(a);
      if (ain !== bin) {
        var k = (NEAR - a[2]) / (b[2] - a[2]);
        out.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k), NEAR]);
      }
    }
    return out;
  }

  // ---------- scene ----------
  // Items are drawn by layer, then far to near within a layer (or in the order given, with sort: false).
  function Scene() { this.items = []; }

  // A flat face. n: the outward normal (faces turned away are not drawn, and n sets the shading).
  // st: fill (#hex or url()), stroke, sw, opacity, layer, holes (rings cut out), sort, shade (false = flat).
  Scene.prototype.face = function (pts, n, st) {
    this.items.push({ kind: 'face', rings: [pts].concat((st && st.holes) || []), n: n, st: st || {}, i: this.items.length });
    return this;
  };
  // An axis-aligned box from a (min corner) to b (max corner). st.skip lists faces not to draw
  // ('front' +z, 'back' -z, 'top' +y, 'bottom' -y, 'left' -x, 'right' +x).
  Scene.prototype.box = function (a, b, st) {
    st = st || {};
    var x0 = a[0], y0 = a[1], z0 = a[2], x1 = b[0], y1 = b[1], z1 = b[2], skip = st.skip || [];
    var faces = {
      front: [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1]],
      back: [[[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1]],
      top: [[[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0]],
      bottom: [[[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0]],
      left: [[[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0]],
      right: [[[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0]]
    };
    for (var k in faces) if (skip.indexOf(k) < 0) this.face(faces[k][0], faces[k][1], st);
    return this;
  };
  // A prism: a 2D outline in the (z, y) plane, run along x from x0 to x1 (rounded cases, rails).
  // axis 'y' runs it along y instead, with the outline in the (x, z) plane.
  Scene.prototype.prism = function (profile, from, to, st, axis) {
    var self = this, n = profile.length, c0 = 0, c1 = 0;
    profile.forEach(function (p) { c0 += p[0]; c1 += p[1]; }); c0 /= n; c1 /= n;
    var P = axis === 'y'
      ? function (s, p) { return [p[0], s, p[1]]; }
      : function (s, p) { return [s, p[1], p[0]]; };
    var capN = axis === 'y' ? [0, 1, 0] : [1, 0, 0];
    this.face(profile.map(function (p) { return P(from, p); }), [-capN[0], -capN[1], -capN[2]], st);
    this.face(profile.map(function (p) { return P(to, p); }), capN, st);
    for (var i = 0; i < n; i++) {
      var a = profile[i], b = profile[(i + 1) % n];
      var m = [(a[0] + b[0]) / 2 - c0, (a[1] + b[1]) / 2 - c1];
      var e = [b[0] - a[0], b[1] - a[1]], q = [e[1], -e[0]];
      if (q[0] * m[0] + q[1] * m[1] < 0) q = [-q[0], -q[1]];
      var nn = axis === 'y' ? norm([q[0], 0, q[1]]) : norm([0, q[1], q[0]]);
      self.face([P(from, a), P(to, a), P(to, b), P(from, b)], nn, st);
    }
    return this;
  };
  // A rounded rectangle outline from (a0, b0) to (a1, b1), corner radius r, for prism().
  function roundRect(a0, b0, a1, b1, r, steps) {
    steps = steps || 3;
    var pts = [], corners = [[a1 - r, b1 - r, 0], [a0 + r, b1 - r, 90], [a0 + r, b0 + r, 180], [a1 - r, b0 + r, 270]];
    corners.forEach(function (c) {
      for (var i = 0; i <= steps; i++) {
        var ang = (c[2] + 90 * i / steps) * Math.PI / 180;
        pts.push([c[0] + r * Math.cos(ang), c[1] + r * Math.sin(ang)]);
      }
    });
    return pts;
  }

  // A line in space. st: stroke, sw, dash, opacity, layer, cap.
  Scene.prototype.line = function (a, b, st) {
    this.items.push({ kind: 'line', a: a, b: b, st: st || {}, i: this.items.length });
    return this;
  };

  Scene.prototype.render = function (cam) {
    var list = [];
    this.items.forEach(function (it) {
      var st = it.st;
      if (st.opacity !== undefined && st.opacity <= 0.001) return;
      if (it.kind === 'face') {
        if (it.n && dot(it.n, sub(cam.eye, it.rings[0][0])) <= 0) return; // turned away
        var cams = it.rings.map(function (r) { return r.map(function (p) { return cam.toCam(p); }); });
        var depth = 0; cams[0].forEach(function (c) { depth += c[2]; }); depth /= cams[0].length;
        list.push({ it: it, cams: cams, depth: depth });
      } else {
        var ca = cam.toCam(it.a), cb = cam.toCam(it.b);
        list.push({ it: it, ca: ca, cb: cb, depth: (ca[2] + cb[2]) / 2 });
      }
    });
    list.sort(function (p, q) {
      var lp = p.it.st.layer || 0, lq = q.it.st.layer || 0;
      if (lp !== lq) return lp - lq;
      if (p.it.st.sort === false || q.it.st.sort === false) return p.it.i - q.it.i;
      return q.depth - p.depth || p.it.i - q.it.i;
    });
    // Faces that share st.group (drawn one after another) fade together as one shape: st.groupOpacity.
    var out = [], openGroup = null;
    list.forEach(function (e) {
      var g = e.it.st.group || null;
      if (g !== openGroup) {
        if (openGroup) out.push('</g>');
        if (g) out.push('<g opacity="' + round((e.it.st.groupOpacity === undefined ? 1 : e.it.st.groupOpacity) * 100) / 100 + '">');
        openGroup = g;
      }
      var st = e.it.st, op = st.opacity !== undefined && st.opacity < 1 ? ' opacity="' + round(st.opacity * 100) / 100 + '"' : '';
      if (e.it.kind === 'face') {
        var d = '';
        e.cams.forEach(function (ring) {
          var c = clipNear(ring);
          if (c.length < 3) return;
          d += 'M' + c.map(function (p) { var s = cam.toScreen(p); return round(s[0]) + ' ' + round(s[1]); }).join('L') + 'Z';
        });
        if (!d) return;
        var fill = st.fill || '#ffffff';
        if (st.shade !== false && e.it.n) fill = shadeColor(fill, 0.82 + 0.2 * Math.max(0, dot(e.it.n, LIGHT)));
        out.push('<path d="' + d + '" fill="' + fill + '"' + (e.cams.length > 1 ? ' fill-rule="evenodd"' : '') +
          (st.stroke ? ' stroke="' + st.stroke + '" stroke-width="' + (st.sw || 0.6) + '" stroke-linejoin="round"' : '') +
          (st.filter ? ' filter="' + st.filter + '"' : '') + op + '/>');
      } else {
        var a = e.ca, b = e.cb;
        if (a[2] < NEAR && b[2] < NEAR) return;
        if (a[2] < NEAR || b[2] < NEAR) {
          var k = (NEAR - a[2]) / (b[2] - a[2]), m = [lerp(a[0], b[0], k), lerp(a[1], b[1], k), NEAR];
          if (a[2] < NEAR) a = m; else b = m;
        }
        var sa = cam.toScreen(a), sb = cam.toScreen(b);
        out.push('<line x1="' + round(sa[0]) + '" y1="' + round(sa[1]) + '" x2="' + round(sb[0]) + '" y2="' + round(sb[1]) +
          '" stroke="' + (st.stroke || '#1c1917') + '" stroke-width="' + (st.sw || 1) + '"' +
          (st.cap ? ' stroke-linecap="' + st.cap + '"' : '') + (st.dash ? ' stroke-dasharray="' + st.dash + '"' : '') + op + '/>');
      }
    });
    if (openGroup) out.push('</g>');
    return out.join('');
  };

  // ---------- 2D marks drawn over the scene (constant size on screen) ----------
  var FONT = "Archivo, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  // Rough width of a reading at 14px: fractions are narrower than digits.
  function textWidth(s, size) {
    var w = 0;
    for (var i = 0; i < s.length; i++) { var c = s.charAt(i); w += /[0-9]/.test(c) ? 0.58 : c === ' ' ? 0.28 : /[⅛¼⅜½⅝¾⅞]/.test(c) ? 0.62 : /[″"]/.test(c) ? 0.3 : 0.62; }
    return w * size;
  }
  // A reading in a small white label (dark: black label, like the site's buttons).
  function label(x, y, text, o) {
    o = o || {};
    var size = o.size || 14, w = Math.round(textWidth(text, size) + 18), h = size + 10;
    var fill = o.dark ? '#1c1917' : '#ffffff', ink = o.dark ? '#ffffff' : '#1c1917';
    return '<g' + (o.opacity !== undefined && o.opacity < 1 ? ' opacity="' + round(o.opacity * 100) / 100 + '"' : '') + '>' +
      '<rect x="' + round(x - w / 2) + '" y="' + round(y - h / 2) + '" width="' + w + '" height="' + h + '" rx="4" fill="' + fill + '"' +
      (o.dark ? '' : ' stroke="#d6d3d1" stroke-width=".75"') + ' filter="url(#rz-lift)"/>' +
      '<text x="' + round(x) + '" y="' + round(y + size * 0.36) + '" text-anchor="middle" font-family="' + FONT + '" font-size="' + size + '" font-weight="500" fill="' + ink + '" style="font-variant-numeric:tabular-nums">' + esc(text) + '</text></g>';
  }
  // A small indigo tag with a tick, for the one thing to take away ("Fits", "Narrowest").
  function tag(x, y, text, o) {
    o = o || {};
    var size = 11, w = Math.round(text.length * size * 0.72 + 34), h = 22;
    return '<g' + (o.opacity !== undefined && o.opacity < 1 ? ' opacity="' + round(o.opacity * 100) / 100 + '"' : '') + '>' +
      '<rect x="' + round(x - w / 2) + '" y="' + round(y - h / 2) + '" width="' + w + '" height="' + h + '" rx="4" fill="#eef2ff" stroke="#c7d2fe" stroke-width=".75"/>' +
      '<path d="M' + round(x - w / 2 + 11) + ' ' + round(y + 0.2) + 'l2.8 2.8 5.4-6" fill="none" stroke="#4338ca" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<text x="' + round(x - w / 2 + 25) + '" y="' + round(y + 3.9) + '" font-family="' + FONT + '" font-size="' + size + '" font-weight="600" letter-spacing=".1em" fill="#4338ca">' + esc(text.toUpperCase()) + '</text></g>';
  }
  // A close-up of the tape, as the person sees it on their own: marks, numbers and where to read it.
  // Works in inches (marks every 1/8, numbers at each inch) and centimetres (marks every mm, numbers at each cm).
  // The close-up lies the way the tape lies on screen: o.dir is the screen direction the numbers grow in (give
  // it with dirOf), and the marks hang from the edge on the left of a tape running up, or the top of one running
  // across (o.flip puts them on the other edge). The numbers and the reading stay upright, as you would read them.
  // o: unit 'in' | 'cm', reading (in that unit), text (the reading as words), center (the value in the middle
  //    of the close-up; slide it to bring another mark into view), min and minText (the least a blind needs:
  //    the tape up to there is tinted, with a dashed line at it), minOp, min2, min2Text and min2Op (a second,
  //    larger need, such as a premium blind's: lighter tint from min to it, its own dashed line), from (the screen point where the tape
  //    is read: a hairline joins it to the close-up), dir, flip, opacity, id, w (length along the tape).
  function zoom(cx, cy, o) {
    var w = o.w || 216;
    var cm = o.unit === 'cm', sub = cm ? 10 : 8, px = cm ? 5.6 : 14; // px between the finest marks
    var center = o.center === undefined ? o.reading : o.center;
    var d = o.dir || [1, 0], dl = Math.sqrt(d[0] * d[0] + d[1] * d[1]) || 1;
    var ux = d[0] / dl, uy = d[1] / dl, vx = -uy, vy = ux;
    if (Math.abs(ux) >= Math.abs(uy) ? vy < 0 : vx < 0) { vx = -vx; vy = -vy; } // marks on the top, or the left
    if (o.flip) { vx = -vx; vy = -vy; }
    var P = function (lx, ly) { return [cx + ux * lx + vx * ly, cy + uy * lx + vy * ly]; };
    // how far an upright box reaches along the tape (U) and across it (V)
    var extU = function (bw, bh) { return Math.abs(ux) * bw + Math.abs(uy) * bh; };
    var extV = function (bw, bh) { return Math.abs(vx) * bw + Math.abs(vy) * bh; };
    var NUM = 14, CAP = 10, mw = textWidth(String(Math.ceil(center + w / (sub * px))), NUM);
    var bh = Math.max(34, Math.round(21 + extV(mw, CAP) + 4)); // the blade, wide enough for its numbers
    var top = 23;
    if (o.min !== undefined) top = Math.max(top, Math.round(extV(textWidth(o.minText || '', 12), 9) + 10));
    if (o.min2 !== undefined) top = Math.max(top, Math.round(extV(textWidth(o.min2Text || '', 12), 9) + 10));
    var h = top + bh + 17, x0 = -w / 2, y0 = -h / 2, by = y0 + top;
    var X = function (v) { return (v - center) * sub * px; };
    var id = 'rz-zoom-' + (o.id || 'a');
    var marks = '', nums = '';
    var span = (w / 2 + 20) / (sub * px);
    for (var k = Math.floor((center - span) * sub); k <= Math.ceil((center + span) * sub); k++) {
      var x = X(k / sub);
      var len = cm ? (k % 10 === 0 ? 19 : k % 5 === 0 ? 13 : 8) : (k % 8 === 0 ? 19 : k % 4 === 0 ? 14 : k % 2 === 0 ? 10 : 7);
      marks += '<line x1="' + round(x) + '" y1="' + by + '" x2="' + round(x) + '" y2="' + (by + len) + '" stroke="#292524" stroke-width="' + (k % sub === 0 ? 1.4 : 0.85) + '"/>';
      if (k % sub === 0) {
        var n = String(k / sub), tw = textWidth(n, NUM), eu = extU(tw, CAP), ev = extV(tw, CAP);
        var lx = x + 3 + eu / 2;
        if (Math.abs(lx) + eu / 2 > w / 2 - 3) continue; // only whole numbers inside the close-up
        var q = P(lx, by + 21 + ev / 2);
        nums += '<text x="' + round(q[0]) + '" y="' + round(q[1] + CAP / 2) + '" text-anchor="middle" font-family="' + FONT + '" font-size="' + NUM + '" font-weight="600" fill="#1c1917">' + n + '</text>';
      }
    }
    var minPart = '', minText = '';
    if (o.min !== undefined && (o.minOp || 0) > 0) {
      var xm = round(X(o.min)), mop = round(o.minOp * 100) / 100;
      minPart = '<g opacity="' + mop + '">' +
        '<rect x="' + x0 + '" y="' + by + '" width="' + Math.max(0, xm - x0) + '" height="' + bh + '" fill="#6366f1" opacity=".16"/>' +
        '<line x1="' + xm + '" y1="' + (y0 + 4) + '" x2="' + xm + '" y2="' + (by + bh) + '" stroke="#4f46e5" stroke-width="1.5" stroke-dasharray="3 2.5"/>' +
        '</g>';
      var mtw = textWidth(o.minText || '', 12), mq = P(xm - 5 - extU(mtw, 9) / 2, y0 + 4 + extV(mtw, 9) / 2);
      minText = '<text opacity="' + mop + '" x="' + round(mq[0]) + '" y="' + round(mq[1] + 4.5) + '" text-anchor="middle" font-family="' + FONT + '" font-size="12" font-weight="600" fill="#4338ca">' + esc(o.minText || '') + '</text>';
    }
    if (o.min2 !== undefined && o.min !== undefined && (o.min2Op || 0) > 0) {
      var xa = round(X(o.min)), xb = round(X(o.min2)), mop2 = round(o.min2Op * 100) / 100;
      minPart += '<g opacity="' + mop2 + '">' +
        '<rect x="' + xa + '" y="' + by + '" width="' + Math.max(0, xb - xa) + '" height="' + bh + '" fill="#6366f1" opacity=".08"/>' +
        '<line x1="' + xb + '" y1="' + (y0 + 4) + '" x2="' + xb + '" y2="' + (by + bh) + '" stroke="#4f46e5" stroke-width="1.5" stroke-dasharray="3 2.5"/>' +
        '</g>';
      var m2w = textWidth(o.min2Text || '', 12), m2q = P(xb - 5 - extU(m2w, 9) / 2, y0 + 4 + extV(m2w, 9) / 2);
      minText += '<text opacity="' + mop2 + '" x="' + round(m2q[0]) + '" y="' + round(m2q[1] + 4.5) + '" text-anchor="middle" font-family="' + FONT + '" font-size="12" font-weight="600" fill="#4338ca">' + esc(o.min2Text || '') + '</text>';
    }
    var xr = round(X(o.reading));
    // the hairline from where the tape is read to the nearest point of the close-up
    var lead = '';
    if (o.from) {
      var fx = o.from[0] - cx, fy = o.from[1] - cy;
      var cu = clamp(fx * ux + fy * uy, x0 + 6, x0 + w - 6), cv = clamp(fx * vx + fy * vy, y0 + 6, y0 + h - 6);
      var e = P(cu, cv);
      lead = '<line x1="' + round(o.from[0]) + '" y1="' + round(o.from[1]) + '" x2="' + round(e[0]) + '" y2="' + round(e[1]) + '" stroke="#1c1917" stroke-width="1"/>' +
        '<circle cx="' + round(o.from[0]) + '" cy="' + round(o.from[1]) + '" r="2.6" fill="#1c1917"/>';
    }
    // the reading, upright, just past the far edge of the close-up at the reading line
    var lw = textWidth(o.text, 14) + 18, lh = 24, lp = P(xr, y0 + h + extV(lw, lh) / 2 - 8);
    var M = 'matrix(' + [ux, uy, vx, vy, cx, cy].map(function (v) { return Math.round(v * 1e4) / 1e4; }).join(' ') + ')';
    return '<g' + (o.opacity !== undefined && o.opacity < 1 ? ' opacity="' + round(o.opacity * 100) / 100 + '"' : '') + '>' + lead +
      '<g transform="' + M + '">' +
      '<clipPath id="' + id + '"><rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" rx="10"/></clipPath>' +
      '<rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" rx="10" fill="#fff" filter="url(#rz-lift)"/>' +
      '<g clip-path="url(#' + id + ')">' +
      '<rect x="' + x0 + '" y="' + by + '" width="' + w + '" height="' + bh + '" fill="#f5f2ec"/>' +
      '<line x1="' + x0 + '" y1="' + by + '" x2="' + (x0 + w) + '" y2="' + by + '" stroke="#d6d3d1" stroke-width=".8"/>' +
      '<line x1="' + x0 + '" y1="' + (by + bh) + '" x2="' + (x0 + w) + '" y2="' + (by + bh) + '" stroke="#d6d3d1" stroke-width=".8"/>' +
      marks + minPart +
      '<line x1="' + xr + '" y1="' + (y0 + 4) + '" x2="' + xr + '" y2="' + (y0 + h) + '" stroke="#1c1917" stroke-width="1.8"/>' +
      '</g>' +
      '<rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" rx="10" fill="none" stroke="#a8a29e" stroke-width="1"/>' +
      '</g>' + nums + minText +
      label(lp[0], lp[1], o.text, { dark: true }) +
      '</g>';
  }
  // The screen direction from world point a to world point b (the way a tape's numbers grow), for zoom's dir.
  function dirOf(cam, a, b) {
    var p = cam.project(a), q = cam.project(b);
    return p && q ? [q[0] - p[0], q[1] - p[1]] : [1, 0];
  }

  // Shared defs, put on the page once (not in each drawing, so the ids stay unique): the soft shadow
  // under labels, and a blur for light on the floor.
  var DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<filter id="rz-lift" x="-20%" y="-40%" width="140%" height="200%"><feDropShadow dx="0" dy="1" stdDeviation="1.4" flood-color="#1c1917" flood-opacity=".16"/></filter>' +
    '<filter id="rz-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10"/></filter>' +
    '</defs></svg>';

  root.RZ3D = {
    sub: sub, dot: dot, norm: norm, lerp: lerp, lerp3: lerp3, clamp: clamp, ease: ease, seg: seg, fade: fade,
    Scene: Scene, Camera: Camera, cameraAt: cameraAt, roundRect: roundRect, label: label, tag: tag, zoom: zoom, dirOf: dirOf, DEFS: DEFS, FONT: FONT, esc: esc
  };
  root.RZScenes = root.RZScenes || {};
})(typeof window !== 'undefined' ? window : globalThis);

/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  The things in every guide, built in inches for scene3d.js: the room, a window with its trim and sill,
  the zebra blind, the tape. One window everywhere, so the guides feel like one room.

  Layers (drawn in this order; far to near inside each):
    0   floor and ceiling          1   inside the opening: window, sides, top of the frame
    0.5 floor boards, light        2   an inside-mount blind (sits inside the opening)
    3   the wall (with the opening cut out), baseboard
    4   trim, sill, apron          5   tape, outside-mount blind, anything in front of the wall
*/
(function (root) {
  'use strict';
  var Z = root.RZ3D;

  // The window. Opening 35 wide by 48 high, its bottom 30 in off the floor, 3 3/8 deep from the
  // front of the trim to the window.
  var WIN = { w: 35, h: 48, y0: 30, y1: 78, front: 0.75, back: -2.625, trim: 3.25 };

  var EDGE = '#b5afa9';

  function room(s) {
    var X0 = -110, X1 = 145, ZR = 230;
    s.face([[X0, 0, ZR], [X1, 0, ZR], [X1, 0, 0], [X0, 0, 0]], [0, 1, 0], { fill: '#e6dccd', shade: false, layer: 0 });
    s.face([[X0, 100, 0], [X1, 100, 0], [X1, 100, ZR], [X0, 100, ZR]], [0, -1, 0], { fill: '#efedea', shade: false, layer: 0 });
    for (var x = X0 + 4; x < X1; x += 6.5) s.line([x, 0.01, 0], [x, 0.01, ZR], { stroke: '#d4c7b3', sw: 0.7, layer: 0.5, sort: false });
    // sun through the window on the floor
    s.face([[3, 0.02, 8], [37, 0.02, 8], [48, 0.02, 58], [-6, 0.02, 58]], [0, 1, 0], { fill: '#ffffff', opacity: 0.45, shade: false, layer: 0.5, sort: false, filter: 'url(#rz-blur)' });
    // the wall, with the opening cut out
    s.face([[X0, 0, 0], [X1, 0, 0], [X1, 100, 0], [X0, 100, 0]], [0, 0, 1], {
      fill: '#f8f7f5', shade: false, layer: 3,
      holes: [[[0, WIN.y0, 0], [0, WIN.y1, 0], [WIN.w, WIN.y1, 0], [WIN.w, WIN.y0, 0]]]
    });
    // where the wall meets the ceiling, and the baseboard
    s.line([X0, 99.9, 0.05], [X1, 99.9, 0.05], { stroke: '#d6d3d1', sw: 0.8, layer: 3.5 });
    s.box([X0, 0, 0], [X1, 4.5, 0.55], { fill: '#ffffff', stroke: '#d6d3d1', sw: 0.5, layer: 3.5, skip: ['back', 'bottom', 'left', 'right'] });
  }

  // The window and everything that frames it. Inside-mount guides look into the opening, so its
  // sides and top are real faces: the tape and the blind sit against them.
  // o.sill false: a window with no sill (and no apron): the opening has a plain flat bottom, and the trim
  // runs round all four sides, its bottom piece like the top one.
  function windowFrame(s, o) {
    o = o || {};
    var noSill = o.sill === false;
    var w = WIN.w, y0 = WIN.y0, y1 = WIN.y1, f = WIN.front, b = WIN.back, t = WIN.trim, i = 1.75, g = b - 0.375;
    var inner = { stroke: EDGE, sw: 0.6, layer: 1 };
    // the window: glass, the returns of its frame, its frame
    s.face([[i, y0 + i, g], [w - i, y0 + i, g], [w - i, y1 - i, g], [i, y1 - i, g]], [0, 0, 1], { fill: '#e1e7ec', shade: false, stroke: EDGE, sw: 0.5, layer: 1 });
    s.face([[9, y0 + i, g + 0.01], [15, y0 + i, g + 0.01], [27, y1 - i, g + 0.01], [21, y1 - i, g + 0.01]], [0, 0, 1], { fill: '#ffffff', opacity: 0.42, shade: false, layer: 1, sort: false });
    s.face([[17.5, y0 + i, g + 0.01], [19, y0 + i, g + 0.01], [31, y1 - i, g + 0.01], [29.5, y1 - i, g + 0.01]], [0, 0, 1], { fill: '#ffffff', opacity: 0.32, shade: false, layer: 1, sort: false });
    s.face([[i, y1 - i, b], [w - i, y1 - i, b], [w - i, y1 - i, g], [i, y1 - i, g]], [0, -1, 0], { fill: '#f4f3f1', stroke: EDGE, sw: 0.4, layer: 1 });
    s.face([[i, y0 + i, g], [w - i, y0 + i, g], [w - i, y0 + i, b], [i, y0 + i, b]], [0, 1, 0], { fill: '#f4f3f1', stroke: EDGE, sw: 0.4, layer: 1 });
    s.face([[i, y0 + i, g], [i, y0 + i, b], [i, y1 - i, b], [i, y1 - i, g]], [1, 0, 0], { fill: '#f4f3f1', stroke: EDGE, sw: 0.4, layer: 1 });
    s.face([[w - i, y0 + i, b], [w - i, y0 + i, g], [w - i, y1 - i, g], [w - i, y1 - i, b]], [-1, 0, 0], { fill: '#f4f3f1', stroke: EDGE, sw: 0.4, layer: 1 });
    s.face([[0, y0, b], [w, y0, b], [w, y1, b], [0, y1, b]], [0, 0, 1], {
      fill: '#fbfbfa', stroke: EDGE, sw: 0.6, layer: 1,
      holes: [[[i, y0 + i, b], [i, y1 - i, b], [w - i, y1 - i, b], [w - i, y0 + i, b]]]
    });
    // the top of the frame and the sides, from the front of the trim back to the window
    s.face([[0, y1, f], [w, y1, f], [w, y1, b], [0, y1, b]], [0, -1, 0], { fill: '#ebe8e4', stroke: EDGE, sw: 0.6, layer: 1 });
    s.face([[0, y0, b], [0, y0, f], [0, y1, f], [0, y1, b]], [1, 0, 0], { fill: '#f1efec', stroke: EDGE, sw: 0.6, layer: 1 });
    s.face([[w, y0, f], [w, y0, b], [w, y1, b], [w, y1, f]], [-1, 0, 0], { fill: '#f1efec', stroke: EDGE, sw: 0.6, layer: 1 });

    // trim round the opening
    var trim = { fill: '#ffffff', stroke: EDGE, sw: 0.6, layer: 4 };
    var tb = noSill ? y0 - t : y0; // where the trim stops at the bottom
    s.face([[-t, tb, f], [w + t, tb, f], [w + t, y1 + t, f], [-t, y1 + t, f]], [0, 0, 1], {
      fill: '#ffffff', stroke: EDGE, sw: 0.6, layer: 4,
      holes: [[[0, y0, f], [0, y1, f], [w, y1, f], [w, y0, f]]]
    });
    s.face([[-t, tb, 0], [-t, tb, f], [-t, y1 + t, f], [-t, y1 + t, 0]], [-1, 0, 0], trim);
    s.face([[w + t, tb, f], [w + t, tb, 0], [w + t, y1 + t, 0], [w + t, y1 + t, f]], [1, 0, 0], trim);
    s.face([[-t, y1 + t, f], [w + t, y1 + t, f], [w + t, y1 + t, 0], [-t, y1 + t, 0]], [0, 1, 0], trim);
    if (noSill) {
      // the flat bottom of the opening, from the front of the trim back to the window, and the underside
      // of the bottom piece of trim
      s.face([[0, y0, b], [w, y0, b], [w, y0, f], [0, y0, f]], [0, 1, 0], { fill: '#f6f4f1', stroke: EDGE, sw: 0.6, layer: 1 });
      s.face([[-t, tb, 0], [w + t, tb, 0], [w + t, tb, f], [-t, tb, f]], [0, -1, 0], trim);
      return;
    }
    // the sill: runs back into the opening, sticks out in front of the trim
    var sx = t + 1.5, sz = 2;
    s.face([[-sx, y0, sz], [w + sx, y0, sz], [w + sx, y0, 0], [w, y0, 0], [w, y0, b], [0, y0, b], [0, y0, 0], [-sx, y0, 0]], [0, 1, 0], { fill: '#fdfdfc', stroke: EDGE, sw: 0.6, layer: 4 });
    s.box([-sx, y0 - 1, 0], [w + sx, y0, sz], { fill: '#ffffff', stroke: EDGE, sw: 0.6, layer: 4, skip: ['top', 'back'] });
    s.box([-t, y0 - 4.5, 0], [w + t, y0 - 1, 0.6], { fill: '#ffffff', stroke: EDGE, sw: 0.6, layer: 4, skip: ['top', 'back'] });
  }

  // A zebra blind: cassette at the top, fabric of opaque and sheer bands, a slim bottom rail.
  // o: x0, x1, top (y of the cassette's top), zf/zb (front and back of the cassette), drop (fabric
  // showing below the cassette), layer, opacity, ghost (an outline of the space it needs, not the blind).
  function blind(s, o) {
    var op = o.opacity === undefined ? 1 : o.opacity;
    if (op <= 0.001) return;
    var ch = 3.1, cy = o.top - ch, layer = o.layer || 2;
    if (o.ghost) {
      s.prism(Z.roundRect(o.zb, cy, o.zf, o.top, 0.9), o.x0, o.x1, { fill: '#c7d2fe', group: 'ghost', groupOpacity: op * 0.45, layer: layer + 0.2, sort: false });
      return;
    }
    var fz = o.zf - 0.7, drop = Math.max(0, o.drop || 0), yb = cy - drop;
    // fabric: bands are fixed to the fabric, so they travel with it as it unrolls
    if (drop > 0.05) {
      // from the rail up: an opaque band, then a sheer one, repeating; cut off at the cassette
      var P = 4.6, OPQ = 2.8, base = yb + 1.1, a0 = o.x0 + 0.35, a1 = o.x1 - 0.35;
      var band = function (lo, hi, st) {
        hi = Math.min(hi, cy);
        if (hi - lo > 0.01) s.face([[a0, lo, fz], [a1, lo, fz], [a1, hi, fz], [a0, hi, fz]], [0, 0, 1], st);
      };
      for (var lo = base; lo < cy; lo += P) {
        band(lo, lo + OPQ, { fill: '#e9e2d7', opacity: op * 0.96, layer: layer, sort: false });
        band(lo + OPQ, lo + P, { fill: '#ffffff', opacity: op * 0.4, shade: false, layer: layer, sort: false });
      }
    }
    // bottom rail
    s.prism(Z.roundRect(fz - 0.45, yb, fz + 0.45, yb + 1.1, 0.4), o.x0 + 0.25, o.x1 - 0.25, { fill: '#ebe8e3', stroke: EDGE, sw: 0.45, opacity: op, layer: layer, sort: false });
    // cassette: rounded front, flat back
    s.prism([[o.zb, cy], [o.zf - 1.0, cy], [o.zf - 0.35, cy + 0.25], [o.zf, cy + 0.9], [o.zf, o.top - 0.6], [o.zf - 0.35, o.top - 0.15], [o.zf - 0.9, o.top], [o.zb, o.top]],
      o.x0, o.x1, { fill: '#f6f5f2', stroke: EDGE, sw: 0.55, opacity: op, layer: layer, sort: false });
  }

  // A tape case: a plain rounded body in matte graphite. Along x (its width), outline in (z, y).
  function tapeCase(s, x0, x1, z0, y0, z1, y1, o) {
    s.prism(Z.roundRect(z0, y0, z1, y1, 0.75, 4), x0, x1, { fill: '#3b3734', stroke: '#1c1917', sw: 0.4, opacity: o.opacity, layer: o.layer || 5, sort: false });
  }

  root.RZModels = { WIN: WIN, room: room, windowFrame: windowFrame, blind: blind, tapeCase: tapeCase, EDGE: EDGE };
})(typeof window !== 'undefined' ? window : globalThis);

// Shared pieces for some guides, moved here from the scene files (they were copied identically in each).

(function (root) {
  'use strict';
  // ---- Outside-mount pieces, shared by the outside width and height guides (identical in both files;
  //      whichever loads first defines them). Candidates for models3d.js. ----
  if (!root.RZOutside) root.RZOutside = (function () {
    var Z = root.RZ3D, M = root.RZModels, W = M.WIN;
    var X0 = -W.trim - 2.5, X1 = W.w + W.trim + 2.5;  // 2 1/2 in past the trim each side: 46 1/2 in
    var TOP = W.y1 + W.trim + 2.5;                    // the pencil line, 2 1/2 in above the trim
    var ZB = 0.85, ZF = 3.75;                         // cassette on the wall, just clear of the trim
    var CH = 3.1, FULL = TOP - CH - W.y0;            // fabric drop that brings the rail down to the sill
    var HOOK = '#5f5852';                            // the tape's hook: dark enough to read on white trim

    // The blind on the wall, in front of the wall and trim.
    function blind(s, drop, op) {
      M.blind(s, { x0: X0, x1: X1, top: TOP, zb: ZB, zf: ZF, drop: drop, opacity: op, layer: 5 });
    }
    // A see-through outline of the whole blind, down to the sill: shows what it will cover, then goes.
    function ghost(s, op) {
      if (op <= 0.001) return;
      var st = { fill: '#c7d2fe', group: 'rz-out-ghost', groupOpacity: op * 0.45, layer: 5.2, sort: false };
      var cy = TOP - CH, fz = ZF - 0.7;
      s.face([[X0 + 0.35, W.y0, fz], [X1 - 0.35, W.y0, fz], [X1 - 0.35, cy, fz], [X0 + 0.35, cy, fz]], [0, 0, 1], st);
      s.prism(Z.roundRect(ZB, cy, ZF, TOP, 0.9), X0, X1, st);
    }
    // A tape case seen face on (outline in x, y; thickness along z), matte graphite.
    function caseFront(s, x0, y0, x1, y1, z0, z1, op) {
      var st = { fill: '#3b3734', stroke: '#1c1917', sw: 0.4, opacity: op, layer: 6, sort: false };
      var p = Z.roundRect(x0, y0, x1, y1, 0.8, 4), n = p.length, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      for (var i = 0; i < n; i++) {
        var a = p[i], b = p[(i + 1) % n], q = [b[1] - a[1], -(b[0] - a[0])], m = [(a[0] + b[0]) / 2 - cx, (a[1] + b[1]) / 2 - cy];
        if (q[0] * m[0] + q[1] * m[1] < 0) q = [-q[0], -q[1]];
        s.face([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], Z.norm([q[0], q[1], 0]), st);
      }
      s.face(p.map(function (v) { return [v[0], v[1], z1]; }), [0, 0, 1], st);
    }
    // Marks on a blade, measured from the hook: every inch (longer each 6) or every 2 cm (longer each 10).
    // Short blades (under a foot) get finer marks: every 1/4 in (longer at the inch) or every 1/2 cm.
    function ticks(units, len) {
      if (len < 12) return units === 'cm' ? { step: 0.5 / 2.54, long: 2 } : { step: 0.25, long: 4 };
      return units === 'cm' ? { step: 2 / 2.54, long: 5 } : { step: 1, long: 6 };
    }
    // A blade lying flat toward the room, along x from the hook at xh back to xc (the case end); 1 in wide.
    function bladeX(s, xh, xc, y, z, op, units) {
      var st = { fill: '#f3efe8', stroke: '#c9c3ba', sw: 0.4, opacity: op, layer: 6, sort: false };
      var lo = Math.min(xh, xc), hi = Math.max(xh, xc), dir = xc < xh ? -1 : 1, tk = ticks(units, hi - lo);
      s.face([[lo, y - 0.5, z], [hi, y - 0.5, z], [hi, y + 0.5, z], [lo, y + 0.5, z]], [0, 0, 1], st);
      for (var k = 1; k * tk.step < hi - lo; k++) {
        var x = xh + dir * k * tk.step, len = k % tk.long === 0 ? 0.55 : 0.28;
        s.line([x, y + 0.5, z + 0.01], [x, y + 0.5 - len, z + 0.01], { stroke: '#57534e', sw: 0.6, opacity: op, layer: 6, sort: false });
      }
    }
    // The same along y, hook at yh.
    function bladeY(s, yh, yc, x, z, op, units) {
      var st = { fill: '#f3efe8', stroke: '#c9c3ba', sw: 0.4, opacity: op, layer: 6, sort: false };
      var lo = Math.min(yh, yc), hi = Math.max(yh, yc), dir = yc < yh ? -1 : 1, tk = ticks(units, hi - lo);
      s.face([[x - 0.5, lo, z], [x + 0.5, lo, z], [x + 0.5, hi, z], [x - 0.5, hi, z]], [0, 0, 1], st);
      for (var k = 1; k * tk.step < hi - lo; k++) {
        var y = yh + dir * k * tk.step, len = k % tk.long === 0 ? 0.55 : 0.28;
        s.line([x - 0.5, y, z + 0.01], [x - 0.5 + len, y, z + 0.01], { stroke: '#57534e', sw: 0.6, opacity: op, layer: 6, sort: false });
      }
    }
    // The summary of a measurement, in the scene where it was taken: an indigo line from a to b that draws
    // itself (k: 0..1), with short end ticks across it (tick: unit direction of the ticks, about 1 in long).
    function sum(s, a, b, o) {
      var op = o.op === undefined ? 1 : o.op, k = o.k === undefined ? 1 : o.k;
      if (op <= 0.001 || k <= 0.001) return;
      var st = { stroke: '#4f46e5', sw: 1.4, opacity: op, layer: o.layer || 6.5, sort: false, cap: 'round' };
      var d = o.tick, h = 0.5, e = Z.lerp3(a, b, k);
      var tickAt = function (p) { s.line([p[0] - d[0] * h, p[1] - d[1] * h, p[2] - d[2] * h], [p[0] + d[0] * h, p[1] + d[1] * h, p[2] + d[2] * h], st); };
      s.line(a, e, st);
      tickAt(a);
      if (k >= 0.999) tickAt(b);
    }
    // Its value, a label at a world point moved off by (dx, dy) on screen so it sits clear of the line.
    function value(cam, p, text, o) {
      var q = cam.project(p);
      if (!q || (o.op !== undefined && o.op <= 0.001)) return '';
      return Z.label(q[0] + (o.off ? o.off[0] : 0), q[1] + (o.off ? o.off[1] : 0), text, { dark: o.dark, opacity: o.op, size: o.size });
    }
    return { X0: X0, X1: X1, TOP: TOP, ZB: ZB, ZF: ZF, CH: CH, FULL: FULL, HOOK: HOOK, blind: blind, ghost: ghost, caseFront: caseFront, bladeX: bladeX, bladeY: bladeY, sum: sum, value: value };
  })();
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  'use strict';
  // ---- A curtain on a track, for the curtain guides. The track hangs on the wall above the window (ABOVE the trim)
  //      or on the ceiling, and reaches PAST the trim on each side, so the open curtain gathers beside the window and
  //      leaves the glass clear. Two sheer panels, pleated, meet in the middle when closed. The numbers are common
  //      practice, not the store's (the owner will adjust them): 4 in above, 8 in past, 1/2 in off the floor. ----
  if (!root.RZCurtain) root.RZCurtain = (function () {
    var Z = root.RZ3D, M = root.RZModels, W = M.WIN;
    var ABOVE = 4, PAST = 8, GAP = 0.5;
    var X0 = -W.trim - PAST, X1 = W.w + W.trim + PAST;  // 57 1/2 in of track: the trim's 41 1/2 plus 8 twice
    var TRACK_Y = W.y1 + W.trim + ABOVE;               // 85 1/4 in off the floor: 4 in above the trim
    var CEIL_Y = 99.4;                                 // a track on the ceiling, just under it
    var ZT = 6.2;                                      // the track's front, clear of the sill (which reaches 2 in out)
    var ZB = 3.7, ZF = 5.2;                            // the pleats' back and front
    var RAIL = '#e9e6e2', EDGE = M.EDGE;

    // The track: a slim rail with end caps, on two wall brackets (or two clips up to the ceiling).
    function track(s, o) {
      o = o || {};
      var op = o.op === undefined ? 1 : o.op;
      if (op <= 0.001) return;
      var y = o.y === undefined ? TRACK_Y : o.y;
      var st = { fill: RAIL, stroke: EDGE, sw: 0.4, opacity: op, layer: 5.3 };
      s.box([X0 - 0.4, y - 1, ZT - 1.2], [X1 + 0.4, y, ZT], st);
      [X0 - 0.4, X1 + 0.4].forEach(function (x) {
        s.box([x - 0.35, y - 1.15, ZT - 1.35], [x + 0.35, y + 0.15, ZT + 0.15], { fill: '#dedad5', stroke: EDGE, sw: 0.4, opacity: op, layer: 5.35 });
      });
      [X0 + 5, X1 - 5].forEach(function (x) {
        if (o.ceiling) s.box([x - 0.6, y, ZT - 1], [x + 0.6, 100, ZT - 0.2], { fill: '#dedad5', stroke: EDGE, sw: 0.4, opacity: op, layer: 5.25 });
        else s.box([x - 0.6, y - 0.8, 0], [x + 0.6, y - 0.2, ZT - 1.2], { fill: '#dedad5', stroke: EDGE, sw: 0.4, opacity: op, layer: 5.25 });
      });
    }

    // One panel of sheer: n pleats from xa to xb (folds alternate between ZB and ZF), from the rail at y down to
    // bottom. The heading and the hem are a little denser than the fabric.
    function panel(s, xa, xb, y, bottom, op, n) {
      var top = y - 1.1, step = (xb - xa) / n;
      // Every pleat face is drawn (no back-face culling: a pleat turned away still shows through a sheer); the folds
      // read from two tones, the side facing the light and the side in shadow, and a soft crease at each fold.
      var lit = { fill: '#fdfcfa', opacity: 0.72 * op, layer: 5.1, shade: false };
      var dim = { fill: '#ebe7e1', opacity: 0.72 * op, layer: 5.1, shade: false };
      var head = { fill: '#f7f5f1', opacity: 0.9 * op, layer: 5.15, shade: false };
      var crease = { stroke: '#dcd6ce', sw: 0.45, opacity: 0.8 * op, layer: 5.16 };
      for (var i = 0; i < n; i++) {
        var xa_ = xa + i * step, xb_ = xa_ + step, za = i % 2 ? ZF : ZB, zb = i % 2 ? ZB : ZF, st = i % 2 ? dim : lit;
        s.face([[xa_, bottom, za], [xb_, bottom, zb], [xb_, top, zb], [xa_, top, za]], null, st);
        s.face([[xa_, top - 2.2, za + 0.02], [xb_, top - 2.2, zb + 0.02], [xb_, top, zb + 0.02], [xa_, top, za + 0.02]], null, head);
        s.face([[xa_, bottom, za + 0.02], [xb_, bottom, zb + 0.02], [xb_, bottom + 1.6, zb + 0.02], [xa_, bottom + 1.6, za + 0.02]], null, head);
        s.line([xb_, bottom, zb + 0.03], [xb_, top, zb + 0.03], crease);
      }
      s.line([xa, bottom, ZB + 0.03], [xa, top, ZB + 0.03], crease);
    }

    // The curtain: two panels meeting in the middle (open 0) or gathered at the ends (open 1).
    function curtain(s, o) {
      o = o || {};
      var op = o.op === undefined ? 1 : o.op;
      if (op <= 0.001) return;
      var y = o.y === undefined ? TRACK_Y : o.y, bottom = o.bottom === undefined ? GAP : o.bottom;
      var half = (X1 - X0) / 2, stack = half * 0.15, k = o.open || 0;
      var wp = Z.lerp(half, stack, k);
      panel(s, X0, X0 + wp, y, bottom, op, 10);
      panel(s, X1 - wp, X1, y, bottom, op, 10);
    }

    // A see-through outline of the whole curtain, closed: what it will cover.
    function ghost(s, o) {
      o = o || {};
      var op = o.op === undefined ? 1 : o.op;
      if (op <= 0.001) return;
      var y = o.y === undefined ? TRACK_Y : o.y, bottom = o.bottom === undefined ? GAP : o.bottom;
      var st = { fill: '#c7d2fe', group: 'rz-curtain-ghost', groupOpacity: op * 0.4, layer: 5.2, sort: false };
      s.face([[X0, bottom, 4.4], [X1, bottom, 4.4], [X1, y - 1, 4.4], [X0, y - 1, 4.4]], [0, 0, 1], st);
      s.box([X0 - 0.4, y - 1, ZT - 1.2], [X1 + 0.4, y, ZT], st);
    }

    return { ABOVE: ABOVE, PAST: PAST, GAP: GAP, X0: X0, X1: X1, TRACK_Y: TRACK_Y, CEIL_Y: CEIL_Y, ZT: ZT, ZB: ZB, ZF: ZF,
      track: track, curtain: curtain, ghost: ghost };
  })();
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  'use strict';
  // ---- Patio door pieces, shared by the patio inside and outside guides (identical in both files;
  //      whichever loads first defines them). Candidates for models3d.js. ----
  if (!root.RZPatio) root.RZPatio = (function () {
    var Z = root.RZ3D, M = root.RZModels, EDGE = M.EDGE;
    // A sliding patio door in the same room. The opening: 70 wide by 77 high, from the floor; 5 1/4 deep from
    // the front edge of its frame to the door. Casing 3 1/2 wide round the top and sides, down to the floor.
    var D = { w: 70, h: 77, front: 0.75, back: -4.5, trim: 3.5 };
    var FR = 1.75, SILL = 0.9;                       // the door's own frame round the opening; its threshold
    var IN_Z = -4.7, OUT_Z = -5.9;                   // faces of the sliding (room side) and fixed panels
    var SL = [FR, 36.5], FX = [33.5, D.w - FR];      // the sliding panel (left) and the fixed one (right)
    var HANDLE = { x: 2.9, y0: 31.25, y1: 40.75, front: -2.25 }; // a pull on the sliding panel, out to the room
    var GLASS = '#e1e7ec';

    // The room, with the door opening cut into the wall down to the floor, the baseboard stopping at the casing.
    function room(s) {
      var X0 = -130, X1 = 200, ZR = 260, w = D.w, h = D.h, b = D.back;
      var fl = { fill: '#e6dccd', shade: false, layer: 0 };
      s.face([[X0, 0, ZR], [X1, 0, ZR], [X1, 0, 0], [X0, 0, 0]], [0, 1, 0], fl);
      s.face([[0, 0, 0], [w, 0, 0], [w, 0, b], [0, 0, b]], [0, 1, 0], fl);
      s.face([[X0, 100, 0], [X1, 100, 0], [X1, 100, ZR], [X0, 100, ZR]], [0, -1, 0], { fill: '#efedea', shade: false, layer: 0 });
      for (var x = X0 + 4; x < X1; x += 6.5) {
        s.line([x, 0.01, 0], [x, 0.01, ZR], { stroke: '#d4c7b3', sw: 0.7, layer: 0.5, sort: false });
        if (x > 0 && x < w) s.line([x, 0.01, b], [x, 0.01, 0], { stroke: '#d4c7b3', sw: 0.7, layer: 0.5, sort: false });
      }
      // sun through the door on the floor
      s.face([[4, 0.02, 3], [66, 0.02, 3], [96, 0.02, 92], [-14, 0.02, 92]], [0, 1, 0], { fill: '#ffffff', opacity: 0.4, shade: false, layer: 0.5, sort: false, filter: 'url(#rz-blur)' });
      // the wall, the opening cut out of it
      s.face([[X0, 0, 0], [0, 0, 0], [0, h, 0], [w, h, 0], [w, 0, 0], [X1, 0, 0], [X1, 100, 0], [X0, 100, 0]], [0, 0, 1], { fill: '#f8f7f5', shade: false, layer: 3 });
      s.line([X0, 99.9, 0.05], [X1, 99.9, 0.05], { stroke: '#d6d3d1', sw: 0.8, layer: 3.5 });
      var bb = { fill: '#ffffff', stroke: '#d6d3d1', sw: 0.5, layer: 3.5, skip: ['back', 'bottom', 'left', 'right'] };
      s.box([X0, 0, 0], [-D.trim, 4.5, 0.55], bb);
      s.box([w + D.trim, 0, 0], [X1, 4.5, 0.55], bb);
    }

    // A panel of the door: its frame (stiles and rails) with the glass set in, at face depth z.
    function panel(s, x0, x1, z, layer) {
      var y0 = SILL, y1 = D.h - FR, st = 2.25, br = 3.25;
      var gi = [[x0 + st, y0 + br], [x1 - st, y0 + br], [x1 - st, y1 - st], [x0 + st, y1 - st]];
      var gz = z - 0.45;
      s.face(gi.map(function (p) { return [p[0], p[1], gz]; }), [0, 0, 1], { fill: GLASS, shade: false, stroke: EDGE, sw: 0.4, layer: layer, sort: false });
      // light on the glass
      var gx = x0 + st, gw = x1 - x0 - 2 * st, gb = y0 + br, gt = y1 - st;
      s.face([[gx + gw * 0.18, gb, gz + 0.01], [gx + gw * 0.34, gb, gz + 0.01], [gx + gw * 0.82, gt, gz + 0.01], [gx + gw * 0.66, gt, gz + 0.01]], [0, 0, 1], { fill: '#ffffff', opacity: 0.4, shade: false, layer: layer, sort: false });
      s.face([[gx + gw * 0.42, gb, gz + 0.01], [gx + gw * 0.47, gb, gz + 0.01], [gx + gw * 0.95, gt, gz + 0.01], [gx + gw * 0.9, gt, gz + 0.01]], [0, 0, 1], { fill: '#ffffff', opacity: 0.3, shade: false, layer: layer, sort: false });
      s.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], [0, 0, 1], {
        fill: '#fbfbfa', stroke: EDGE, sw: 0.5, layer: layer, sort: false,
        holes: [gi.map(function (p) { return [p[0], p[1], z]; })]
      });
    }

    // The door in its opening: the fixed panel behind, the sliding one in front with its handle, the door's
    // frame, the threshold; the opening's top and sides back to the door; the casing round it on the wall.
    function door(s) {
      var w = D.w, h = D.h, f = D.front, b = D.back, t = D.trim;
      // the threshold, between the door's frame at the bottom
      s.face([[FR, SILL, b], [w - FR, SILL, b], [w - FR, SILL, OUT_Z - 1.2], [FR, SILL, OUT_Z - 1.2]], [0, 1, 0], { fill: '#e7e4df', stroke: EDGE, sw: 0.4, layer: 1, sort: false });
      s.face([[FR, 0, b], [w - FR, 0, b], [w - FR, SILL, b], [FR, SILL, b]], [0, 0, 1], { fill: '#efedea', stroke: EDGE, sw: 0.4, layer: 1, sort: false });
      panel(s, FX[0], FX[1], OUT_Z, 1.05);
      panel(s, SL[0], SL[1], IN_Z, 1.1);
      // the sliding panel's edge where it passes the fixed one
      s.face([[SL[1], SILL, IN_Z], [SL[1], SILL, IN_Z - 1.1], [SL[1], h - FR, IN_Z - 1.1], [SL[1], h - FR, IN_Z]], [1, 0, 0], { fill: '#efedea', stroke: EDGE, sw: 0.4, layer: 1.1, sort: false });
      // the handle: a slim pull bar, 9 1/2 in long, on two short posts from a narrow plate on the panel's edge
      // (drawn after the opening's sides, which are behind it from the room)
      var H = HANDLE, mt = { fill: '#3f3b38', stroke: '#1c1917', sw: 0.35, layer: 1.35, sort: false };
      s.box([H.x - 0.42, H.y0 + 0.5, IN_Z], [H.x + 0.42, H.y1 - 0.5, IN_Z + 0.14], { fill: '#57524d', stroke: '#292524', sw: 0.35, layer: 1.35, sort: false });
      [H.y0 + 1.3, H.y1 - 1.3].forEach(function (y) {
        s.box([H.x - 0.2, y - 0.2, IN_Z + 0.14], [H.x + 0.2, y + 0.2, H.front - 0.7], mt);
      });
      s.prism(Z.roundRect(H.x - 0.3, H.front - 0.75, H.x + 0.3, H.front, 0.26, 3), H.y0, H.y1, mt, 'y');
      // the door's frame, round the panels
      s.face([[0, 0, b], [w, 0, b], [w, h, b], [0, h, b]], [0, 0, 1], {
        fill: '#fbfbfa', stroke: EDGE, sw: 0.6, layer: 1.2, sort: false,
        holes: [[[FR, SILL, b], [FR, h - FR, b], [w - FR, h - FR, b], [w - FR, SILL, b]]]
      });
      // the top of the opening and its sides, from the front edge back to the door
      s.face([[0, h, f], [w, h, f], [w, h, b], [0, h, b]], [0, -1, 0], { fill: '#ebe8e4', stroke: EDGE, sw: 0.6, layer: 1.3, sort: false });
      s.face([[0, 0, b], [0, 0, f], [0, h, f], [0, h, b]], [1, 0, 0], { fill: '#f1efec', stroke: EDGE, sw: 0.6, layer: 1.3, sort: false });
      s.face([[w, 0, f], [w, 0, b], [w, h, b], [w, h, f]], [-1, 0, 0], { fill: '#f1efec', stroke: EDGE, sw: 0.6, layer: 1.3, sort: false });
      // the casing on the wall, round the top and down both sides to the floor
      var cs = { fill: '#ffffff', stroke: EDGE, sw: 0.6, layer: 4 };
      s.face([[-t, 0, f], [0, 0, f], [0, h, f], [w, h, f], [w, 0, f], [w + t, 0, f], [w + t, h + t, f], [-t, h + t, f]], [0, 0, 1], cs);
      s.face([[-t, 0, 0], [-t, 0, f], [-t, h + t, f], [-t, h + t, 0]], [-1, 0, 0], cs);
      s.face([[w + t, 0, f], [w + t, 0, 0], [w + t, h + t, 0], [w + t, h + t, f]], [1, 0, 0], cs);
      s.face([[-t, h + t, f], [w + t, h + t, f], [w + t, h + t, 0], [-t, h + t, 0]], [0, 1, 0], cs);
    }

    // ---- the tape, in any direction ----
    function add(a, v, k) { return [a[0] + v[0] * k, a[1] + v[1] * k, a[2] + v[2] * k]; }
    function len(a, b) { var d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; return Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]); }
    // Marks from the end of the tape: short blades every 1/4 in (longer at the inch) or 1/2 cm (longer at the
    // cm); long ones every 1/2 in (longer at the inch) or every cm (longer at 5).
    function ticks(units, L) {
      if (L < 12) return units === 'cm' ? { step: 0.5 / 2.54, long: 2 } : { step: 0.25, long: 4 };
      return units === 'cm' ? { step: 1 / 2.54, long: 5 } : { step: 0.5, long: 2 };
    }
    // A blade 1 in wide from a to b, across wv, its face toward n; marks on its +wv edge, counted from `from`
    // (the end of the tape) when given.
    function blade(s, a, b, wv, n, units, op, layer, from) {
      var L = len(a, b);
      if (L < 0.01 || op <= 0.001) return;
      var d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L, (b[2] - a[2]) / L];
      s.face([add(a, wv, -0.5), add(b, wv, -0.5), add(b, wv, 0.5), add(a, wv, 0.5)], n, { fill: '#f3efe8', stroke: '#c9c3ba', sw: 0.4, opacity: op, layer: layer, sort: false });
      if (from === false) return;
      var tk = ticks(units, L), ls = { stroke: '#57534e', sw: 0.55, opacity: op, layer: layer, sort: false };
      for (var k = 1; k * tk.step < L - 0.1; k++) {
        var p = add(add(a, d, k * tk.step), n, 0.01), ln = k % tk.long === 0 ? 0.55 : 0.28;
        s.line(add(p, wv, 0.5), add(p, wv, 0.5 - ln), ls);
      }
    }
    // The end of the tape at a: a dark tab across the blade, bent toward n.
    function hook(s, a, wv, n, op, layer) {
      if (op <= 0.001) return;
      s.face([add(a, wv, -0.6), add(a, wv, 0.6), add(add(a, wv, 0.6), n, 0.7), add(add(a, wv, -0.6), n, 0.7)], null, { fill: '#5f5852', stroke: '#3b3734', sw: 0.4, opacity: op, layer: layer, sort: false, shade: false });
    }
    // The tape case at p, the blade going in along d, across wv, sitting on the surface its face n is on.
    function tapeCase(s, p, d, wv, n, op, layer) {
      if (op <= 0.001) return;
      var tmp = new Z.Scene();
      M.tapeCase(tmp, -0.8, 0.8, 0, -2.9, 2.9, 0, { opacity: op, layer: layer });
      var fn = function (q) { return add(add(add(p, wv, q[0]), d, q[2]), n, -q[1]); };
      tmp.items.forEach(function (it) {
        var p0 = it.rings[0][0], q0 = fn(p0), nn = it.n;
        if (nn) { var q1 = fn([p0[0] + nn[0], p0[1] + nn[1], p0[2] + nn[2]]); nn = [q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]]; }
        s.face(it.rings[0].map(fn), nn, it.st);
      });
    }

    // ---- the summary of a measurement, and its value ----
    function sum(s, a, b, o) {
      var op = o.op === undefined ? 1 : o.op, k = o.k === undefined ? 1 : o.k;
      if (op <= 0.001 || k <= 0.001) return;
      var st = { stroke: '#4f46e5', sw: o.sw || 1.4, opacity: op, layer: o.layer || 6.5, sort: false, cap: 'round' };
      var d = o.tick, h = 0.5, e = Z.lerp3(a, b, k);
      var tickAt = function (p) { s.line(add(p, d, -h), add(p, d, h), st); };
      s.line(a, e, st);
      tickAt(a);
      if (k >= 0.999) tickAt(b);
    }
    function value(cam, p, text, o) {
      var q = cam.project(p);
      if (!q || (o.op !== undefined && o.op <= 0.001)) return '';
      return Z.label(q[0] + (o.off ? o.off[0] : 0), q[1] + (o.off ? o.off[1] : 0), text, { dark: o.dark, opacity: o.op, size: o.size });
    }
    // How wide a value label is on screen (as scene3d draws it), and a tag beside a chosen value: to its right
    // with a gap, or to its left when the right has no room; never on the value.
    function labelWidth(text, size) {
      var w = 0;
      for (var i = 0; i < text.length; i++) { var c = text.charAt(i); w += /[0-9]/.test(c) ? 0.58 : c === ' ' ? 0.28 : /[⅛¼⅜½⅝¾⅞]/.test(c) ? 0.62 : /[″"]/.test(c) ? 0.3 : 0.62; }
      return Math.round(w * (size || 14) + 18);
    }
    function tagBeside(lx, ly, valueText, tagText, op, VW) {
      if (op <= 0.001) return '';
      var lw = labelWidth(valueText, 14), tw = Math.round(tagText.length * 11 * 0.72 + 34), gap = 10;
      var tx = lx + lw / 2 + gap + tw / 2;
      if (tx + tw / 2 > VW - 4) tx = lx - lw / 2 - gap - tw / 2;
      return Z.tag(tx, ly, tagText, { opacity: op });
    }
    // The close-up of the tape, beside where it is read: along the tape on screen (from world a to b, the way
    // the numbers grow), off to the side `side` (a screen direction), kept whole inside the picture.
    function closeUp(cam, a, b, side, VW, VH, o) {
      var at = cam.project(b);
      if (!at || o.opacity <= 0) return '';
      var d = Z.dirOf(cam, a, b), dl = Math.sqrt(d[0] * d[0] + d[1] * d[1]) || 1, ux = d[0] / dl, uy = d[1] / dl;
      var vx = -uy, vy = ux;
      if (vx * side[0] + vy * side[1] < 0) { vx = -vx; vy = -vy; }
      var L = o.w || 216, T = 82, off = T / 2 + (o.gap || 26);
      var ex = Math.abs(ux) * L / 2 + Math.abs(vx) * T / 2 + 8, ey = Math.abs(uy) * L / 2 + Math.abs(vy) * T / 2 + 8;
      var cx = Z.clamp(at[0] + vx * off + (o.dx || 0), ex, VW - ex), cy = Z.clamp(at[1] + vy * off + (o.dy || 0), ey, VH - ey - 16);
      var z = {}; for (var k in o) z[k] = o[k];
      z.from = at; z.dir = d;
      var out = Z.zoom(cx, cy, z);
      // a tag (Fits) past the reading, on the far side of the close-up from the tape: clear of the tape and case
      if (o.tagText && o.tagOp > 0) {
        var tx = Z.clamp(cx + vx * (T / 2 + 50), 70, VW - 70), ty = Z.clamp(cy + vy * (T / 2 + 50), 16, VH - 16);
        out += Z.tag(tx, ty, o.tagText, { opacity: o.tagOp });
      }
      return out;
    }
    return {
      D: D, FR: FR, SILL: SILL, IN_Z: IN_Z, HANDLE: HANDLE, room: room, door: door, add: add,
      blade: blade, hook: hook, tapeCase: tapeCase, sum: sum, value: value, closeUp: closeUp, labelWidth: labelWidth, tagBeside: tagBeside
    };
  })();
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  'use strict';
  // ---- Install pieces, shared by both install guides (whichever loads first defines them; keep the two
  //      copies identical). Candidates for models3d.js. Everything points up into the top of the frame. ----
  if (!root.RZInstall) root.RZInstall = (function () {
    var EDGE = '#57534e', METAL = '#a39d96';
    // A regular polygon outline in (x, z), for prisms that run along y.
    function ring(cx, cz, r, n, rot) {
      var pts = [];
      for (var i = 0; i < n; i++) { var a = (rot || 0) + i * 2 * Math.PI / n; pts.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); }
      return pts;
    }
    // Blend two #hex colours (k 0..1), to tint the parts that meet.
    function mix(a, b, k) {
      if (!k) return a;
      var h = function (c, i) { return parseInt(c.slice(1 + 2 * i, 3 + 2 * i), 16); };
      return '#' + [0, 1, 2].map(function (i) { var v = Math.round(h(a, i) + (h(b, i) - h(a, i)) * k); return (v < 16 ? '0' : '') + v.toString(16); }).join('');
    }
    var TINT = '#6366f1';
    function st(fill, o, extra) {
      var s = { fill: fill, stroke: EDGE, sw: 0.35, opacity: o.opacity, layer: o.layer || 2.3, sort: false };
      for (var k in extra) s[k] = extra[k];
      return s;
    }
    // Turn about a line along x through (y, z) by deg (positive tips the front, +z, down), then move by dy, dz.
    function tiltX(deg, py, pz, dy, dz) {
      var a = deg * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
      return function (p) {
        var y = p[1] - py, z = p[2] - pz;
        return [p[0], py + y * c - z * sn + (dy || 0), pz + y * sn + z * c + (dz || 0)];
      };
    }
    // A thin strip of sheet metal: a path of (y, z) points, as wide as x0..x1. Both sides drawn.
    function strip(s, path, x0, x1, sty) {
      for (var i = 0; i < path.length - 1; i++) {
        var a = path[i], b = path[i + 1];
        s.face([[x0, a[0], a[1]], [x1, a[0], a[1]], [x1, b[0], b[1]], [x0, b[0], b[1]]], null, sty);
      }
    }

    // How a clip-in blind meets its bracket. The blind's top (its cassette) has a lip along the back and one
    // along the front: each a small upright with its edge turned outward. The bracket is a small plate screwed
    // up into the frame, with a fixed hook on one side (its toe turned in under that lip) and a spring clip on
    // the other (it snaps over the other lip). Clipped in, the blind's top is DROP below the frame.
    var DROP = 0.78;
    function geom(zb, zf) {
      var p0 = zb - 0.02, p1 = zf - 1.05, pc = (p0 + p1) / 2;
      return { rb: zb + 0.4, rf: zf - 1.0, p0: p0, p1: p1, pc: pc, holes: [pc - 0.4, pc + 0.4] };
    }
    // The bracket, centred on xc. o: hook ('back', the default, or 'front': where the fixed hook is),
    // dy (lift it into place), bend (0..1, the spring clip pushed open), screws (0..1, or [a, b]: screw heads),
    // hi { hook, clip } (0..1, tint that part to show what meets what), opacity.
    function bracket(s, xc, top, zb, zf, o) {
      o = o || {};
      if (o.opacity !== undefined && o.opacity <= 0.001) return;
      var g = geom(zb, zf), y = top + (o.dy || 0), ct = y - DROP, w = 0.5, op = o.opacity;
      var hookBack = o.hook !== 'front';
      var sH = hookBack ? -1 : 1, zH = hookBack ? g.rb : g.rf; // the fixed hook's side and its lip
      var sS = -sH, zS = hookBack ? g.rf : g.rb;              // the spring clip's side and its lip
      var hi = o.hi || {};
      var mk = function (layer, k) { return st(mix(METAL, TINT, k), { opacity: op, layer: layer }); };
      var layerOf = function (side) { return side < 0 ? 1.95 : 2.3; }; // behind the blind at the back, over it at the front
      // the plate, with its two screw holes (or the screw heads once they are in)
      s.box([xc - w, y - 0.07, g.p0], [xc + w, y, g.p1], mk(1.9));
      g.holes.forEach(function (z, i) {
        s.face(ring(xc, z, 0.11, 10).map(function (p) { return [p[0], y - 0.075, p[1]]; }), [0, -1, 0], { fill: '#44403c', shade: false, opacity: op, layer: 1.91, sort: false });
        var sk = Array.isArray(o.screws) ? o.screws[i] : o.screws; // one value for both screws, or one each
        if (sk) s.face(ring(xc, z, 0.17, 10).map(function (p) { return [p[0], y - 0.08, p[1]]; }), [0, -1, 0], { fill: '#8a837c', stroke: EDGE, sw: 0.3, opacity: (op === undefined ? 1 : op) * sk, layer: 1.92, sort: false });
      });
      // the fixed hook: a leg down, a toe turned in under the lip
      var a = zH + sH * 0.35, b = zH + sH * 0.42, c = zH + sH * 0.12;
      s.box([xc - w, y - 0.64, Math.min(a, b)], [xc + w, y - 0.07, Math.max(a, b)], mk(layerOf(sH), hi.hook));
      s.box([xc - w, y - 0.64, Math.min(c, b)], [xc + w, y - 0.57, Math.max(c, b)], mk(layerOf(sH), hi.hook));
      // the spring clip: a leaf down and out, a catch turned in under the other lip; bend swings it open
      var rot = tiltX(-sS * 16 * (o.bend || 0), y - 0.07, zS - sS * 0.1);
      var R = function (path) { return path.map(function (q) { var p = rot([0, q[0], q[1]]); return [p[1], p[2]]; }); };
      var leaf = R([[y - 0.07, zS - sS * 0.1], [ct + 0.42, zS + sS * 0.36], [ct + 0.16, zS + sS * 0.40], [ct + 0.16, zS + sS * 0.22]]);
      var sty = st(mix(METAL, TINT, hi.clip), { opacity: op, layer: layerOf(sS) }, { shade: false });
      strip(s, leaf, xc - w * 0.8, xc + w * 0.8, sty);
      // at the front, a slim release tab follows the blind's rounded front and only just shows below it
      if (sS > 0) strip(s, R([[ct + 0.16, zS + 0.40], [ct + 0.02, zf - 0.38], [ct - 0.25, zf - 0.08], [ct - 0.45, zf + 0.08]]), xc - w * 0.5, xc + w * 0.5, sty);
    }
    // The two lips along the top of the blind (it moves with the blind: build it with the blind).
    // o.hi { back, front } (0..1) tints a lip.
    function lips(s, x0, x1, ct, zb, zf, o) {
      var g = geom(zb, zf), hi = o.hi || {};
      [[g.rb, -1, hi.back], [g.rf, 1, hi.front]].forEach(function (r) {
        var z = r[0], d = r[1], sty = { fill: mix('#efece7', '#a5b4fc', r[2]), stroke: EDGE, sw: 0.3, opacity: o.opacity, layer: 2.25, sort: false };
        s.box([x0, ct, Math.min(z, z + d * 0.1)], [x1, ct + 0.3, Math.max(z, z + d * 0.1)], sty);
        s.box([x0, ct + 0.22, Math.min(z, z + d * 0.3)], [x1, ct + 0.3, Math.max(z, z + d * 0.3)], sty);
      });
    }
    // The end caps of the blind's top, a shade darker, a touch larger than the cassette (o.only: 'left').
    function endCaps(s, x0, x1, ct, zb, zf, o) {
      var cy = ct - 3.1, e = 0.05;
      var prof = [[zb - e, cy - e], [zf - 1.0, cy - e], [zf - 0.33, cy + 0.22], [zf + e, cy + 0.9], [zf + e, ct - 0.6], [zf - 0.33, ct - 0.12], [zf - 0.9, ct + e], [zb - e, ct + e]];
      var sty = { fill: '#dedad4', stroke: EDGE, sw: 0.35, opacity: o.opacity, layer: 2.24, sort: false };
      s.prism(prof, x0 - 0.14, x0 + 0.01, sty);
      if (o.only !== 'left') s.prism(prof, x1 - 0.01, x1 + 0.14, sty);
    }
    // A pencil, plain graphite, sharpened end up.
    function pencil(s, x, z, tipY, o) {
      o = o || {};
      if (o.opacity !== undefined && o.opacity <= 0.001) return;
      s.prism(ring(x, z, 0.2, 6), tipY - 6, tipY - 0.75, st('#3b3734', o, { sw: 0.3 }), 'y');
      s.prism(ring(x, z, 0.13, 6), tipY - 0.75, tipY - 0.3, st('#d8c9b1', o, { sw: 0.25 }), 'y');
      s.prism(ring(x, z, 0.05, 6), tipY - 0.3, tipY, st('#292524', o, { sw: 0.2 }), 'y');
    }
    // A compact straight drill-driver: a rounded body, a battery base, a steel chuck and a thin bit.
    function drill(s, x, z, tipY, o) {
      o = o || {};
      if (o.opacity !== undefined && o.opacity <= 0.001) return;
      var Z = root.RZ3D;
      s.prism(Z.roundRect(x - 1.15, z - 1.25, x + 1.15, z + 1.25, 0.55, 3), tipY - 12.2, tipY - 10.6, st('#2f2b29', o), 'y');
      s.prism(Z.roundRect(x - 0.9, z - 1.0, x + 0.9, z + 1.0, 0.6, 3), tipY - 10.6, tipY - 3.3, st('#3b3734', o), 'y');
      s.prism(ring(x, z, 0.5, 8, Math.PI / 8), tipY - 3.3, tipY - 2.3, st('#8a837c', o), 'y');
      s.prism(ring(x, z, 0.09, 6), tipY - 2.3, tipY, st('#a8a29e', o, { sw: 0.2 }), 'y');
    }
    // A screwdriver: graphite handle with flat faces (rot turns it), steel shaft.
    function screwdriver(s, x, z, tipY, rot, o) {
      o = o || {};
      if (o.opacity !== undefined && o.opacity <= 0.001) return;
      s.prism(ring(x, z, 0.55, 6, rot), tipY - 6.6, tipY - 2.3, st('#3b3734', o), 'y');
      s.prism(ring(x, z, 0.32, 6, rot), tipY - 2.3, tipY - 1.9, st('#57534e', o), 'y');
      s.prism(ring(x, z, 0.09, 6, rot), tipY - 1.9, tipY, st('#a8a29e', o, { sw: 0.2 }), 'y');
    }
    // A screw for the brackets: a round head (a cross in it, turned by rot) and a threaded shank of length L
    // above it, pointing up. headY: the top of the head. Only the part below visTop is drawn (the rest is
    // already in the bracket and the frame).
    function screw(s, x, z, headY, visTop, rot, o) {
      o = o || {};
      if (o.opacity !== undefined && o.opacity <= 0.001) return;
      var L = 1.25, tipY = headY + L, end = Math.min(tipY, visTop), sty = st('#8a837c', o, { sw: 0.3 });
      s.prism(ring(x, z, 0.17, 10, rot), headY - 0.06, headY, sty, 'y');
      var c = Math.cos(rot) * 0.11, sn = Math.sin(rot) * 0.11, y = headY - 0.062, sl = { stroke: '#44403c', sw: 0.9, opacity: o.opacity, layer: o.layer || 2.3, sort: false };
      s.line([x - c, y, z - sn], [x + c, y, z + sn], sl);
      s.line([x + sn, y, z - c], [x - sn, y, z + c], sl);
      if (end <= headY) return;
      var shankTop = Math.min(end, tipY - 0.2);
      if (shankTop > headY) s.prism(ring(x, z, 0.065, 8, rot), headY, shankTop, sty, 'y');
      // the thread: thin rings along the shank
      for (var ty = headY + 0.12; ty < Math.min(end, tipY - 0.15); ty += 0.11) s.prism(ring(x, z, 0.085, 8, rot), ty, ty + 0.02, sty, 'y');
      // the point
      if (end > tipY - 0.2) s.prism(ring(x, z, 0.035, 6, rot), tipY - 0.2, end, sty, 'y');
    }
    // A pencil mark on the underside of the top of the frame: a line front to back, the whole depth of the
    // frame, crossed at z by a line twice as wide as a bracket, so a bracket centred on it leaves it showing
    // on every side.
    function mark(s, x, z, y, o) {
      o = o || {};
      if (o.opacity !== undefined && o.opacity <= 0.001) return;
      var WN = root.RZModels.WIN, l = { stroke: '#44403c', sw: 1.3, cap: 'round', opacity: o.opacity, layer: 1.85, sort: false };
      s.line([x, y - 0.01, WN.back + 0.15], [x, y - 0.01, WN.front - 0.08], l);
      s.line([x - 1, y - 0.01, z], [x + 1, y - 0.01, z], l);
    }
    // A pencil dot (through a bracket's screw hole), and a drilled hole.
    function dot(s, x, z, y, o) {
      o = o || {};
      if (o.opacity !== undefined && o.opacity <= 0.001) return;
      s.face(ring(x, z, 0.08, 8).map(function (p) { return [p[0], y - 0.009, p[1]]; }), [0, -1, 0], { fill: '#292524', shade: false, opacity: o.opacity, layer: 1.86, sort: false });
    }
    function hole(s, x, z, y, o) {
      o = o || {};
      if (o.opacity !== undefined && o.opacity <= 0.001) return;
      s.face(ring(x, z, 0.13, 8).map(function (p) { return [p[0], y - 0.008, p[1]]; }), [0, -1, 0], { fill: '#44403c', shade: false, opacity: o.opacity, layer: 1.87, sort: false });
    }
    // Build something into its own scene, then add it to s with every point moved by fn (to tilt it).
    function transformed(s, build, fn) {
      var tmp = new root.RZ3D.Scene();
      build(tmp);
      tmp.items.forEach(function (it) {
        if (it.kind === 'line') { s.line(fn(it.a), fn(it.b), it.st); return; }
        var p0 = it.rings[0][0], q0 = fn(p0), n = it.n;
        if (n) { var q1 = fn([p0[0] + n[0], p0[1] + n[1], p0[2] + n[2]]); n = [q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]]; }
        var stc = {}; for (var k in it.st) stc[k] = it.st[k];
        stc.holes = it.rings.slice(1).map(function (r) { return r.map(fn); });
        s.face(it.rings[0].map(fn), n, stc);
      });
    }
    return {
      DROP: DROP, geom: geom, bracket: bracket, lips: lips, endCaps: endCaps, pencil: pencil, drill: drill,
      screwdriver: screwdriver, screw: screw, mark: mark, dot: dot, hole: hole, transformed: transformed, tiltX: tiltX, ring: ring, strip: strip
    };
  })();
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  'use strict';
  // ---- Outside-mount install pieces, shared by the two outside install guides (whichever loads first defines
  //      them; keep the two copies identical). Needs root.RZInstall. ----
  if (!root.RZOutsideInstall) root.RZOutsideInstall = (function () {
    var Z = root.RZ3D, M = root.RZModels, W = M.WIN, I = root.RZInstall;
    var EDGE = '#57534e', METAL = '#a39d96';
    var TRIM_TOP = W.y1 + W.trim;                 // 81 1/4 in off the floor
    var TOP = TRIM_TOP + 2.5;                     // the pencil line: 2 1/2 in above the trim
    var EDGE_L = -W.trim, EDGE_R = W.w + W.trim;  // the trim's outer edges
    var X0 = EDGE_L - 2.5, X1 = EDGE_R + 2.5;     // the blind: 2 1/2 in past the trim each side (46 1/2 in)
    var XS = [EDGE_L - 0.75, (X0 + X1) / 2, EDGE_R + 0.75]; // 3/4 in past the trim; the middle
    var HY = [TOP - 1.05, TOP - 1.7];             // a bracket's two screw holes, low on its leg: clear of the hook
                                                  // and the clip that hang under its plate, so both always show
    var ZB = 0.85, ZF = ZB + 2.75;                // the blind's top, back and front: clear of the trim
    var CT = TOP - I.DROP;                        // the blind's top, clipped in under the brackets

    // Build into a scene of its own, then add it to s with every layer raised by d (the inside guides' parts
    // sit behind the wall's layer; on the wall they must come in front of it, in the same order).
    function lifted(s, build, d) {
      var tmp = new Z.Scene();
      build(tmp);
      tmp.items.forEach(function (it) {
        var st = {}; for (var k in it.st) st[k] = it.st[k];
        st.layer = (st.layer || 0) + d;
        if (it.kind === 'line') { s.line(it.a, it.b, st); return; }
        st.holes = it.rings.slice(1);
        s.face(it.rings[0], it.n, st);
      });
    }
    // Something built pointing up (+y) at x = z = 0, turned to point into the wall at (x, y): built y is how
    // far into the wall (-z). back: built pointing up but turned the other way (its +y toward the room).
    function atWall(s, x, y, build, back) {
      I.transformed(s, build, back
        ? function (p) { return [x + p[0], y - p[2], p[1]]; }
        : function (p) { return [x + p[0], y + p[2], -p[1]]; });
    }
    // The L bracket, its back flat on the wall, centred on xc, its top on the pencil line. Its upright leg
    // carries two slotted screw holes; the plate on top runs out from the wall to the clip-in part, the same
    // true-size hook (back) and spring clip (front) as the inside brackets, which the blind's top clips into.
    // o: dz (out from the wall), dy (below the line), screws [a, b] (0..1, the heads), hook, bend, hi, opacity.
    function bracketL(s, xc, o) {
      o = o || {};
      var op = o.opacity === undefined ? 1 : o.opacity;
      if (op <= 0.001) return;
      var dz = o.dz || 0, dy = o.dy || 0, yT = TOP + dy, w = 0.5, th = 0.07, zf = dz + th, legB = yT - 2.1;
      var st = { fill: METAL, stroke: EDGE, sw: 0.35, opacity: op, layer: 5.1 };
      var slot = function (y) { return Z.roundRect(xc - 0.1, y - 0.19, xc + 0.1, y + 0.19, 0.09, 2).map(function (p) { return [p[0], p[1], zf]; }); };
      s.face([[xc - w, legB, zf], [xc + w, legB, zf], [xc + w, yT - th, zf], [xc - w, yT - th, zf]], [0, 0, 1],
        { fill: METAL, stroke: EDGE, sw: 0.35, opacity: op, layer: 5.1, holes: [slot(HY[0] + dy), slot(HY[1] + dy)] });
      s.box([xc - w, legB, dz], [xc + w, yT - th, zf], { fill: METAL, stroke: EDGE, sw: 0.35, opacity: op, layer: 5.1, skip: ['front', 'back', 'top'] });
      s.box([xc - w, yT - th, dz], [xc + w, yT, dz + ZB], st);
      // the two small gussets between the leg and the plate
      [xc - w, xc + w].forEach(function (x) { s.face([[x, yT - th, zf], [x, yT - th, dz + 0.75], [x, yT - 0.75, zf]], null, st); });
      lifted(s, function (tmp) { I.bracket(tmp, xc, yT, ZB + dz, ZF + dz, { opacity: op, hook: o.hook, bend: o.bend, hi: o.hi }); }, 3.2);
      // screw heads, once they are in
      (o.screws || []).forEach(function (k, i) {
        if (k > 0) atWall(s, xc, HY[i] + dy, function (tmp) { I.screw(tmp, 0, 0, -zf - 0.005, -zf - 0.005, 0.6, { opacity: op * k, layer: 5.12 }); });
      });
    }
    return {
      TRIM_TOP: TRIM_TOP, TOP: TOP, EDGE_L: EDGE_L, EDGE_R: EDGE_R, X0: X0, X1: X1, XS: XS, HY: HY, ZB: ZB, ZF: ZF, CT: CT,
      lifted: lifted, atWall: atWall, bracketL: bracketL
    };
  })();
})(typeof window !== 'undefined' ? window : globalThis);

/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  The guide kit's components: the pieces every guide is drawn from, each with plain parameters and no state.
  Built on scene3d.js (the renderer) and models3d.js (the room, the window, the patio door, the blind's look).

  Two kinds:
    in the scene   (scene, params): blind, blindGhost, tape, line3d. Positions are world inches.
    over it, 2D    (camera, params) -> svg: value, tag, bubble. They stay the same size on screen.
  Opacity is always op. Numbers shown to the person go through fmt, in the unit they chose.

  mountBox is the one place the outside mount's geometry is decided (the owner's rule):
    on the face of the trim, its top level with the top of the trim, 2 in past the trim's outer edges,
    and long enough to rest on the sill, or to come 2 in under the trim when there is no sill.
*/
(function (root) {
  'use strict';
  var Z = root.RZ3D, M = root.RZModels, W = M.WIN;

  // The outside mount's numbers, in inches: past the trim each side; extra under the sill or the trim;
  // brackets in from the trim's outer edges; a middle bracket when the outer two are further apart than this.
  var OUT = { past: 2, extra: 2, bracketIn: 1, middleOver: 32 };

  // ---------- numbers, as the person reads them ----------
  var EIGHTHS = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞'];
  // v in unit ('in' or 'cm'); style 'mark' (41 ½″, drawn in the picture) or 'words' (41 ½ in, in the text);
  // lang 'fr' writes po and a decimal comma; without a lang, the page's own language decides. Inches to the nearest
  // ⅛; cm to one decimal, under 1 cm in mm.
  var PAGE_LANG = typeof document !== 'undefined' && document.documentElement ? String(document.documentElement.lang || '') : '';
  function fmt(v, unit, style, lang) {
    var fr = (lang || PAGE_LANG).slice(0, 2) === 'fr';
    if (unit === 'cm') {
      if (v < 1) return Math.round(v * 10) + ' mm';
      var c = String(Math.round(v * 10) / 10);
      return (fr ? c.replace('.', ',') : c) + ' cm';
    }
    var n = Math.round(v * 8), whole = Math.floor(n / 8), f = EIGHTHS[n % 8];
    var t = whole ? (f ? whole + ' ' + f : String(whole)) : (f || '0');
    return style === 'mark' ? t + '″' : t + (fr ? ' po' : ' in');
  }
  // Rough width on screen of a reading at size px (as scene3d draws labels): fractions are narrower than digits.
  function textWidth(s, size) {
    var w = 0;
    for (var i = 0; i < s.length; i++) { var c = s.charAt(i); w += /[0-9]/.test(c) ? 0.58 : c === ' ' ? 0.28 : /[⅛¼⅜½⅝¾⅞]/.test(c) ? 0.62 : /[″"]/.test(c) ? 0.3 : 0.62; }
    return w * size;
  }

  // ---------- vectors ----------
  function add(a, v, k) { return [a[0] + v[0] * k, a[1] + v[1] * k, a[2] + v[2] * k]; }
  function scale(v, k) { return [v[0] * k, v[1] * k, v[2] * k]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function length(v) { return Math.sqrt(Z.dot(v, v)); }
  // An orthonormal frame for something lying along d on a surface whose normal is n: d, across (w) and n.
  // The across direction leans up (or left, for something running up and down), so marks sit on the top edge
  // of a tape across, and the left edge of one running up and down, as in the approved guides.
  function frameOn(d, n) {
    d = Z.norm(d);
    var nn = add(n, d, -Z.dot(n, d));
    if (length(nn) < 1e-6) nn = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1];
    nn = Z.norm(add(nn, d, -Z.dot(nn, d)));
    var w = Z.norm(cross(nn, d));
    if (Math.abs(w[1]) > 1e-6 ? w[1] < 0 : w[0] > 0) w = scale(w, -1);
    return { d: d, w: w, n: nn };
  }

  // ---------- where the blind goes ----------
  // mount 'outside', setting 'window' (o.sill: true by default) or 'patio'.
  // Returns { x0, x1 (its ends), top (the top of its cassette), zb, zf (the cassette's back and front),
  //           ch (the cassette's height), full (the fabric showing when it is all the way down),
  //           face (the trim's face, where its brackets go), bracketTop, installed (the blind clipped in) }.
  function mountBox(mount, setting, o) {
    o = o || {};
    if (mount !== 'outside') throw new Error('mountBox: only the outside mount lives here so far');
    if (setting === 'patio') return patioBox();
    var edgeL = -W.trim, edgeR = W.w + W.trim, top = W.y1 + W.trim, ch = 3.1;
    // On the face of the trim (its front is at W.front), shallow, so the fabric hangs behind the sill's nose.
    var zb = W.front + 0.1, zf = zb + 1.3;
    var rest = o.sill === false ? W.y0 - W.trim - OUT.extra : W.y0;
    return installed({ x0: edgeL - OUT.past, x1: edgeR + OUT.past, top: top, zb: zb, zf: zf, ch: ch, full: top - ch - rest, face: W.front });
  }
  // The patio door: on the casing's face, its top level with the top of the casing, 2 in past it each side, and
  // all the way down to the floor (the rail just clear of it). Nothing is added to the height.
  function patioBox() {
    var D = root.RZPatio.D, top = D.h + D.trim, ch = 3.1, zb = D.front + 0.1;
    return installed({ x0: -D.trim - OUT.past, x1: D.w + D.trim + OUT.past, top: top, zb: zb, zf: zb + 1.3, ch: ch, full: top - ch - 0.1, face: D.front });
  }
  // Where its brackets go and where the blind is once clipped into them. The brackets' tops are level with the top of
  // the trim (a person can line them up), so the clipped-in blind's top sits the clip-in drop (RZInstall.DROP) under
  // it, resting at the same place. To confirm with the owner: raise bracketTop by the drop to make the installed
  // blind's top level with the trim, as the measuring guides draw it.
  function installed(b) {
    b.bracketTop = b.top;
    var rest = b.top - b.ch - b.full, top = b.bracketTop - root.RZInstall.DROP;
    b.installed = { x0: b.x0, x1: b.x1, top: top, zb: b.zb, zf: b.zf, ch: b.ch, full: top - b.ch - rest, face: b.face };
    return b;
  }

  // ---------- what gets made ----------
  // The blind: drop is the fabric showing below the cassette (box.full: all the way down).
  function blind(s, o) {
    var b = o.box, op = o.op === undefined ? 1 : o.op;
    if (op <= 0.001) return;
    M.blind(s, { x0: b.x0, x1: b.x1, top: b.top, zb: b.zb, zf: b.zf, drop: o.drop, opacity: op, layer: b.layer || 5 }); // an inside blind's box says layer 2
  }
  // A see-through outline of the whole blind, all the way down: what it will cover.
  function blindGhost(s, o) {
    var b = o.box, op = o.op === undefined ? 1 : o.op;
    if (op <= 0.001) return;
    var st = { fill: '#c7d2fe', group: 'rz-ghost', groupOpacity: op * 0.45, layer: 5.2, sort: false };
    var cy = b.top - b.ch, fz = b.zf - 0.7, yb = cy - b.full;
    s.face([[b.x0 + 0.35, yb, fz], [b.x1 - 0.35, yb, fz], [b.x1 - 0.35, cy, fz], [b.x0 + 0.35, cy, fz]], [0, 0, 1], st);
    s.prism(Z.roundRect(b.zb, cy, b.zf, b.top, 0.9), b.x0, b.x1, st);
  }

  // ---------- the tape ----------
  var HOOK = '#5f5852';
  // Marks from the hook: every inch (longer each 6) or every 2 cm (longer each 10); under a foot, every ¼ in
  // (longer at the inch) or every ½ cm.
  function ticks(units, L) {
    if (L < 12) return units === 'cm' ? { step: 0.5 / 2.54, long: 2 } : { step: 0.25, long: 4 };
    return units === 'cm' ? { step: 2 / 2.54, long: 5 } : { step: 1, long: 6 };
  }
  // Faces of a rounded outline in the (d, n) plane, run across the blade along w from w0 to w1, from local to world.
  function standing(s, P, f, outline, w0, w1, st) {
    var k = outline.length, cu = 0, cn = 0;
    outline.forEach(function (p) { cu += p[0]; cn += p[1]; }); cu /= k; cn /= k;
    for (var i = 0; i < k; i++) {
      var a = outline[i], b = outline[(i + 1) % k], q = [b[1] - a[1], -(b[0] - a[0])], m = [(a[0] + b[0]) / 2 - cu, (a[1] + b[1]) / 2 - cn];
      if (q[0] * m[0] + q[1] * m[1] < 0) q = [-q[0], -q[1]];
      s.face([P(a[0], w0, a[1]), P(b[0], w0, b[1]), P(b[0], w1, b[1]), P(a[0], w1, a[1])], Z.norm(add(scale(f.d, q[0]), f.n, q[1])), st);
    }
    s.face(outline.map(function (p) { return P(p[0], w0, p[1]); }), scale(f.w, -1), st);
    s.face(outline.map(function (p) { return P(p[0], w1, p[1]); }), f.w, st);
  }
  // The mark: nine equal bands across a square, the 1st, 3rd, 5th, 7th and 9th inked, on a surface (centre c, across u,
  // up v, normal n).
  function brandSquare(s, c, u, v, size, n, st) {
    var h = size / 9;
    for (var k = 0; k < 9; k += 2) {
      var a = add(add(c, u, -size / 2), v, size / 2 - k * h), b = add(a, u, size);
      var sty = { shade: false, sort: false, rzMark: true }; for (var key in st) sty[key] = st[key];
      s.face([a, b, add(b, v, -h), add(a, v, -h)], n, sty);
    }
  }
  // One tape, any way: hooked at `hook` (folded over the edge there), running along `dir` on the surface whose
  // normal is `face`, pulled out `length` to its case. units sets the marks on the blade. bendOut: the blade's end
  // bends out toward the room that far, to a case held there (a tape pulled down onto a sill: the case clears it).
  function tape(s, o) {
    var op = o.op === undefined ? 1 : o.op;
    if (op <= 0.001) return;
    var f = frameOn(o.dir, o.face), L = Math.max(0, o.length || 0), lift = 0.03, layer = o.layer || 6;
    var P = function (u, v, n) { return add(add(add(o.hook, f.d, u), f.w, v), f.n, n); };
    // the blade, 1 in wide, its marks hanging from its +w edge
    if (L > 0.01) {
      s.face([P(0, -0.5, lift), P(L, -0.5, lift), P(L, 0.5, lift), P(0, 0.5, lift)], f.n, { fill: '#f3efe8', stroke: '#c9c3ba', sw: 0.4, opacity: op, layer: layer, sort: false, zone: true });
      var tk = ticks(o.units, L);
      for (var k = 1; k * tk.step < L - 0.05; k++) {
        var u = k * tk.step, ln = (k % tk.long === 0 ? 0.55 : 0.28) + (k === 7 ? 0.013 : 0); // the 7th mark: deliberate
        s.line(P(u, 0.5, lift + 0.01), P(u, 0.5 - ln, lift + 0.01), { stroke: '#57534e', sw: 0.6, opacity: op, layer: layer + 0.01, sort: false, zone: true });
      }
    }
    // the hook: a dark tab on the surface, its lip folded down over the edge behind it
    var hk = { fill: HOOK, stroke: '#3b3734', sw: 0.4, opacity: op, layer: layer + 0.02, sort: false, shade: false, zone: true };
    s.face([P(-0.22, -0.75, lift + 0.01), P(0.35, -0.75, lift + 0.01), P(0.35, 0.75, lift + 0.01), P(-0.22, 0.75, lift + 0.01)], f.n, hk);
    s.face([P(-0.22, -0.75, -(o.lip || 0.85)), P(-0.22, -0.75, lift + 0.01), P(-0.22, 0.75, lift + 0.01), P(-0.22, 0.75, -(o.lip || 0.85))], null, hk);
    // the end of the blade bent out over the edge it was pulled down to, lying on it
    var out = o.bendOut || 0;
    if (out > 0) s.face([P(L, -0.5, lift), P(L, 0.5, lift), P(L, 0.5, lift + out), P(L, -0.5, lift + out)], scale(f.d, -1), { fill: '#f3efe8', stroke: '#c9c3ba', sw: 0.4, opacity: op, layer: layer, sort: false, zone: true });
    // the case, matte graphite, at the end of the blade: it stands up off the surface, the blade coming out of its
    // bottom; its round sides square to the blade's width, as a tape is held
    standing(s, P, f, Z.roundRect(L, out + 0.02, L + 3.1, out + 2.9, 0.75, 4), -0.8, 0.8, { fill: '#3b3734', stroke: '#1c1917', sw: 0.4, opacity: op, layer: layer + 0.03, sort: false, zone: true });
    // the Rideau Zebra mark (the logo's square of zebra bands) on both round sides of the case, like a tape's brand
    var centre = P(L + 1.55, 0, out + 1.46);
    [-1, 1].forEach(function (sgn) {
      brandSquare(s, add(centre, f.w, sgn * 0.81), sgn < 0 ? f.d : scale(f.d, -1), f.n, 1.25, sgn < 0 ? scale(f.w, -1) : f.w,
        { fill: '#e7e2da', opacity: op, layer: layer + 0.04, zone: true });
    });
  }

  // ---------- drawing order, worked out from where things are ----------
  // The renderer draws by layer (then far to near inside a layer), and the room's surfaces have fixed layers:
  // the opening's insides 1–2, the wall (z = 0) 3, the trim or casing's face (z = front) 4, what hangs in front
  // of it 5. A moving part (a tape, a measured line, a tool: st.zone) can cross those surfaces, so it is cut where
  // it does and each piece takes its band's layer: behind the wall plane 2.5, between the wall and the trim's face
  // 3.5, in front of the face 5.5. The camera is always in the room, so a surface is in front of what is behind it.
  // Inside a band, the old order holds (a line over its tape): st.layer becomes a small offset.
  var BANDS = [2.5, 3.5, 5.5];
  function clipZ(pts, c, keepFront) {
    var out = [];
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length], ain = keepFront ? a[2] >= c : a[2] <= c, bin = keepFront ? b[2] >= c : b[2] <= c;
      if (ain) out.push(a);
      if (ain !== bin) { var k = (c - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, c]); }
    }
    return out;
  }
  function zone(s, o) {
    var front = o && o.front !== undefined ? o.front : W.front, items = [];
    var layerOf = function (st, band) { return BANDS[band] + Z.clamp((st.layer || 6) - 5, 0, 2) * 0.05; };
    var withLayer = function (st, band) { var c = {}; for (var k in st) c[k] = st[k]; c.layer = layerOf(st, band); return c; };
    s.items.forEach(function (it) {
      if (!it.st.zone) { items.push(it); return; }
      if (it.kind === 'line') {
        var cuts = [0, front].map(function (c) { var d = it.b[2] - it.a[2]; return Math.abs(d) < 1e-9 ? -1 : (c - it.a[2]) / d; })
          .filter(function (k) { return k > 1e-6 && k < 1 - 1e-6; }).sort();
        var ks = [0].concat(cuts, [1]);
        for (var j = 0; j < ks.length - 1; j++) {
          var A = Z.lerp3(it.a, it.b, ks[j]), B = Z.lerp3(it.a, it.b, ks[j + 1]), zm = (A[2] + B[2]) / 2;
          items.push({ kind: 'line', a: A, b: B, st: withLayer(it.st, zm < 0 ? 0 : zm < front ? 1 : 2), i: it.i });
        }
        return;
      }
      var ring = it.rings[0], behind = clipZ(ring, 0, false), rest = clipZ(ring, 0, true);
      [[behind, 0], [clipZ(rest, front, false), 1], [clipZ(rest, front, true), 2]].forEach(function (pc) {
        if (pc[0].length >= 3) items.push({ kind: 'face', rings: [pc[0]], n: it.n, st: withLayer(it.st, pc[1]), i: it.i });
      });
    });
    s.items = items;
    return s;
  }

  // ---------- marks on surfaces ----------
  // The summary of a measurement: an indigo line from a to b that draws itself (k 0..1), short ticks across its
  // ends (tick: the unit direction of the ticks).
  function line3d(s, o) {
    var op = o.op === undefined ? 1 : o.op, k = o.k === undefined ? 1 : o.k;
    if (op <= 0.001 || k <= 0.001) return;
    var st = { stroke: '#4f46e5', sw: o.sw || 1.4, opacity: op, layer: o.layer || 6.5, sort: false, cap: 'round', zone: true };
    var d = o.tick || [0, 1, 0], e = Z.lerp3(o.a, o.b, k);
    var tickAt = function (p) { s.line(add(p, d, -0.5), add(p, d, 0.5), st); };
    s.line(o.a, e, st);
    tickAt(o.a);
    if (k >= 0.999) tickAt(o.b);
  }

  // ---------- tools, placed by where their tip is and the way they point ----------
  // Something built into its own scene, then added to s with every point moved by fn (normals follow, unit length).
  function place(s, build, fn, extra) {
    var tmp = new Z.Scene();
    build(tmp);
    var style = function (st) { if (!extra) return st; var c = {}; for (var k in st) c[k] = st[k]; for (var e in extra) c[e] = extra[e]; return c; };
    tmp.items.forEach(function (it) {
      if (it.kind === 'line') { s.line(fn(it.a), fn(it.b), style(it.st)); return; }
      var p0 = it.rings[0][0], q0 = fn(p0), n = it.n;
      if (n) { var q1 = fn([p0[0] + n[0], p0[1] + n[1], p0[2] + n[2]]); n = Z.norm([q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]]); }
      var st = style(it.st);
      if (st === it.st) { st = {}; for (var k in it.st) st[k] = it.st[k]; }
      st.holes = it.rings.slice(1).map(function (r) { return r.map(fn); });
      s.face(it.rings[0].map(fn), n, st);
    });
  }
  // The models in models3d.js are built pointing up (+y), their tip at y = 0. This turns one to point along aim
  // with its tip at tip; sunk: how far the tip is into a surface (what has gone in is not drawn).
  function aimed(tip, aim, sunk) {
    var a = Z.norm(aim), up = Math.abs(a[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0];
    var r = Z.norm(cross(a, up)), q = cross(r, a), cut = -(sunk || 0);
    return function (p) { var y = sunk ? Math.min(p[1], cut) : p[1]; return add(add(add(tip, r, p[0]), a, y), q, p[2]); };
  }
  var I = root.RZInstall;
  function visible(o) { return o.op === undefined || o.op > 0.001; }
  var MOVING = { zone: true }; // a tool moves through the room: its drawing order is worked out (zone)
  function pencil(s, o) { if (visible(o)) place(s, function (t) { I.pencil(t, 0, 0, 0, { opacity: o.op, layer: 5.6 }); }, aimed(o.tip, o.aim), MOVING); }
  // The drill: sunk is how far its bit is into the wood. tapeAt: a flag of blue painter's tape wrapped on the bit that
  // far from its tip (tapeK 0..1 as it is wrapped on).
  function drill(s, o) {
    if (!visible(o)) return;
    place(s, function (t) {
      I.drill(t, 0, 0, 0, { opacity: o.op, layer: 5.6 });
      var k = o.tapeK === undefined ? 1 : o.tapeK;
      if (o.tapeAt && k > 0) {
        var y = -o.tapeAt, st = { fill: '#4f8fd6', stroke: '#2f6db0', sw: 0.3, opacity: (o.op === undefined ? 1 : o.op) * Math.min(1, k * 1.5), layer: 5.65, sort: false };
        t.prism(I.ring(0, 0, 0.13, 8), y - 0.28, y, st, 'y');
        t.face([[0.12, y - 0.27, 0], [0.12 + 0.5 * k, y - 0.27, 0], [0.12 + 0.5 * k, y - 0.01, 0], [0.12, y - 0.01, 0]], null, st);
      }
    }, aimed(o.tip, o.aim, o.sunk), MOVING);
  }
  function screwdriver(s, o) { if (visible(o)) place(s, function (t) { I.screwdriver(t, 0, 0, 0, o.turn || 0, { opacity: o.op, layer: 5.6 }); }, aimed(o.tip, o.aim), MOVING); }
  // A screw going in at `at` along aim: depth 0 its point touching, 1 its head home. Only what is out is drawn.
  function screw(s, o) {
    if (!visible(o)) return;
    var head = -1.25 * (1 - Z.clamp(o.depth === undefined ? 1 : o.depth, 0, 1));
    place(s, function (t) { I.screw(t, 0, 0, head, 0, o.turn || 0, { opacity: o.op, layer: o.layer || 5.55 }); }, aimed(o.at, o.aim));
  }

  // ---------- marks on a surface (face: its normal) ----------
  function onFace(at, face, r, n) {
    var f = frameOn(Math.abs(face[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], face), pts = [];
    for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n; pts.push(add(add(add(at, f.d, r * Math.cos(a)), f.w, r * Math.sin(a)), f.n, 0.01)); }
    return { pts: pts, n: f.n };
  }
  // A pencil mark: a short line from at along `along` (down the face, by default), drawn as far as k.
  function mark(s, o) {
    var k = o.k === undefined ? 1 : o.k;
    if (!visible(o) || k <= 0.001) return;
    var face = o.face || [0, 0, 1], a = add(o.at, face, 0.01), b = add(a, o.along || [0, -1, 0], (o.length || 1.6) * k);
    s.line(a, b, { stroke: '#44403c', sw: 1.3, cap: 'round', opacity: o.op, layer: 4.4, sort: false });
  }
  function dot(s, o) { if (visible(o)) { var c = onFace(o.at, o.face || [0, 0, 1], 0.08, 8); s.face(c.pts, c.n, { fill: '#292524', shade: false, opacity: o.op, layer: 4.45, sort: false }); } }
  function hole(s, o) { if (visible(o)) { var c = onFace(o.at, o.face || [0, 0, 1], 0.11, 10); s.face(c.pts, c.n, { fill: '#44403c', shade: false, opacity: o.op, layer: 4.46, sort: false }); } }

  // ---------- the outside bracket ----------
  // The L bracket of the approved install guides (RZOutsideInstall.bracketL), on the face of the trim at x = at[0],
  // its top at box.bracketTop (level with the top of the trim). Its clip-in part is made as shallow as the outside blind's top
  // (box.zb to box.zf), so the blind it holds is the one mountBox describes. dz: how far out from the trim (being
  // brought to it); dy: how far below its place; hook, bend, hi: as bracketL (the clip-in moment).
  var OI = root.RZOutsideInstall;
  function shallow(box) {
    var zb0 = OI.ZB, zf0 = OI.ZF, face = box.face === undefined ? W.front : box.face;
    return function (z) { return z <= zb0 ? face + z * (box.zb - face) / zb0 : box.zb + (z - zb0) * (box.zf - box.zb) / (zf0 - zb0); };
  }
  function bracket(s, o) {
    if (!visible(o)) return;
    var box = o.box, mz = shallow(box), dy = (box.bracketTop - OI.TOP) - (o.dy || 0), dz = o.dz || 0;
    place(s, function (t) { OI.bracketL(t, o.at[0], { opacity: o.op, hook: o.hook, bend: o.bend, hi: o.hi }); },
      function (p) { return [p[0], p[1] + dy, mz(p[2]) + dz]; });
  }
  // Where a bracket's two screw holes are on the trim, for a bracket at x.
  function bracketHoles(x, box) {
    var face = box.face === undefined ? W.front : box.face;
    return OI.HY.map(function (y) { return [x, y - OI.TOP + box.bracketTop, face]; });
  }
  // Where the brackets go: 1 in in from each outer edge of the trim, and the middle when those two are more than
  // 32 in apart.
  function bracketMarks(box) {
    var a = box.x0 + OUT.past + OUT.bracketIn, b = box.x1 - OUT.past - OUT.bracketIn;
    return b - a > OUT.middleOver ? [a, (a + b) / 2, b] : [a, b];
  }

  // ---------- marks over the drawing ----------
  var VW = 480, VH = 400, PAD = 8;
  // How much of a mark w × h centred at (x, y) to show: all of it well inside the drawing, fading over the last
  // 12 px before an edge, none once it would touch one (a camera move takes it out of view; never cut it).
  function edgeFade(x, y, w, h) {
    var m = Math.min(x - w / 2, VW - x - w / 2, y - h / 2, VH - y - h / 2);
    return Z.clamp(m / 12, 0, 1);
  }
  // A value label at a world point, moved off on screen by off (dx, dy) so it sits clear of what it labels.
  function value(cam, o) {
    var q = cam.project(o.at), op = o.op === undefined ? 1 : o.op;
    if (!q || op <= 0.001) return '';
    var off = o.off || [0, 0], x = q[0] + off[0], y = q[1] + off[1], size = o.size || 14;
    op *= edgeFade(x, y, Math.round(textWidth(o.text, size) + 18), size + 10);
    if (op <= 0.001) return '';
    return Z.label(x, y, o.text, { dark: o.dark, opacity: op, size: o.size });
  }
  // A label beside a small thing (tape on a bit), joined to it by a hairline: its near edge gap px to one side
  // (side 1 right, -1 left; the other side when that one has no room), dy px up or down, so it never covers the point.
  function callout(cam, o) {
    var q = cam.project(o.at), op = o.op === undefined ? 1 : o.op;
    if (!q || op <= 0.001) return '';
    var side = o.side || 1, w = Math.round(textWidth(o.text, 14) + 18), gap = o.gap || 24, y = q[1] + (o.dy || 0);
    var room = function (sd) { var c = q[0] + sd * (gap + w / 2); return c - w / 2 >= PAD && c + w / 2 <= VW - PAD; };
    var x;
    if (!room(side) && room(-side)) side = -side; // the other side, when this one has no room
    if (room(side)) x = q[0] + side * (gap + w / 2);
    else { // no room either side: above or below it, kept inside the drawing
      x = Z.clamp(q[0], PAD + w / 2, VW - PAD - w / 2);
      y = q[1] + ((o.dy || 0) >= 0 ? 1 : -1) * Math.max(Math.abs(o.dy || 0), gap + 12);
    }
    op *= edgeFade(x, y, w, 24);
    if (op <= 0.001) return '';
    var beside = Math.abs(y - q[1]) < 24, ex = beside ? x - side * w / 2 : Z.clamp(q[0], x - w / 2 + 6, x + w / 2 - 6), ey = beside ? y : y + (y > q[1] ? -12 : 12);
    return '<g opacity="' + (Math.round(op * 100) / 100) + '"><line x1="' + q[0].toFixed(1) + '" y1="' + q[1].toFixed(1) + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" stroke="#1c1917" stroke-width="1"/>' +
      '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="2.4" fill="#1c1917"/></g>' + Z.label(x, y, o.text, { dark: o.dark, opacity: op });
  }
  // The depth card: is the frame deep enough for each kind of blind? The line just measured (from { a, b }, world
  // points) moves off the frame into the card's top row, its value with it; then a row per blind: its name, a bar
  // from the front edge back as deep as it needs, and whether it fits ("Needs ¼″ more" when it doesn't).
  // depth and each row's need: { in, cm }. k: { box, fly, rows: [..] }, each 0..1 (the beat sets them).
  // words: { frame, fits, needs ("Needs {x} more") }. One idea at a time: the rows come in on their own.
  function depthCard(cam, o) {
    var k = o.k || {}, op = o.op === undefined ? 1 : o.op, u = o.units === 'cm' ? 'cm' : 'in', w = o.words || {};
    if (op <= 0.001 || !(k.box > 0.001)) return '';
    var scale = Math.max.apply(null, [4, o.depth.in].concat(o.rows.map(function (r) { return r.need.in; }))); // the deepest of them fits
    var BL = 44, F = 290, X = function (v) { return F - (F - BL) * v / scale; }, rowH = 44, n = o.rows.length;
    var h = 22 + (n + 1) * rowH, y0 = 392 - h, x0 = X(o.depth.in), fy = y0 + 30;
    var txt = function (x, y, t, st) {
      st = st || {};
      return '<text x="' + x + '" y="' + y + '"' + (st.end ? ' text-anchor="end"' : '') + ' font-family="' + Z.FONT + '" font-size="' + (st.size || 14) + '" font-weight="' + (st.w || 600) + '" fill="' + (st.fill || '#1c1917') + '"' + (st.op !== undefined && st.op < 1 ? ' opacity="' + (Math.round(st.op * 100) / 100) + '"' : '') + '>' + Z.esc(t) + '</text>';
    };
    var out = '<g opacity="' + (Math.round(op * k.box * 100) / 100) + '"><rect x="24" y="' + y0 + '" width="432" height="' + h + '" rx="10" fill="#fff" filter="url(#rz-lift)"/>' +
      '<rect x="24" y="' + y0 + '" width="432" height="' + h + '" rx="10" fill="none" stroke="#e7e5e4"/>' + txt(306, fy + 5, w.frame || 'Your frame') + '</g>';
    // the measured line, flying from where it was measured to the card's top row
    var A = cam.project(o.from.a), B = cam.project(o.from.b), f = Z.ease(Z.clamp(k.fly || 0, 0, 1));
    if (A && B) {
      var mix = function (p, q) { return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; };
      var a = mix(A, [x0, fy]), b = mix(B, [F, fy]), dx = b[0] - a[0], dy = b[1] - a[1], ln = Math.sqrt(dx * dx + dy * dy) || 1, px = -dy / ln * 6, py = dx / ln * 6;
      var mid = [(A[0] + B[0]) / 2 - 46, (A[1] + B[1]) / 2], lab = mix(mid, [(x0 + F) / 2, fy - 16]);
      var L = function (p, q, extra) { return '<line ' + (extra || '') + 'x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" stroke="#4f46e5" stroke-width="' + (1.6 + 0.4 * f).toFixed(2) + '" stroke-linecap="round"/>'; };
      out += '<g opacity="' + (Math.round(op * 100) / 100) + '">' + L(a, b, 'data-flying ') + L([a[0] - px, a[1] - py], [a[0] + px, a[1] + py]) + L([b[0] - px, b[1] - py], [b[0] + px, b[1] + py]) +
        Z.label(lab[0], lab[1], fmt(o.depth[u], u, 'mark')) + '</g>';
    }
    // the frame's limit: one dotted line straight down from the measured line's window end, as far as the rows shown
    var shown = (k.rows || []).filter(function (v) { return v > 0.001; }).length, land = Z.clamp(((k.fly || 0) - 0.85) / 0.15, 0, 1);
    if (shown && land > 0) {
      out += '<line x1="' + x0 + '" y1="' + (fy + 7) + '" x2="' + x0 + '" y2="' + (fy + shown * rowH + 12) + '" stroke="#4f46e5" stroke-width="1.3" stroke-dasharray="3 2.5" opacity="' + (Math.round(op * land * 100) / 100) + '"/>';
    }
    o.rows.forEach(function (r, i) {
      var kr = (k.rows || [])[i] || 0;
      if (kr <= 0.001) return;
      var y = fy + (i + 1) * rowH, fits = r.need.in <= o.depth.in + 1e-9, show = Z.clamp(kr / 0.15, 0, 1);
      var grow = Z.ease(Z.clamp((kr - 0.1) / 0.45, 0, 1)), verdict = Z.clamp((kr - 0.7) / 0.2, 0, 1);
      var col = fits ? '#6366f1' : '#d97706', ink = fits ? '#3730a3' : '#92400e', xb = F - (F - X(r.need.in)) * grow;
      var g = '<g opacity="' + (Math.round(op * show * 100) / 100) + '">' +
        (grow > 0.001 ? '<rect x="' + xb.toFixed(1) + '" y="' + (y - 7) + '" width="' + (F - xb).toFixed(1) + '" height="14" rx="3" fill="' + col + '" opacity=".4"/>' : '') +
        txt(F - 6, y - 10, fmt(r.need[u], u, 'mark'), { end: true, size: 12, fill: ink, op: grow }) + txt(306, y + 1, r.name) +
        (verdict > 0.001 ? txt(306, y + 17, fits ? '✓ ' + (w.fits || 'Fits') : '✕ ' + (w.needs || 'Needs {x} more').replace('{x}', fmt(r.need[u] - o.depth[u], u, 'mark')), { size: 12, fill: fits ? '#4338ca' : '#b45309', op: verdict }) : '') + '</g>';
      out += g;
    });
    return out;
  }
  // An indigo tag ("Fits") at a world point, moved off by off.
  function tag(cam, o) {
    var q = cam.project(o.at), op = o.op === undefined ? 1 : o.op;
    if (!q || op <= 0.001) return '';
    var off = o.off || [0, 0], x = q[0] + off[0], y = q[1] + off[1];
    op *= edgeFade(x, y, Math.round(o.text.length * 11 * 0.72 + 34), 22);
    if (op <= 0.001) return '';
    return Z.tag(x, y, o.text, { opacity: op });
  }
  // The close-up of the tape where it is read: at (the world point read), toward (a world point further along the
  // way the numbers grow). It lies the way the tape lies on screen, sits clear of the point on the side with more
  // room (or at o.place, a screen point), and keeps itself, and the reading under it, inside the drawing.
  function bubble(cam, o) {
    var q = cam.project(o.at);
    if (!q || (o.op !== undefined && o.op <= 0.001)) return '';
    var d = Z.dirOf(cam, o.at, o.toward), dl = Math.sqrt(d[0] * d[0] + d[1] * d[1]) || 1, ux = d[0] / dl, uy = d[1] / dl;
    var vx = -uy, vy = ux;
    if (Math.abs(ux) >= Math.abs(uy) ? vy < 0 : vx < 0) { vx = -vx; vy = -vy; } // as zoom turns it
    // its size, as zoom draws it: the close-up w × h, and the dark reading past its far (+v) edge
    var cm = o.unit === 'cm', sub = cm ? 10 : 8, px = cm ? 5.6 : 14, w = 216;
    var mw = textWidth(String(Math.ceil(o.reading + w / (sub * px))), 14);
    var extV = function (bw, bh) { return Math.abs(vx) * bw + Math.abs(vy) * bh; };
    var h = 23 + Math.max(34, Math.round(21 + extV(mw, 10) + 4)) + 17;
    var lw = Math.round(textWidth(o.text, 14) + 18), lh = 24, lv = h / 2 + extV(lw, lh) / 2 - 8;
    var ex = Math.abs(ux) * w / 2 + Math.abs(vx) * h / 2, ey = Math.abs(uy) * w / 2 + Math.abs(vy) * h / 2;
    var box = { x0: Math.min(-ex, vx * lv - lw / 2), x1: Math.max(ex, vx * lv + lw / 2), y0: Math.min(-ey, vy * lv - lh / 2), y1: Math.max(ey, vy * lv + lh / 2) };
    var fit = function (c) {
      return [Z.clamp(c[0], PAD - box.x0, VW - PAD - box.x1), Z.clamp(c[1], PAD - box.y0, VH - PAD - box.y1)];
    };
    var c;
    if (o.place) c = fit(o.place);
    else {
      var gap = h / 2 + (o.gap || 28), best = null;
      [1, -1].forEach(function (side) {
        var want = [q[0] + vx * gap * side, q[1] + vy * gap * side], got = fit(want);
        var miss = Math.hypot(got[0] - want[0], got[1] - want[1]);
        if (!best || miss < best.miss - 0.5) best = { c: got, miss: miss };
      });
      c = best.c;
    }
    return Z.zoom(c[0], c[1], { id: o.id, unit: cm ? 'cm' : 'in', reading: o.reading, text: o.text, opacity: o.op, from: q, dir: d, center: o.center });
  }

  // ---------- watermarks, on every guide's frames ----------
  // Visible: the mark on the tape case (above) and the store's logo, small and quiet, in the top right corner.
  // Invisible: an ID in the tenths of the first 64 path coordinates (each moved by at most 0.1 px), which survives a
  // copied drawing or a saved SVG (watermark.mjs reads it back); "rideauzebra.ca" at 0.6% opacity across the frame,
  // which survives a screenshot (raise the contrast to see it); a copyright note in the drawing's metadata.
  // RZParts.foreign (set by the theme's guard on a site that isn't the store) draws "rideauzebra.ca" over it all.
  var WATERMARK_ID = 0x2026, WORD = ((0x525A << 16) | WATERMARK_ID) >>> 0, CODE_WORD = 'rz-guide-kit-4c1e7a';
  var BITS = []; for (var r = 0; r < 2; r++) for (var bi = 31; bi >= 0; bi--) BITS.push((WORD >>> bi) & 1);
  function markId(svg) {
    var k = 0;
    return svg.replace(/ d="([^"]*)"/g, function (m, d) {
      if (k >= BITS.length) return m;
      return ' d="' + d.replace(/-?\d+(?:\.\d+)?/g, function (num) {
        if (k >= BITS.length) return num;
        var tenths = Math.round(parseFloat(num) * 10);
        if (Math.abs(tenths) % 2 !== BITS[k++]) tenths += 1;
        return String(tenths / 10);
      }) + '"';
    });
  }
  function watermarkId(svg) {
    var bits = [];
    svg.replace(/ d="([^"]*)"/g, function (m, d) {
      (d.match(/-?\d+(?:\.\d+)?/g) || []).forEach(function (num) { if (bits.length < 64) bits.push(Math.abs(Math.round(parseFloat(num) * 10)) % 2); });
      return m;
    });
    if (bits.length < 64) return null;
    var word = function (o) { var w = 0; for (var i = 0; i < 32; i++) w = (w * 2) + bits[o + i]; return w; };
    var a = word(0), b = word(32);
    return a === b && Math.floor(a / 65536) === 0x525A ? a % 65536 : null;
  }
  // the store's logo (snippets/logo-main.liquid), its shapes only, for the corner: 6115 × 1764 units from (71, 243)
  var LOGO_S = 16 / 1764;
  var LOGO = "<g> <g> <path d=\"M2179.2,980.7V244.3h264.0c61.7,0,114.6,9.8,158.8,29.4s78.2,47.8,102.0,84.6s35.7,81.5,35.7,134.1 c0,51.2-11.9,95.2-35.7,132.0s-57.8,65.2-102.0,85.2c-44.1,20-97.1,29.9-158.8,29.9h-234.5l24.2-25.2v266.1 H2179.2z M2232.9,717.7l-24.2-25.2h234.5c79.2,0,139.3-17.5,180.4-52.5s61.5-84.1,61.5-147.2 c0-63.8-20.5-113.0-61.5-147.8s-101.1-52.0-180.4-52.0h-234.5l24.2-26.3V717.7z M2690.5,980.7l-191.4-267.2h61.0 l191.4,267.2H2690.5z\"/> <path d=\"M2928.2,980.7V244.3h53.6v736.4H2928.2z\"/> <path d=\"M3230.1,980.7V244.3h291.4c77.8,0,146.2,15.7,205.1,47.3s104.6,75.0,137.3,130.4 c32.6,55.4,48.9,118.8,48.9,190.4c0,71.5-16.3,135.0-48.9,190.4c-32.6,55.4-78.3,98.8-137.3,130.4 s-127.2,47.3-205.1,47.3H3230.1z M3283.8,932.3h233.5c69.4,0,129.7-13.6,180.9-41.0 c51.1-27.3,90.8-65.0,118.8-113.0c28.0-48.0,42.0-103.2,42.0-165.6c0-62.4-14.0-117.6-42.0-165.6 c-28.0-48.0-67.6-85.7-118.8-113.0c-51.2-27.3-111.5-41.0-180.9-41.0h-233.5V932.3z\"/> <path d=\"M4144.3,932.3h454.4v48.3h-508.1V244.3h492.3v48.3h-438.6V932.3z M4138.0,583.0h398.7v47.3h-398.7V583.0z\"/> <path d=\"M4662.9,980.7l338.7-736.4h53.6l338.7,736.4h-57.8l-319.8-702.7h23.1l-318.7,702.7H4662.9z M4787.1,773.4 l17.8-45.2h440.7l17.8,45.2H4787.1z\"/> <path d=\"M5791.7,985.9c-91.1,0-163.0-26.6-215.6-79.9c-52.5-53.3-78.8-132.5-78.8-237.7V244.3h53.6v421.8 c0,91.8,21.0,159.9,63.1,204.0s101.6,66.2,178.8,66.2c76.4,0,135.7-22.0,177.7-66.2s63.1-112.2,63.1-204.0V244.3 h53.6v423.9c0,105.2-26.3,184.4-78.9,237.7C5955.8,959.3,5883.6,985.9,5791.7,985.9z\"/> </g>  <g> <path fill=\"#333333\" d=\"M2172.4,2007.0v-96.9l503.5-614.9l16.7,54.5h-512.4v-122.5h642.7v96.9l-503.5,614.9l-17.8-54.5 h535.8v122.5H2172.4z\"/> <path fill=\"#333333\" d=\"M3132.7,1885.6h440.0v121.4h-584.8v-779.8h569.2v121.4h-424.4V1885.6z M3121.5,1551.4h387.6v119.2 h-387.6V1551.4z\"/> <path fill=\"#333333\" d=\"M3752.1,2007.0v-779.8h365.3c93.5,0,164.8,18.3,213.8,55.1c49.0,36.7,73.5,85.9,73.5,147.6 c0,41.5-9.6,77.0-28.9,106.3s-45.1,51.9-77.4,67.9s-67.3,23.9-105.2,23.9l20.0-40.0 c43.8,0,83.1,7.9,118.0,23.9s62.5,39.1,82.9,69.6s30.6,68.3,30.6,113.6c0,66.8-25.6,118.8-76.8,155.9 c-51.2,37.1-127.3,55.7-228.3,55.7H3752.1z M3896.9,1893.4h233.9c54.2,0,95.8-8.9,124.7-26.7 c28.9-17.8,43.4-46.4,43.4-85.7c0-38.6-14.4-67.0-43.4-85.2c-28.9-18.1-70.5-27.3-124.7-27.3H3885.8v-112.5 h216.1c50.5,0,89.3-8.9,116.4-26.7c27.1-17.8,40.6-44.5,40.6-80.2c0-36.3-13.5-63.5-40.6-81.3 c-27.1-17.8-65.9-26.7-116.4-26.7h-204.9V1893.4z\"/> <path fill=\"#333333\" d=\"M4617.6,2007.0v-779.8h320.8c69.0,0,128.3,11.1,177.6,33.4c49.3,22.2,87.4,54.2,114.1,95.8 s40.1,90.9,40.1,148.1s-13.3,106.3-40.1,147.5s-64.8,72.8-114.1,94.7c-49.3,21.9-108.6,32.8-177.6,32.8h-240.6 l64.6-65.7v292.9H4617.6z M4762.5,1729.6l-64.6-69.0h233.9c63.8,0,111.9-13.7,144.2-41.2 c32.3-27.4,48.4-65.7,48.4-114.7c0-49.7-16.1-88-48.4-114.7c-32.3-26.7-80.3-40.1-144.2-40.1h-233.9l64.6-71.3 V1729.6z M5127.8,2007.0l-197.1-282.9h154.8l198.3,282.9H5127.8z\"/> <path fill=\"#333333\" d=\"M5339.5,2007.0l350.9-779.8h142.5l352.0,779.8h-151.5l-301.8-702.9h57.9l-300.7,702.9H5339.5z M5501.0,1826.5l39-113.6h421.0l38.9,113.6H5501.0z\"/> </g> </g> <g> <path fill=\"#1a1a1a\" d=\"M1995,455.9H71V245.0c0-1.1,0.9-2,2-2h1920c1.1,0,2,0.9,2,2V455.9z\"/> <rect x=\"71\" y=\"638.4\" fill=\"#1a1a1a\" width=\"1924\" height=\"212.8\"/> <rect x=\"71\" y=\"1003.3\" fill=\"#1a1a1a\" width=\"1924\" height=\"212.8\"/> <rect x=\"71\" y=\"1398.7\" fill=\"#1a1a1a\" width=\"1924\" height=\"212.8\"/> <path fill=\"#1a1a1a\" d=\"M1993,2007H73c-1.1,0-2-0.9-2-2v-210.8h1924V2005C1995,2006.1,1994.1,2007,1993,2007z\"/>  </g> ";
  var FONT = Z.FONT;
  function rows(text, opacity, size, attrs, weight) {
    var line = new Array(9).join(text + '   '), out = '<g ' + attrs + ' opacity="' + opacity + '" fill="#1c1917" font-family="' + FONT + '" font-size="' + size + '" font-weight="' + (weight || 600) + '" transform="rotate(-24 240 200)">';
    for (var y = -160; y <= 560; y += size * 3.2) out += '<text x="-260" y="' + y.toFixed(0) + '">' + line + '</text>';
    return out + '</g>';
  }
  function brand(svg) {
    var out = markId(svg) +
      '<metadata data-rz="' + CODE_WORD + '">© Rideau Zebra Inc. rideauzebra.ca. Guide drawings and code: all rights reserved.</metadata>' +
      rows('rideauzebra.ca', 0.006, 14, 'data-rz-pattern', 500) +
      // the logo, 16 px tall, in the top right corner, quiet
      '<g data-rz-corner opacity=".42" transform="translate(' + (471 - 6115 * LOGO_S).toFixed(1) + ' 7) scale(' + LOGO_S + ') translate(-71 -243)">' + LOGO + '</g>';
    if (root.RZParts && root.RZParts.foreign) out += rows('rideauzebra.ca', 0.35, 30, 'data-rz-foreign');
    return out;
  }
  // Every guide registered in RZScenes, on the kit or not, is drawn through brand; rawFrame keeps the plain drawing.
  function wrapScene(sc) {
    if (!sc || typeof sc.frame !== 'function' || sc.rawFrame) return sc;
    var raw = sc.frame;
    sc.rawFrame = raw;
    sc.frame = function (t, copy, units) { return brand(raw.call(sc, t, copy, units)); };
    return sc;
  }
  var scenes = root.RZScenes || {};
  Object.keys(scenes).forEach(function (k) { wrapScene(scenes[k]); });
  if (typeof Proxy !== 'undefined' && !scenes.__rzBranded) {
    Object.defineProperty(scenes, '__rzBranded', { value: true });
    root.RZScenes = new Proxy(scenes, { set: function (o, k, v) { o[k] = wrapScene(v); return true; } });
  }
  function unbranded(sc, t, units, copy) { return (sc.rawFrame || sc.frame).call(sc, t, copy || {}, units); }

  root.RZParts = {
    OUT: OUT, fmt: fmt, textWidth: textWidth, add: add, cross: cross, frameOn: frameOn,
    mountBox: mountBox, blind: blind, blindGhost: blindGhost, tape: tape, line3d: line3d,
    value: value, tag: tag, bubble: bubble, callout: callout, depthCard: depthCard, VW: VW, VH: VH,
    zone: zone, place: place, aimed: aimed, shallow: shallow, brand: brand, watermarkId: watermarkId, unbranded: unbranded, WATERMARK_ID: WATERMARK_ID, CODE_WORD: CODE_WORD, pencil: pencil, drill: drill, screwdriver: screwdriver, screw: screw,
    mark: mark, dot: dot, hole: hole, bracket: bracket, bracketHoles: bracketHoles, bracketMarks: bracketMarks
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
/*
  The guide kit's beats: a guide is declared as steps of beats, never timed by hand.

    RZGuide('measure-outside-width', { title, setting: 'window', mount: 'outside', sill, from, values })
      .step((b) => b.look(SHOT).measure({ name: 'trim', from: HOOK, to: READ, read: 'trim' }))
      .step((b) => b.look(BACK).addEachSide({ line: 'trim', amount: 'extra' }).ghost().total({ … }))
      .step((b) => b.look(THREE_Q).blind({ roll: 'down-up' }))
      .register();

  A beat is one recurring moment with its length fixed in BEAT (the slowest the owner approved). Inside a step,
  beats run one after another; together() runs some at once and lasts as long as the longest; look(shot,
  { during }) moves the camera while another beat plays. A step lasts as long as its beats, and the guide's
  durations are those sums. What a beat leaves (a line, a mark) stays until a later beat clears it.

  values: { key: { in: Number, cm: Number } }, each measurement's number in both units: the drawing writes its own
  number in the unit shown (fmt), never an inch number relabelled. The guide's JSON words carry the same numbers
  (check.mjs compares them). from: the opening shot (the room); each look moves on from the one before.

  RZScenes[id] = { viewBox, durations, units, title, frame(t, copy, units), beats, values } — the player's contract,
  plus the beats ({ kind, start, length, parts }) and the values' numbers, for the checks. frame(t) is stateless: any t, any order.
*/
(function (root) {
  'use strict';
  var Z = root.RZ3D, P = root.RZParts, M = root.RZModels;

  var BEAT = {
    // the tape goes out, the close-up holds the reading, then it goes as the line draws; the value follows
    measure: { tapeIn: 300, pull: 1500, bubbleIn: 500, hold: 2500, out: 400, line: 800, valueAt: 500, value: 400, rest: 1500 },
    // a little added at an end of a line, with its value
    add: { line: 800, valueAt: 500, value: 400, rest: 200 },
    // the total's line and its dark value; the lines it sums fade as the next step starts
    total: { line: 800, valueAt: 500, value: 400, rest: 1000, clear: 400 },
    ghost: 3000, ghostFade: 500,
    lookMin: 1500, lookMax: 3500, lookPerIn: 25,
    blindFade: 800, blindDown: 3000, blindPause: 200, blindUp: 2500, blindRest: 1000, blindUpBy: 0.4,
    // installing (install-outside's approved timings): a pencil mark; a bracket held up and marked through, the
    // first slowly; the drill and the screwdriver at a hole, the first slowly; a bracket brought back; the clip-in
    mark: { in: 700, draw: 1200, out: 600 },
    markHoles: { slow: { up: 1000, slide: 800, dot0: 1900, dot1: 2100, away: 900, gone: 800, rest: 400 },
      quick: { up: 600, slide: 400, dot0: 700, dot1: 1000, away: 600, gone: 500, rest: 100 } },
    drill: { slow: { up: 300, dwell: 1400 }, quick: { up: 180, dwell: 500 }, depth: 1, appear: 400, near: 300, far: 800 },
    bitTape: { appear: 900, hold: 1000, wrap: 1500, away: 700 },
    // the depth card: the line flies in; each blind's row comes in on its own and is held as the close-up is
    compare: { box: 500, flyAt: 300, fly: 1100, rows: [3000, 7200], row: 1800, end: 12400, gone: 400 },
    screw: { slow: { up: 500, dwell: 1100 }, quick: { up: 350, dwell: 500 }, appear: 400, near: 300, far: 800 },
    bracket: { in: 300, move: 800 },
    lift: { fade: 800, up: 2500, rest: 1000 },
    clipIn: { on: 500, slide: 700, slid: 1900, set: 2200, swing: 4800, click: 6300, off: 8900, gone: 400, rest: 800 }
  };
  var VW = 480, VH = 400;
  var ROOM = { eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 };

  function dist(a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) + (a[2] - b[2]) * (a[2] - b[2])); }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function lookLength(a, b) {
    var d = Math.max(dist(a.eye, b.eye), dist(a.target, b.target), Math.abs((a.fov || 40) - (b.fov || 40)));
    return d < 0.01 ? 0 : Math.round(Z.clamp(BEAT.lookPerIn * d, BEAT.lookMin, BEAT.lookMax));
  }
  function addLength(o) { return Math.max(o.line, o.valueAt + o.value) + o.rest; }
  function lengthOf(kind, o) {
    var m = BEAT.measure;
    if (kind === 'measure') return m.tapeIn + m.pull + m.bubbleIn + m.hold + Math.max(m.out, m.line, m.valueAt + m.value) + m.rest;
    if (kind === 'add') return addLength(BEAT.add);
    if (kind === 'total') return addLength(BEAT.total);
    if (kind === 'ghost') return BEAT.ghost;
    if (kind === 'blind') return BEAT.blindFade + BEAT.blindDown + (o && o.roll === 'down' ? 0 : BEAT.blindPause + BEAT.blindUp) + BEAT.blindRest;
    if (kind === 'compare') return BEAT.compare.end;
    if (kind === 'mark') return BEAT.mark.in + BEAT.mark.draw + BEAT.mark.out;
    if (kind === 'markHoles') { var h = BEAT.markHoles[o && o.slow ? 'slow' : 'quick']; return 200 + h.up + h.slide + h.dot0 + h.dot1 + h.away + h.gone + h.rest; }
    if (kind === 'bracket') return BEAT.bracket.in + BEAT.bracket.move;
    if (kind === 'lift') return BEAT.lift.fade + BEAT.lift.up + BEAT.lift.rest;
    if (kind === 'clipIn') return BEAT.clipIn.off + BEAT.clipIn.gone + BEAT.clipIn.rest;
    throw new Error('lengthOf: no beat ' + kind);
  }
  function copy(o) { var c = {}; for (var k in o) c[k] = o[k]; return c; }
  // A line's opacity once a later beat has cleared it.
  function kept(line, t) {
    if (line.hideAt !== undefined && t >= line.hideAt) return 0; // it has become something else (the depth card's line)
    return line.clearAt === null ? 1 : 1 - Z.fade(t, line.clearAt, line.clearAt + BEAT.total.clear);
  }

  // ---------- the builder a step's function gets ----------
  function Builder(G, t, cam) { this.G = G; this.t = t; this.cam = cam; }
  Builder.prototype.add = function (beat) {
    beat.start = this.t;
    beat.index = this.G.beats.length;
    this.G.beats.push(beat);
    this.t += beat.length;
    return this;
  };
  Builder.prototype.value = function (key) {
    var v = this.G.values[key];
    if (!v || typeof v.in !== 'number' || typeof v.cm !== 'number') throw new Error(this.G.id + ': no value "' + key + '" in both units');
    return v;
  };
  Builder.prototype.line = function (name) {
    var l = this.G.lines[name];
    if (!l) throw new Error(this.G.id + ': no line "' + name + '"');
    return l;
  };

  // A camera move from where the camera is to shot { eye, target, fov }, eased. Its length comes from how far it
  // goes; with { during: fn }, it moves over the beats fn adds instead, and lasts as long as they do.
  Builder.prototype.look = function (shot, o) {
    var from = this.cam, start = this.t, L;
    if (o && o.during) {
      var inner = new Builder(this.G, start, from);
      o.during(inner);
      L = inner.t - start;
    } else L = lookLength(from, shot);
    this.G.shots.push({ t: start, eye: from.eye, target: from.target, fov: from.fov }, { t: start + L, eye: shot.eye, target: shot.target, fov: shot.fov });
    this.G.beats.push({ kind: 'look', start: start, length: L, index: this.G.beats.length });
    this.cam = shot;
    this.t = start + L;
    return this;
  };

  // Beats that run at once: each fn gets its own builder from now. The group lasts as long as the longest.
  Builder.prototype.together = function () {
    var start = this.t, end = start, cam = this.cam, G = this.G, self = this;
    Array.prototype.slice.call(arguments).forEach(function (fn) {
      var b = new Builder(G, start, self.cam);
      fn(b);
      end = Math.max(end, b.t);
      if (b.cam !== self.cam) cam = b.cam;
    });
    this.t = end;
    this.cam = cam;
    return this;
  };

  Builder.prototype.hold = function (ms) { return this.add({ kind: 'hold', length: ms }); };

  // Measure from `from` (where the tape is hooked) to `to` (where it is read), on the surface whose normal is
  // `face`. The close-up shows values[read] in the unit shown; then the line (lineAt { a, b }, or along the tape)
  // and its value stay, as `name`. off: the value's offset on screen; bubbleAt: a screen point for the close-up;
  // past: how far the blade goes past the reading (1.1 in); bendOut: see RZParts.tape. Where it is drawn in the
  // order (inside an opening, in front of the trim) is worked out from where it is (RZParts.zone).
  Builder.prototype.measure = function (o) {
    var G = this.G, B = BEAT.measure, v = this.value(o.read), face = o.face || [0, 0, 1];
    var d = sub(o.to, o.from), len = Math.sqrt(Z.dot(d, d)), f = P.frameOn(d, face);
    var lift = function (p) { return P.add(p, f.n, 0.05); };
    var ln = { a: o.lineAt ? o.lineAt.a : lift(o.from), b: o.lineAt ? o.lineAt.b : lift(o.to), tick: o.tick || f.w, read: o.read, clearAt: null };
    ln.mid = o.valueAt || Z.lerp3(ln.a, ln.b, 0.5);
    G.lines[o.name] = ln;
    var s = this.t, pullS = s + B.tapeIn, pullE = pullS + B.pull, holdS = pullE + B.bubbleIn, outS = holdS + B.hold;
    var toward = P.add(o.to, f.d, 1), id = G.id + '-' + G.beats.length, past = o.past === undefined ? 1.1 : o.past;
    return this.add({
      kind: 'measure', length: lengthOf('measure'), parts: copy(B), tape: { from: o.from, to: o.to, past: o.past === undefined ? 1.1 : o.past },
      draw: function (sc, t, c) {
        var op = Z.fade(t, s, pullS, outS, outS + B.out);
        if (op > 0) P.tape(sc, { hook: o.from, dir: d, face: face, length: Z.lerp(Math.min(2.6, len + past), len + past, Z.seg(t, pullS, pullE)), op: op, units: c.units, lip: o.lip, bendOut: o.bendOut });
        P.line3d(sc, { a: ln.a, b: ln.b, k: Z.seg(t, outS, outS + B.line), op: kept(ln, t), tick: ln.tick });
      },
      marks: function (cam, t, c) {
        var text = P.fmt(v[c.units], c.units, 'mark');
        return P.bubble(cam, { at: o.to, toward: toward, reading: v[c.units], unit: c.units, text: text, op: Z.fade(t, pullE, holdS, outS, outS + B.out), id: id, place: o.bubbleAt }) +
          P.value(cam, { at: ln.mid, text: text, off: o.off || [0, 20], op: Z.fade(t, outS + B.valueAt, outS + B.valueAt + B.value) * kept(ln, t) });
      }
    });
  };

  // A little added at the ends of a line: both ends (addEachSide) or its lower end (addBelow), values[amount] long,
  // each with its value beside it.
  function extend(b, o, ends) {
    var A = BEAT.add, ln = b.line(o.line), v = b.value(o.amount), s = b.t;
    var parts = ends.map(function (e) {
      var inner = e === 'a' ? ln.a : ln.b, other = e === 'a' ? ln.b : ln.a;
      var u = Z.norm(sub(inner, other));
      return { inner: inner, outer: P.add(inner, u, v.in) };
    });
    return b.add({
      kind: 'add', length: lengthOf('add'), parts: copy(A),
      draw: function (sc, t) {
        var k = Z.seg(t, s, s + A.line), op = kept(ln, t);
        parts.forEach(function (p) { P.line3d(sc, { a: p.inner, b: p.outer, k: k, op: op, tick: ln.tick }); });
      },
      marks: function (cam, t, c) {
        var op = Z.fade(t, s + A.valueAt, s + A.valueAt + A.value) * kept(ln, t), text = P.fmt(v[c.units], c.units, 'mark'), out = '';
        parts.forEach(function (p) {
          var off = o.off;
          if (!off) { // outward along the line on screen, clear of its end
            var qi = cam.project(p.inner), qo = cam.project(p.outer);
            if (!qi || !qo) return;
            var dx = qo[0] - qi[0], dy = qo[1] - qi[1], dl = Math.sqrt(dx * dx + dy * dy) || 1;
            off = [dx / dl * 30, dy / dl * 30];
          }
          out += P.value(cam, { at: p.outer, text: text, off: off, op: op, size: 13 });
        });
        return out;
      }
    });
  }
  Builder.prototype.addEachSide = function (o) { return extend(this, o, ['a', 'b']); };
  Builder.prototype.addBelow = function (o) {
    var ln = this.line(o.line);
    return extend(this, o, [ln.a[1] < ln.b[1] ? 'a' : 'b']);
  };

  // Half of a measured line: the line from its start to its middle, with values[value]; a tag (copy[tag]) at the
  // middle. The whole line goes. It stays as `name` until a later beat clears it.
  Builder.prototype.half = function (o) {
    var G = this.G, T = BEAT.total, ln = this.line(o.line), v = this.value(o.value), s = this.t, L = lengthOf('total');
    ln.clearAt = s;
    var mid = Z.lerp3(ln.a, ln.b, 0.5), h = { a: ln.a, b: mid, tick: ln.tick, clearAt: null };
    G.lines[o.name || 'half'] = h;
    return this.add({
      kind: 'half', length: L, parts: copy(T),
      draw: function (sc, t) { P.line3d(sc, { a: h.a, b: h.b, k: Z.seg(t, s, s + T.line), op: kept(h, t), tick: h.tick }); },
      marks: function (cam, t, c) {
        var op = Z.fade(t, s + T.valueAt, s + T.valueAt + T.value) * kept(h, t);
        return P.value(cam, { at: Z.lerp3(h.a, h.b, 0.5), text: P.fmt(v[c.units], c.units, 'mark'), off: o.off || [0, -18], op: op }) +
          (o.tag ? P.tag(cam, { at: mid, text: c.copy[o.tag] || o.tag, off: o.tagOff || [0, -40], op: op }) : '');
      }
    });
  };
  // Put lines away: they fade over the next moment.
  Builder.prototype.clear = function (o) {
    var G = this.G, s = this.t;
    (o.lines || []).forEach(function (name) { if (G.lines[name]) G.lines[name].clearAt = s; });
    return this.add({ kind: 'clear', length: 0 });
  };

  // Is the frame deep enough? The line just measured (`line`) moves into the depth card, then a row for a standard
  // blind (values[standard]) and one for a premium zebra (values[premium]), one at a time. The camera holds still.
  // Words from copy: yourFrame, standard, premium, fits, needsMore. The card goes as the next step starts.
  Builder.prototype.compare = function (o) {
    var C = BEAT.compare, ln = this.line(o.line), d = this.value(o.depth), sv = this.value(o.standard), pv = this.value(o.premium), s = this.t, e = s + C.end;
    ln.hideAt = s;
    return this.add({
      kind: 'compare', length: C.end, parts: copy(C),
      marks: function (cam, t, c) {
        var w = c.copy;
        return P.depthCard(cam, {
          from: { a: ln.a, b: ln.b }, depth: d, units: c.units, op: 1 - Z.fade(t, e, e + C.gone),
          rows: [{ name: w.standard || 'Standard blinds', need: sv }, { name: w.premium || 'Premium zebra', need: pv }],
          words: { frame: w.yourFrame, fits: w.fits, needs: w.needsMore },
          k: { box: Z.fade(t, s, s + C.box), fly: Z.clamp((t - s - C.flyAt) / C.fly, 0, 1), rows: C.rows.map(function (r) { return Z.clamp((t - s - r) / C.row, 0, 1); }) }
        });
      }
    });
  };

  // The outline of what gets made (box: the guide's own by default), for a while.
  // { top: true }: only the blind's top, where it clips in (an install guide's end); { stay: true }: it stays.
  Builder.prototype.ghost = function (o) {
    o = o || {};
    var G = this.G, box = o.box || G.box(), s = this.t, L = BEAT.ghost, F = BEAT.ghostFade;
    var clipped = box.installed;
    return this.add({
      kind: 'ghost', length: L,
      draw: function (sc, t) {
        var op = o.stay ? Z.fade(t, s, s + F) : Z.fade(t, s, s + F, s + L - F, s + L);
        if (o.top) { if (op > 0.001) sc.prism(Z.roundRect(clipped.zb, clipped.top - clipped.ch, clipped.zf, clipped.top, 0.9), clipped.x0, clipped.x1, { fill: '#c7d2fe', group: 'rz-ghost-top', groupOpacity: op * 0.45, layer: 5.3, sort: false }); }
        else P.blindGhost(sc, { box: box, op: op });
      }
    });
  };

  // The total: a line from `from` to `to` with its value, dark. The lines named in clears fade as it ends.
  Builder.prototype.total = function (o) {
    var G = this.G, T = BEAT.total, v = this.value(o.value), s = this.t, L = lengthOf('total');
    (o.clears || []).forEach(function (name) { G.lines[name] && (G.lines[name].clearAt = s + L); });
    var mid = o.valueAt || Z.lerp3(o.from, o.to, 0.5);
    return this.add({
      kind: 'total', length: L, parts: copy(T),
      draw: function (sc, t) { P.line3d(sc, { a: o.from, b: o.to, k: Z.seg(t, s, s + T.line), tick: o.tick || [0, 1, 0] }); },
      marks: function (cam, t, c) {
        return P.value(cam, { at: mid, text: P.fmt(v[c.units], c.units, 'mark'), dark: true, off: o.off || [0, -16], op: Z.fade(t, s + T.valueAt, s + T.valueAt + T.value) });
      }
    });
  };

  // The blind they order: it appears, comes all the way down, and (roll 'down-up') goes back up part way.
  // In a clip-in guide, it is the clipped-in blind that is pulled down to check it.
  Builder.prototype.blind = function (o) {
    o = o || {};
    var G = this.G, box = o.box || G.box(), s = this.t, downS = s + BEAT.blindFade, downE = downS + BEAT.blindDown;
    var upS = downE + BEAT.blindPause, upE = upS + BEAT.blindUp, up = o.roll !== 'down';
    if (G.clip && !o.box) {
      G.clip.check = { downS: downS, downE: downE, upS: upS, upE: upE, up: up };
      return this.add({ kind: 'blind', length: lengthOf('blind', o) });
    }
    return this.add({
      kind: 'blind', length: lengthOf('blind', o),
      draw: function (sc, t) {
        var drop = box.full * Z.seg(t, downS, downE);
        if (up && t >= upS) drop = box.full * (1 - BEAT.blindUpBy * Z.seg(t, upS, upE));
        P.blind(sc, { box: box, drop: drop, op: Z.fade(t, s, downS) });
      }
    });
  };

  // ---------- installing ----------
  var INTO = [0, 0, -1]; // tools point into the trim
  // The pencil's point at tip, lifted off the face by off; held as a hand holds it, the far end a little lower.
  function pencilAt(sc, tip, off, op) { P.pencil(sc, { tip: [tip[0], tip[1], tip[2] + off], aim: [0, 0.33, -1], op: op }); }
  function dab(t, t0) { return t < t0 - 300 ? 0 : t < t0 ? Z.seg(t, t0 - 300, t0) : t < t0 + 500 ? 1 : 1 - Z.seg(t, t0 + 500, t0 + 800); }
  function key(p) { return p.map(function (v) { return Math.round(v * 100); }).join(','); }

  // A pencil mark on the trim at `at`: the pencil comes in, draws a short line down (along, length), goes.
  Builder.prototype.mark = function (o) {
    var M0 = BEAT.mark, s = this.t, a = s + M0.in, b = a + M0.draw, e = b + M0.out;
    var along = o.along || [0, -1, 0], len = o.length || 1.6, face = o.face || [0, 0, 1];
    return this.add({
      kind: 'mark', length: lengthOf('mark'),
      draw: function (sc, t) {
        var k = Z.seg(t, a, b);
        P.mark(sc, { at: o.at, face: face, along: along, length: len, k: k });
        var op = Z.fade(t, s, s + 300, e - 300, e);
        if (op > 0) pencilAt(sc, P.add(o.at, along, len * k), 1.4 * (1 - Z.seg(t, s + 300, a)) + 1.4 * Z.seg(t, b, b + 300), op);
      }
    });
  };

  // A bracket held on its mark (x = at), low, slid up until its top is level with the top of the trim; the pencil
  // marks through its two screw holes; it comes away, the two dots stay. slow: the first, with its tag.
  Builder.prototype.markHoles = function (o) {
    var G = this.G, box = o.box || G.box(), h = BEAT.markHoles[o.slow ? 'slow' : 'quick'], H = P.bracketHoles(o.at, box);
    var up0 = this.t + 200, up1 = up0 + h.up, slide1 = up1 + h.slide, dot0 = slide1 + h.dot0, dot1 = dot0 + h.dot1;
    var away0 = dot1 + h.away, away1 = away0 + h.gone;
    H.forEach(function (p, j) { G.holes[key(p)] = { made: j ? dot1 : dot0, drilled: null }; });
    return this.add({
      kind: 'markHoles', length: lengthOf('markHoles', o),
      draw: function (sc, t) {
        var dz = 2.2 * (1 - Z.seg(t, up0, up1)) + 2.2 * Z.seg(t, away0, away1);
        P.bracket(sc, { kind: 'outside', at: [o.at], box: box, op: Z.fade(t, up0 - 200, up0 + 100, away0 + 400, away1), dz: dz, dy: 0.55 * (1 - Z.seg(t, up1, slide1)) });
        H.forEach(function (p) {
          var made = G.holes[key(p)];
          P.dot(sc, { at: p, op: Z.fade(t, made.made, made.made + 100, made.drilled || Infinity, (made.drilled || Infinity) + 100) });
        });
        var hy = Z.lerp(H[0][1], H[1][1], Z.seg(t, dot0 + 800, dot1 - 300)), lift = t < dot0 + 800 ? dab(t, dot0) : dab(t, dot1);
        var op = Z.fade(t, dot0 - 900, dot0 - 600, dot1 + 800, dot1 + 1100);
        if (op > 0) pencilAt(sc, [o.at, hy, box.face], 0.075 + 1.4 * (1 - lift), op);
      },
      marks: o.slow ? function (cam, t, c) {
        return P.tag(cam, { at: [o.at - 1.7, box.top, box.face], off: [-12, -26], text: c.copy.topTrim || 'Top level with the trim', op: Z.fade(t, slide1, slide1 + 400, dot0 - 600, dot0 - 200) });
      } : null
    });
  };

  // A tool going from hole to hole (the drill, the screwdriver): it moves from where it last was (or appears),
  // goes in along aim, dwells, comes back out. Consecutive visits share the tool: it only fades in at the first and
  // out after the last. o.follow: the camera moves to that shot while the tool travels.
  function toolBeat(b, kind, o, extra) {
    var G = b.G, T = BEAT[kind], h = T[o.slow ? 'slow' : 'quick'], aim = o.aim || INTO;
    var prev = G.tools[kind], s = b.t, joined = prev && prev.beat.start + prev.beat.length === s;
    var from = joined ? prev.at : o.at;
    var move = joined ? (Math.abs(prev.at[0] - o.at[0]) > 3 ? T.far : T.near) : T.appear;
    var a = s + move, touch = a + h.up, back = touch + h.dwell, e = back + h.up;
    var beat = {
      kind: kind, length: e - s, parts: copy(h), joined: joined, next: false,
      // where the tool's tip is at t: k 0 backed off .. 1 at the surface, and how far in
      tip: function (t) {
        var at = Z.lerp3(from, o.at, Z.seg(t, s, a));
        var k = t < touch ? Z.seg(t, a, touch) : t <= back ? 1 : 1 - Z.seg(t, back, e);
        return { at: at, k: k, aim: aim, a: a, touch: touch, back: back, e: e };
      }
    };
    if (joined) prev.beat.next = true;
    G.tools[kind] = { at: o.at, beat: beat };
    // follow: a shot the camera moves to while the tool travels to this hole (as the approved guides do)
    if (o.follow) {
      G.shots.push({ t: s, eye: b.cam.eye, target: b.cam.target, fov: b.cam.fov }, { t: a, eye: o.follow.eye, target: o.follow.target, fov: o.follow.fov });
      b.cam = o.follow;
    }
    extra(beat, { s: s, a: a, touch: touch, back: back, e: e, aim: aim });
    return b.add(beat);
  }
  function toolOp(beat, t) {
    var s = beat.start, e = s + beat.length;
    return (beat.joined ? 1 : Z.fade(t, s, s + 300)) * (beat.next ? (t < e ? 1 : 0) : 1 - Z.fade(t, e - 300, e));
  }
  // Before the first hole: a screw held against the bit, its point level with the bit's tip; a little painter's tape
  // wrapped round the bit at the screw's head; the screw away. From then on every hole goes in until the tape meets
  // the trim. at: the first hole (the drill waits backed off from it); length: the screw's, in inches.
  Builder.prototype.bitTape = function (o) {
    var G = this.G, T = BEAT.bitTape, s = this.t, aim = o.aim || INTO, len = o.length || 1.25;
    var tip = P.add(o.at, aim, -1.6), held = s + T.appear, wrap = held + T.hold, away = wrap + T.wrap, e = away + T.away;
    G.bitTape = { length: len, wrapped: wrap };
    var beat = {
      kind: 'bitTape', length: e - s, joined: false, next: false,
      draw: function (sc, t, c) {
        if (t < e || !beat.next) P.drill(sc, { tip: tip, aim: aim, op: Z.fade(t, s, s + 300) * (beat.next ? 1 : 1 - Z.fade(t, e - 300, e)), tapeAt: len, tapeK: Z.seg(t, wrap, wrap + 400) }); // the drill beat takes it from here
        // beside the bit across the line of sight, so its point reads level with the tip and its head with the tape
        // from wherever the camera is (an offset toward or away from the camera would slide it along the bit)
        var side = Z.norm(P.cross(aim, Z.sub(c.cam.eye, tip)));
        var off = 1.2 * (1 - Z.seg(t, held - 600, held)) + 1.2 * Z.seg(t, away, away + 500);
        P.screw(sc, { at: P.add(tip, side, 0.42 + off), aim: aim, depth: 0, op: Z.fade(t, held - 600, held - 200, away, away + 500) });
      },
      marks: function (cam, t, c) {
        return P.callout(cam, { at: P.add(tip, aim, -len - 0.14), text: c.copy.depthTape || 'Tape at the screw’s length', side: -1, dy: 30, op: Z.fade(t, wrap + 200, wrap + 600, e + 1500, e + 1900) });
      }
    };
    G.tools.drill = { at: o.at, beat: beat };
    return this.add(beat);
  };
  // Drill a pilot hole at `at` (the dot there becomes a hole). bit: a value key; its size shows by the bit.
  Builder.prototype.drill = function (o) {
    var G = this.G, tp = G.bitTape, D = tp ? tp.length : BEAT.drill.depth, hk = G.holes[key(o.at)], v = o.bit ? this.value(o.bit) : null;
    return toolBeat(this, 'drill', o, function (beat, T) {
      if (hk) hk.drilled = T.touch + 250;
      beat.draw = function (sc, t) {
        var op = toolOp(beat, t);
        if (!hk) P.hole(sc, { at: o.at, op: Z.fade(t, T.touch + 250, T.touch + 350) });
        else P.hole(sc, { at: o.at, op: Z.fade(t, hk.drilled, hk.drilled + 100) });
        if (op <= 0.001) return;
        var p = beat.tip(t), into = t < T.touch ? -1.6 * (1 - p.k) : t <= T.back ? D * Z.seg(t, T.touch, T.touch + (T.back - T.touch) * 0.75) : D - (D + 1.6) * Z.seg(t, T.back, T.e);
        P.drill(sc, { tip: P.add(p.at, T.aim, into), aim: T.aim, sunk: Math.max(0, into), op: op, tapeAt: tp ? tp.length : 0 });
      };
      if (v) beat.marks = function (cam, t, c) {
        var text = (c.copy.bit || '{bit} bit').replace('{bit}', P.fmt(v[c.units], c.units, 'mark'));
        return P.value(cam, { at: P.add(o.at, T.aim, -2.2), text: text, off: [44, -30], dark: true, op: Z.fade(t, T.s + 200, T.a, T.e - 200, T.e + 300) });
      };
    });
  };
  // A screw on the tip of the screwdriver, through the bracket at `at`, turned in until its head is home. It stays.
  Builder.prototype.screw = function (o) {
    return toolBeat(this, 'screw', o, function (beat, T) {
      beat.draw = function (sc, t) {
        // the screw's point: held off the hole on the screwdriver's tip, then at the hole as it turns in (sink)
        var p = beat.tip(t), sink = t < T.touch ? 0 : Z.seg(t, T.touch, T.back), turn = sink * 6 * Math.PI;
        var point = P.add(p.at, T.aim, -1.4 * (1 - p.k)), head = P.add(point, T.aim, -1.25 * (1 - sink));
        if (t >= T.back) P.screw(sc, { at: o.at, aim: T.aim, depth: 1, turn: 6 * Math.PI });
        var op = toolOp(beat, t);
        if (op <= 0.001) return;
        if (t < T.back) P.screw(sc, { at: point, aim: T.aim, depth: sink, turn: turn, op: op * Z.fade(t, T.s, T.s + 250) });
        P.screwdriver(sc, { tip: P.add(head, T.aim, -0.06), aim: T.aim, turn: turn, op: op });
      };
    });
  };
  // A bracket brought back to the trim on its mark (x = at), where it stays.
  Builder.prototype.bracket = function (o) {
    var box = o.box || this.G.box(), s = this.t, B0 = BEAT.bracket;
    return this.add({
      kind: 'bracket', length: lengthOf('bracket'),
      draw: function (sc, t) { P.bracket(sc, { kind: 'outside', at: [o.at], box: box, op: Z.fade(t, s, s + B0.in), dz: 2.2 * (1 - Z.seg(t, s, s + B0.in + B0.move)) }); }
    });
  };

  // ---------- clipping the blind in (the moment of install-clip-in-outside) ----------
  // The brackets already up, screwed to the trim. Their spring clips give as the blind clicks in.
  Builder.prototype.bracketsUp = function (o) {
    var G = this.G, box = (o && o.box) || G.box();
    return this.add({
      kind: 'bracketsUp', length: 0,
      draw: function (sc, t) {
        var p = G.clip ? clipPose(G.clip, t) : {};
        P.bracketMarks(box).forEach(function (x) {
          P.bracket(sc, { kind: 'outside', at: [x], box: box, hook: 'back', bend: p.bend });
          P.bracketHoles(x, box).forEach(function (h) { P.screw(sc, { at: [h[0], h[1], h[2] + 0.01], aim: INTO, depth: 1, turn: 2, layer: 5.12 }); }); // under the blind's top
        });
      }
    });
  };
  var TILT = 16, sH = -1; // the blind is tipped while it goes up; the hook is at the back (sH -1), as indoors
  // Where the blind is at t: lifted (dy), slid out from the hook (dz), tipped (deg); the clip's bend; what meets.
  function clipPose(C, t) {
    var L = BEAT.lift, K = BEAT.clipIn, l0 = C.lift + L.fade, c0 = C.clip === null ? Infinity : C.clip;
    var dy = Z.lerp(-9, 0.08, Z.seg(t, l0, l0 + L.up)) - 0.08 * Z.seg(t, c0 + K.slid, c0 + K.set);
    var dz = -sH * 0.35 * (1 - Z.seg(t, c0 + K.slide, c0 + K.slid));
    var k = Z.seg(t, c0 + K.swing, c0 + K.click), sw = c0 + K.swing, ck = c0 + K.click;
    var bump = t > sw && t < ck ? Math.sin(Math.PI * Z.clamp(((t - sw) / (ck - sw) - 0.62) / 0.38, 0, 1)) : 0;
    var settle = t > ck && t < ck + 260 ? Math.sin((t - ck) / 260 * Math.PI) * 0.05 : 0;
    return { dy: dy + settle, dz: dz, deg: -sH * TILT * (1 - k), bend: bump,
      hook: Z.fade(t, c0 + K.slide, c0 + K.slide + 400, sw, sw + 400), clip: Z.fade(t, sw + 500, sw + 900, c0 + K.off, c0 + K.off + 400) };
  }
  // The blind with its top's lips and end caps, built at the approved true depth, tipped about where its back lip
  // rests on the hook, then made as shallow as the box (as the bracket is).
  function blindAt(sc, C, p, x0, x1, drop, op, only, tint) {
    var I = root.RZInstall, OI = root.RZOutsideInstall, M0 = root.RZModels, zb = OI.ZB, zf = OI.ZF, ct = OI.CT;
    var g = I.geom(zb, zf), tilt = I.tiltX(p.deg, ct + 0.22, g.rb + sH * 0.2, p.dy, p.dz), mz = P.shallow(C.box), dy = C.box.bracketTop - OI.TOP;
    var hi = tint ? { back: p.hook, front: p.clip } : {};
    P.place(sc, function (tmp) {
      M0.blind(tmp, { x0: x0, x1: x1, top: ct, zf: zf, zb: zb, drop: drop, opacity: op, layer: 2 });
      if (tint) I.lips(tmp, x0 + 0.1, x1 - 0.1, ct, zb, zf, { opacity: op, hi: hi });
      I.endCaps(tmp, x0, x1, ct, zb, zf, { opacity: op, only: only });
    }, function (q) { var r = tilt(q); return [r[0], r[1] + dy, mz(r[2])]; });
  }
  function clipDrop(C, t) {
    if (!C.check) return 0;
    var k = C.check, full = C.box.installed.full - 0.06;
    var d = full * Z.seg(t, k.downS, k.downE);
    return k.up && t >= k.upS ? full * (1 - BEAT.blindUpBy * Z.seg(t, k.upS, k.upE)) : d;
  }
  // The blind lifted, tipped, up under the brackets.
  Builder.prototype.lift = function (o) {
    var G = this.G, C = G.clip = { box: (o && o.box) || G.box(), lift: this.t, clip: null, check: null };
    var bx = C.box;
    return this.add({
      kind: 'lift', length: lengthOf('lift'),
      draw: function (sc, t) {
        var n = sc.items.length;
        blindAt(sc, C, clipPose(C, t), bx.x0, bx.x1, clipDrop(C, t), Z.fade(t, C.lift, C.lift + BEAT.lift.fade));
        for (var i = n; i < sc.items.length; i++) { var st = sc.items[i].st; if (st.layer < 5) st.layer += 3.2; }
      }
    });
  };
  // Hook the back, then click the front: a close-up of the left end, in its own frame, shows what meets what.
  Builder.prototype.clipIn = function () {
    var G = this.G, C = G.clip, K = BEAT.clipIn, s = this.t;
    if (!C) throw new Error(G.id + ': clipIn needs lift first');
    C.clip = s;
    var box = C.box, x = P.bracketMarks(box)[0], ct = box.installed.top, zc = (box.zb + box.zf) / 2;
    var IW = 270, IH = 186, IX = 12, IY = 204;
    var cam2 = new Z.Camera([x - 12, ct + 0.9, zc + 4.8], [x + 1.6, ct - 1.2, zc - 1.0], 29, IW, IH);
    return this.add({
      kind: 'clipIn', length: lengthOf('clipIn'),
      marks: function (cam, t, c) {
        var op = Z.fade(t, s, s + K.on, s + K.off, s + K.off + K.gone);
        if (op <= 0.001) return '';
        var p = clipPose(C, t), s2 = new Z.Scene(), w = c.copy;
        root.RZModels.room(s2);
        root.RZModels.windowFrame(s2);
        P.bracket(s2, { kind: 'outside', at: [x], box: box, hook: 'back', bend: p.bend, hi: { hook: p.hook, clip: p.clip } });
        var n = s2.items.length;
        blindAt(s2, C, p, box.x0, box.x0 + 24, 0, 1, 'left', true);
        for (var i = n; i < s2.items.length; i++) { var st = s2.items[i].st; if (st.layer < 5) st.layer += 3.2; }
        var hooked = Z.fade(t, s + K.set + 100, s + K.set + 450, s + K.swing, s + K.swing + 300), click = Z.fade(t, s + K.click, s + K.click + 350);
        var word = function (x0, anchor, text) { return '<text x="' + x0 + '" y="' + (IY + 20) + '"' + (anchor ? ' text-anchor="end"' : '') + ' font-family="' + Z.FONT + '" font-size="11" font-weight="600" letter-spacing=".08em" fill="#78716c">' + Z.esc(text.toUpperCase()) + '</text>'; };
        var tags = word(IX + 12, false, w.back || 'Back') + word(IX + IW - 12, true, w.front || 'Front');
        if (hooked > 0) tags += Z.tag(IX + 62, IY + IH - 20, w.hooked || 'Hooked', { opacity: hooked });
        if (click > 0) tags += Z.tag(IX + IW - 62, IY + IH - 20, w.click || 'Click', { opacity: click });
        var at = cam.project([x, ct, zc]), lead = at ? '<line x1="' + at[0].toFixed(1) + '" y1="' + at[1].toFixed(1) + '" x2="' + (IX + IW * 0.55) + '" y2="' + IY + '" stroke="#1c1917" stroke-width="1"/><circle cx="' + at[0].toFixed(1) + '" cy="' + at[1].toFixed(1) + '" r="2.6" fill="#1c1917"/>' : '';
        return '<g opacity="' + op.toFixed(2) + '">' + lead +
          '<rect x="' + IX + '" y="' + IY + '" width="' + IW + '" height="' + IH + '" rx="10" fill="#fff" filter="url(#rz-lift)"/>' +
          '<svg x="' + IX + '" y="' + IY + '" width="' + IW + '" height="' + IH + '" viewBox="0 0 ' + IW + ' ' + IH + '">' + s2.render(cam2) + '</svg>' +
          '<rect x="' + IX + '" y="' + IY + '" width="' + IW + '" height="' + IH + '" rx="10" fill="none" stroke="#a8a29e" stroke-width="1"/>' + tags + '</g>';
      }
    });
  };

  // ---------- the guide ----------
  function RZGuide(id, opts) {
    opts = opts || {};
    var from = opts.from || ROOM, boxCache = null;
    var G = {
      id: id, values: opts.values || {}, beats: [], lines: {}, holes: {}, tools: {}, clip: null, durations: [], t: 0, cam: from,
      shots: [{ t: 0, eye: from.eye, target: from.target, fov: from.fov }],
      box: function () { return boxCache || (boxCache = P.mountBox(opts.mount, opts.setting, { sill: opts.sill })); }
    };
    var api = {
      step: function (fn) {
        var b = new Builder(G, G.t, G.cam);
        fn(b);
        G.durations.push(b.t - G.t);
        G.t = b.t;
        G.cam = b.cam;
        return api;
      },
      register: function () {
        var shots = G.shots.slice().sort(function (a, b) { return a.t - b.t; });
        var beats = G.beats.slice();
        root.RZScenes[id] = {
          viewBox: '0 0 ' + VW + ' ' + VH,
          durations: G.durations.slice(),
          units: ['in', 'cm'],
          title: opts.title,
          values: G.values,
          beats: beats.map(function (b) { return { kind: b.kind, start: b.start, length: b.length, parts: b.parts, tape: b.tape }; }),
          frame: function (t, copyWords, units) {
            var c = { units: units === 'cm' ? 'cm' : 'in', copy: copyWords || {} };
            var cam = Z.cameraAt(shots, t, VW, VH), sc = new Z.Scene();
            c.cam = cam; // a beat may need where the camera is (to hold something beside another across the line of sight)
            if (opts.setting === 'patio') { root.RZPatio.room(sc); root.RZPatio.door(sc); }
            else { M.room(sc); M.windowFrame(sc, { sill: opts.sill !== false }); }
            beats.forEach(function (b) { if (b.draw && t >= b.start) b.draw(sc, t, c); });
            P.zone(sc, { front: opts.setting === 'patio' ? root.RZPatio.D.front : M.WIN.front }); // tapes and tools take their place
            var out = sc.render(cam);
            beats.forEach(function (b) { if (b.marks && t >= b.start) out += b.marks(cam, t, c); });
            return out;
          }
        };
        return root.RZScenes[id];
      }
    };
    return api;
  }
  RZGuide.BEAT = BEAT;
  RZGuide.ROOM = ROOM;
  RZGuide.lookLength = lookLength;
  RZGuide.lengthOf = lengthOf;
  root.RZGuide = RZGuide;
  root.RZScenes = root.RZScenes || {};
})(typeof window !== 'undefined' ? window : globalThis);

/*
  © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved.

  The theme's guard, joined to the end of assets/guide-kit.js by scripts/sync-guides.mjs (never in the gallery).
  At home (the store, its Shopify previews, a local copy) it does nothing. Anywhere else, the guides have been
  lifted, so:
    - every frame draws "rideauzebra.ca" over it (RZParts.foreign, read by RZParts.brand);
    - once per visit, one event goes to the store's own Google Analytics 4 property, "guide_elsewhere", carrying the
      address of the page (its origin and path, never its query): GA4's reports then show where the guides run,
      filtered by hostname. No cookie is set; the client id is random each time.
*/
(function (root) {
  'use strict';
  var HOME = ['rideauzebra.ca', 'www.rideauzebra.ca', 'rideau-zebra.myshopify.com', 'localhost', '127.0.0.1', '[::1]'];
  var PREVIEW = /\.shopifypreview\.com$/;
  var GA = 'G-KGG6TWJPM9', ENDPOINT = 'https://www.google-analytics.com/g/collect';

  function allowed(host) {
    host = String(host || '').toLowerCase();
    return HOME.indexOf(host) >= 0 || PREVIEW.test(host);
  }
  function reportUrl(loc) {
    var cid = Math.floor(Math.random() * 2147483647) + '.' + Math.floor(Date.now() / 1000);
    var q = { v: '2', tid: GA, cid: cid, en: 'guide_elsewhere', dl: loc.origin + loc.pathname, 'ep.host': loc.hostname, _s: '1' };
    return ENDPOINT + '?' + Object.keys(q).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(q[k]); }).join('&');
  }
  function report(loc) {
    try {
      var store = root.sessionStorage;
      if (store && store.getItem('rz-guide-elsewhere')) return;
      if (store) store.setItem('rz-guide-elsewhere', '1');
    } catch (e) { /* storage blocked: still report, once per load */ }
    try {
      var url = reportUrl(loc);
      if (root.navigator && root.navigator.sendBeacon) root.navigator.sendBeacon(url);
      else if (root.fetch) root.fetch(url, { method: 'POST', mode: 'no-cors', keepalive: true });
    } catch (e) { /* never break the page */ }
  }

  root.RZGuard = { allowed: allowed, reportUrl: reportUrl };
  var loc = root.location;
  if (loc && !allowed(loc.hostname)) {
    if (root.RZParts) root.RZParts.foreign = true;
    report(loc);
  }
})(typeof window !== 'undefined' ? window : globalThis);
