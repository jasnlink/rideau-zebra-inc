# Catalogue Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the catalogue the owner approved on the mockup canvas: every collection stacked, a "Find your blinds" panel on desktop, and on phones the collection icons with one sticky bar of photo chips and a Browse menu.

**Architecture:** One snippet, `rz-catalogue`, renders the whole page from Shopify collections and is used by all three routes (`/collections`, a type collection, a pick collection). The server already applies a pick from the URL, so the page works without its script. `src/js/rz-ui/catalogue.js` then filters in place, keeps every pick control in step and runs the phone scroll behaviour. The pure logic lives in `src/js/rz/catalogue.js`, with tests.

**Tech Stack:** Shopify Liquid theme, Tailwind (`npx tailwindcss -i ./input.css -o ./assets/output.css`), webpack (`npm run build`), node tests (`npm test`).

**Spec:**
- Settled list, "Collection" (top of `docs/redesign/phase-3-design.md`), and "Collection page: every collection laid out" in the same file.
- Mockup canvas https://claude.ai/artifact/Y85AzsuEWZNcffLuoe6ZZw, artboards Collection — 1440, Collection — 390, and the two scrolling frames (version 94).

## Global Constraints

- The theme's look as it is: tokens, `rz-*` components, colours, type, buttons, header and footer. Change structure, copy and behaviour only.
- Text links that navigate end with an arrow after the words; expanders use the theme's plus that turns into an ×.
- No "Measure your window" button on product cards. The cards are the existing `product-card` snippet, unchanged.
- Data drives the UI: groups and picks come from store collections by handle; no product handles or colour names in Liquid.
- Every string in both locales (`en.default.json`, `fr.json`), written with `scripts/locale-strings.mjs` (block-only replace).
- Copy: no exclamation marks; counts carry their unit ("4 colors", "5 blinds", "3 for the bedroom").
- One pick at a time; picking the current one again, or "Show everything", clears it.
- Verify in a real browser at 1440×1000 and 390 px (store preview `http://127.0.0.1:9292`), not only from source.
- Never commit `.harness/`. Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. No push.

**The store's collections (all exist; nothing to create):**

| Role | Handles, in page order |
|---|---|
| Groups (stacked sections) | `zebra-blinds-light-filtering`, `zebra-blinds-motorized`, `zebra-blinds-blackout`, `roller-shades-blackout`, `zebra-blinds-premium`, `curtains`, `outdoor` |
| Rooms (picks) | `bedroom-blinds`, `living-room-blinds`, `home-office-blinds`, `patio-door-blinds` |
| Needs (picks) | `blackout-blinds` (sleep), `daylight-privacy-blinds` (privacy), `zebra-blinds-motorized` (reach), `bright-airy-rooms` (bright), `blinds-under-150` (budget) |
| Phone chip order | bedroom, living, sleep, privacy, office, patio, budget, reach, bright, then the seven groups |

Routes: `/collections` renders `templates/list-collections.liquid`. The groups carry template suffix `v2` (`templates/collection.v2.liquid`). The picks have none (`templates/collection.liquid`). A group URL shows the catalogue scrolled to that group, and a pick URL shows it with that pick on. `?pick=<id>` works on any of them.

Images: a collection's own image when it has one, otherwise its first product's featured image. Today none have their own.

## Review Focus

1. An unknown `?pick=` value, or a pick collection with no products: show everything with no error, and show "Nothing fits" only when a real pick leaves nothing.
2. A product in none of the seven groups (a new product, the chair if its collection changes): it still shows, in an "Other products" group at the end.
3. The script fails or is slow: the server-rendered page is already filtered from the URL, and every chip and menu pick is a real link to its collection URL.
4. French: every link keeps the `/fr` prefix (`routes.collections_url`), and the chips, menu and panel read in French.
5. Phone: with the Browse panel open, scrolling must not hide the header under it; Escape and the close button shut it; with reduced motion the header doesn't animate.

---

### Task 1: Catalogue data, copy and pure logic

**Files:**
- Create: `snippets/rz-catalogue-data.liquid`. A JSON script tag `#rz-catalogue` built from the table above, with:
  - groups: `{id, handle, url, products:[handle]}`
  - picks: `{id, kind, handle, url, products:[handle]}`
  - `chipOrder`
- Create: `src/js/rz/catalogue.js`, `src/js/rz/catalogue.test.js`
- Modify: `locales/en.default.json`, `locales/fr.json` (new block `catalogue`)

