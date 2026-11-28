# Plan 1 of 3: Measuring drawer and the product page — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the product page's measuring form with saved windows: a guided measuring drawer with the animated
guides, quick entry, and a "Your windows" list on the product page that adds one blind per ticked window to the cart
with every measured value as line properties.

**Architecture:** Pure logic lives in small ES modules under `src/js/rz/` (sizes, rules, naming, storage, prices,
fit, order properties, guide table, screen flow), each unit-tested with Node's built-in runner. Screens are Liquid
snippets plus thin DOM modules under `src/js/rz-ui/` that call the pure modules. Webpack bundles them into the
existing entries (`main.js` site-wide, `product.js` on product pages). The animated guides are copied from
`docs/redesign/animations/` into `assets/` and loaded only when the drawer first opens.

**Tech Stack:** Shopify Liquid theme, Tailwind (`input.css` → `assets/output.css`), Webpack 5 + Babel, plain ES
modules, Node 24 `node --test` (no new dependencies), Shopify Ajax Cart API (`/cart.js`, `/cart/add.js`,
`/cart/change.js`).

**Spec:** `docs/superpowers/specs/2026-11-27-measuring-windows-design.md` (read it whole first). Settled list: top of
`docs/redesign/phase-3-design.md`. Guides: `docs/redesign/animations/HANDOFF.md`. Mockups: canvas
https://claude.ai/artifact/Y85AzsuEWZNcffLuoe6ZZw, boards "Measuring" and "Guides and installing".

**Plans in this set:** 1 (this) → 2 `2026-11-28-2-cart-windows.md` (the cart as the windows place) → 3
`2026-11-28-3-about-and-guide-pages.md` ("About this blind", the two guide pages, everywhere else). Plan 2 and 3 use
this plan's modules; this plan ships on its own.

## Global Constraints

- The theme's look does not change: Tailwind tokens and `rz-*` components only; no new colours, fonts or radii.
- Every user-facing string is a locale key in both `locales/en.default.json` and `locales/fr.json`; French drafts are
  marked for the owner in the commit message (`French copy to review`).
- Copy rules: no exclamation marks; text links that navigate end with " →" after the words; buttons have an icon and a
  verb with an object; never say "everything" is in the box.
- Size limits, hard: width 52 to 228.6 cm (20.5 to 90 in); height 52 to 213.4 cm (20.5 to 84 in). Out of range shows
  the limit and "(450) 912-9327" on that screen only.
- Inside mount depth: at least 2 ¾ in (70 mm); premium (`tier:premium` tag) 3 ½ in (90 mm). Patio door inside: the
  top and in front of the handle both at least 2 ¾ in.
- Outside overlap: 2 ½ in (6 cm) each side for width; no-sill outside height adds 2 ½ in (6 cm).
- Existing cart property keys and value formats stay: Width, Height, Depth ("value unit", Depth "N/A" when outside),
  Room name, Mount Type, keyed by the localized labels. New keys are added beside them (spec, "In the order").
- Storage keys: `rz-windows` (windows), `rz-install` (`"1"` opted in), `rz-units` (`"in"` / `"cm"`, default `"cm"` as
  the live form). Windows older than
  180 days since their last change are dropped on load.
- Drawers use `snippets/component.drawer.liquid` and `initDrawers` in `src/js/main.js`; no second drawer system.
- No new npm dependencies. Tests: `npm test` (`node --test src/js/rz/`).
- Never commit `.harness/`. Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Never write to the live store from this plan (no products, pages, settings). Verify in `npm run dev` previews only.

## Review Focus

1. Sizes typed the way people type them: "35 1/8", "35⅛", "35 ⅛", "35,5" (French decimal comma), "35.125", and junk
   ("abc", "", "0", "-3"). Expected: the first five parse; junk is "not a size" and blocks Next. Tests in Task 1.
2. Centimetres everywhere: a window measured in cm must pick the same variant as its inch equivalent (88.6 cm →
   34.88 in → 35 in step) and pass the limits at the exact edges (52 cm, 228.6 cm, 213.4 cm). Tests in Tasks 2 and 5.
