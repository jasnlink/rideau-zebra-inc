# Catalogue Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the catalogue the owner approved on the mockup canvas: every collection stacked, a "Find your blinds" panel on desktop, and on phones every pick laid out as photo icons that become one bar of photo chips (with a Browse menu) once scrolled past.

**Architecture:** One snippet, `rz-catalogue`, renders the whole page from Shopify collections and is used by all three routes (`/collections`, a type collection, a pick collection). The server already applies a pick from the URL, so the page works without its script. `src/js/rz-ui/catalogue.js` then filters in place, keeps every pick control in step and runs the phone scroll behaviour. The pure logic lives in `src/js/rz/catalogue.js`, with tests.

**Tech Stack:** Shopify Liquid theme, Tailwind (`npx tailwindcss -i ./input.css -o ./assets/output.css`), webpack (`npm run build`), node tests (`npm test`).

**Spec:**
- Settled list, "Collection" (top of `docs/redesign/phase-3-design.md`), and "Collection page: every collection laid out" in the same file.
- Mockup canvas https://claude.ai/artifact/Y85AzsuEWZNcffLuoe6ZZw, artboards Collection — 1440, Collection — 390, and Collection — 390, scrolled past the icons (version 95).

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
| Phone order (icons and bar) | bedroom, living, sleep, privacy, office, patio, budget, reach, bright, then the seven groups |

Routes: `/collections` renders `templates/list-collections.liquid`. The groups carry template suffix `v2` (`templates/collection.v2.liquid`). The picks have none (`templates/collection.liquid`). A group URL shows the catalogue scrolled to that group, and a pick URL shows it with that pick on. `?pick=<id>` works on any of them.

Images: a collection's own image when it has one, otherwise its first product's featured image. Today none have their own.

## Review Focus

1. An unknown `?pick=` value, or a pick collection with no products: show everything with no error, and show "Nothing fits" only when a real pick leaves nothing.
2. A product in none of the seven groups (a new product, the chair if its collection changes): it still shows, in an "Other products" group at the end.
3. The script fails or is slow: the server-rendered page is already filtered from the URL, and every chip and menu pick is a real link to its collection URL.
4. French: every link keeps the `/fr` prefix (`routes.collections_url`), and the chips, menu and panel read in French.
5. Phone: the bar appears only after the icons leave the screen, never covers the first products (no jump when it appears), and the Browse panel opens from both "Browse all" and the bar's Browse; Escape and the close button shut it.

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
- Produces the locale block `catalogue`:
  - `title` ("Catalog"); `subtitle` ("Every blind, shade and curtain we make, by collection."); `back` ("Catalog"); `more_title` ("More collections"); `more_text`; `promise.{measure,shipping,pickup}` and `promise_short.{…}`; `pick_sub_room` ("{n} blinds for {room}.")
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
```

- [ ] **Step 2: Run them** with `node --test src/js/rz/catalogue.test.js`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement** the three functions in `src/js/rz/catalogue.js`. A product counted in two groups counts once in `shown` and `total`.
- [ ] **Step 4: Write `snippets/rz-catalogue-data.liquid`**:
  - It loops the handles in the table, using `collections[handle]`, product handles only, `| json`.
  - It writes `url` with `routes.collections_url`.
  - It writes the image URL (collection image, else the first product's `featured_image`, `image_url: width: 160`).
  - Run `node scripts/locale-strings.mjs` for the `catalogue` block in both locales.
- [ ] **Step 5: Run** `npm test`. Expected: all pass (92 + 5).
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
  - `[data-rz-browse]` ("Browse all" and the bar's button, `aria-expanded`) with `#rz-browse-panel`
  - `[data-rz-bar]` (phone bar, `hidden` until scrolled); `[data-rz-top-icons]`

Markup follows the mockup exactly.

- **Page head** (named after the address):
  - `/collections`: "Catalog", "Every blind, shade and curtain we make, by collection."
  - A group: its name, its line and "2 colors"; "‹ Catalog" above.
  - A pick: the store collection's title ("Bedroom blinds"), "5 blinds for the bedroom." and "Show everything"; "‹ Catalog" above. The browser title follows the h1.
  - Desktop: left-aligned (`rz-h1` at 40 px), the promise on the right as one line of three with small icons (Made to measure, most orders within 3 weeks · Free shipping across Canada · Free pickup in Montreal or Longueuil). Phones: centred, the promise shortened to one line (Made to measure · Free shipping · Free pickup). About 180 px on desktop instead of 300.
