// The guides' checks: node docs/redesign/animations/check.mjs [ids…]
// Every guide, every 100 ms, in both units:
// - no NaN, undefined or Infinity; durations match the steps; no camera cut;
// - every close-up, value and tag that shows is wholly inside the 480×400 drawing, and no tag sits on a value.
// Guides on the kit (<id>.guide.js) also:
// - every measure beat has the same parts as BEAT.measure (the rhythm);
// - every value the guide draws is in <id>.json and <id>.fr.json, and their words are its numbers, formatted.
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
  console.log('ok', id, total, onKit ? 'kit' : 'scene');
}
console.log(bad ? 'FAIL ' + bad : 'PASS');
