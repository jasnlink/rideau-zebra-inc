# The Cart by Window Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** In the cart (drawer and page), each window shows once with its blind and/or curtain beneath; products that
aren't for a window sit under "Also in this order"; the checkout button counts blinds only when everything is a blind.

**Architecture:** `groupCart` (`src/js/rz/cart-model.js`) adds a per-room list of windows (entries grouped by
`windowKey`) and a pure `checkoutCount`. `renderCartWindows` (`src/js/rz-ui/cart-windows.js`) draws one list item per
window from that list; `draw` also says whether the "Also in this order" heading is due and with what words, and the
drawer (`src/js/lib.js renderCartItems`) and the cart page (`templates/cart.liquid` + `renderPage`) show it above the
lines the windows don't claim.

**Tech Stack:** plain ES modules, `node --test` (`npm test`), Liquid, Tailwind (`npx tailwindcss -i ./input.css -o
./assets/output.css`), webpack (`npm run build`, commits `assets/main.js`), `bin/shopify theme check --path .`.

**Spec:** `docs/superpowers/specs/2026-12-02-cart-by-window-design.md`

## Global Constraints

- Product pages, saved windows, order line properties and emails do not change.
- A window measured for a curtain but not ordered keeps its one quiet line ("Measured for a curtain. See the
  curtains →"); no new badges where the product title says what the item is.
- New words: `cart_windows.also` = "Also in this order" (en) / "Aussi dans cette commande" (fr, proposed).
- Checkout words: "Check out, {n} blinds, {total}" / "Check out, 1 blind, {total}" (`cart_windows.checkout[_one]`)
  when every counted line is a blind; otherwise "Check out, {n} items, {total}" / "Check out, 1 item, {total}"
  (`cart_windows.curtain.checkout[_one]`). Installations and donations are never counted.
- Copy rules: no exclamation marks; text links that navigate end with →. Never commit `.harness/`. Commits end with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. No push.
- Locale blocks are generated: edit `scripts/strings/cart-windows.json`, then
  `node scripts/locale-strings.mjs cart_windows snippets/rz-cart-windows-strings.liquid scripts/strings/cart-windows.json`.

## Review Focus

1. **A cart with no made-to-measure line** (only the chair): no "Also in this order" heading (nothing to set it
   apart from) and the checkout button keeps the theme's own label, as today.
2. **Every button still finds its entry** after the regrouping: Change sizes, Change blind, Remove, Update, Keep,
   Continue on a window that has both a blind and a curtain, on the drawer and the page.
3. **A line rebuilt from another device** (no saved window, or no room name) still shows, as its own window.
4. **The donation** is found the same way everywhere (its properties, or "Charity"/"Donation" in the title, as the
   drawer does) and is never counted in checkout nor makes the heading appear on its own.
5. **Quantities:** a chair line with quantity 2 counts 2 items.

---

### Task 1: The model: windows within a room, and the checkout count

**Files:**
- Modify: `src/js/rz/cart-model.js`
- Test: `src/js/rz/cart-model.test.js`

**Interfaces:**
- Produces:
  - `groupCart(...)` rooms gain `windows: Array<{ key: string, label: string, entries: Entry[] }>` in first-seen
    order; `entries` (flat, same order) stays for every existing caller. `label` is the window's `which` with its
    first letter capitalised, else its `room`, else `''`.
  - `export function isDonation(item): boolean`: true for `properties.donation_type`,
    `properties._orbis_tax_receipt_consent`, or a `product_title` containing "Charity" or "Donation".
  - `export function checkoutCount(model): { n: number, kind: 'blinds' | 'items' } | null`, from `groupCart`'s
    result: the quantities of every `'with-blind'` entry's line plus every line in `model.others` that isn't an
    installation or a donation; `kind` is `'blinds'` when none of those is a curtain (`e.win.mount === 'curtain'`) or
    another product, else `'items'`; `null` when there is no `'with-blind'` entry (the theme's label stays).
  - `export function showAlso(model, items, claimedKeys: Set<string>): boolean`: `model.windows > 0` and some line
    that isn't claimed, an installation or a donation.

- [ ] **Step 1: Write the failing tests** in `cart-model.test.js` (use the file's `win`, `blind`, `curtainLine`,
  `install` helpers; a chair is `{ key: 'ch', handle: 'camping-chair-with-4-inclination-modes', product_title: 'Camping
  Chair', quantity: 1, final_line_price: 11900, properties: {} }`, give `blind()` lines `quantity: 1`):
  - `a window's blind and curtain sit in one window`: with the existing same-window fixture plus
    `win('w_x', 'Living room', 'Right')`, `m.rooms[0].windows.map((w) => [w.label, w.entries.length])` deep-equals
    `[['Living room', 2], ['Right', 1]]`, and `m.rooms[0].entries.length === 3`.
  - `a window's label is its which, capitalised`: `win('w_l', 'Living room', 'left')` → label `'Left'`.
  - `a line from another device without a room is its own window`: `blind('k9', null, { properties: { Width: '35 in',
    Height: '60 in' } })` with no saved windows gives a room whose `windows` has one window with one entry.
  - Each count test below calls `checkoutCount(groupCart(windows, items, catalog, ladders, L))`:
  - `the checkout counts blinds when everything is a blind`: two blinds and an install →
    `{ n: 2, kind: 'blinds' }`.
  - `the checkout counts items with a chair or a curtain`: one blind + chair (quantity 2) → `{ n: 3, kind: 'items' }`;
    one blind + the same-window curtain → `{ n: 2, kind: 'items' }`.
  - `no made-to-measure line keeps the theme's label`: chair only → `null`; a donation line alone → `null`.
  - `a donation is never counted`: blind + `{ key: 'd', product_title: 'Charity Donation', quantity: 1, properties: {} }`
    → `{ n: 1, kind: 'blinds' }`.
  - `also shows only beside windows`: `showAlso` true for windows + an unclaimed chair; false when the chair's key is
    claimed, when the only unclaimed line is a donation, and when `model.windows === 0`.
- [ ] **Step 2:** `npm test`. Expected: the new tests fail (`checkoutCount`/`showAlso`/`isDonation` not exported,
  `windows` undefined); every other test passes.
- [ ] **Step 3:** Implement the three exports and the room `windows` list (built in the existing room loop from
  `windowKey`, after the entries are sorted). `groupCart` uses the exported `isDonation`.
- [ ] **Step 4:** `npm test`. Expected: all pass.
- [ ] **Step 5:** Commit "feat: the cart model groups a room's entries by window, and counts checkout honestly".

### Task 2: The cart draws a window once, and the other lines under their heading

**Files:**
- Modify: `src/js/rz-ui/cart-windows.js` (`sizeLine`, `renderCartWindows`, `footer`, `draw`, `renderPage`),
  `src/js/lib.js` (`renderCartItems`), `templates/cart.liquid`, `scripts/strings/cart-windows.json`,
  `snippets/rz-cart-windows-strings.liquid` + both locales (generated)

**Interfaces:**
- Consumes: Task 1's `room.windows`, `checkoutCount`, `showAlso`.
- Produces: `draw()` (and so `window.RZCartWindows.render`) returns `{ keys, windows, also: string | null }`, `also`
  being the heading's words when `showAlso` is true.

- [ ] **Step 1:** Add `"also"` to both languages of `scripts/strings/cart-windows.json`; regenerate the block (Global
  Constraints). `npm test`. Expected: all pass (the strings-source test sees the new key in the locales).
- [ ] **Step 2:** `renderCartWindows`: one `<li class="py-4 border-b border-content/10">` per window; when the room has
  more than one window, a first line `<div class="text-sm font-semibold">` with `label` (or `T.new_window` when
  empty); then each entry in its own `<div data-cw-window="{id}">`, entries after the first with `mt-5`. `sizeLine`
  no longer adds `which`. `footer` uses `checkoutCount(model)`: `null` → the button's own label; `'blinds'` →
  `T.checkout[_one]`; `'items'` → `T.curtain.checkout[_one]`; total as today.
- [ ] **Step 3:** `draw` returns `also: showAlso(model, items, keys) ? T.also : null`. Drawer (`lib.js`): when
  `windowsView.also`, append `<p class="font-semibold" data-rz-also>` with it to the container before the first plain
  line it renders. Cart page: `templates/cart.liquid` gets `<p data-rz-also hidden class="mt-10 font-semibold">{{
  'cart_windows.also' | t }}</p>` right above the lines' `<ul>`; `renderPage` sets its `hidden` from `res.also`.
- [ ] **Step 4:** Tailwind, `npm run build`, theme check. Expected: build clean, theme check 34 errors (no new ones).
- [ ] **Step 5:** Copy `assets/main.js` and `assets/output.css` to the local test page
  (`scratchpad/render/curtain/`), rebuild it, and look in the built-in browser at 1440 and 390, English and French,
  with the cart stub holding: a Living room window with a blind and a curtain, a second Living room window, a curtain
  waiting, and the chair. Check: one label per window, every button on the shared window works (Review Focus 2),
  "Also in this order" above the chair only, checkout says "Check out, 3 items, …". Then the chair alone: no heading,
  the theme's checkout label. The cart page isn't on the test page: rule in the ledger whether the harness can render
  `templates/cart.liquid`; if not, say so in the build report as checked from code only.
- [ ] **Step 6:** Commit "feat: the cart shows a window once, and what else is in the order".

### Task 3: The record

**Files:**
- Modify: `docs/redesign/build-report.md` (a "Plan 8: the cart by window" section: what changed, the French to
  confirm, what was checked where), `docs/redesign/phase-3-design.md` Settled list (the cart line: "each window once,
  with its blind and/or curtain; other items under Also in this order").

- [ ] **Step 1:** Write both. `npm test`. Expected: all pass.
- [ ] **Step 2:** Commit "docs: the cart by window: built, and what to confirm".
