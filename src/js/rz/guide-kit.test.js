import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { rectBoxes, inside } from '../../../docs/redesign/animations/marks.mjs';

// The guide kit, run as the browser runs it: the engine, the models, the parts and the beats, in that order.
const A = new URL('../../../docs/redesign/animations/', import.meta.url);
const KIT = ['scene3d.js', 'models3d.js', 'parts3d.js', 'beats3d.js'];
function loadKit() {
  const sb = vm.createContext({});
  for (const f of KIT) if (existsSync(new URL(f, A))) vm.runInContext(readFileSync(new URL(f, A), 'utf8'), sb, { filename: f });
  return sb;
}
const BAD = /NaN|undefined|Infinity/;
const kit = loadKit();
const P = kit.RZParts;

test('fmt writes both units', () => {
  assert.equal(P.fmt(41.5, 'in', 'mark'), '41 ½″');
  assert.equal(P.fmt(53.75, 'in', 'words'), '53 ¾ in');
  assert.equal(P.fmt(2, 'in', 'words'), '2 in');
  assert.equal(P.fmt(0.125, 'in', 'words'), '⅛ in');
  assert.equal(P.fmt(105.4, 'cm', 'words'), '105.4 cm');
  assert.equal(P.fmt(5, 'cm', 'mark'), '5 cm');
  assert.equal(P.fmt(105.4, 'cm', 'words', 'fr'), '105,4 cm');
  assert.equal(P.fmt(41.5, 'in', 'words', 'fr'), '41 ½ po');
});

test('on a French page the picture writes a decimal comma without being told the language', () => {
  const sb = vm.createContext({ document: { documentElement: { lang: 'fr' } } });
  for (const f of KIT) if (existsSync(new URL(f, A))) vm.runInContext(readFileSync(new URL(f, A), 'utf8'), sb, { filename: f });
  assert.equal(sb.RZParts.fmt(9.5, 'cm', 'mark'), '9,5 cm');
  assert.equal(sb.RZParts.fmt(9.5, 'cm', 'mark', 'en'), '9.5 cm');
});

test('the outside blind sits on the trim', () => {
  const b = P.mountBox('outside', 'window');
  assert.equal(b.x0, -5.25);
  assert.equal(b.x1, 40.25);
  assert.equal(b.top, 81.25);
  assert.ok(b.zb >= 0.75, 'its back is on the trim face, not in it');
  assert.ok(b.zf - 0.7 <= 1.75, 'its fabric is behind the sill nose');
});

test('all the way down it rests on the sill, or 2 in under the trim', () => {
  const b = P.mountBox('outside', 'window');
  assert.equal(b.top - b.ch - b.full, 30);
  const n = P.mountBox('outside', 'window', { sill: false });
  assert.equal(n.top - n.ch - n.full, 24.75);
});

test('a tape runs any way', () => {
  const cam = new kit.RZ3D.Camera([17.5, 60, 90], [17.5, 60, 0], 40, 480, 400);
  for (const dir of [[1, 0, 0], [0, -1, 0], [0, 0, -1], [0.6, -0.8, 0]]) {
    const s = new kit.RZ3D.Scene();
    P.tape(s, { hook: [10, 70, 1], dir, face: [0, 0, 1], length: 20, op: 1, units: 'in' });
    const svg = s.render(cam);
    assert.doesNotMatch(svg, BAD, String(dir));
    assert.ok(s.items.length > 3, String(dir));
  }
});

test('the bubble stays in the drawing', () => {
  const cam = new kit.RZ3D.Camera([17.5, 60, 90], [17.5, 60, 0], 40, 480, 400);
  // world points that land near each corner of the picture, and the middle
  for (const at of [[-12, 84, 0], [47, 84, 0], [-12, 36, 0], [47, 36, 0], [17.5, 60, 0]]) {
    for (const toward of [[at[0] - 1, at[1], at[2]], [at[0], at[1] - 1, at[2]]]) {
      const svg = P.bubble(cam, { at, toward, reading: 41.5, unit: 'in', text: '41 ½″', op: 1, id: 't' });
      const boxes = rectBoxes(svg);
      assert.ok(boxes.length > 0);
      for (const b of boxes) assert.ok(inside(b, 480, 400), `${at} → ${JSON.stringify(b)}`);
    }
  }
});

test('value labels and tags are placed where asked, clear of the point', () => {
  const cam = new kit.RZ3D.Camera([17.5, 60, 90], [17.5, 60, 0], 40, 480, 400);
  const q = cam.project([17.5, 60, 0]);
  const v = rectBoxes(P.value(cam, { at: [17.5, 60, 0], text: '41 ½″', off: [0, 20] }))[0];
  assert.ok(Math.abs((v.y0 + v.y1) / 2 - (q[1] + 20)) < 0.6);
  assert.equal(P.value(cam, { at: [17.5, 60, 0], text: 'x', op: 0 }), '');
  assert.match(P.tag(cam, { at: [17.5, 60, 0], text: 'Fits' }), /FITS/);
});

// ---------- beats (beats3d.js) ----------
const G = kit.RZGuide;
const ROOM = { eye: [17.5, 50, 205], target: [17.5, 47, 0], fov: 38 };
const TRIM = { eye: [17.5, 84, 66], target: [17.5, 73.5, 0], fov: 40 };
const VALUES = { trim: { in: 41.5, cm: 105.4 }, extra: { in: 2, cm: 5 }, total: { in: 45.5, cm: 115.4 } };
const across = { name: 'trim', from: [38.25, 79.625, 0.75], to: [-3.25, 79.625, 0.75], read: 'trim' };
function oneStep(id, measure) {
  G(id, { title: id, setting: 'window', mount: 'outside', from: ROOM, values: VALUES }).step((b) => b.look(TRIM).measure(measure)).register();
  return kit.RZScenes[id];
}

