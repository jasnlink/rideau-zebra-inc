# Plan 2 of 3: The cart as the windows place — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the cart drawer (and the cart page) the one place for windows: measured windows by room, each with its
blind and photo or the blinds that fit it, measuring and quick entry right there, and every product card priced for
the shopper's window.

**Architecture:** A pure model, `groupCart(windows, items, catalog)`, turns saved windows, `/cart.js` items and a
small catalog of kinds into rooms of entries with one of five states; the drawer renders that model and calls Plan 1's
`openMeasuring` and `addBlindsToCart`. The catalog of kinds is rendered once by Liquid; each kind's width ladder is
fetched from `/products/<handle>.js` when first needed and cached for the visit.

**Tech Stack:** as Plan 1 (Liquid, Webpack, ES modules, `node --test`, Ajax Cart API).

**Spec:** `docs/superpowers/specs/2026-11-27-measuring-windows-design.md`, sections "The cart: your windows and their
blinds", "What each action does", "In the order". Mockup: "Measuring" board, sections 3 and 4.

**Depends on:** Plan 1 (`store.js`, `ladder.js`, `fit.js`, `properties.js`, `cart-pairs.js`, `openMeasuring`,
`addBlindsToCart`, `lineProperties`).

## Global Constraints

Everything in Plan 1's Global Constraints, plus:

- The header keeps one control, the cart; its count is blinds (not the installation service, not the Orbis line).
- A window gets one blind: window lines have Remove, no quantity stepper. Lines without `_window` (anything else in the
  cart) keep today's stepper.
- Windows without a blind never block checkout. "Forget a window" asks first when it has a blind: "Its blind leaves
  your cart too."
- Counts carry their denominator: "3 blinds for 6 measured windows".

## Review Focus

1. A blind whose line has no `_window` here (added on another device, or storage cleared). Expected: it shows under
   its room name and becomes a window on its own, rebuilt from its properties in either language. Test in Task 1.
2. The installation line outliving its blind (blind removed on the cart page). Expected: the orphaned installation
   is removed with it, never billed alone. Test in Task 1, behaviour in Task 3.
3. Change sizes that cross a price step, or leave the blind's ladder. Expected: the variant swaps and the price line
   says so; out of the ladder, the blind keeps the old size and a yellow line says why. Test in Task 4.
4. A catalog kind whose `/products/<handle>.js` fails to load. Expected: that suggestion is left out quietly; the rest
   render. Test in Task 2.
5. The Orbis donation after window actions. Expected: every add, remove and swap ends with `syncCartUI(cart, true)`,
   so the donation follows the order total. Browser check in Task 3.

---

### Task 1: The cart model

**Files:** Create `src/js/rz/cart-model.js`, `src/js/rz/cart-model.test.js`

**Interfaces:**
- Consumes: `pairLines` (Plan 1), `fitFor`, `priceFor`, `displayName`, `parseLength`. Window entries read "Left · 35 × 60 in
  · inside" (a patio door adds "· patio door"; a room's only window shows just its size).
- Produces:
  - `groupCart(windows: Win[], items: CartItem[], catalog: Kind[], ladders: Map<handle, Ladder>): { rooms: Array<{
    room: string, count: number, entries: Entry[] }>, blinds: number, windows: number, notInOrder: string[] }`.
  - `Entry` = `{ win, state: 'with-blind'|'choose'|'nothing-fits'|'unfinished', blind?: item, install?: item,
    options?: Array<{ kind: Kind, priceCents: number }>, unfit?: Array<{ kind: Kind, reason: 'depth'|'too-narrow'|
    'too-wide' }> }`.
  - `Kind` = `{ handle, name, colours: number, tier: 'standard'|'premium', rooms: string[], depthMinIn }` (from
    Task 2's catalog).
  - `rebuildWindow(item, labelsByLocale): Partial<Win>` — reads Room name, Window, Covers, Mount Type, Width, Height,
    Depth in English or French keys; sizes via `parseLength` on the value before the first comma.
  - `orphanInstalls(items): item[]` — installation lines whose `_window` has no blind line.

- [ ] **Step 1: Write the failing tests** with fixtures matching the board's cart (Living room left/centre/right,
  Bedroom, Office 62 mm, Kitchen unfinished): state per entry; `blinds === 3`, `windows === 6`; Living room right
  `choose` with three options priced from fake ladders and the premium kind in `unfit` with `depth`; Office
  `nothing-fits`; a French-keyed line with no window rebuilds `{ room: 'Salon', which: 'Gauche', mount: 'inside',
  width: 35, unit: 'in' }`; an installation line whose blind is gone is in `orphanInstalls`.
- [ ] **Steps 2–4:** fail, implement, pass. **Step 5:** Commit `feat: cart model grouped by window`.

### Task 2: The catalog of kinds

**Files:** Create `snippets/rz-catalog.liquid` (rendered once in `layout/theme.liquid`), `src/js/rz/catalog.js`,
`src/js/rz/catalog.test.js`

**Interfaces:**
- Produces:
  - Liquid JSON `#rz-catalog`: one entry per `color-group:` tag among active products tagged `product-type:*`
    blinds, the first product of the group as `handle`, `colours` = products in the group, `tier` from `tier:`,
    `rooms` from `room:` tags, `url` of the group's collection or the first product.
  - `loadLadder(handle, fetchJson = fetch): Promise<Ladder|null>` — `/products/<handle>.js` → `ladderFromVariants`;
    cached per visit; resolves `null` on error.
