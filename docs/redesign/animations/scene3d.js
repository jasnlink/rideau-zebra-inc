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