3. Storage that fails: private mode (setItem throws) and a corrupted `rz-windows` value. Expected: the visit still
   works in memory, one quiet line says windows won't be saved, nothing throws. Tests in Task 4.
4. The cart changed elsewhere (another tab, the cart page) while the product page is open. Expected: rows re-read
   `/cart.js` before adding or replacing, so "replaces" never removes the wrong line. Test in Task 9 (pure pairing),
   browser check in Task 11.
5. The French storefront: properties keyed in French, and reading French-keyed lines back. Tests in Task 6.

---

## File structure

```
src/js/rz/package.json          {"type": "module"} so Node runs these as ES modules (webpack ignores it)
src/js/rz/units.js              parse and format lengths; in <-> cm
src/js/rz/rules.js              size to make, limits, depth checks
src/js/rz/naming.js             room / which-one picks, display names, uniqueness
src/js/rz/store.js              rz-windows, rz-install, rz-units with in-memory fallback
src/js/rz/ladder.js             a product's width ladder and the price for a width
src/js/rz/fit.js                does a window fit a product
src/js/rz/properties.js         cart line properties for a window
src/js/rz/guides.js             which guide plays on which screen
src/js/rz/flow.js               the drawer's screens for a window, and where to resume
src/js/rz/cart-pairs.js         which cart line belongs to which window
src/js/rz/*.test.js             one test file per module
src/js/rz-ui/guide-player.js    the approved player, ported from preview.template.html
src/js/rz-ui/guide-loader.js    loads guide scripts on demand
src/js/rz-ui/measure-drawer.js  the guided drawer and quick entry
src/js/rz-ui/your-windows.js    the product page's "Your windows"
snippets/rz-measure-drawer.liquid      drawer markup, rendered once in layout/theme.liquid
snippets/rz-guide-assets.liquid        JSON map of guide asset URLs and guide words for the current locale
snippets/component.your-windows.liquid replaces component.product-forms.liquid on product.v2
scripts/sync-guides.mjs          copies the guides into assets/ and checks them
assets/guide-*.js                copied guide scripts (generated, committed)
```

---

### Task 1: Test runner and lengths

**Files:**
- Create: `src/js/rz/package.json`, `src/js/rz/units.js`, `src/js/rz/units.test.js`
- Modify: `package.json` (add `"test": "node --test src/js/rz/"`)

**Interfaces:**
- Produces: `parseLength(text: string): number | null`; `toInches(value: number, unit: 'in'|'cm'): number`;
  `fromInches(inches: number, unit): number`; `formatLength(value: number, unit): string` (inches to the nearest
  eighth with ⅛ ¼ ⅜ ½ ⅝ ¾ ⅞; cm to one decimal, trailing ".0" dropped).

- [ ] **Step 1: Write the failing tests** (`units.test.js`, `import { test } from 'node:test'; import assert from 'node:assert/strict'`)

```js
test('parses what people type', () => {
  for (const [t, v] of [['35', 35], ['35.125', 35.125], ['35,5', 35.5], ['35 1/8', 35.125], ['35⅛', 35.125], ['35 ⅛', 35.125], ['7/8', 0.875], [' 88.6 ', 88.6]])
    assert.equal(parseLength(t), v, t);
});
test('rejects what is not a size', () => {
  for (const t of ['', 'abc', '0', '-3', '35/0', '1/2/3']) assert.equal(parseLength(t), null, t);
});
test('formats inches to the eighth and cm to one decimal', () => {
  assert.equal(formatLength(35, 'in'), '35 in');
  assert.equal(formatLength(35.125, 'in'), '35 ⅛ in');
  assert.equal(formatLength(34.9, 'in'), '34 ⅞ in');
  assert.equal(formatLength(88.6, 'cm'), '88.6 cm');
  assert.equal(formatLength(52, 'cm'), '52 cm');
});
test('converts', () => { assert.equal(toInches(254, 'cm'), 100); assert.equal(fromInches(10, 'cm'), 25.4); });
```

