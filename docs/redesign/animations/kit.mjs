// The guide kit, in load order: the renderer, the models (until plan 10 folds them into the parts), the parts,
// the beats. Every loader uses this list: check.mjs, build.mjs, contact.mjs, scripts/sync-guides.mjs (which
// joins them into assets/guide-kit.js). frame.html lists the same files.
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

export const KIT = ['scene3d.js', 'models3d.js', 'parts3d.js', 'beats3d.js'];
export const DIR = new URL('.', import.meta.url).pathname;
export const read = (name) => readFileSync(DIR + name, 'utf8');
// The kit's files joined, as the theme loads them.
export const kitSource = () => KIT.map(read).join('\n');
// A guide's own file: <id>.guide.js once it is on the kit, else its older <id>.scene.js.
export const guideFile = (id) => (existsSync(DIR + `${id}.guide.js`) ? `${id}.guide.js` : `${id}.scene.js`);
// A Node context with the kit loaded, as the browser has it.
export function kitContext() {
  const sb = vm.createContext({});
  vm.runInContext(kitSource(), sb, { filename: 'guide-kit.js' });
  return sb;
}
export const loadGuide = (sb, id) => vm.runInContext(read(guideFile(id)), sb, { filename: guideFile(id) });
