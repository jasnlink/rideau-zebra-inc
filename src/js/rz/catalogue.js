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

const fill = (s, vals) => String(s || '').replace(/\{(\w+)\}/g, (m, k) => (k in vals ? String(vals[k]) : m));

// "1 color", "4 colors", "3 products": unit is 'colors' (blinds and curtains) or 'products' (outdoor).
export function countText(strings, n, unit) {
  if (unit === 'products') return n === 1 ? strings.product_one : fill(strings.products, { n });
  return n === 1 ? strings.color_one : fill(strings.colors, { n });
}

// The page head for a pick (its store title and "5 blinds for the bedroom."), a focused group (name, line, count), or
// the whole catalogue. Mirrors the server's head in snippets/rz-catalogue.liquid.
export function headFor(cat, strings, pickId, focusId) {
  const pick = cat.picks.find((p) => p.id === pickId);
  if (pick) {
    const n = pick.products.length;
    const sub = pick.kind === 'room'
      ? fill(strings.pick_sub_room, { n, room: ((strings.rooms || {})[pick.id] || {}).result || '' })
      : fill(strings.pick_sub_need, { n, hint: ((strings.needs || {})[pick.id] || {}).hint || '' });
    return { title: pick.title, sub, count: '' };
  }
  const g = focusId && cat.groups.find((x) => x.id === focusId);
  if (g) {
    const s = (strings.groups || {})[g.id] || {};
    return { title: s.name || '', sub: s.line || '', count: countText(strings, g.products.length, g.id === 'outdoor' ? 'products' : 'colors') };
  }
  return { title: strings.title, sub: strings.subtitle, count: '' };
}

// Where the address goes after a pick: the pick's own collection address, or the page's base address without one.
export function urlFor(cat, pickId, baseUrl) {
  const pick = cat.picks.find((p) => p.id === pickId);
  return pick ? pick.url : baseUrl;
}

// Phones: is the page scrolled past the icons (or the head)? markBottom is the bottom of the mark under them,
// headerBottom the header's bottom now, promoH the promo strip's height. It turns on when the mark reaches the
// header, and off only once the mark is back below where the header ends with the strip shown (plus 1 px), so the
// strip hiding (which moves the page up by its height) never flips it back.
export function nextScrolled(prev, markBottom, headerBottom, promoH) {
  if (!prev) return markBottom <= headerBottom;
  return !(markBottom > headerBottom + promoH + 1);
}

// The fixed bar shows while scrolled and until the collections end under it (it never sits over the reviews).
export function barVisible(scrolled, groupsEndTop, headerBottom, barH) {
  return !!scrolled && groupsEndTop > headerBottom + barH;
}
