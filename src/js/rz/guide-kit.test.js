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
