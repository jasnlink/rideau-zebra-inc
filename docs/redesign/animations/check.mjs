// The guides' checks: node docs/redesign/animations/check.mjs [ids…]
// Every guide, every 100 ms, in both units:
// - no NaN, undefined or Infinity; durations match the steps; no camera cut;
// - every close-up, value and tag that shows is wholly inside the 480×400 drawing, and no tag sits on a value.
// Guides on the kit (<id>.guide.js) also:
// - every measure beat has the same parts as BEAT.measure (the rhythm);
// - every value the guide draws is in <id>.json and <id>.fr.json, and their words are its numbers, formatted.
// - the picture, every 200 ms: each moving part (tape, measured line, tool) drawn over every surface it is in front
//   of and under the trim when behind its face; no tool on screen outside its own moments; no screw inside the
//   wood; no close-up sitting on the tape it reads.
// Every guide: its frames carry the watermark's hidden ID (RZParts.brand).
// A guide not yet on the kit that puts a mark outside the drawing is noted, not failed (plan 10 ports it).
import { kitContext, loadGuide, guideFile, read } from './kit.mjs';
import { rectBoxes, inside, isTag, isLabel, overlap } from './marks.mjs';

const sb = kitContext();
const man = JSON.parse(read('manifest.json'));
const only = process.argv.slice(2);
let bad = 0;
const fail = (...m) => { console.log(...m); bad++; };
const orig = sb.RZ3D.cameraAt; let eyes = [];
sb.RZ3D.cameraAt = function () { const c = orig.apply(this, arguments); if (c && c.eye) eyes.push(c.eye.slice()); return c; };
const P = sb.RZParts, G = sb.RZGuide;
// what each frame drew, and with which camera, for the picture checks
const render = sb.RZ3D.Scene.prototype.render; let drawn = [], lastCam = null;
sb.RZ3D.Scene.prototype.render = function (cam) { drawn = this.items; lastCam = cam; return render.call(this, cam); };
const FRONT = 0.75;
const TOOLS = { '#2f2b29': ['drill', 'bitTape'], '#d8c9b1': ['mark', 'markHoles'], '#57534e': ['screw'] }; // drill battery, pencil wood, screwdriver ferrule
function pictureProblems(sc, t) {
  const out = [];
  sc.frame(t, {}, 'in');
  const items = drawn.filter((it) => !(it.st.opacity !== undefined && it.st.opacity <= 0.01));
  // every tape piece (blade, hook, case) and measured line, whether or not it asked to be placed
  const moving = (x) => x.st.zone || ['#f3efe8', '#5f5852', '#3b3734'].includes(x.st.fill) || (x.kind === 'line' && x.st.stroke === '#4f46e5');
  for (const it of items.filter(moving)) {
    // judged by its whole depth: a piece reaching in front of a surface must be drawn after it, one reaching behind
    // the trim's face before it (so a piece that crosses a surface can never be right: it has to be cut)
    const zs = (it.kind === 'line' ? [it.a, it.b] : it.rings[0]).map((p) => p[2]), lo = Math.min(...zs), hi = Math.max(...zs), L = it.st.layer;
    if ((hi > 0.01 && L <= 3) || (hi > FRONT + 0.01 && L <= 4) || (lo < FRONT - 0.01 && L >= 4)) { out.push(`a moving part from z ${lo.toFixed(2)} to ${hi.toFixed(2)} on layer ${L}`); break; }
  }
  for (const [fill, kinds] of Object.entries(TOOLS)) {
    if (!items.some((it) => it.kind === 'face' && it.st.fill === fill)) continue;
    const busy = sc.beats.some((b) => kinds.includes(b.kind) && t >= b.start - 100 && t <= b.start + b.length + 400);
    if (!busy) out.push(`a ${kinds[0]} tool on screen outside its moments`);
  }
  for (const it of items.filter((x) => x.kind === 'face' && x.st.fill === '#8a837c' && !x.st.zone)) {
    if (Math.min(...it.rings[0].map((p) => p[2])) < FRONT - 0.03) { out.push('a screw inside the wood'); break; }
  }
  return out;
}
// the close-up at the middle of each measurement's hold, against its tape (hook, past the reading, to the case)
function closeUpOnTape(sc, m) {
  const B = G.BEAT.measure, t = m.start + B.tapeIn + B.pull + B.bubbleIn + B.hold / 2, svg = sc.frame(t, {}, 'in'), cam = lastCam;
  const mm = /<g transform="matrix\(([^)]*)\)"><clipPath[^>]*><rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/.exec(svg);
  if (!mm) return 'no close-up at ' + t;
  const [a, b, c, d, e, f] = mm[1].split(/\s+/).map(Number), x0 = +mm[2], y0 = +mm[3], w = +mm[4], h = +mm[5];
  const local = (q) => { const dx = q[0] - e, dy = q[1] - f; return [a * dx + b * dy, c * dx + d * dy]; };
  const dv = m.tape.to.map((v, i) => v - m.tape.from[i]), dl = Math.hypot(...dv), end = m.tape.to.map((v, i) => v + dv[i] / dl * (m.tape.past + 3.1));
  const A = cam.project(m.tape.from), Bp = cam.project(end);
  if (!A || !Bp) return null;
  const la = local(A), lb = local(Bp);
  for (let k = 0; k <= 40; k++) {
    const p = [la[0] + (lb[0] - la[0]) * k / 40, la[1] + (lb[1] - la[1]) * k / 40];
    if (p[0] > x0 && p[0] < x0 + w && p[1] > y0 && p[1] < y0 + h) return 'the close-up at ' + t + ' covers its tape';
  }
  return null;
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

for (const g of man.groups) for (const id of g.ids) {
  loadGuide(sb, id);
  if (only.length && !only.includes(id)) continue;
  const onKit = guideFile(id).endsWith('.guide.js');
  const sc = sb.RZScenes[id], cfg = JSON.parse(read(id + '.json')), fr = JSON.parse(read(id + '.fr.json'));
  if (sc.durations.length !== cfg.steps.length) fail('STEPS', id);
  const total = sc.durations.reduce((a, b) => a + b, 0);
  let outside = null;
  for (const u of ['in', 'cm']) {
    eyes = [];
    for (let t = 0; t <= total; t += 100) {
      const svg = sc.frame(t, cfg.copy || {}, u);
      if (/NaN|undefined|Infinity/.test(svg)) { fail('BAD', id, u, t); break; }
      const boxes = rectBoxes(svg);
      // a mark cut by the edge (one wholly out of view, left behind by a camera move, is not seen)
      const out = boxes.find((b) => !inside(b) && overlap(b, { x0: 0, y0: 0, x1: 480, y1: 400 }));
      const clash = boxes.filter(isTag).some((tg) => boxes.filter(isLabel).some((lb) => overlap(tg, lb)));
      if ((out || clash) && !outside) outside = `${u} ${t} ms: ` + (out ? 'a mark outside the drawing ' + JSON.stringify(out) : 'a tag on a value');
    }
    // camera: a frame-to-frame jump more than 3x its neighbours'
    const d = eyes.slice(1).map((e, i) => Math.hypot(e[0] - eyes[i][0], e[1] - eyes[i][1], e[2] - eyes[i][2]));
    for (let i = 1; i < d.length - 1; i++) { const nb = Math.max(d[i - 1], d[i + 1], 0.05); if (d[i] > 3 * nb && d[i] > 1) { fail('CUT?', id, u, i * 100, d[i].toFixed(2)); break; } }
  }
  if (outside) { if (onKit) fail('MARKS', id, outside); else console.log('note', id, outside); }
  if (onKit) {
    // the rhythm: every measure beat as BEAT.measure
    for (const b of sc.beats.filter((x) => x.kind === 'measure')) {
      if (!same(b.parts, G.BEAT.measure) || b.length !== G.lengthOf('measure')) fail('RHYTHM', id, 'measure at', b.start);
    }
    // the values: the guide's numbers, and the words in both JSONs
    const keys = Object.keys(sc.values);
    for (const [lang, j] of [['en', cfg], ['fr', fr]]) {
      const jk = Object.keys(j.values || {});
      if (!same([...jk].sort(), [...keys].sort())) fail('VALUES', id, lang, 'the JSON has', jk.join(','), 'the guide has', keys.join(','));
      for (const k of keys) for (const u of ['in', 'cm']) {
        const want = P.fmt(sc.values[k][u], u, 'words', lang), got = j.values && j.values[k] && j.values[k][u];
        if (got !== want) fail('VALUES', id, lang, k, u, JSON.stringify(got), '≠', JSON.stringify(want));
      }
    }
  }
  // every guide's frames carry the hidden ID (the watermark), in both units
  for (const u of ['in', 'cm']) for (let t = 0; t <= total; t += 1000) if (P.watermarkId(sc.frame(t, cfg.copy || {}, u)) !== P.WATERMARK_ID) { fail('WATERMARK', id, u, t); break; }
  if (onKit) {
    for (let t = 0; t <= total; t += 200) { const pr = pictureProblems(sc, t); if (pr.length) { fail('PICTURE', id, t, pr.join('; ')); break; } }
    for (const m of sc.beats.filter((x) => x.kind === 'measure')) { const pr = closeUpOnTape(sc, m); if (pr) fail('PICTURE', id, pr); }
  }
  console.log('ok', id, total, onKit ? 'kit' : 'scene');
}
console.log(bad ? 'FAIL ' + bad : 'PASS');
