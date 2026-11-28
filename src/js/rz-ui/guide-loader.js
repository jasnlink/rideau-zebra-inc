// Loads the animated guides' scripts on demand (the renderer, the shared models, then each guide), once.
// URLs and words come from the #rz-guides JSON that snippets/rz-guide-assets.liquid renders.

let data = null;
const loaded = new Map();

export function guidesData() {
  if (!data) {
    const el = document.getElementById('rz-guides');
    data = el ? JSON.parse(el.textContent) : { guides: {} };
  }
  return data;
}

function script(src) {
  if (!loaded.has(src)) {
    loaded.set(src, new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = resolve;
      s.onerror = () => reject(new Error('guide script failed: ' + src));
      document.head.appendChild(s);
    }));
  }
  return loaded.get(src);
}

let defsAdded = false;
export async function loadGuides(ids) {
  const d = guidesData();
  await script(d.scene3d);
  await script(d.models3d);
  if (!defsAdded && window.RZ3D && window.RZ3D.DEFS) {
    document.body.insertAdjacentHTML('beforeend', window.RZ3D.DEFS);
    defsAdded = true;
  }
  await Promise.all(ids.filter((id) => d.guides[id]).map((id) => script(d.guides[id].url)));
}
