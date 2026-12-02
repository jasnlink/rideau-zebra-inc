// Before and after, side by side: node docs/redesign/animations/contact.mjs <id> [<before-ref>]
// Writes docs/redesign/animations/contact.html (generated, not committed): for each step, its middle and its end,
// in inches and in centimetres, the frame at <before-ref> (default HEAD, read with git show) beside the working
// tree's. Used to compare a guide's port by eye, and to show the owner.
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
import { KIT, DIR, read } from './kit.mjs';

const [id, ref = 'HEAD'] = process.argv.slice(2);
if (!id) { console.error('usage: contact.mjs <id> [<before-ref>]'); process.exit(2); }
const REPO = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: DIR, encoding: 'utf8' }).trim();
const REL = DIR.slice(REPO.length + 1);

const atRef = (name) => {
  try { return execFileSync('git', ['show', `${ref}:${REL}${name}`], { cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; }
};
const here = (name) => { try { return read(name); } catch { return null; } };

// The guide as one version of the files has it: { sc, cfg, defs } or null.
function version(get) {
  const sb = vm.createContext({});
  for (const f of KIT) { const src = get(f); if (src) vm.runInContext(src, sb, { filename: f }); }
  const src = get(`${id}.guide.js`) || get(`${id}.scene.js`), json = get(`${id}.json`);
  if (!src || !json) return null;
  vm.runInContext(src, sb);
  return { sc: sb.RZScenes[id], cfg: JSON.parse(json), defs: sb.RZ3D.DEFS };
}
const before = version(atRef), after = version(here);
if (!after) { console.error('no guide ' + id); process.exit(1); }

const times = (v) => {
  if (!v) return [];
  let t0 = 0;
  return v.sc.durations.map((d) => { const r = { mid: t0 + d / 2, end: t0 + d - 1 }; t0 += d; return r; });
};
const draw = (v, t, u) => (v && t !== undefined
  ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v.sc.viewBox}">${v.sc.frame(t, v.cfg.copy || {}, u)}</svg>`
  : '<div class="none">—</div>');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const tb = times(before), ta = times(after), n = Math.max(tb.length, ta.length);
let rows = '';
for (let i = 0; i < n; i++) {
  const vals = after.cfg.values || {};
  const label = ((after.cfg.steps[i] || {}).label || (before && (before.cfg.steps[i] || {}).label) || '').replace(/\{(\w+)\}/g, (m, k) => (vals[k] ? vals[k].in : m));
  for (const at of ['mid', 'end']) {
    rows += `<tr><th>${i + 1} ${at === 'mid' ? 'middle' : 'end'}<small>${esc(label)}</small></th>` +
      ['in', 'cm'].map((u) => `<td>${draw(before, tb[i] && tb[i][at], u)}</td><td>${draw(after, ta[i] && ta[i][at], u)}</td>`).join('') + '</tr>';
  }
}
const html = `<!doctype html><meta charset="utf-8"><title>${esc(id)}: before and after</title>
<style>body{font:14px system-ui,sans-serif;margin:16px;color:#1c1917}table{border-collapse:collapse;width:100%}
th,td{border:1px solid #e7e5e4;padding:4px;vertical-align:top}th{text-align:left;width:9em}th small{display:block;color:#78716c;font-weight:400}
td svg{display:block;width:100%;height:auto}.none{color:#a8a29e;text-align:center;padding:40px}</style>
${after.defs}<h1>${esc(id)}</h1><p>Before: ${esc(ref)} (${before ? before.sc.durations.length + ' steps' : 'not there'}). After: the working tree (${ta.length} steps).</p>
<table><tr><th></th><th>Before, in</th><th>After, in</th><th>Before, cm</th><th>After, cm</th></tr>${rows}</table>`;
writeFileSync(DIR + 'contact.html', html);
console.log('wrote', REL + 'contact.html', `(${n} steps)`);
