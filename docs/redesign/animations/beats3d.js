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
    blindFade: 800, blindDown: 3000, blindPause: 200, blindUp: 2500, blindRest: 1000, blindUpBy: 0.4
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
    throw new Error('lengthOf: no beat ' + kind);
  }
  function copy(o) { var c = {}; for (var k in o) c[k] = o[k]; return c; }
  // A line's opacity once a later beat has cleared it.
  function kept(line, t) { return line.clearAt === null ? 1 : 1 - Z.fade(t, line.clearAt, line.clearAt + BEAT.total.clear); }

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
  // past: how far the blade goes past the reading (1.1 in); bendOut: see RZParts.tape.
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
      kind: 'measure', length: lengthOf('measure'), parts: copy(B),
      draw: function (sc, t, c) {
        var op = Z.fade(t, s, pullS, outS, outS + B.out);
        if (op > 0) P.tape(sc, { hook: o.from, dir: d, face: face, length: Z.lerp(2.6, len + past, Z.seg(t, pullS, pullE)), op: op, units: c.units, lip: o.lip, bendOut: o.bendOut });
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

  // The outline of what gets made (box: the guide's own by default), for a while.
  Builder.prototype.ghost = function (o) {
    var G = this.G, box = (o && o.box) || G.box(), s = this.t, L = BEAT.ghost, F = BEAT.ghostFade;
    return this.add({
      kind: 'ghost', length: L,
      draw: function (sc, t) { P.blindGhost(sc, { box: box, op: Z.fade(t, s, s + F, s + L - F, s + L) }); }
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
  Builder.prototype.blind = function (o) {
    o = o || {};
    var G = this.G, box = o.box || G.box(), s = this.t, downS = s + BEAT.blindFade, downE = downS + BEAT.blindDown;
    var upS = downE + BEAT.blindPause, upE = upS + BEAT.blindUp, up = o.roll !== 'down';
    return this.add({
      kind: 'blind', length: lengthOf('blind', o),
      draw: function (sc, t) {
        var drop = box.full * Z.seg(t, downS, downE);
        if (up && t >= upS) drop = box.full * (1 - BEAT.blindUpBy * Z.seg(t, upS, upE));
        P.blind(sc, { box: box, drop: drop, op: Z.fade(t, s, downS) });
      }
    });
  };

  // ---------- the guide ----------
  function RZGuide(id, opts) {
    opts = opts || {};
    var from = opts.from || ROOM, boxCache = null;
    var G = {
      id: id, values: opts.values || {}, beats: [], lines: {}, durations: [], t: 0, cam: from,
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
          beats: beats.map(function (b) { return { kind: b.kind, start: b.start, length: b.length, parts: b.parts }; }),
          frame: function (t, copyWords, units) {
            var c = { units: units === 'cm' ? 'cm' : 'in', copy: copyWords || {} };
            var cam = Z.cameraAt(shots, t, VW, VH), sc = new Z.Scene();
            if (opts.setting === 'patio') { root.RZPatio.room(sc); root.RZPatio.door(sc); }
            else { M.room(sc); M.windowFrame(sc, { sill: opts.sill !== false }); }
            beats.forEach(function (b) { if (b.draw && t >= b.start) b.draw(sc, t, c); });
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
