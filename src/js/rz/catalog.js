// The kinds of blind (one per color-group, from #rz-catalog) and each kind's width ladder, fetched once per visit.
import { ladderFromVariants, productKind, curtainLadder } from './ladder.js';

const routeRoot = () => (globalThis.Shopify && globalThis.Shopify.routes && globalThis.Shopify.routes.root) || '/';
const fetchJson = (url) => fetch(url).then((r) => { if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); });

// loadLadder(handle) → Promise<Ladder|null>; null when the product can't be loaded (that kind is left out).
export function createLadderLoader(get = fetchJson) {
  const cache = new Map();
  return (handle) => {
    if (!cache.has(handle)) {
      cache.set(handle, Promise.resolve()
        .then(() => get(`${routeRoot()}products/${handle}.js`))
        // A curtain goes as wide as its steps (or its one size); a blind stops at 90 in.
        .then((p) => {
          const vs = (p.variants || []).filter((v) => v.available !== false);
          return productKind(p.tags || []) === 'curtain' ? curtainLadder(vs) : ladderFromVariants(vs);
        })
        .catch(() => null));
    }
    return cache.get(handle);
  };
}
export const loadLadder = createLadderLoader();

// Every kind's ladder that loads, as a Map for groupCart.
export async function loadLadders(catalog) {
  const pairs = await Promise.all(catalog.map(async (k) => [k.handle, await loadLadder(k.handle)]));
  return new Map(pairs.filter(([, l]) => l && l.length));
}

export function readCatalog() {
  const el = typeof document !== 'undefined' && document.getElementById('rz-catalog');
  try { return el ? JSON.parse(el.textContent) : []; } catch (e) { return []; } // no suggestions rather than no cart
}