test('durations add up from the beats', () => {
  const sc = oneStep('t-durations', across);
  assert.equal(sc.durations[0], G.lookLength(ROOM, TRIM) + G.lengthOf('measure'));
  const m = G.BEAT.measure; // the close-up goes as the line draws; the value follows; then it rests
  assert.equal(G.lengthOf('measure'), m.tapeIn + m.pull + m.bubbleIn + m.hold + Math.max(m.out, m.line, m.valueAt + m.value) + m.rest);
  assert.deepEqual([...sc.units], ['in', 'cm']);
  assert.equal(sc.viewBox, '0 0 480 400');
});

test('together lasts as long as its longest', () => {
  G('t-together', { title: 't', setting: 'window', mount: 'outside', from: ROOM, values: VALUES })
    .step((b) => b.together((x) => x.hold(1000), (x) => x.hold(2500))).register();
  assert.deepEqual([...kit.RZScenes['t-together'].durations], [2500]);
});

test('every measure beat has the same length', () => {
  const short = oneStep('t-short', { name: 'a', from: [0, 60, 0.75], to: [10, 60, 0.75], read: 'extra' });
  const long = oneStep('t-long', across);
  const len = (sc) => [...sc.beats.filter((b) => b.kind === 'measure').map((b) => b.length)];
  assert.deepEqual(len(short), [G.lengthOf('measure')]);
  assert.deepEqual(len(long), len(short));
});

test('frames are stateless', () => {
  const sc = oneStep('t-stateless', across);
  const a = sc.frame(9000, {}, 'in'); sc.frame(100, {}, 'cm'); const b = sc.frame(9000, {}, 'in');
  assert.equal(a, b);
  assert.doesNotMatch(a, BAD);
});

