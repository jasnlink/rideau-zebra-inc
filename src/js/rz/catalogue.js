// The catalogue page: its collections ("groups"), the rooms and needs you can pick, and what a pick shows.
// Data comes from #rz-catalogue (snippets/rz-catalogue-data.liquid): groups and picks carry product handles.

export function parseCatalogue(json) {
  try {
    const d = JSON.parse(json || '');
    return { groups: Array.isArray(d.groups) ? d.groups : [], picks: Array.isArray(d.picks) ? d.picks : [], chipOrder: Array.isArray(d.chipOrder) ? d.chipOrder : [] };
  } catch (e) {
    return { groups: [], picks: [], chipOrder: [] };
  }
}

// A known pick id from "?pick=…", else null.
export function pickFromSearch(search, cat) {
  const id = new URLSearchParams(search || '').get('pick');
  return id && cat.picks.some((p) => p.id === id) ? id : null;
}

// What a pick shows: the handles it keeps (null for everything), and per group how many of its products show.
// A product in two groups counts once in the totals.
export function visibleFor(cat, pickId) {
  const pick = cat.picks.find((p) => p.id === pickId) || null;
  const handles = pick ? new Set(pick.products) : null;
  const all = new Set(), shown = new Set();
  const groups = cat.groups.map((g) => {
    let n = 0;
    for (const h of g.products) {
      all.add(h);
      if (!handles || handles.has(h)) { n++; shown.add(h); }
    }
    return { id: g.id, shown: n, total: g.products.length };
  });
  return { pick: pick ? pick.id : null, handles, groups, shown: shown.size, total: all.size };
}