- [ ] **Step 2:** Run `npm test` — Expected: FAIL (module not found).
- [ ] **Step 3:** Implement the four functions in `units.js` (`package.json` in `src/js/rz/` is `{"type": "module"}`).
- [ ] **Step 4:** Run `npm test` — Expected: PASS. Run `npm run build:dev` — Expected: no errors (webpack ignores the
  nested package.json).
- [ ] **Step 5:** Commit `test: node test runner and length parsing for measuring`.

### Task 2: Sizes to make, limits and depth

**Files:** Create `src/js/rz/rules.js`, `src/js/rz/rules.test.js`

**Interfaces:**
- Consumes: `toInches` (Task 1).
- Produces:
  - `widthToMake({ mount, readings: number[], unit }): { value: number, reason: 'narrowest'|'overlap'|'as-typed' }` —
    inside: the smallest reading; outside: `readings[0] + 2 * OVERLAP[unit]`; one reading from quick entry:
    `'as-typed'` (callers pass `{ quick: true }` to skip arithmetic).
  - `heightToMake({ covers: 'window'|'patio', mount, sill: boolean|null, readings, unit, quick }): { value, reason:
    'longest'|'shortest'|'measured'|'past-trim'|'to-floor'|'as-typed' }` — window inside: largest; patio inside:
    smallest; window outside with sill: the reading; window outside no sill: reading + `OVERLAP[unit]`; patio
    outside: the reading.
  - `checkSize({ width, height, unit }): Array<{ field: 'width'|'height', problem: 'too-small'|'too-large' }>` —
    compared in inches with a 0.02 in tolerance; min 52 cm (20.47 in) for both, max 90 in and 84 in.
  - `checkDepth({ covers, depth, handle, unit, minIn = 2.75 }): { fits: boolean, short: Array<'depth'|'handle'> }`.
  - Constants: `OVERLAP = { in: 2.5, cm: 6 }`, `DEPTH_MIN_IN = 2.75`, `DEPTH_MIN_PREMIUM_IN = 3.5`.

- [ ] **Step 1: Write the failing tests** — one per row of the spec's guide table:

```js
test('inside width: narrowest', () => assert.deepEqual(widthToMake({ mount: 'inside', readings: [35, 35.125, 35.25], unit: 'in' }), { value: 35, reason: 'narrowest' }));
test('outside width: trim plus 2 1/2 in each side', () => assert.deepEqual(widthToMake({ mount: 'outside', readings: [41.5], unit: 'in' }), { value: 46.5, reason: 'overlap' }));
test('outside width in cm adds 6 cm each side', () => assert.equal(widthToMake({ mount: 'outside', readings: [100], unit: 'cm' }).value, 112));
test('window inside height: longest', () => assert.equal(heightToMake({ covers: 'window', mount: 'inside', sill: true, readings: [59.875, 60, 59.75], unit: 'in' }).value, 60));
test('patio inside height: shortest', () => assert.deepEqual(heightToMake({ covers: 'patio', mount: 'inside', sill: null, readings: [77.125, 77, 76.875], unit: 'in' }), { value: 76.875, reason: 'shortest' }));
test('window outside no sill: plus 2 1/2 in', () => assert.deepEqual(heightToMake({ covers: 'window', mount: 'outside', sill: false, readings: [57], unit: 'in' }), { value: 59.5, reason: 'past-trim' }));
test('window outside with sill: as measured', () => assert.equal(heightToMake({ covers: 'window', mount: 'outside', sill: true, readings: [53.75], unit: 'in' }).value, 53.75));
test('limits at the exact edges in cm', () => {
  assert.deepEqual(checkSize({ width: 52, height: 213.4, unit: 'cm' }), []);
  assert.deepEqual(checkSize({ width: 228.6, height: 52, unit: 'cm' }), []);
  assert.deepEqual(checkSize({ width: 95, height: 60, unit: 'in' }), [{ field: 'width', problem: 'too-large' }]);
  assert.deepEqual(checkSize({ width: 20, height: 85, unit: 'in' }), [{ field: 'width', problem: 'too-small' }, { field: 'height', problem: 'too-large' }]);
});
test('depth', () => {
  assert.equal(checkDepth({ covers: 'window', depth: 3.25, unit: 'in' }).fits, true);
  assert.deepEqual(checkDepth({ covers: 'patio', depth: 5.25, handle: 2.5, unit: 'in' }), { fits: false, short: ['handle'] });
  assert.equal(checkDepth({ covers: 'window', depth: 6.2, unit: 'cm' }).fits, false); // 62 mm, typed in the shopper's unit
  assert.equal(checkDepth({ covers: 'window', depth: 3.25, unit: 'in', minIn: 3.5 }).fits, false); // premium
});
```

