# Product Page Order Area and Buy Bar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the product page's order area as approved (price and promises under the title, the measuring flow's
own button labels) and replace the header's drop-down overlay with the buy bar: under the header on desktop, at the
bottom on phones, with the colors and the next step always in reach.

**Architecture:** The windows module (`src/js/rz-ui/your-windows.js`) already knows the measured windows, the ticked
ones, a partly measured window and the add result. It gains one event, `rz:buy-state`, and its main button gains the
"Measure a window" / "Continue measuring" labels. A new snippet renders both bars server-side (hidden); a new script
shows them once the main button has scrolled away, renders their text from the event through a pure view function, and
for "Add" presses the main button, so adding, errors, Orbis and the cart drawer stay in one place.

**Tech Stack:** Shopify Liquid theme, Tailwind (`npx tailwindcss -i ./input.css -o ./assets/output.css`), webpack
(`npm run build`), node tests (`npm test`).

**Spec:** `docs/superpowers/specs/2026-11-29-product-buy-bar-design.md`; the Settled list at the top of
`docs/redesign/phase-3-design.md`; the canvas https://claude.ai/artifact/Y85AzsuEWZNcffLuoe6ZZw (v109): "Product —
1440", "Product — 390", the two "scrolled: the buy bar" frames and "The buy bar — every state" (its "Holds up" section
is the stress test: French, long names, eight colors, iPhone safe area).

