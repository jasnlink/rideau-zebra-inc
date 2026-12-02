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