**Interfaces:**
- Produces:
  - `parseCatalogue(json: string|null) -> { groups, picks, chipOrder }`. Empty arrays on bad JSON.
  - `pickFromSearch(search: string, cat) -> string|null`: a known pick id from `?pick=`, else null.
  - `visibleFor(cat, pickId: string|null) -> { pick: string|null, handles: Set<string>|null, groups: [{id, shown, total}], shown: number, total: number }`
  - `navAction(lastY: number, y: number, opts?: { threshold = 240, jitter = 6 }) -> 'hide'|'show'|null`
- Produces the locale block `catalogue`:
  - `title` ("Catalog"); `subtitle` (the mockup's line)
  - `find_title` ("Find your blinds"); `find_sub` ("Pick the room, or what you need.")
  - `by_room`, `what_you_need`, `collections`
  - `show_everything`; `result_room` ("{n} for {room}"); `result_need` ("{n} for “{need}”")
  - `none_title` ("Nothing fits all of those"); `none_text`
  - `browse` ("Browse"); `browse_title` ("Browse the catalog")
  - `colors` ("{n} colors"); `color_one`; `blinds` ("{n} blinds"); `blind_one`; `products` ("{n} products")
  - `other` ("Other products")
  - `groups.<id>.{name,line}`, `rooms.<id>.{label,result}`, `needs.<id>.{label,hint}`
  - Use the mockup's copy word for word. French is proposed.

- [ ] **Step 1: Write the failing tests** in `src/js/rz/catalogue.test.js`:

```js
const CAT = { groups: [{ id: 'zebra', products: ['a', 'b'] }, { id: 'blackout', products: ['c'] }],
  picks: [{ id: 'bedroom', kind: 'room', products: ['c'] }, { id: 'budget', kind: 'need', products: [] }], chipOrder: ['bedroom', 'budget'] };
test('parseCatalogue survives bad JSON', () => assert.deepEqual(parseCatalogue('{'), { groups: [], picks: [], chipOrder: [] }));
test('pickFromSearch knows only real picks', () => {
  assert.equal(pickFromSearch('?pick=bedroom', CAT), 'bedroom');
  assert.equal(pickFromSearch('?pick=garage', CAT), null);
  assert.equal(pickFromSearch('', CAT), null);
});
test('visibleFor with no pick shows everything', () => assert.deepEqual(visibleFor(CAT, null),
  { pick: null, handles: null, groups: [{ id: 'zebra', shown: 2, total: 2 }, { id: 'blackout', shown: 1, total: 1 }], shown: 3, total: 3 }));
test('visibleFor counts each group under a pick', () => {
  const v = visibleFor(CAT, 'bedroom');
  assert.deepEqual(v.groups, [{ id: 'zebra', shown: 0, total: 2 }, { id: 'blackout', shown: 1, total: 1 }]);
  assert.equal(v.shown, 1);
});
test('a pick with no products shows nothing, an unknown one everything', () => {
  assert.equal(visibleFor(CAT, 'budget').shown, 0);
  assert.equal(visibleFor(CAT, 'garage').pick, null);
});
test('navAction hides going down past the threshold, shows going up, ignores jitter', () => {
  assert.equal(navAction(300, 400), 'hide');
  assert.equal(navAction(100, 200), null);   // still near the top
  assert.equal(navAction(900, 880), 'show');
  assert.equal(navAction(500, 503), null);   // jitter
});
```

- [ ] **Step 2: Run them** with `node --test src/js/rz/catalogue.test.js`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement** the four functions in `src/js/rz/catalogue.js`. A product counted in two groups counts once in `shown` and `total`.
- [ ] **Step 4: Write `snippets/rz-catalogue-data.liquid`**:
  - It loops the handles in the table, using `collections[handle]`, product handles only, `| json`.
  - It writes `url` with `routes.collections_url`.
  - It writes the image URL (collection image, else the first product's `featured_image`, `image_url: width: 160`).
  - Run `node scripts/locale-strings.mjs` for the `catalogue` block in both locales.
- [ ] **Step 5: Run** `npm test`. Expected: all pass (92 + 6).
- [ ] **Step 6: Commit** with "feat: catalogue data, copy and pick logic".

### Task 2: The page: groups, desktop panel, phone icons and bar, rendered from the URL

**Files:**
- Create: `snippets/rz-catalogue.liquid` (params: `focus` = a group id or blank, `pick` = a pick id or blank)
- Modify: `templates/list-collections.liquid`, `templates/collection.v2.liquid`, `templates/collection.liquid`. Each becomes one render of `rz-catalogue`, keeping its FAQ render where it has one.
  - list-collections: no focus, no pick.
  - v2: `focus` = the group whose handle is `collection.handle`.
  - collection: `pick` = the pick whose handle is `collection.handle`.
  - Liquid can't read the query string, so `?pick=` is Task 3's job.

**Interfaces:**
- Consumes: the `catalogue` locale block and the handle table (Task 1).
- Produces these data attributes (Task 3 binds them):
  - `[data-rz-catalogue]` on the root
  - `[data-rz-group="<id>"]` on each group section, with `[data-rz-group-count]`
  - `[data-rz-card="<handle>"]` on each card's `<li>`
  - `[data-rz-pick="<id>"]` on every pick control (an `<a href>` to the pick's URL), with `aria-current="true"` when on
  - `[data-rz-show-all]`
  - `[data-rz-result]`, empty when nothing is picked
  - `[data-rz-none]`
  - `[data-rz-browse]` (button, `aria-expanded`) with `#rz-browse-panel`
  - `[data-rz-bar]` (phone bar); `[data-rz-top-icons]`

Markup follows the mockup exactly.

- **Title:** `rz-h1` centred, then the subtitle.
- **Desktop (lg+):**
  - The left column (320 px) holds one card in three parts: By room (2×2 photo tiles, 3:2, serif name and "5 blinds"), What you need (hairline rows; the pick gets the brand-50 fill, brand-700 label and a check in place of its count), Collections (hairline rows, count, arrow).
  - The column is sticky only at `min-height: 1080px` (`lg:[@media(min-height:1080px)]:sticky top-6` or a plain CSS rule in `input.css`).
- **Phones and tablets (below lg):**
  - The seven groups as round 64 px photo icons (4 per row on phones, 7 on tablets) under the title.
  - Then the bar, sticky at `top: var(--rz-header-h, 0px)`. It holds the nine pick chips in `chipOrder`, each a 44 px pill with a 32 px round photo, then a 1 px divider, then the seven group chips with their counts.
  - The bar ends with a right-edge fade and a dark "Browse" button (`rz-btn-sm rz-btn-primary`, grid icon).
  - `#rz-browse-panel` opens under the bar: a serif "Browse the catalog" with a round close button; room tiles (2 columns); needs as rows with a 48 px photo, hint and count; collections as rows with a round photo, line and count; max height 72vh, scrolling inside.
- **Groups:** a section per group: the rule, serif `rz-h2` name, its line, "4 colors", then the existing `product-card` grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`). Then "Other products" if any product is in no group.
- **Server pick:** when `pick` is set, cards not in it get `hidden`, their counts read from the pick, and the result line shows. Group sections left empty get `hidden`.
- **Server focus:** every group section has `id="<group id>"`, and the root carries `data-rz-focus="<group id>"`. Task 3 scrolls to it on load when there's no hash.
- **Help strip:** the existing "Not sure which color?" card, as in the mockup.

- [ ] **Step 1:** Build the snippet and the three template renders. Rebuild Tailwind.
- [ ] **Step 2:** Run `shopify theme check` on the changed files (via `bin/shopify`). Expected: 0 errors.
- [ ] **Step 3:** In the browser, check `/collections`, `/collections/zebra-blinds-blackout` and `/collections/bedroom-blinds` with the script blocked (DevTools "Disable JavaScript"), at 1440 and 390:
  - All seven groups, in order.
  - The bedroom URL shows 5 blinds and "5 for the bedroom".
  - The blackout URL lands at its section.
  - No horizontal scroll at 390.
- [ ] **Step 4:** Commit with "feat: the catalogue page, every collection stacked, picks from the URL".

### Task 3: Picks in place

**Files:**
- Create: `src/js/rz-ui/catalogue.js` (`initCatalogue()`)
- Modify: `src/js/main.js` (call it inside `safely(...)`)

**Interfaces:**
- Consumes: `parseCatalogue`, `pickFromSearch`, `visibleFor` (Task 1), and the attributes from Task 2.
- Produces: `window.RZCatalogue = { pick(id: string|null) }`, used by the phone menu in Task 5.

**Behaviour:**
- **A pick:** a click on `[data-rz-pick]` does `preventDefault`. It sets the pick, or clears it when it's the current one. It then:
  - shows or hides the cards and empty sections;
  - updates every count;
  - sets `aria-current` on every control for that pick, in the panel, chips, Browse panel and menu;
  - updates the result line and `[data-rz-none]`;
  - writes `?pick=<id>` with `history.replaceState`;
  - closes the Browse panel;
  - on phones, scrolls to the first group under the bar.
- **On load:** `pickFromSearch(location.search)` wins over the server pick. A hash scrolls to its group.
- **Browse:** the button toggles `aria-expanded` and the panel. Escape, the close button and a click outside close it. Focus moves into the panel on open and back to the button on close.

- [ ] **Step 1:** Write `initCatalogue` and wire it into `main.js`. Run `npm run build`. Expected: compiled successfully.
- [ ] **Step 2:** In the browser at 390 and 1440:
  - Pick Bedroom on the panel, then the chip, then Browse. Each time all three show Bedroom on, the result reads "5 for the bedroom", Zebra blinds reads 0 and fades, and the URL has `?pick=bedroom`.
  - Pick it again: everything returns.
  - Pick "Under $150": "Nothing fits" never shows, since it has products. Then load `?pick=garage`: everything shows.
- [ ] **Step 3:** Commit with "feat: catalogue picks filter in place and keep every control in step".

### Task 4: Phone scroll behaviour

**Files:**
- Create: `src/js/rz-ui/catalogue-scroll.js` (`initCatalogueScroll(root)`)
- Modify: `src/js/rz-ui/catalogue.js` (it calls `initCatalogueScroll`), `input.css`

**Interfaces:**
- Consumes: `navAction` (Task 1).
- Produces:
  - `html[data-rz-scrolled]`: set once the 1 px mark above the bar leaves the screen (IntersectionObserver).
  - `html[data-rz-nav-hidden]`: set by `navAction` from scroll events, passive and throttled with rAF, below `lg` and only while the Browse panel is closed.
  - The CSS variable `--rz-header-h`: the header section's height, from a ResizeObserver.

**CSS, catalogue only (`[data-rz-catalogue]` present), below `lg`:**
- `html[data-rz-scrolled] #main-header > div:first-child { display: none }`: the promo bar shows only at the very top.
- `html[data-rz-nav-hidden] #shopify-section-header { transform: translateY(-100%) }` with `transition: transform 200ms`.
- `html[data-rz-nav-hidden] [data-rz-bar] { top: 0 }`.
- Under `prefers-reduced-motion: reduce`, no transitions.

- [ ] **Step 1:** Write it. Run `npm run build` and rebuild Tailwind.
- [ ] **Step 2:** In the browser at 390:
  - At the top: promo bar, header, title, icons, bar.
  - Scroll down 600 px: the promo bar and header are gone and the bar sits at the top.
  - Scroll up 40 px: the header returns and the bar sits under it, with no gap or overlap (read `getBoundingClientRect` of both).
  - Open Browse, then scroll: the header stays as it was.
  - At 1440 nothing hides.
- [ ] **Step 3:** Commit with "feat: phone catalogue: the promo bar at the top only, the header hides on scroll down".

### Task 5: The phone menu shares the picks

**Files:**
- Modify: `sections/mobile-menu.liquid` (render the data snippet's picks and groups), `src/js/rz-ui/catalogue.js`

**Interfaces:**
- Consumes: `rz-catalogue-data` (Task 1), `window.RZCatalogue.pick` (Task 3).

**Behaviour:**
- **The drawer, above its existing links:**
  - By room: 2×2 photo tiles.
  - What you need: rows with their hints.
  - Collections: rows with counts.
  - Then "See the whole catalog →" (`routes.collections_url`).
- **Every pick is a real link** to its collection URL. With the catalogue open, a click picks in place (`RZCatalogue.pick`) and closes the drawer (`window.RZDrawer.close('mobile-menu')`), and the menu marks the current pick with `aria-current` and the check. On any other page the link navigates.
- **Copy:** the same labels as the chips (the `catalogue` block). The existing Catalog, Blog, Contact and language links stay below.

- [ ] **Step 1:** Build it. Rebuild Tailwind and run `npm run build`.
- [ ] **Step 2:** In the browser at 390:
  - On `/collections`, open the menu and tap Bedroom: the drawer closes, the chip is on, the URL has `?pick=bedroom`.
  - On a product page, tap Bedroom: it lands on `/collections/bedroom-blinds` with Bedroom on.
  - Repeat once on `/fr/collections`.
- [ ] **Step 3:** Commit with "feat: the phone menu and the catalogue chips are one set of picks".

### Task 6: Check the whole page and report

- [ ] **Step 1:** Run `npm test` (all pass), `shopify theme check` (0 errors) and `npm run build`.
- [ ] **Step 2:** Screenshots at 1440×1000 and 390×844 of:
  - `/collections` at the top;
  - the page scrolled, on phones;
  - Browse open;
  - a pick on;
  - `/fr/collections`.

  Compare each with the mockup artboards and fix what differs.
- [ ] **Step 3:** Update `docs/redesign/build-report.md` with:
  - what was built;
  - the rulings made;
  - the owner's items (collection images: none of the 16 collections have one, so tiles use the first product's photo; the chip order is a guess; the French copy is proposed).
- [ ] **Step 4:** Commit with "docs: catalogue build report".

**Not in this plan:** the desktop header's "Catalog" dropdown (settled 2026-11-26). It can reuse `rz-catalogue-data` in a later plan.