**Before Task 6:** the store preview (`bin/shopify theme dev`, http://127.0.0.1:9292) needs the owner's CLI sign-in.
Plan 4's browser checks are owed too; run them in the same session.

## Global Constraints

- The theme's look as it is: tokens, `rz-*` components, colours, type, buttons, header and footer. Change structure,
  copy and behaviour only.
- Buttons are a verb and its object ("Measure a window", "Add 2 blinds to cart"); never a bare verb. Text links that
  navigate end with an arrow. No exclamation marks. No delivery dates ("Most orders arrive within 3 weeks").
- Every string in both locales (`en.default.json`, `fr.json`), written with `scripts/locale-strings.mjs` from
  `scripts/strings/<block>.json` (block-only replace; the source JSON is committed).
- The measuring flow's words come from the `your_windows` block; do not fork them.
- Colors come from the `color-group:` tag and `custom.color_key_name` exactly as `snippets/component.color-selector.liquid`
  finds them (same order, same French names through `products.product.cordless_zebra_blinds.color_selector.options.*`).
- Phone bar: no payment cards or badges. Desktop bar: one quiet reassurance line, nothing more.
- Orbis stays where it is (Settled). Nothing is removed from the page without asking.
- Verify in a real browser at 1440×1000 and 390×844 (and the iOS Simulator for the safe area), not only from source.
- Never commit `.harness/`. Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. No push.

## Review Focus

1. **Double taps and slow networks:** a second tap on either "Add" while adding must not add twice; a failed add shows
   the red line in the bar and under the main button, and the cart is unchanged.
2. **No colors, one color, curtains:** a product without a color group (or with one color) shows no color group in the
   bar (no empty group, no "+0"); curtains (no windows flow) get "Add to cart" that presses their own main button.
3. **The page's end on phones:** the fixed bar never hides the footer's last lines or the payment band (the page gains
   bottom room equal to the bar while it shows).
4. **Load mid-page:** a reload or a back-navigation that lands below the main button shows the bar at once, in the
   right state; a page short enough that the main button never leaves the screen never shows it.
5. **Overlays:** with the cart drawer, the measuring drawer, the phone menu or the color tray open, the bar never sits
   on top of them, and Escape closes the tray before anything else.

---

### Task 1: The buy bar's view: pure logic

**Files:**
- Create: `src/js/rz/buy-bar.js`, `src/js/rz/buy-bar.test.js`

**Interfaces:**
- Produces:
  - `buyView(s, T, money) -> { state, price, priceShort, sub, tone, label, short, lead, rest, action }` where
    - `s = { n, totalCents, fromCents, names: string[], partial: {name, step}|null, phase: 'idle'|'adding'|'added'|'failed', windows: boolean }`
    - `T` is the `your_windows` block plus `buy_bar.reassure`; `money(cents, {full})` formats like `formatMoney`.
    - `state` is one of `measure|continue|ready|adding|added|failed|simple`; `tone` is `quiet|good|bad`;
      `action` is `measure|continue|add|none`.
    - Precedence: `adding`, `added` and `failed` (from `phase`) first; then `ready` when `n > 0`; then `continue` when
      `partial`; else `measure`. `windows: false` (curtains) gives `simple`: label `Add to cart`, action `add`.
  - `mainLabel(s, T) -> string`: the main button's label from the same state (`measure`, `continue`, `add_one`/`add_many`).
  - `colorSlots(count, current, places) -> { shown: number[], rest: number }`: `count <= places` shows all in order;
    otherwise the current one first, then the first `places - 2` others, and `rest = count - (places - 1)`.
    Desktop calls it with `places = 7` (the named chip plus six), phones with `places = 4`.

- [ ] **Step 1: Write the failing tests** in `src/js/rz/buy-bar.test.js`, using the real strings from
  `locales/en.default.json` (`your_windows`) and a stub `money = (c, o) => '$' + (c / 100).toFixed(o && o.full ? 2 : 0)`:
  - `nothing measured: Measure a window, from the lowest price, reassurance line` → `state 'measure'`,
    `label 'Measure a window'`, `priceShort 'From $145'` for `fromCents 14500`, `sub` = the reassure string, `action 'measure'`.
  - `a partly measured window: Continue measuring, its next step` → `partial {name:'Kitchen', step:'height'}` gives
    `label 'Continue measuring'`, `lead 'Kitchen'`, `sub 'Kitchen: Height next'` (via `next_step` and `steps.height`).
  - `ticked windows: Add 2 blinds to cart, the total` → `n 2, totalCents 41200` gives `label 'Add 2 blinds to cart'`,
    `short 'Add 2 blinds'`, `priceShort '2 blinds, $412'`.
  - `one window: Add 1 blind to cart` (singular strings).
  - `adding wins over ready, and keeps the total` → `phase 'adding'`: `state 'adding'`, `action 'none'`.
  - `added: green, names the windows, next is another window` → `tone 'good'`, `sub` from `added` with the names,
    `label` = `another`, `action 'measure'`.
  - `failed: red, the add_failed line, add again` → `tone 'bad'`, `action 'add'`.
  - `curtains: simple Add to cart` → `windows: false` gives `state 'simple'`, `label 'Add to cart'`.
  - `mainLabel follows the same state` for measure, continue and 2 ticked.
  - `colorSlots shows four colors whole on a phone` → `(4, 2, 4)` = `{ shown: [0,1,2,3], rest: 0 }`.
  - `colorSlots puts the current color first when they don't fit` → `(8, 6, 4)` = `{ shown: [6,0,1], rest: 5 }`.
  - `colorSlots on desktop: seven places` → `(8, 0, 7)` = `{ shown: [0,1,2,3,4,5], rest: 2 }`.
  - `no colors, one color` → `(0, 0, 4)` = `{ shown: [], rest: 0 }`; `(1, 0, 4)` = `{ shown: [0], rest: 0 }`.
- [ ] **Step 2:** Run `npm test`. Expected: the new tests fail ("does not provide an export named 'buyView'").
- [ ] **Step 3:** Implement `src/js/rz/buy-bar.js` to the interface above.
- [ ] **Step 4:** Run `npm test`. Expected: all pass (106 + the new ones).
- [ ] **Step 5:** Commit "feat: the buy bar's view and the main button's label, as pure functions".

### Task 2: The main button and the windows module announce their state

**Files:**
- Modify: `src/js/rz-ui/your-windows.js`, `src/js/lib.js` (the add action's windows branch only)

**Interfaces:**
- Consumes: `mainLabel`, `buyView`'s state rules (Task 1).
- Produces: `document.dispatchEvent(new CustomEvent('rz:buy-state', { detail: s }))` with Task 1's `s`, fired on load
  (after the cart has loaded), on every tick change, measure save, unit change, and on add start / success / failure;
  `window.RZYourWindows.measureNext()`: opens the measuring steps on the partial window if there is one, else a new one.

- [ ] **Step 1:** `updateBuyArea()` sets the main button's label with `mainLabel` (so "Measure a window" with nothing
  measured, "Continue measuring" with only a partial window), and dispatches `rz:buy-state`.
- [ ] **Step 2:** A click on the main button with nothing ticked runs `measureNext()` instead of silently returning
  (`lib.js` `handleAddCart`: `if (yourWindows && !yourWindows.ready()) { yourWindows.measureNext(); return }` when no
  window is measured; keep the existing "Tick the window this blind is for." message when windows exist but none is
  ticked).
- [ ] **Step 3:** The add's windows branch reports `phase` `adding`, then `added` (with the names) or `failed`, through
  the windows module (one place that dispatches). Ignore clicks while `adding`.
- [ ] **Step 4:** Run `npm test` and `npm run build`. Expected: all pass; compiled successfully.
- [ ] **Step 5:** Commit "feat: the main button measures first, and the windows module announces the buy state".

### Task 3: The order area as approved

**Files:**
- Modify: `templates/product.v2.liquid` (the purchase column only), `snippets/component.color-selector.liquid` (the
  title's "1." only), `snippets/component.your-windows.liquid` and `src/js/rz-ui/your-windows.js` (its heading's "2."
  only: the script re-draws the heading, so both carry it)
- Create: `scripts/strings/buy.json`; Modify: both locales (new block `buy`)

**Interfaces:**
- Produces the locale block `buy`: `promises.{measure,shipping,pickup,returns}` = "Made to measure, most orders within
  3 weeks", "Free shipping across Canada", "Free pickup in Montreal or Longueuil", "30-day returns, 2-year warranty";
  `step_color` ("1."), `step_window` ("2."). French is proposed.

- [ ] **Step 1:** Under the stars: the price (`data-yw-price`, so it follows the windows like the bottom one) and the
  four promises with checks, two columns from `sm`, as on "Product — 390". Then the description, unchanged.
- [ ] **Step 2:** Number the steps: "1. Choose your color:", "2. Your window" / "2. Your windows". The installation card,
  Orbis, the price row, the main button, the payment cards, "Secure payments" and the questions card stay in place.
- [ ] **Step 3:** Rebuild Tailwind. Run `bin/shopify theme check --path .`. Expected: 0 errors in the changed files.
- [ ] **Step 4:** Commit "feat: product order area: price and promises under the title, numbered steps".

### Task 4: The buy bar's markup

**Files:**
- Create: `snippets/rz-buy-bar.liquid` (param `part`: `top` | `bottom`, `product`), `scripts/strings/buy-bar.json`
- Modify: `sections/header.liquid` (v2 product pages render `rz-buy-bar` part `top` where the overlay renders today;
  other product templates keep `product.component.purchase-overlay`), `templates/product.v2.liquid` (part `bottom`
  at the end), `input.css`, both locales (block `buy_bar`)

**Interfaces:**
- Produces the locale block `buy_bar`: `region` ("Order this blind"), `colors` ("Color"), `more` ("{n} more colors"),
  `all` ("Colors · {n}"), `close` ("Close"), `reassure` ("Free shipping across Canada · 30-day returns").
- Produces the attributes Task 5 binds: `[data-buy-bar="top|bottom"]` (both `hidden`), `[data-bb-price]`,
  `[data-bb-sub]`, `[data-bb-lead]`, `[data-bb-rest]`, `[data-bb-action]` (the button) with `[data-bb-label]`,
  `[data-bb-color]` (a real link to that color's product), `[data-bb-more]` (the "+N" button, `aria-expanded`,
  `aria-controls`), `[data-bb-tray]` (`hidden`), `[data-bb-tray-close]`.

- [ ] **Step 1:** Build both parts from the canvas's `ProductBar.dc.html` (same sizes, spacing and states):
  - Top: photo 44 px; name (serif 16 px, one line, "…", max 300 px) over the stars and the review count; the current
    color as a named chip (max 200 px); the others as 36 px swatches with a dark tooltip; past six, five and "+N";
    a spacer; the price (18 px) over the quiet line (12 px, max 280 px); the 44 px button.
  - Bottom: row 1, the name (14 px semibold, "…") and the price (15 px); row 2, 32 px color targets (the
    `colorSlots(count, current, 4)` rule in Liquid: four or fewer all, else the current, two others and "+N") and the
    40 px button (13 px). Padding `10px 16px calc(12px + env(safe-area-inset-bottom, 0px))`.
  - The trays: every color as a chip with its name, the current one in indigo; top: a dropdown under the chips, three
    columns; bottom: a panel above the bar, two columns, with the 32 px dark close button.
  - The server renders the "measure" state (from-price, "Measure a window"); no color group when the product has fewer
    than two colors.
- [ ] **Step 2:** Rebuild Tailwind. Theme check. Expected: 0 errors in the changed files.
- [ ] **Step 3:** Commit "feat: the buy bar's markup, under the header and at the bottom".

### Task 5: The buy bar's behaviour

**Files:**
- Create: `src/js/rz-ui/buy-bar.js` (`initBuyBar()`)
- Modify: `src/js/main.js` (call it inside `safely(...)`), `src/js/product.js` (`initPurchaseOverlay` skips v2 pages),
  `input.css`

**Interfaces:**
- Consumes: `rz:buy-state`, `buyView`, `colorSlots` (Task 1), `RZYourWindows.measureNext()` (Task 2),
  `RZMeasure.open`, the main button (`[data-overlay-listen] button`).

- [ ] **Step 1:** Visibility: an IntersectionObserver on `[data-overlay-listen]`; the bars show when its bottom is
  above the viewport's top (scrolled past), hide when it's on screen or below. On load, the first observation decides
  (Review Focus 4). While the phone bar shows, `html[data-rz-buy-bar]` gives the page bottom room equal to the bar's
  height (`--rz-buy-bar-h`, from a ResizeObserver) so the footer's end stays readable.
- [ ] **Step 2:** Text: on `rz:buy-state`, `buyView` fills both bars (price, line, tone colour, label, short label,
  icon); `aria-busy` while adding.
- [ ] **Step 3:** Actions: `measure`/`continue` → `measureNext()`; `add` → click the main button (its own guard stops
  double adds); `none` → nothing.
- [ ] **Step 4:** The "+N" trays: toggle on "+N"; close on Escape (first), a tap outside, a color pick and the close
  button; focus the current color on open, return it to "+N" on close.
- [ ] **Step 5:** Run `npm test` and `npm run build`. Expected: all pass; compiled successfully.
- [ ] **Step 6:** Commit "feat: the buy bar appears once the main button scrolls away and follows it".

### Task 6: iPhone safe areas, and the check

**Files:**
- Modify: `layout/theme.liquid` (viewport: `width=device-width,initial-scale=1,viewport-fit=cover`), `input.css`
  (`.rz-container` side padding `max(<its gutter>, env(safe-area-inset-left/right))`; the cart drawer's and the
  measuring drawer's bottom action rows add `env(safe-area-inset-bottom)`), `docs/redesign/phase-3-design.md`
  (Settled: the buy bar), `docs/redesign/build-report.md`

- [ ] **Step 1:** Add the viewport value and the safe-area padding.
- [ ] **Step 2:** In the browser at 1440×1000 and 390×844, English and `/fr`, on a zebra product and on curtains:
  - The order area reads as on "Product — 390" and "Product — 1440".
  - With nothing measured, both buttons say "Measure a window" and open the measuring steps; after measuring two
    windows and ticking them, both say "Add 2 blinds to cart" / "Add 2 blinds"; adding shows the spinner, then the
    green line and the cart drawer; a forced failure (offline) shows the red line and leaves the cart as it was.
  - Scroll until the main button leaves: desktop bar flush under the header (`getBoundingClientRect`: its top is the
    header's bottom), phone bar at the bottom; scroll back: they go. The footer's end is readable above the phone bar.
  - A color switches to that color's page with the windows kept. The tray opens, picks, closes on Escape and outside.
  - Review Focus 1 to 5, each.
- [ ] **Step 3:** In the iOS Simulator (Safari, iPhone with a home bar), portrait and landscape: the phone bar's
  button and colors sit above the home bar and clear the corners; no page content hides under the notch in landscape.
- [ ] **Step 4:** `npm test`, theme check, `npm run build`. Expected: all pass, 0 errors in changed files.
- [ ] **Step 5:** Add the buy bar to the Settled list and the build report (what was built, the rulings, the owner
  items: French copy proposed; the real French color names come from the store).
- [ ] **Step 6:** Commit "feat: safe areas for iPhones; docs: the buy bar".