- [ ] **Step 2:** `npm test` — FAIL. **Step 3:** implement. **Step 4:** `npm test` — PASS.
- [ ] **Step 5:** Commit `feat: measuring arithmetic, size limits and depth checks`.

### Task 3: Window names

**Files:** Create `src/js/rz/naming.js`, `src/js/rz/naming.test.js`

**Interfaces:**
- Produces:
  - `ROOM_PICKS = ['living', 'bedroom', 'kitchen', 'office', 'bathroom', 'dining']`,
    `WHICH_PICKS = ['left', 'centre', 'right', 'by-door', 'big', 'small']` (ids; labels come from locale
    `measure.rooms.*` / `measure.which.*`); a patio door adds `'patio-door'` to the which picks.
  - `displayName({ room: string, which: string }): string` — `"Living room, right"`: which with its first letter
    lowercased; empty which → the room alone.
  - `whichTaken(windows, room): string[]` — the which labels already used in that room, compared case-insensitively;
    includes `''` when the room has a bare first window.
  - `nameIsFree(windows, { room, which }, exceptId?): boolean` — case-insensitive on `displayName`.
  - `roomCounts(windows): Record<string, number>`; `typedRooms(windows, pickLabels): string[]` — rooms not among the
    picks, so a typed room joins the picks next time.

- [ ] **Step 1: Write the failing tests**: `displayName` for ("Living room","Right") → "Living room, right",
  ("Kitchen","Above the sink") → "Kitchen, above the sink", ("Sunroom","") → "Sunroom"; `whichTaken` with Living room
  left + centre → `['left','centre']`; `nameIsFree` false for "living room, RIGHT" when "Living room, right" exists,
  true for the same window's own id; `typedRooms` returns "Sunroom".
- [ ] **Steps 2–4:** fail, implement, pass.
- [ ] **Step 5:** Commit `feat: window naming by room and which one`.

### Task 4: Saved windows on the device

**Files:** Create `src/js/rz/store.js`, `src/js/rz/store.test.js`

**Interfaces:**
- Produces `createStore({ storage = globalThis.localStorage, now = Date.now, newId }): Store` where `Store` is
  `{ available: boolean, list(): Win[], get(id): Win|undefined, save(win: Partial<Win>): Win, remove(id): void,
  touch(id): void, installPref(): boolean, setInstallPref(on: boolean): void, units(): 'in'|'cm',
  setUnits(u): void, onChange(fn): () => void }`.
- `Win` = `{ id, room, which, covers: 'window'|'patio', mount: 'inside'|'outside'|null, unit: 'in'|'cm',
  sill: boolean|null, width, height, depth, handle, readings: { width: number[], height: number[] },
  next: null|'mount'|'depth'|'width'|'height'|'name', source: 'guided'|'quick', changedAt, usedAt }`.
- Storage format: `rz-windows` = `{"v":1,"windows":[...]}`. `newId()` default: `'w_' + 6 base-36 chars`.
- `save` sets `changedAt`; `touch` sets `usedAt` (the "most recently used" window starts ticked).
- `onChange` also fires on the window `storage` event, so two tabs stay in step.