- [ ] **Step 1:** Test `loadLadder` with a stub fetch (success, then cached; failure → null). Fail, implement, pass.
- [ ] **Step 2:** Write the snippet; check in the preview console that `#rz-catalog` lists the five kinds (standard,
  motorized, blackout zebra, blackout roller, premium).
- [ ] **Step 3:** Commit `feat: the catalog of blind kinds for the cart`.

### Task 3: The cart drawer by window

**Files:** Modify `sections/cart-drawer.liquid`, `templates/cart.liquid`, `src/js/lib.js` (`renderCartItems`,
`updateCartCount`), Create `src/js/rz-ui/cart-windows.js`, locales

**Interfaces:**
- Consumes: `groupCart`, `orphanInstalls`, `openMeasuring`, `addBlindsToCart`, `store`.
- Produces: `renderCartWindows(container, model)` used by both the drawer and the cart page.

- [ ] **Step 1:** Render the model as the "Measuring" board's cart: heading line, rooms with counts, entries per
  state (blind with 64 px photo, "+ Installation, $60.00", price, "Your measurements" disclosure listing the visible
  properties, Change sizes / Change blind / Remove blind; "Choose its blind" with photo, colours and price per option
  and the quiet unfit line; the yellow nothing-fits line and its fix; "Continue measuring →"), then "Measure another
  window" and "Enter several sizes at once"; footer: Orbis, "Living room, right, Office and Kitchen aren't in this
  order. They stay measured for later.", "Check out, 3 blinds, $797.90". Lines without `_window` render as today.
- [ ] **Step 2:** Remove blind (also its installation, then `syncCartUI(cart, true)`); remove orphaned installations
  on every render; no stepper on window lines.
- [ ] **Step 3:** Count blinds only in `updateCartCount` (skip the donation variant and the installation service
  product).
- [ ] **Step 4:** Empty cart: "Start with a window", its line, "Measure a window", "Already measured? Enter your sizes
  →", "Shop all blinds →".
- [ ] **Step 5: Browser check** (1440×1000, 390×844) with the board's six windows set in `localStorage`: matches the
  board; removing a blind on the cart page removes its installation too; Orbis follows the total after each action.
- [ ] **Step 6:** Commit `feat: the cart lists windows by room with their blinds`.

### Task 4: Change sizes, change blind, forget a window

**Files:** Modify `src/js/rz-ui/cart-windows.js`, `src/js/rz-ui/measure-drawer.js`, Create
`src/js/rz/resize.js`, `src/js/rz/resize.test.js`

**Interfaces:**
- Produces: `resizePlan(oldItem, win, ladder): { action: 'keep'|'swap'|'refuse', variantId?, priceCents?, reason?:
  'too-narrow'|'too-wide' }`.
- [ ] **Step 1:** Test: same price step → `keep` (properties update only); crossing a step → `swap` with the new
  variant; beyond the ladder → `refuse`. Fail, implement, pass.
- [ ] **Step 2:** Change sizes opens `openMeasuring({ windowId, from: 'cart' })`; on save apply `resizePlan`: `keep` →
  `/cart/change.js` with new properties; `swap` → remove and add (properties and installation kept together); the
  saved screen says "Its blind in your cart is updated too: … Still $284.00." or the new price; `refuse` → the line
  keeps its size and a yellow line says why.
- [ ] **Step 3:** Change blind shows the window's options (as "Choose its blind"); picking one opens that product with
  the window ticked (`?window=<id>` read by Plan 1's `your-windows.js`, which ticks it and scrolls to Add to cart).
- [ ] **Step 4:** Rename (in the window's edit screen) updates Room name / Window on its line. Forget a window: with a
  blind, a confirm dialog "Forget Living room, right? Its blind leaves your cart too."; without, removed at once.
- [ ] **Step 5:** Measuring from the cart ends on "Choose its blind" (the "Measured from the cart" screen) with "See
  all living room blinds →" (the kind whose `rooms` include the window's room; else all blinds) and "Back to your
  cart".
- [ ] **Step 6: Browser check:** each action in the spec's "What each action does" table. Commit `feat: change sizes,
  change blind and forget a window from the cart`.

### Task 5: Prices for your window on product cards

**Files:** Modify `snippets/product-card.liquid` (price block around lines 95–100: add
`data-rz-ladder="{{ widths and prices, compact JSON }}"` and `data-rz-tags`), Create
`src/js/rz-ui/card-prices.js` (imported by `main.js`)

**Interfaces:**
- Consumes: `store.list()`, `ladderFromVariants`, `fitFor`, `priceFor`.
- Produces: `bestWindowFor(windows, ladder, rules): Win|null` in `src/js/rz/cart-model.js` — the most recently used
  window that fits.
- [ ] **Step 1:** Test `bestWindowFor` (most recent that fits wins; none fits → null). Fail, implement, pass.
- [ ] **Step 2:** Replace "From $145.00" with "$189.00 for your Living room" when `bestWindowFor` returns one; keep
  "From …" otherwise. Keep the compact ladder small: `[[width, priceCents], …]` only, mapped to `{ width, priceCents }`
  steps for `priceFor` (the variant id isn't needed on a card).
- [ ] **Step 3: Browser check:** home grid, carousels and the collection page with and without windows saved.
- [ ] **Step 4:** Commit `feat: product cards priced for your window`.
