// The handoff's checks: every frame in both units (no NaN/undefined/Infinity), durations match steps, camera jumps.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const A = new URL('.', import.meta.url).pathname;
const read = (n) => readFileSync(A + n, 'utf8');
const sb = vm.createContext({});
vm.runInContext(read('scene3d.js') + '\n' + read('models3d.js') + '\n' + read('parts3d.js'), sb);
const man = JSON.parse(read('manifest.json'));
const only = process.argv.slice(3);
let bad = 0;
const orig = sb.RZ3D.cameraAt; let eyes = [];
if (orig) sb.RZ3D.cameraAt = function () { const c = orig.apply(this, arguments); if (c && c.eye) eyes.push(c.eye.slice()); return c; };
for (const g of man.groups) for (const id of g.ids) {
  vm.runInContext(read(id + '.scene.js'), sb);
  if (only.length && !only.includes(id)) continue;
  const sc = sb.RZScenes[id], cfg = JSON.parse(read(id + '.json'));
  if (sc.durations.length !== cfg.steps.length) { console.log('STEPS', id); bad++; }
  const total = sc.durations.reduce((a, b) => a + b, 0);
  for (const u of ['in', 'cm']) {
    eyes = [];
    for (let t = 0; t <= total; t += 100) {
      const svg = sc.frame(t, cfg.copy || {}, u);
      if (/NaN|undefined|Infinity/.test(svg)) { console.log('BAD', id, u, t); bad++; break; }
    }
    // camera: a frame-to-frame jump more than 3x its neighbours'
    const d = eyes.slice(1).map((e, i) => Math.hypot(e[0] - eyes[i][0], e[1] - eyes[i][1], e[2] - eyes[i][2]));
    for (let i = 1; i < d.length - 1; i++) { const nb = Math.max(d[i - 1], d[i + 1], 0.05); if (d[i] > 3 * nb && d[i] > 1) { console.log('CUT?', id, u, i * 100, d[i].toFixed(2)); bad++; break; } }
  }
  console.log('ok', id, total, eyes.length ? 'camera tracked' : 'no camera hook');
}
console.log(bad ? 'FAIL ' + bad : 'PASS');
