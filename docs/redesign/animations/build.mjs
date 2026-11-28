// Builds preview.html from manifest.json: node docs/redesign/animations/build.mjs
//
// Each animation is two files next to this one:
//   <id>.svg   the drawing, with its own class/ID prefix, animations gated on .is-live,
//              contract: N steps of 3 s each (animation-duration = N * 3s), resting styles = last frame
//   <id>.json  { "title", "steps": [{ "label", "text" }], "copy": { key: word } }
// Animations listed in the manifest but not written yet are skipped, so each can be built on its own.
//
// A guide can instead be drawn in 3D: <id>.scene.js (see scene3d.js), which draws any moment on request.
// It takes the place of <id>.svg. Its last frame is written into the HTML as the picture shown without script,
// and the renderer, the shared models and the scene are put on the page for the player.
//
// The steps and captions are written into the HTML here, as the theme would render them from the locale
// files, so they are readable without script (and by search engines).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const dir = new URL('.', import.meta.url);
const read = (name) => readFileSync(new URL(name, dir), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const ICON_REPLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8a5 5 0 1 0 1.5-3.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><polyline points="3,1.5 3,5 6.5,5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_PLAY = '<svg class="step__play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor"/></svg>';

const has = (name) => existsSync(new URL(name, dir));
// The 3D renderer and models, run here as they run in the browser.
const sandbox = vm.createContext({});
vm.runInContext(read('scene3d.js') + '\n' + read('models3d.js'), sandbox);
const scenes = [];

function demo(id) {
  const isScene = has(`${id}.scene.js`);
  if ((!isScene && !has(`${id}.svg`)) || !has(`${id}.json`)) return null;
  const cfg = JSON.parse(read(`${id}.json`));
  const n = cfg.steps.length;
  // Steps are 3 s each, unless a scene gives its own lengths.
  let svg, durations = cfg.steps.map(() => 3000);
  if (isScene) {
    vm.runInContext(read(`${id}.scene.js`), sandbox);
    const sc = sandbox.RZScenes[id];
    scenes.push(id);
    if (sc.durations) durations = sc.durations;
    const total = durations.reduce((a, b) => a + b, 0);
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${sc.viewBox}" class="rz3d" role="img" aria-labelledby="${id}-title"><title id="${id}-title">${esc(sc.title)}</title><g data-scene>${sc.frame(total, cfg.copy || {}, 'in')}</g></svg>`;
  } else {
    svg = read(`${id}.svg`);
  }
  // {key} in a caption or step name is a measurement, written in both units; the page shows one
  // (html[data-units]). Screen readers get the default unit in the step buttons' names.
  const values = cfg.values || {};
  const fill = (text) => esc(text).replace(/\{(\w+)\}/g, (m, k) => values[k]
    ? `<span class="u-in">${esc(values[k].in)}</span><span class="u-cm">${esc(values[k].cm)}</span>` : m);
  const plain = (text) => text.replace(/\{(\w+)\}/g, (m, k) => (values[k] ? values[k].in : m));
  const captions = cfg.steps
    .map((s, i) => `          <p class="caption__text"${i === n - 1 ? '' : ' hidden'}>${fill(s.text)}</p>`)
    .join('\n');
  const steps = cfg.steps
    .map((s, i) => `        <li><button type="button" class="step" aria-label="Show step ${i + 1}: ${esc(plain(s.label))}"${i === n - 1 ? ' aria-current="step"' : ''}><span class="step__num">${i + 1}</span><span>${fill(s.label)}</span>${ICON_PLAY}</button></li>`)
    .join('\n');
  return `    <section class="card demo" id="${id}" data-demo>
      <h3>${esc(cfg.title)}</h3>
      <div class="demo__grid">
      <div class="player">
        <script type="application/json">${JSON.stringify({ copy: cfg.copy || {}, durations })}</script>
        <div class="caption" aria-live="polite">
          <span class="caption__count">Step ${n} of ${n}</span>
${captions}
        </div>
        <div class="art">${svg}</div>
        <div class="controls">
          <button type="button" class="btn" data-toggle></button>
          <button type="button" class="btn" data-replay>${ICON_REPLAY}<span>Replay all steps</span></button>
        </div>
      </div>
      <ol class="steps">
${steps}
      </ol>
      </div>
    </section>`;
}

const manifest = JSON.parse(read('manifest.json'));
const content = manifest.groups
  .map((g) => {
    const demos = g.ids.map(demo).filter(Boolean);
    if (!demos.length) return '';
    return `  <section class="group">\n    <h2>${esc(g.title)}</h2>\n    <div class="demos">\n${demos.join('\n')}\n    </div>\n  </section>`;
  })
  .join('\n');

// The 3D guides need the renderer, the models and their scenes on the page, before the player.
const sceneScripts = scenes.length
  ? `\n${sandbox.RZ3D.DEFS}\n<script>\n${read('scene3d.js')}\n${read('models3d.js')}\n${scenes.map((id) => read(`${id}.scene.js`)).join('\n')}\n</script>`
  : '';

writeFileSync(new URL('preview.html', dir), read('preview.template.html').replace('{{CONTENT}}', () => content + sceneScripts));
console.log('preview.html rebuilt:', manifest.groups.flatMap((g) => g.ids).filter((id) => has(`${id}.svg`) || has(`${id}.scene.js`)).map((id) => id + (scenes.includes(id) ? ' (3D)' : '')).join(', '));