- [ ] **Step 1: Write the failing tests** with an in-memory storage double (`{ getItem, setItem, removeItem }`):
  save then list round-trips; a window changed 181 days ago is dropped on load and one changed 179 days ago is kept;
  `getItem` returning `'{not json'` → `list()` is `[]` and nothing throws; a storage whose `setItem` throws →
  `available === false`, `save` still works for the visit; `installPref` defaults false and persists `"1"`;
  `units` defaults `'cm'` (the live form's first option) and persists `'in'` once chosen.
- [ ] **Steps 2–4:** fail, implement, pass.
- [ ] **Step 5:** Commit `feat: saved windows, installation choice and units on the device`.

### Task 5: Prices and fit per product

**Files:** Create `src/js/rz/ladder.js`, `src/js/rz/fit.js`, tests for both.

**Interfaces:**
- Produces:
  - `ladderFromVariants(variants: Array<{ id: number, price: number, title: string }>): Array<{ width: number, id,
    priceCents }>` — width from the variant title's leading integer; steps above 90 in (the "91" extra large) are
    dropped; sorted by width.
  - `priceFor(ladder, widthIn: number): { id, priceCents, width } | null` — `Math.ceil(widthIn)` matched to a step;
    null when below the first step or above the last.
  - `productRules(tags: string[]): { depthMinIn: number }` — `tier:premium` → 3.5, else 2.75.
  - `fitFor(win: Win, ladder, rules): { ok: true } | { ok: false, reason: 'unfinished'|'depth'|'too-narrow'|
    'too-wide' }` — depth only for inside mounts; width converted with `toInches`.

- [ ] **Step 1: Write the failing tests**: ladder from titles "10".."91" drops 91; `priceFor` 34.875 → step 35,
  35.01 → 36, a cm window of 88.6 → 35; `fitFor` with depth 62 mm (typed 6.2 cm) on a standard blind → `depth`, the
  same window on outside mount → ok; blackout ladder starting at 12 with a 10 in window → `too-narrow`; `next !==
  null` → `unfinished`.
- [ ] **Steps 2–4:** fail, implement, pass. **Step 5:** Commit `feat: price and fit of a window for each blind`.

### Task 6: Order properties, and hiding the window link

**Files:**
- Create: `src/js/rz/properties.js`, `src/js/rz/properties.test.js`
- Modify: `src/js/lib.js` (`renderCartItems`, around lines 627–640: skip keys starting with `_`),
  `locales/en.default.json`, `locales/fr.json` (new keys under `products.product.cordless_zebra_blinds.order`)

**Interfaces:**
- Consumes: `formatLength`, `widthToMake`, `heightToMake` reasons.
- Produces: `lineProperties(win: Win, L: Labels): Record<string, string>` in this key order: Room name, Window (only
  when `which`), Covers, Mount Type, Depth, Handle clearance (patio inside), Width measured, Width, Height measured,
  Height, Sill (guided windows only), `_window`. `Labels` = `{ keys: {...}, words: {...}, reasons: {...} }` read from
  a JSON script tag the Liquid renders (`#rz-order-labels`).
- Values, exactly as the spec's "In the order" table: `"35 · 35 ⅛ · 35 ¼ in"`, `"35 in, the narrowest"`,
  `"23 in across the trim"`, `"28 in, 2 ½ in past the trim each side"`, `"49 ½ in, line to the bottom of the trim"`,
  `"52 in, 2 ½ in past the trim"`, `"76 ⅞ in, the shortest, to clear the floor"`, Depth `"3 ¼ in (83 mm)"` or `"N/A"`.
- Locale keys (EN / FR draft): `window` Window / Fenêtre; `covers` Covers / Pour; `handle` Handle clearance /
  Dégagement de la poignée; `width_measured` Width measured / Largeur mesurée; `height_measured` Height measured /
  Hauteur mesurée; `sill` Sill / Rebord; words and reasons as above. Existing keys stay where they are.

- [ ] **Step 1: Write the failing tests**: the inside window (Living room, Left, sill yes) and the outside no-sill
  window (Bedroom: trim 23, below trim 49.5) produce exactly the checkout lines on the "Guides and installing" board
  section 5; a quick-entry window has no "measured" keys, no Sill and no reasons; with French labels the keys are
  French and `_window` is unchanged.
- [ ] **Steps 2–4:** fail, implement, pass.
- [ ] **Step 5:** In `renderCartItems`, skip keys whose first character is `_` (the cart page already does). Check:
  add a line with `{ _window: 'x', Width: '35 in' }` through the browser console (`fetch('/cart/add.js', ...)`), open
  the cart drawer — Expected: Width shows, `_window` does not.
- [ ] **Step 6:** Commit `feat: every measured value as order properties; hide the window link in the cart drawer`.

### Task 7: The guides in the theme

**Files:**
- Modify: `docs/redesign/animations/models3d.js` and the scene files (the HANDOFF's "Clean-up before porting": move
  `RZInstall`, `RZOutsideInstall`, `RZOutside`, `RZPatio` into `models3d.js`, delete the copies; delete the seven
  old `*.svg` beside the scenes)
- Create: `docs/redesign/animations/check.mjs` (the HANDOFF's checks: every frame every 100 ms in both units has no
  NaN/undefined/Infinity; `durations.length` equals the JSON steps; no camera jump over 3× its neighbours),
  `scripts/sync-guides.mjs`, `assets/guide-scene3d.js`, `assets/guide-models3d.js`, `assets/guide-<id>.js` (16),
  `snippets/rz-guide-assets.liquid`, `src/js/rz/guides.js`, `src/js/rz/guides.test.js`
- Modify: `locales/en.default.json`, `locales/fr.json` (`guides.animations.<id>.{title, steps[{label,text}], values,
  copy}` from each `<id>.json`; French drafted)

**Interfaces:**
- Produces:
  - `guideFor({ covers, mount, sill, screen: 'depth'|'width'|'height' }): string|null` — the spec's table;
    `installGuides(mount): [string, string]`.
  - `rz-guide-assets.liquid` renders `<script type="application/json" id="rz-guides">{ "urls": { "scene3d": "...",
    "models3d": "...", "<id>": "..." }, "words": { "<id>": {...} } }</script>` using `asset_url` and the locale.
  - `node scripts/sync-guides.mjs` copies the files and runs `check.mjs`; exits non-zero on any failure.

- [ ] **Step 1:** Write `guides.test.js` covering all 16 table cells (including `null` for "not asked" and the
  patio no-sill cells) and `installGuides`. Run — FAIL. Implement `guides.js`. Run — PASS.
- [ ] **Step 2:** Do the helper clean-up, then run `node docs/redesign/animations/check.mjs` — Expected: `PASS`, 16
  guides. Run `node docs/redesign/animations/build.mjs` and open `preview.html` — Expected: every guide plays as
  before (spot-check the two outside install guides, which used to depend on load order).
- [ ] **Step 3:** Write `scripts/sync-guides.mjs`; run it — Expected: 18 files in `assets/guide-*.js`, check PASS.
- [ ] **Step 4:** Move the guide words into the locales; render `rz-guide-assets` in `layout/theme.liquid` before
  `main.js`.
- [ ] **Step 5:** Commit `feat: the animated guides as theme assets, words in both locales`.

### Task 8: The guide player

**Files:** Create `src/js/rz-ui/guide-loader.js`, `src/js/rz-ui/guide-player.js`

**Interfaces:**
- Consumes: `#rz-guides` JSON (Task 7), `store.units()` (Task 4).
- Produces:
  - `loadGuides(ids: string[]): Promise<void>` — injects `scene3d`, `models3d`, then each id's script once, in that
    order; resolves when all have loaded.
  - `mountPlayer(root: HTMLElement, { id, units, start: 'now'|'in-view' }): { play(), stop(), setUnits(u), destroy() }`
    — the player from `preview.template.html`: caption above (`aria-live="polite"`, "Step n of N"), the drawing
    left clean, numbered step buttons (label = step name), Pause / Resume, "Replay all steps"; draws the last frame
    before playing; reduced motion shows stills and hides Replay.

- [ ] **Step 1:** Port the player. No unit tests (DOM and timing); it is verified in Task 9's browser check.
- [ ] **Step 2:** Commit `feat: the approved guide player as a module`.

### Task 9: The guided measuring drawer

**Files:**
- Create: `snippets/rz-measure-drawer.liquid` (rendered once in `layout/theme.liquid` through
  `component.drawer`, id `measure-drawer`), `src/js/rz/flow.js`, `src/js/rz/flow.test.js`,
  `src/js/rz/cart-pairs.js`, `src/js/rz/cart-pairs.test.js`, `src/js/rz-ui/measure-drawer.js`
- Modify: `src/js/main.js` (`initDrawers` exposes `window.RZDrawer = { open(id, trigger?), close(id) }`; import and
  start `measure-drawer.js`), locales (every drawer string from the "Measuring" board, both languages)

**Interfaces:**
- Produces:
  - `screensFor(win): string[]` — `['ready','mount','depth','width','height','name']`, without `'depth'` for outside.
  - `resumeAt(win): string` — the first screen whose answer is missing.
  - `pairLines(windows, cartItems): Map<windowId, { blind: item, install?: item }>` — by `properties._window`.
  - `openMeasuring({ windowId?, startAt?, from: 'product'|'cart'|'page', product?: { ladder, rules, variantTitle,
    image } }): void` — the one entry point every "Measure a window", "Continue measuring" and "Edit" calls.
- Screens and copy: the "Measuring" board, section 2 (Get ready → Inside or outside → Room at the top → Width →
  Height → Which window is this?), each with its guide from `guideFor`, fields that never wait for the guide, the
  answer line ("We'll make it 35 in wide, the narrowest of the three."), the sill switch (windows only), the patio
  handle field, and the out-of-range line. Every valid answer is saved at once with `next` updated.

- [ ] **Step 1:** Write `flow.test.js` (outside skips depth; a window with width but no height resumes at height)
  and `cart-pairs.test.js` (a blind and its installation line both carrying `_window` pair to one window; a line
  without `_window` is unpaired). Run — FAIL; implement; run — PASS.
- [ ] **Step 2:** Build the drawer markup and module. Guides load on first open via `loadGuides` and play when their
  screen opens; they stop when the screen changes or the drawer closes.
- [ ] **Step 3: Browser check** (`npm run dev`, `npm run watch`, the preview at 1440×1000 and 390×844): open the
  drawer from the console with `RZDrawer.open('measure-drawer')`; walk a window inside, an outside no-sill window and
  a patio door inside. Expected: the right guide per screen (spec table), the answer lines match the arithmetic,
  95 in width shows the limit and the phone, closing halfway and reopening resumes at the same screen, the cm / in
  switch redraws the guide, reduced motion (DevTools rendering) shows stills.
- [ ] **Step 4:** Commit `feat: the guided measuring drawer with the animated guides`.

### Task 10: Naming, adding from the drawer, and quick entry

**Files:** Modify `snippets/rz-measure-drawer.liquid`, `src/js/rz-ui/measure-drawer.js`, locales

**Interfaces:**
- Consumes: `naming.js`, `store.installPref()`, `lineProperties`, `priceFor`, `pairLines`.
- Produces: `addBlindsToCart(items: Array<{ win, variantId }>, { install: boolean }): Promise<cart>` in
  `src/js/rz-ui/measure-drawer.js` — re-reads `/cart.js`, removes any line paired with the same window (and its
  installation), then adds the blind (and the installation service, both carrying `_window`) in one `/cart/add.js`.
  Plan 2 and the product page reuse it.

- [ ] **Step 1:** The naming screen: room picks with counts and "Other…" (text field), which-one picks shown only when
  the room already has a window, taken picks greyed, "Other…" (text field), the result line "It's called …", and
  "Name the other kitchen window too" when the room's first window is bare.
- [ ] **Step 2:** The last button: from a product page, the installation row (ticked when `installPref()`, with
  "Ticked because you asked us to install your blinds") and "Add this blind to cart, $189"; then the done screen
  ("Living room, right is in your cart", the blind's photo, "See your cart", "Measure another window", "See how an
  inside mount installs →"). From elsewhere: "Save Living room, right".
- [ ] **Step 3:** Quick entry: blocks with Room / Which one (optional) / Covers, then Inside–Outside, Width to make,
  Height to make, Depth (inside), one unit switch, "+ Add another window", "Save 3 windows"; per-block limits only
  when wrong; saves with `source: 'quick'`.
- [ ] **Step 4: Browser check:** add from the drawer on a product page with installation opted in (set
  `localStorage['rz-install']='1'`) — Expected: the cart has the blind and the service, both with the same `_window`,
  and the properties match Task 6. Add the same window again in another colour — Expected: the first blind and its
  installation are replaced, not duplicated. French storefront (`/fr/products/...`): keys are French.
- [ ] **Step 5:** Commit `feat: name windows, add from the drawer, quick entry`.

### Task 11: "Your windows" on the product page

**Files:**
- Create: `snippets/component.your-windows.liquid`, `src/js/rz-ui/your-windows.js`
- Modify: `templates/product.v2.liquid` (render `component.your-windows` where `component.product-forms` was, around
  line 219; delete the two help-pill drawers `mount-type` and `measuring-guide`, lines ~620–724; keep the
  installation row and Orbis), `src/js/product.js` (remove `initProductForms` and `selectVariant` width logic; import
  `your-windows.js`), `src/js/lib.js` (`initAddCartAction`: build items from ticked windows instead of
  `window.productForms`), locales
- Delete: `snippets/component.product-forms.liquid`

**Interfaces:**
- Consumes: everything above. The Liquid renders the ladder as `<script type="application/json"
  id="rz-product-ladder">` from `product.variants` (id, price, title) plus `product.tags`.
- Produces: the product page states on the "Measuring" board section 1 and the "Kinds of blinds and colours" rules.
  Reads `?window=<id>` from the URL: ticks that window, unticks the rest, and scrolls to Add to cart (Plan 2's
  "Choose its blind" links here).

- [ ] **Step 1:** Empty state: "Let's measure your window", "Measure a window", "Already have your sizes? Enter them
  →"; Add to cart names what's missing ("Measure your window first").
- [ ] **Step 2:** Saved windows: checkbox rows (`rz-option-tile`), each line "35 × 60 in · inside" (a patio door adds
  "· patio door"), price per row from `priceFor`, the last used window ticked, doesn't-fit rows in yellow with their
  fix ("Measure Office for an outside mount →" sets the mount to outside, clears width and height, and opens the
  drawer at width), unfinished rows with "Continue measuring →", the pencil "Edit …",
  "+ Measure another window", the coverage line "2 of 6 windows have a blind in your cart", each window's blind from
  `/cart.js` with its photo ("In your cart", "Picked for this window", "Replaces the blind in your cart").
- [ ] **Step 3:** Add to cart: "Add 2 blinds to cart" (sticky bar "Add 2 blinds · $354.00"), one blind per ticked
  window through `addBlindsToCart`, installation per blind when the buying area's installation row is ticked (it
  starts ticked when `installPref()`), the summary lists each window and its price, the replaced blind's line under
  it, Orbis amounts from the ticked total (`updateCharityDonationAmounts`). After adding, today's confirmation names
  the windows: "Added 2 blinds: Living room, Bedroom".
- [ ] **Step 4:** Storage unavailable: one quiet line, "Your windows won't be saved on this browser".
- [ ] **Step 5: Browser check** at 1440×1000 and 390×844 on a standard, a premium and a blackout product: rows,
  prices and fit match the ladders (premium 62 mm → yellow, blackout 10 in → yellow); open the cart page in another
  tab, remove a blind there, come back and add — Expected: rows re-read the cart, no wrong line removed; the Sidekick
  rule doesn't apply here, but the sticky bar must not cover the last row.
- [ ] **Step 6:** `bin/shopify theme check` — Expected: no new errors. Commit `feat: your windows on the product page
  replace the measuring form`.

---

**Owner items this plan surfaces (don't block the build):** French copy for every new string; the motorized depth
rule (uses 2 ¾ in until told); the 10 in first step and the 91 in step stay in the ladder data but are unreachable.