test('the line stays, the bubble goes', () => {
  const sc = oneStep('t-line', across);
  const m = sc.beats.find((b) => b.kind === 'measure');
  const svg = sc.frame(m.start + m.length + 50, {}, 'in');
  assert.match(svg, /#4f46e5/);
  assert.doesNotMatch(svg, /rz-zoom-/);
});

test('centimetres draw their own number', () => {
  const sc = oneStep('t-cm', across);
  const m = sc.beats.find((b) => b.kind === 'measure'), P0 = G.BEAT.measure;
  const mid = m.start + P0.tapeIn + P0.pull + P0.bubbleIn + P0.hold / 2;
  assert.match(sc.frame(mid, {}, 'cm'), /105\.4 cm/);
  assert.match(sc.frame(mid, {}, 'in'), /41 ½″/);
});

test('a value label fades before the edge, never cut by it', () => {
  const cam = new kit.RZ3D.Camera([17.5, 60, 90], [17.5, 60, 0], 40, 480, 400);
  const q = cam.project([17.5, 60, 0]);
  for (const dx of [-q[0] - 10, -q[0] + 5, -q[0] + 20, -q[0] + 60]) {
    const svg = P.value(cam, { at: [17.5, 60, 0], text: '41 ½″', off: [dx, 0] });
    for (const b of rectBoxes(svg)) assert.ok(inside(b), `${dx}: ${JSON.stringify(b)}`);
  }
  assert.equal(P.value(cam, { at: [17.5, 60, 0], text: '41 ½″', off: [-q[0] + 5, 0] }), '');
});

test('a tape pulled down to the sill bends out over it, its case in front of the sill', () => {
  const s = new kit.RZ3D.Scene();
  P.tape(s, { hook: [36.6, 81.25, 0.75], dir: [0, -1, 0], face: [0, 0, 1], length: 51.25, past: 0, bendOut: 1.4, op: 1, units: 'in' });
  const pts = s.items.filter((it) => it.kind === 'face').flatMap((it) => it.rings[0]);
  // nothing goes below the sill's top while behind its nose (the sill is y 29–30, z 0–2)
  for (const p of pts) assert.ok(!(p[1] < 29.99 && p[2] < 2), JSON.stringify(p));
});

test('the patio blind goes on the casing to the floor', () => {
  const D = kit.RZPatio.D, b = P.mountBox('outside', 'patio');
  assert.equal(b.top, D.h + D.trim);
  assert.equal(b.x0, -D.trim - 2);
  assert.equal(b.x1, D.w + D.trim + 2);
  // today's measure-patio-outside-height stops the rail 0.1 in above the floor
  assert.ok(Math.abs(b.top - b.ch - b.full - 0.1) < 1e-9);
  assert.ok(b.zb >= D.front && b.zf - 0.7 <= 1.75);
});

// ---------- tools and install (Task 8) ----------
const CAM = () => new kit.RZ3D.Camera([10, 82, 30], [12, 80, 0], 40, 480, 400);
test('tools point any way', () => {
  for (const aim of [[0, 0, -1], [0, 1, 0]]) {
    const s = new kit.RZ3D.Scene();
    P.pencil(s, { tip: [12, 80, 0.75], aim, op: 1 });
    P.drill(s, { tip: [12, 80, 0.75], aim, op: 1 });
    P.screwdriver(s, { tip: [12, 80, 0.75], aim, turn: 0.4, op: 1 });
    P.screw(s, { at: [12, 80, 0.75], aim, depth: 0.5, turn: 0.4, op: 1 });
    P.bracket(s, { kind: 'outside', at: [12], box: P.mountBox('outside', 'window'), op: 1 });
    P.mark(s, { at: [12, 81.25, 0.75], face: [0, 0, 1], op: 1 });
    P.dot(s, { at: [12, 80, 0.75], face: [0, 0, 1], op: 1 });
    P.hole(s, { at: [12, 79.5, 0.75], face: [0, 0, 1], op: 1 });
    const svg = s.render(CAM());
    assert.doesNotMatch(svg, BAD, String(aim));
    assert.ok(s.items.length > 20);
  }
});

test('brackets 1 in in from the trim, a middle one when wide', () => {
  assert.deepEqual([...P.bracketMarks(P.mountBox('outside', 'window'))], [-2.25, 17.5, 37.25]);
  assert.deepEqual([...P.bracketMarks({ x0: -2, x1: 22 })], [1, 19]);
});

test('an outside bracket sits on the trim, its top level with the top of the trim', () => {
  const box = P.mountBox('outside', 'window'), s = new kit.RZ3D.Scene();
  P.bracket(s, { kind: 'outside', at: [17.5], box, op: 1 });
  const pts = s.items.flatMap((it) => (it.kind === 'face' ? it.rings[0] : [it.a, it.b]));
  assert.ok(Math.abs(Math.max(...pts.map((p) => p[1])) - box.top) < 0.01, 'top level with the trim');
  assert.ok(Math.min(...pts.map((p) => p[2])) >= 0.75 - 1e-6, 'nothing behind the trim face');
  for (const [, y] of P.bracketHoles(17.5, box)) assert.ok(y > 78 && y < 81.25, 'its screw holes are on the trim');
});

test('install beats: a declared install plays, statelessly, every frame clean', () => {
  const box = P.mountBox('outside', 'window'), xs = P.bracketMarks(box), H = P.bracketHoles(xs[0], box);
  G('t-install', { title: 't', setting: 'window', mount: 'outside', from: ROOM, values: { bit: { in: 0.125, cm: 0.3 } } })
    .step((b) => b.look(TRIM).mark({ at: [xs[0], box.top, box.face] }).markHoles({ at: xs[0], slow: true }).markHoles({ at: xs[1] }))
    .step((b) => b.drill({ at: H[0], bit: 'bit' }).drill({ at: H[1] }).bracket({ at: xs[0] }).screw({ at: H[0] }).screw({ at: H[1] }))
    .step((b) => b.ghost({ top: true, stay: true }))
    .register();
  const sc = kit.RZScenes['t-install'];
  const total = sc.durations.reduce((a, b) => a + b, 0);
  for (let t = 0; t <= total; t += 250) for (const u of ['in', 'cm']) assert.doesNotMatch(sc.frame(t, {}, u), BAD, `${u} ${t}`);
  const mh = sc.beats.filter((b) => b.kind === 'markHoles');
  assert.ok(mh[0].length > mh[1].length, 'the first bracket slowly, the others quicker');
  assert.equal(sc.frame(total - 1, {}, 'in'), sc.frame(total - 1, {}, 'in'));
  assert.match(sc.frame(sc.beats.find((b) => b.kind === 'drill').start + 900, {}, 'cm'), /3 mm/);
});

test('clip-in beats: lifted, hooked and clicked, then checked', () => {
  G('t-clip', { title: 't', setting: 'window', mount: 'outside', from: ROOM, values: {} })
    .step((b) => b.bracketsUp().look(TRIM).lift())
    .step((b) => b.clipIn())
    .step((b) => b.blind({ roll: 'down-up' }))
    .register();
  const sc = kit.RZScenes['t-clip'], total = sc.durations.reduce((a, b) => a + b, 0);
  for (let t = 0; t <= total; t += 250) assert.doesNotMatch(sc.frame(t, { hooked: 'Hooked', click: 'Click' }, 'in'), BAD, String(t));
  const c = sc.beats.find((b) => b.kind === 'clipIn');
  assert.match(sc.frame(c.start + c.length - 1500, { click: 'Click' }, 'in'), /CLICK/);
});

test('half of a line: its value and its tag, the whole line put away', () => {
  G('t-half', { title: 't', setting: 'window', mount: 'outside', from: ROOM, values: { span: { in: 39.5, cm: 100.3 }, half: { in: 19.75, cm: 50.2 } } })
    .step((b) => b.look(TRIM).measure({ name: 'span', from: [-2.25, 78.85, 0.75], to: [37.25, 78.85, 0.75], read: 'span' }).half({ line: 'span', value: 'half', tag: 'halfway' }))
    .step((b) => b.clear({ lines: ['half'] }).hold(1000))
    .register();
  const sc = kit.RZScenes['t-half'], end0 = sc.durations[0];
  const svg = sc.frame(end0 - 10, { halfway: 'Halfway' }, 'cm');
  assert.match(svg, /50\.2 cm/);
  assert.match(svg, /HALFWAY/);
  assert.doesNotMatch(svg, /100\.3 cm/, 'the whole line went');
  assert.doesNotMatch(sc.frame(end0 + 900, { halfway: 'Halfway' }, 'cm'), /HALFWAY|50\.2 cm/);
});

// ---------- final review fixes ----------
const guide = (id) => { vm.runInContext(readFileSync(new URL(id + '.guide.js', A), 'utf8'), kit); return kit.RZScenes[id]; };
test('an outside height shows its reading before its first step ends', () => {
  for (const [id, text] of [['measure-outside-height', '51 ¼″'], ['measure-outside-height-no-sill', '54 ½″']]) {
    const sc = guide(id);
    assert.ok(sc.frame(sc.durations[0] - 1, {}, 'in').includes(text), id);
  }
});
test('the clipped-in blind covers the screws behind it', () => {
  const sc = guide('install-clip-in-outside'), layers = { screw: [], cassette: [] };
  const render = kit.RZ3D.Scene.prototype.render;
  kit.RZ3D.Scene.prototype.render = function (cam) {
    for (const it of this.items) {
      if (it.st.fill === '#8a837c') layers.screw.push(it.st.layer);
      if (it.st.fill === '#f6f5f2') layers.cassette.push(it.st.layer);
    }
    return render.call(this, cam);
  };
  try { sc.frame(sc.durations.reduce((a, b) => a + b, 0) - 1, {}, 'in'); } finally { kit.RZ3D.Scene.prototype.render = render; }
  assert.ok(layers.screw.length && layers.cassette.length);
  assert.ok(Math.max(...layers.screw) < Math.min(...layers.cassette), JSON.stringify(layers));
});
test('mountBox decides where the installed blind and its brackets go', () => {
  const b = P.mountBox('outside', 'window');
  assert.equal(b.bracketTop, b.top);
  assert.ok(Math.abs(b.installed.top - (b.bracketTop - kit.RZInstall.DROP)) < 1e-9);
  assert.ok(Math.abs(b.installed.top - b.installed.ch - b.installed.full - 30) < 1e-9, 'installed, it still rests on the sill');
});

// ---------- owner feedback: the outside install's screws and the tape on the bit ----------
function capture(sc, t, pick) {
  const out = [], render = kit.RZ3D.Scene.prototype.render;
  kit.RZ3D.Scene.prototype.render = function (cam) { for (const it of this.items) if (pick(it)) out.push(it); return render.call(this, cam); };
  try { sc.frame(t, {}, 'in'); } finally { kit.RZ3D.Scene.prototype.render = render; }
  return out;
}
test('a screw going in stays on the screwdriver and never shows inside the trim', () => {
  const sc = guide('install-outside'), box = P.mountBox('outside', 'window');
  for (const b of sc.beats.filter((x) => x.kind === 'screw')) {
    for (let t = b.start; t < b.start + b.length; t += 100) {
      const pts = capture(sc, t, (it) => it.st.fill === '#8a837c' && it.st.layer === 5.55).flatMap((it) => (it.kind === 'face' ? it.rings[0] : [it.a, it.b]));
      for (const p of pts) assert.ok(p[2] >= box.face - 0.02, `${t}: ${JSON.stringify(p)}`);
    }
  }
});
test('the drill carries tape at the screw’s length, and drills until it meets the trim', () => {
  const sc = guide('install-outside');
  const tape = sc.beats.find((b) => b.kind === 'bitTape');
  assert.ok(tape, 'a tape-on-the-bit moment');
  const drill = sc.beats.find((b) => b.kind === 'drill');
  assert.ok(capture(sc, drill.start + drill.length / 2, (it) => it.st.fill === '#4f8fd6').length > 0, 'the tape is on the bit while drilling');
  assert.match(sc.frame(tape.start + tape.length - 200, { depthTape: 'Tape at the screw’s length' }, 'in'), /Tape at the screw’s length/);
});
test('a callout sits beside its point, never on it', () => {
  const cam = new kit.RZ3D.Camera([17.5, 60, 90], [17.5, 60, 0], 40, 480, 400), at = [40, 60, 0], q = cam.project(at); // right of centre: room on its left only
  for (const side of [-1, 1]) {
    const b = rectBoxes(P.callout(cam, { at, text: 'Tape at the screw’s length', side }))[0];
    assert.ok(q[0] < b.x0 - 10 || q[0] > b.x1 + 10, `${side}: ${JSON.stringify(b)} vs ${q}`);
  }
});
test('the drill is put away before the screws go in', () => {
  const sc = guide('install-outside'), first = sc.beats.find((b) => b.kind === 'screw');
  assert.equal(capture(sc, first.start + first.length / 2, (it) => it.st.fill === '#4f8fd6').length, 0, 'no taped drill while screwing');
});
test('a callout with no room either side goes above or below its point, still clear of it', () => {
  const cam = new kit.RZ3D.Camera([17.5, 60, 90], [17.5, 60, 0], 40, 480, 400), at = [17.5, 60, 0], q = cam.project(at);
  const b = rectBoxes(P.callout(cam, { at, text: 'Tape at the screw’s length', side: 1, dy: 6 }))[0];
  assert.ok(b && inside(b), 'it shows, inside the drawing');
  assert.ok(q[1] < b.y0 - 8 || q[1] > b.y1 + 8, `${JSON.stringify(b)} vs ${q}`);
});

// ---------- the depth card (standard vs premium) ----------
test('the depth card: the measured line starts where it was measured, and lands in the card', () => {
  const cam = new kit.RZ3D.Camera([9, 70.5, 12.5], [21, 77.4, -0.4], 40, 480, 400);
  const from = { a: [18.4, 77.97, -2.6], b: [18.4, 77.97, 0.75] }, A = cam.project(from.a);
  const o = { from, depth: { in: 3.75, cm: 9.5 }, units: 'in', rows: [{ name: 'Standard blinds', need: { in: 2.75, cm: 7 } }, { name: 'Premium zebra', need: { in: 3.5, cm: 9 } }], words: {} };
  const start = P.depthCard(cam, { ...o, k: { box: 1, fly: 0, rows: [0, 0] } });
  const m = /<line[^>]*data-flying[^>]*x1="([\d.]+)" y1="([\d.]+)"/.exec(start);
  assert.ok(m && Math.abs(+m[1] - A[0]) < 0.6 && Math.abs(+m[2] - A[1]) < 0.6, 'starts on the measured line');
  assert.doesNotMatch(start, /Standard blinds/, 'no rows yet');
  const end = P.depthCard(cam, { ...o, k: { box: 1, fly: 1, rows: [1, 1] } });
  assert.match(end, /Standard blinds/); assert.match(end, /Premium zebra/);
  for (const b of rectBoxes(end)) assert.ok(inside(b), JSON.stringify(b));
  const short = P.depthCard(cam, { ...o, depth: { in: 3.25, cm: 8.3 }, units: 'cm', k: { box: 1, fly: 1, rows: [1, 1] } });
  assert.match(short, /Needs 0\.7 cm more|Needs 7 mm more/);
});
test('compare: the line moves into the card, then standard, then premium, one at a time', () => {
  G('t-compare', { title: 't', setting: 'window', mount: 'inside', from: ROOM, values: { depth: { in: 3.75, cm: 9.5 }, min: { in: 2.75, cm: 7 }, premium: { in: 3.5, cm: 9 } } })
    .step((b) => b.look(TRIM).measure({ name: 'depth', from: [21, 77.98, -2.6], to: [21, 77.98, 0.75], face: [0, -1, 0], read: 'depth' }))
    .step((b) => b.compare({ line: 'depth', depth: 'depth', standard: 'min', premium: 'premium' }))
    .register();
  const sc = kit.RZScenes['t-compare'], c = sc.beats.find((b) => b.kind === 'compare'), W = { standard: 'Standard blinds', premium: 'Premium zebra' };
  assert.equal(c.length, G.lengthOf('compare'));
  const at = (ms) => sc.frame(c.start + ms, W, 'in');
  assert.doesNotMatch(at(2000), /Standard blinds|Premium zebra/);
  assert.match(at(5000), /Standard blinds/); assert.doesNotMatch(at(5000), /Premium zebra/);
  assert.match(at(c.length - 100), /Premium zebra/);
  const lines = (ms) => capture(sc, c.start + ms, (it) => it.kind === 'line' && it.st.stroke === '#4f46e5').length;
  assert.equal(lines(100), 0, 'the line in the frame has become the card’s');
});
test('the depth card fits a deep frame: its line stays on the card', () => {
  const cam = new kit.RZ3D.Camera([38, 69, 12.5], [50, 76.4, -0.4], 40, 480, 400);
  const svg = P.depthCard(cam, { from: { a: [47.4, 76.97, -4.47], b: [47.4, 76.97, 0.75] }, depth: { in: 5.25, cm: 13.3 }, units: 'in',
    rows: [{ name: 'Standard blinds', need: { in: 2.75, cm: 7 } }, { name: 'Premium zebra', need: { in: 3.5, cm: 9 } }], k: { box: 1, fly: 1, rows: [1, 1] } });
  const card = rectBoxes(svg)[0];
  for (const m of svg.matchAll(/<line [^>]*x1="([-\d.]+)"[^>]*x2="([-\d.]+)"/g)) for (const x of [+m[1], +m[2]]) assert.ok(x >= card.x0 && x <= card.x1, `${x} outside ${card.x0}..${card.x1}`);
});
test('the depth card’s limit is one dotted line, down from the measured line’s window end', () => {
  const cam = new kit.RZ3D.Camera([9, 70.5, 12.5], [21, 77.4, -0.4], 40, 480, 400);
  const o = { from: { a: [18.4, 77.97, -2.6], b: [18.4, 77.97, 0.75] }, depth: { in: 3.75, cm: 9.5 }, units: 'in',
    rows: [{ name: 'Standard blinds', need: { in: 2.75, cm: 7 } }, { name: 'Premium zebra', need: { in: 3.5, cm: 9 } }], k: { box: 1, fly: 1, rows: [1, 1] } };
  const svg = P.depthCard(cam, o);
  const end = /<line data-flying x1="([\d.]+)" y1="([\d.]+)"/.exec(svg);
  const dashed = [...svg.matchAll(/<line ([^>]*stroke-dasharray[^>]*)>/g)].map((m) => m[1]);
  assert.equal(dashed.length, 1, 'one limit line, not a piece per row');
  const n = (k) => +new RegExp(`${k}="([\\d.]+)"`).exec(dashed[0])[1];
  assert.ok(Math.abs(n('x1') - +end[1]) < 0.6 && Math.abs(n('x2') - +end[1]) < 0.6, 'straight down from the window end');
  assert.ok(Math.abs(n('y1') - +end[2]) < 8, 'it starts at the measured line');
  const two = P.depthCard(cam, { ...o, k: { box: 1, fly: 1, rows: [1, 0] } }), y2 = (s) => +/stroke-dasharray[^>]*y2="([\d.]+)"|y2="([\d.]+)"[^>]*stroke-dasharray/.exec(s).slice(1).find(Boolean);
  assert.ok(y2(two) < y2(svg), 'it reaches only as far as the rows shown');
});
test('a tape’s case stands up off the surface, its round sides square to the blade’s width', () => {
  for (const [dir, face] of [[[-1, 0, 0], [0, 0, 1]], [[0, 0, 1], [0, -1, 0]], [[0, -1, 0], [0, 0, 1]]]) {
    const s = new kit.RZ3D.Scene();
    P.tape(s, { hook: [10, 70, 0.75], dir, face, length: 20, units: 'in' });
    const pts = s.items.filter((it) => it.kind === 'face' && it.st.fill === '#3b3734').flatMap((it) => it.rings[0]);
    const span = (v) => { const d = pts.map((p) => p[0] * v[0] + p[1] * v[1] + p[2] * v[2]); return Math.max(...d) - Math.min(...d); };
    const f = P.frameOn(dir, face);
    assert.ok(span(f.n) > 2.5, `${dir}: it stands about 3 in off the surface, got ${span(f.n).toFixed(2)}`);
    assert.ok(span(f.w) < 1.8, `${dir}: it is about 1 ½ in thick across the blade, got ${span(f.w).toFixed(2)}`);
  }
});
test('a close-up never sits on the tape it reads', () => {
  const ids = ['measure-outside-width', 'measure-outside-height', 'measure-outside-height-no-sill', 'measure-patio-outside-width', 'measure-patio-outside-height', 'measure-inside-depth', 'measure-patio-inside-depth', 'install-outside'];
  for (const id of ids) {
    const sc = guide(id), B = G.BEAT.measure;
    for (const m of sc.beats.filter((b) => b.kind === 'measure')) {
      const t = m.start + B.tapeIn + B.pull + B.bubbleIn + B.hold / 2;
      let cam = null; const orig = kit.RZ3D.cameraAt;
      kit.RZ3D.cameraAt = function () { cam = orig.apply(this, arguments); return cam; };
      let svg; try { svg = sc.frame(t, {}, 'in'); } finally { kit.RZ3D.cameraAt = orig; }
      const mm = /<g transform="matrix\(([^)]*)\)"><clipPath[^>]*><rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/.exec(svg);
      assert.ok(mm, id + ': a close-up');
      const [a, b, c, d, e, f] = mm[1].split(/\s+/).map(Number), x0 = +mm[2], y0 = +mm[3], w = +mm[4], h = +mm[5];
      // the tape on screen, hook to reading point, into the close-up's own frame (its matrix is a rotation)
      const toLocal = (q) => { const dx = q[0] - e, dy = q[1] - f; return [a * dx + b * dy, c * dx + d * dy]; };
      // the whole tape: from the hook, past the reading, to the far end of its case
      const dv = m.tape.to.map((v, i) => v - m.tape.from[i]), dl = Math.hypot(...dv), end = m.tape.to.map((v, i) => v + dv[i] / dl * (m.tape.past + 3.1));
      const A = toLocal(cam.project(m.tape.from)), Bp = toLocal(cam.project(end));
      for (let k = 0; k <= 40; k++) {
        const p = [A[0] + (Bp[0] - A[0]) * k / 40, A[1] + (Bp[1] - A[1]) * k / 40];
        assert.ok(!(p[0] > x0 && p[0] < x0 + w && p[1] > y0 && p[1] < y0 + h), `${id} at ${m.start}: the close-up covers its tape`);
      }
    }
  }
});
test('in every guide on the kit, each piece of a tape is drawn over every surface it is in front of', () => {
  const ids = ['measure-outside-width', 'measure-outside-height', 'measure-outside-height-no-sill', 'measure-patio-outside-width', 'measure-patio-outside-height', 'measure-inside-depth', 'measure-patio-inside-depth', 'install-outside'];
  const B = G.BEAT.measure, front = 0.75;
  for (const id of ids) for (const m of guide(id).beats.filter((b) => b.kind === 'measure')) {
    for (const t of [m.start + B.tapeIn + B.pull, m.start + B.tapeIn + B.pull + B.bubbleIn + 800]) {
      const items = capture(kit.RZScenes[id], t, (it) => it.kind === 'face' && (it.st.fill === '#f3efe8' || it.st.fill === '#3b3734'));
      assert.ok(items.length, id);
      for (const it of items) {
        const zs = it.rings[0].map((p) => p[2]), lo = Math.min(...zs), hi = Math.max(...zs); // its whole depth
        if (hi > 0.01) assert.ok(it.st.layer > 3, `${id}: reaching in front of the wall, on layer ${it.st.layer}`);
        if (hi > front + 0.01) assert.ok(it.st.layer > 4, `${id}: reaching in front of the trim, on layer ${it.st.layer}`);
        if (lo < front - 0.01) assert.ok(it.st.layer < 4, `${id}: reaching behind the trim's face, on layer ${it.st.layer}`);
      }
    }
  }
});

// ---------- automatic drawing order (P.zone) ----------
test('zone: a moving part is cut at the wall and the front of the trim, each piece on its band’s layer', () => {
  const s = new kit.RZ3D.Scene();
  s.face([[0, 78, -2], [1, 78, -2], [1, 78, 2], [0, 78, 2]], [0, -1, 0], { fill: '#f3efe8', layer: 6, zone: true });
  s.line([5, 78, -2], [5, 78, 2], { stroke: '#4f46e5', layer: 6.5, zone: true });
  s.face([[0, 0, -2], [1, 0, -2], [1, 0, 2]], [0, 1, 0], { fill: '#e6dccd', layer: 0 }); // not a moving part: untouched
  P.zone(s, { front: 0.75 });
  const pieces = s.items.filter((it) => it.st.fill === '#f3efe8'), lines = s.items.filter((it) => it.kind === 'line');
  assert.equal(pieces.length, 3, 'behind the wall, between the wall and the trim front, in front of it');
  const band = (it) => { const zs = (it.kind === 'line' ? [it.a, it.b] : it.rings[0]).map((p) => p[2]); return (Math.min(...zs) + Math.max(...zs)) / 2; };
  for (const it of pieces.concat(lines)) {
    const z = band(it);
    if (z < 0) assert.ok(it.st.layer > 1.5 && it.st.layer < 3, 'behind the wall plane: after the opening, before the wall: ' + it.st.layer);
    else if (z < 0.75) assert.ok(it.st.layer > 3 && it.st.layer < 4, 'in front of the wall, behind the trim face: ' + it.st.layer);
    else assert.ok(it.st.layer > 5.3, 'in front of the trim: over it and the blind outline: ' + it.st.layer);
  }
  assert.equal(lines.length, 3);
  assert.equal(s.items.find((it) => it.st.fill === '#e6dccd').st.layer, 0);
  // within a band, the old order holds: the line over the blade
  const z2 = (arr) => arr.filter((it) => band(it) > 0.75)[0].st.layer;
  assert.ok(z2(lines) > z2(pieces));
});
test('every guide in the manifest is committed, not only on disk', async () => {
  const { execFileSync } = await import('node:child_process');
  const root = new URL('../../../', import.meta.url).pathname;
  const tracked = new Set(execFileSync('git', ['ls-files', 'docs/redesign/animations'], { cwd: root, encoding: 'utf8' }).split('\n'));
  const ids = JSON.parse(readFileSync(new URL('manifest.json', A), 'utf8')).groups.flatMap((g) => g.ids);
  for (const id of ids) assert.ok(['.guide.js', '.scene.js'].some((x) => tracked.has(`docs/redesign/animations/${id}${x}`)), id + ' is not in git');
});
test('the screw held against the bit lines up on screen: its point at the bit’s tip, its head at the tape’s near edge', () => {
  const sc = guide('install-outside'), b = sc.beats.find((x) => x.kind === 'bitTape'), T = G.BEAT.bitTape;
  const t = b.start + T.appear + T.hold + T.wrap - 200, box = P.mountBox('outside', 'window');
  const tip = P.add(P.bracketHoles(P.bracketMarks(box)[0], box)[0], [0, 0, -1], -1.6);
  let cam = null; const orig = kit.RZ3D.cameraAt;
  kit.RZ3D.cameraAt = function () { cam = orig.apply(this, arguments); return cam; };
  let items; try { items = capture(sc, t, (it) => it.kind === 'face' && it.st.fill === '#8a837c' && !it.st.zone); } finally { kit.RZ3D.cameraAt = orig; }
  // along the bit on screen: where the screw's faces reach, against the tip and the tape's near edge
  const a = cam.project(tip), z = cam.project(P.add(tip, [0, 0, 1], 1.25)), dx = z[0] - a[0], dy = z[1] - a[1], L = Math.hypot(dx, dy);
  const along = (p) => { const q = cam.project(p); return ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L; };
  const s = items.flatMap((it) => it.rings[0]).map(along);
  assert.ok(Math.abs(Math.min(...s)) < 1.5, 'its point at the tip: ' + Math.min(...s).toFixed(1) + ' px off');
  // its head starts at the tape's near edge and, with its own thickness, stays short of the tape's far edge
  const far = along(P.add(tip, [0, 0, 1], 1.25 + 0.28)), head = Math.max(...s);
  assert.ok(head > L - 1.5 && head < far - 1, `its head from the tape’s near edge (${L.toFixed(1)}) and short of its far edge (${far.toFixed(1)}): ${head.toFixed(1)}`);
});

// ---------- watermarks ----------
const allIds = () => JSON.parse(readFileSync(new URL('manifest.json', A), 'utf8')).groups.flatMap((g) => g.ids);
const loadAny = (id) => { for (const f of [id + '.guide.js', id + '.scene.js']) if (existsSync(new URL(f, A))) { vm.runInContext(readFileSync(new URL(f, A), 'utf8'), kit); break; } return kit.RZScenes[id]; };
test('watermark: every frame of every guide carries the corner mark, the faint pattern and the hidden ID', () => {
  for (const id of allIds()) {
    const sc = loadAny(id), total = sc.durations.reduce((a, b) => a + b, 0);
    for (const t of [0, total / 3, total - 1]) for (const u of ['in', 'cm']) {
      const svg = sc.frame(t, {}, u);
      assert.match(svg, /<g data-rz-corner[^>]*>[\s\S]*M2179\.2,980\.7/, `${id} ${t}: the logo in the corner`);
      assert.match(svg, /data-rz-pattern/, `${id} ${t}: the faint pattern`);
      assert.equal(P.watermarkId(svg), P.WATERMARK_ID, `${id} ${t} ${u}: the hidden ID reads back`);
      assert.doesNotMatch(svg, /NaN|undefined/);
    }
  }
});
test('watermark: the hidden ID moves no point by more than a tenth of a pixel, and frames stay stateless', () => {
  const sc = loadAny('measure-outside-width'), raw = P.unbranded(sc, 9000, 'in'), marked = sc.frame(9000, {}, 'in');
  const nums = (s) => [...s.matchAll(/ d="([^"]*)"/g)].flatMap((m) => m[1].match(/-?\d+(\.\d+)?/g).map(Number));
  const a = nums(raw), b = nums(marked).slice(0, a.length); // the drawing's own paths (the corner logo follows them)
  assert.equal(a.length, b.length);
  assert.ok(a.every((v, i) => Math.abs(v - b[i]) <= 0.1 + 1e-9));
  assert.equal(sc.frame(9000, {}, 'in'), marked);
  assert.equal(P.watermarkId(raw), null, 'a frame without it reads nothing');
});
test('watermark: the faint pattern is too faint to see, the corner logo small and quiet', () => {
  const svg = loadAny('measure-inside-width').frame(5000, {}, 'in');
  const pat = /<g data-rz-pattern opacity="([\d.]+)"/.exec(svg);
  assert.ok(pat && +pat[1] <= 0.008, 'pattern opacity ' + (pat && pat[1]));
  const corner = /<g data-rz-corner opacity="([\d.]+)" transform="translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+)\)/.exec(svg);
  assert.ok(corner, 'the logo in the corner');
  assert.ok(+corner[1] <= 0.5, 'quiet');
  assert.ok(Math.abs(1764 * +corner[4] - 16) < 0.5, 'about 16 px tall');
  assert.ok(+corner[2] + 6115 * +corner[4] <= 472 && +corner[3] >= 6, 'inside the top right corner');
});
test('the tape case carries the mark on both round sides', () => {
  const s = new kit.RZ3D.Scene();
  P.tape(s, { hook: [10, 70, 0.75], dir: [-1, 0, 0], face: [0, 0, 1], length: 20, units: 'in' });
  const marks = s.items.filter((it) => it.kind === 'face' && it.st.rzMark);
  assert.equal(marks.length, 10, 'five bands a side');
});

// ---------- the theme's guard: the domain check and the report-back ----------
function guardIn(host, href) {
  const sent = [], store = {};
  const sb = vm.createContext({ location: { hostname: host, href, origin: 'https://' + host, pathname: new URL(href).pathname },
    navigator: { sendBeacon: (u) => { sent.push(u); return true; } }, sessionStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; } } });
  for (const f of KIT.concat(['guard.js'])) vm.runInContext(readFileSync(new URL(f, A), 'utf8'), sb);
  return { sb, sent };
}
test('guard: the store and its previews are home; anywhere else is not', () => {
  const { sb } = guardIn('rideauzebra.ca', 'https://rideauzebra.ca/');
  for (const h of ['rideauzebra.ca', 'www.rideauzebra.ca', 'rideau-zebra.myshopify.com', 'abc123.shopifypreview.com', '127.0.0.1', 'localhost']) assert.ok(sb.RZGuard.allowed(h), h);
  for (const h of ['example.com', 'rideauzebra.ca.evil.com', 'notrideauzebra.ca', 'other-store.myshopify.com']) assert.ok(!sb.RZGuard.allowed(h), h);
});
test('guard: at home, nothing is sent and the guides draw as usual', () => {
  const { sb, sent } = guardIn('www.rideauzebra.ca', 'https://www.rideauzebra.ca/pages/how-to-measure');
  assert.equal(sent.length, 0);
  assert.ok(!sb.RZParts.foreign);
  vm.runInContext(readFileSync(new URL('measure-outside-width.guide.js', A), 'utf8'), sb);
  assert.doesNotMatch(sb.RZScenes['measure-outside-width'].frame(5000, {}, 'in'), /data-rz-foreign/);
});
test('guard: on another site, one report to the store’s analytics with that page’s address (no query), and the big mark', () => {
  const { sb, sent } = guardIn('copycat.example', 'https://copycat.example/blinds?email=a@b.c');
  assert.equal(sent.length, 1);
  const u = new URL(sent[0]);
  assert.equal(u.origin + u.pathname, 'https://www.google-analytics.com/g/collect');
  assert.equal(u.searchParams.get('tid'), 'G-KGG6TWJPM9');
  assert.equal(u.searchParams.get('en'), 'guide_elsewhere');
  assert.equal(u.searchParams.get('dl'), 'https://copycat.example/blinds');
  assert.doesNotMatch(sent[0], /email|a%40b/);
  assert.ok(sb.RZParts.foreign);
  vm.runInContext(readFileSync(new URL('measure-outside-width.guide.js', A), 'utf8'), sb);
  assert.match(sb.RZScenes['measure-outside-width'].frame(5000, {}, 'in'), /data-rz-foreign/, 'the big mark over the guide');
  vm.runInContext(readFileSync(new URL('guard.js', A), 'utf8'), sb); // loaded again in the same visit: no second report
  assert.equal(sent.length, 1);
});

test('a scene drawn on a French page writes its centimetre readings with a decimal comma', () => {
  const sb = vm.createContext({ document: { documentElement: { lang: 'fr' } } });
  for (const f of KIT) if (existsSync(new URL(f, A))) vm.runInContext(readFileSync(new URL(f, A), 'utf8'), sb, { filename: f });
  for (const id of ['measure-inside-height', 'measure-inside-width', 'measure-patio-inside-width']) {
    vm.runInContext(readFileSync(new URL(id + '.scene.js', A), 'utf8'), sb);
    const sc = sb.RZScenes[id], total = sc.durations.reduce((a, b) => a + b, 0);
    let all = '';
    for (let t = 0; t <= total; t += 500) all += sc.frame(t, {}, 'cm');
    assert.match(all, /\d+,\d cm/, id);
    assert.doesNotMatch(all, /\d+\.\d cm/, id);
  }
});