- **Desktop (lg+):**
  - The left column (320 px) holds one card in three parts: By room (2×2 photo tiles, 3:2, serif name and "5 blinds"), What you need (hairline rows; the pick gets the brand-50 fill, brand-700 label and a check in place of its count), Collections (hairline rows, count, arrow).
  - The column is sticky only at `min-height: 1080px` (`lg:[@media(min-height:1080px)]:sticky top-6` or a plain CSS rule in `input.css`).
- **Phones and tablets (below lg):**
  - Under the title: a white band, "Find your blinds" (serif 20 px) with a compact outlined "Browse" button (36 px, grid icon) on its right. Then every pick as round 56 px photo icons in two rows that swipe sideways (`grid-template-rows: repeat(2, auto); grid-auto-flow: column; grid-auto-columns: 76px`, scrollbar hidden, a right-edge fade): the nine picks in `chipOrder`, a 1 px rule spanning both rows, then the seven groups. Icons and chips use short names (`catalogue.needs.<id>.short`: Sleep in, Daylight, Hard to reach, Bright, airy, Under $150; groups: Zebra, Motorized, Blackout zebra, Solid blackout, Premium, Curtains, Outdoor). A picked icon gets a 2 px indigo ring and an indigo label.
  - The bar `[data-rz-bar]`: the same items as compact 32 px chips (24 px round photo, 13 px label; groups add their count) in two rows that swipe together (`grid-template-rows: repeat(2, 32px); grid-auto-flow: column`), 86 px tall in all, scrollbar hidden, right-edge fade. Browse is its own 64 px segment on the right, set apart by a rule: a dark 32 px round grid icon over "BROWSE" (11 px). It is `position: fixed; top: var(--rz-header-h)` and stays `hidden` until Task 4 shows it.
  - `#rz-browse-panel`, fixed under the header (or under the bar when it shows), over a dimmed backdrop (`rgba(28,25,23,0.45)`, a tap closes it): a serif "Browse the catalog" with a round close button; room tiles (2 columns); needs as rows with a 48 px photo, full name, hint and count; collections as rows with a round photo, line and count; max height 72vh, scrolling inside.
  - Title on phones: 32 px above, 24 px below, subtitle at 16 px.
- **Groups:** a section per group: the rule, serif `rz-h2` name, its line, "4 colors", then the existing `product-card` grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`). Then "Other products" if any product is in no group.
- **Server pick:** when `pick` is set, cards not in it get `hidden`, their counts read from the pick, and the result line shows. Group sections left empty get `hidden`.
- **A group's address:** that group renders first; its own section heading is left out (the page head says it) and its cards start right under the head; the next section opens with "More collections" (serif `rz-h2`) and "Every other blind, shade and curtain we make."; its row in the desktop panel and its icon and chip on phones are marked (`aria-current="page"`, brand-50 fill).
- **Phones on a group's or a pick's address:** no icon band; the bar renders right under the head, `position: sticky; top: var(--rz-header-h)`, visible from the start. On a group's address the bar's order is the seven groups (that group first, marked with the brand-50 fill and an indigo ring), the rule, then the nine picks; on a pick's address the usual order with that pick marked.
- **Phones, "‹ All":** off `/collections`, or with a pick on, the bar starts with a 48 px tile (chevron over "All", spanning both rows, then a rule) linking to `/collections`; the head's "‹ Catalog" link and its "Show everything" render on desktop only.
- **Browse adapts:** under its title, "You're in <name>." when on a group's or pick's address; on a group's address the Collections section comes first, that row with the brand-50 fill and a check in place of its arrow. **Placement:** it hangs from whatever is above it.
  - While the bar shows (stuck under the header once scrolled, or in place under the head on a group's or pick's address), it opens directly under the bar: `position: absolute; top: 100%` inside the bar.
  - At the top of the catalogue, where there is no bar yet, it hangs from the bottom of the header itself, so the promo bar's height never matters.
  - The dim backdrop starts at the same edge.
  - Its close button is the small icon-button variant: 32 px dark circle, 14 px ×, set into the title row.
- **After the groups** (outside the two-column body, full width): a white "What our customers say" band (rating "5.0 from 10 Google reviews", the three quotes from the home page as written, 3 columns on desktop, a swipe row at 85% width on phones, "Read all reviews on Google →"), then "Questions about <page name, lower case>" (max 768 px, the `component.faq-item` pattern) with six questions from `components.faq` and `components.faq.blinds`, word for word, ordered by the address: motorized group or "reach" → motorized, measure, install, delivery, returns, warranty; bedroom, sleep or a blackout group → child and pet safe, measure, delivery, install, returns, warranty; otherwise measure, delivery, install, returns, warranty, child and pet safe. The first is open. The line under it: "Another question? Call or text (450) 912-9327." These replace the templates' current `component.faq` render.
- **The phone bar** sticks only within the groups' container: it scrolls away before the reviews.
- **Older collections** in the store map to the new ones by handle: `motorized-cordless-zebra-blinds` → the motorized group, `opaque-blinds` → solid blackout, `premium-zebra-blinds` → premium, `zebra-blinds` and `standard-zebra-blinds` → the zebra group, `frontpage` and `all` → the whole catalogue.
- **Help strip:** the existing "Not sure which color?" card, as in the mockup.

- [ ] **Step 1:** Build the snippet and the three template renders. Rebuild Tailwind.
- [ ] **Step 2:** Run `shopify theme check` on the changed files (via `bin/shopify`). Expected: 0 errors.
- [ ] **Step 3:** In the browser, check `/collections`, `/collections/zebra-blinds-blackout` (the head names it, its blinds first, then "More collections") and `/collections/bedroom-blinds` ("Bedroom blinds", 5 blinds) with the script blocked (DevTools "Disable JavaScript"), at 1440 and 390:
  - All seven groups, in order.
  - The bedroom URL shows 5 blinds and "5 for the bedroom".
  - The blackout URL lands at its section.
  - No horizontal scroll at 390.
- [ ] **Step 4:** Commit with "feat: the catalogue page, every collection stacked, picks from the URL".

### Task 2b: After the groups, and the page's SEO

**Files:**
- Create: `snippets/rz-catalogue-after.liquid` (params: `focus`, `pick`)
- Create: `snippets/rz-catalogue-seo.liquid` (JSON-LD, rendered in the page head)
- Modify: `snippets/rz-catalogue.liquid`, `layout/theme.liquid` (render the SEO snippet when `[data-rz-catalogue]` pages render, via a `content_for` or a template check), locales (`catalogue.after.*`)

**Sections, in this order after the groups, alternating white and grey bands** (copy from the mockup, word for word):
1. **Compare** (white):
   - Title: "Compare our blinds"; on a group's address "How <group> compare"; on a pick's address "Compare the <pick title>".
   - Rows: one per group made to a window, i.e. not the chair. On a pick's address, only the groups it shows.
   - Columns: Collection (48 px photo and serif name, linking to the group's URL), Light, Opens, Colors, Inside mount needs (70 mm (2 ¾ in), 90 mm (3 ½ in) for premium, "Its own track" for curtains), From (the lowest variant price in the group), and "See them →".
   - On a group's address, its own row has the brand-50 fill and reads "You're here".
   - Markup: a real `<table>` with `<th scope>` from `md` up; a swipe row of cards with a `<dl>` on phones.
   - Light and Opens come from product tags (`light:soften|darken|sheer`, `operation:cordless|motorized|track`) or locale per group id. No hard-coded handles.
2. **What our customers say** (grey):
   - "5.0 from 10 Google reviews"; the three quotes from `component.reviews`, as written; "Read all reviews on Google →" (the store's Google review link).
   - Then "As mentioned by" with the six press logos already in `assets/partner-logo-*` (28 px tall, 22 px on phones).
3. **How ordering works** (white):
   - The three steps (copy from the mockup). Step 3 is the home page's own, word for word: "We do the rest" / "We call or email you to confirm the details, then make your blinds and deliver them to your door, ready to install." (`templates.homepage.how_to_order.step_3`).
   - A brand-50 pill with a clock icon: "Most orders arrive within 3 weeks". No calendar date anywhere (settled 2026-11-29).
   - A contextual link back up: "See the bedroom blinds" / "See the blackout zebra blinds" / "Choose your blinds", to `#catalog-top`.
4. **The FAQ** (grey): as in Task 2.
5. **Help** (white): the four cards of `component.questions-scheduler` (book a call as the one primary button, call or text, email, the showroom). This replaces the small "Not sure which color?" card.
6. **Guides** (grey):
   - Three cards: How to measure (`/pages/how-to-measure`), How to install (`/pages/how-to-install`), and the blog post that fits the address (living room → the living-room guide; office or patio → the move-in playbook; otherwise Blinds 101).
   - Chosen by handle in a locale map, with "See all articles →".

**SEO (all server-rendered):**
- **One h1 per address** (the page head), an h2 per section, and h3s for cards, steps and questions.
- **`<title>` and meta description** per address: the collection's SEO title and description from Shopify. For `/collections`: "Zebra and blackout blinds made to measure | Rideau Zebra" and the subtitle plus the promise, under 155 characters, in both locales.
- **Canonical:**
  - Each collection URL is canonical to itself.
  - `?pick=<id>` on any page is canonical to that pick's collection URL. Task 3 also `replaceState`s to it.
  - The older collections map to their new equivalent's canonical.
- **Crawlable links:** every chip, menu pick, compare row and guide card is a real `<a href>` to a collection, page or article URL, never a `#` or a button-only control.
- **JSON-LD** in `rz-catalogue-seo`:
  - `BreadcrumbList`: Home › Catalog › <page>.
  - `CollectionPage` with an `ItemList` of the products shown, in page order (url, name, image, `offers.lowPrice` in CAD).
  - `FAQPage` matching the visible questions exactly.
  - No `AggregateRating`: the 10 Google reviews are about the shop, not each product, and self-served review markup isn't eligible.
- **Images:**
  - Alt text from the product title for cards; empty alt for decorative photos (icons, tiles with their name in text).
  - `width` and `height` on every image. The first card row is `loading="eager"` and `fetchpriority="high"`; the rest lazy.
- **French:** every URL through `routes.*`, so `/fr/...` is kept. `hreflang` comes from Shopify.

- [ ] **Step 1:** Build both snippets and the locale strings. Rebuild Tailwind.
- [ ] **Step 2:** Check in the browser at 1440 and 390 that the six sections are in order and the bands alternate. "You're here" shows on `/collections/zebra-blinds-blackout`, and the bedroom address compares 3 collections.
- [ ] **Step 3:** Check the SEO:
  - View source on `/collections/bedroom-blinds`: one `<h1>`, the canonical, and three JSON-LD blocks.
  - Validate the JSON-LD with the Schema.org validator (paste the source).
  - `?pick=garage` keeps the plain canonical.
- [ ] **Step 4:** Run theme check (0 errors), then commit with "feat: catalogue: compare, proof, how ordering works, help and guides; structured data".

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
- Produces:
  - `html[data-rz-scrolled]`: set while the icons (`[data-rz-top-icons]`) are fully above the screen, from an IntersectionObserver on a 1 px mark under them.
  - `--rz-header-h`: the header section's height, from a ResizeObserver.

**Behaviour, below `lg` on the catalogue only:**
- **Scrolled past the icons:** `[data-rz-bar]` loses `hidden` and fades in (150 ms, none with reduced motion), fixed under the header. Content doesn't move, since the bar is fixed.
- **Back at the icons:** the bar hides again.
- **The header stays put.** Only the promo bar hides: `html[data-rz-scrolled] #main-header > div:first-child { display: none }`.
- **The Browse panel's top:** `--rz-header-h`, plus the bar's height when the bar shows.

- [ ] **Step 1:** Write it. Run `npm run build` and rebuild Tailwind.
- [ ] **Step 2:** In the browser at 390:
  - At the top: promo bar, header, title, two rows of icons, no bar.
  - Scroll until the icons leave: the bar appears right under the header (compare `getBoundingClientRect`: the bar's top is the header's bottom minus 1 px, tucked under the header's border; never a gap), the promo bar is gone and the first product card isn't covered.
  - Scroll back up to the icons: the bar goes.
  - Open Browse from "Browse all" and from the bar: it sits under whatever is showing.
  - At 1440 there is no bar.
- [ ] **Step 3:** Commit with "feat: phone catalogue: the icons become a bar once scrolled past; the promo bar at the top only".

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
