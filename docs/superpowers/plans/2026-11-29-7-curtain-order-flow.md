# Curtain Order Flow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Curtains order like the blinds: measure in the drawer (the curtain guides), see the price for the track's
width, add to cart, with the plan 5 order area and buy bar. Built before the store has the curtain's width variants,
so every part is tested with sample variants and works the day they're entered.

**Architecture:** A curtain is a saved window with `mount: 'curtain'` and `track: 'wall' | 'ceiling'`. Its width is
the trim reading plus 8 in (20 cm) each side (the track); its height is the drop, the reading from the floor up to the
track's mark (or the ceiling) minus ½ in (1 cm). The rules, the flow, the guide table, the cart properties and the fit
check each learn the curtain kind; the measuring drawer skips mount and depth and asks "wall or ceiling" instead; the
product page treats a `product-type:curtains` product as a windows product. Blinds and curtains never offer each
other's windows.

**Tech Stack:** the theme's measuring modules (`src/js/rz/*.js` + node tests, `src/js/rz-ui/measure-drawer.js`,
`your-windows.js`), Liquid, `scripts/locale-strings.mjs`, `npm test`, webpack, Tailwind.

**Spec:** the owner's decisions (2026-11-29, Settled list in `docs/redesign/phase-3-design.md`): curtains are cut to
order, width and drop adjusted to the window; priced by width like the blinds, the drop doesn't change the price. The
three curtain guides (plan 6) and their numbers: the track 4 in (10 cm) above the trim or on the ceiling, 8 in
(20 cm) past the trim each side, ½ in (1 cm) off the floor. The measuring flow's spec:
`docs/superpowers/specs/2026-11-27-measuring-windows-design.md`.

**Store data this needs (the owner enters it; not part of this plan's commits):** the curtain's variants, one per inch
of track width, each titled with the width in inches and priced; and its template set to `v2` (a store write: ask
first). Until then the curtain page keeps working as today.

## Global Constraints

- The measuring flow's rules hold for curtains: every step something the shopper does; the guide for each screen; the
  inch/cm switch; windows saved on the device; nothing silently disabled; copy in both languages (French proposed).
- The curtain numbers live in one place each: `rules.js` (`CURTAIN = { past: {in: 8, cm: 20}, gap: {in: 0.5, cm: 1} }`)
  and `RZCurtain` in the guides (already there). The owner will adjust them.
- Width limits come from the product's own variants (the first and last width); a curtain has no 90 in cap. The drop's
  limit is `CURTAIN_DROP_MAX_IN` (120 in, 304.8 cm: the store's longest curtain today) until the owner says otherwise.
- Blinds stay exactly as they are: every existing test passes unchanged.
- Never commit `.harness/`. Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. No push. No
  store writes without the owner's yes.

## Review Focus

1. **Blind and curtain windows never mix:** a curtain product lists only curtain windows; a blind product never lists a
   curtain; a cart line rebuilt into a window keeps its kind.
2. **Widths past 90 in** price from the curtain's ladder and are never "too wide" for a curtain that has those
   variants; a blind is still capped at 90 in.
3. **Unit switching mid-measure** (the unit lock) and resuming a half-measured curtain land on the right screen
   (`track`, `width`, `height`, `name`).
4. **A curtain product with no width variants yet** (today's one-variant product) shows the measuring steps but a clear
   "not available to order online yet" fit message, never a wrong price.
5. **Order properties** read back in both languages (`order-keys.test.js`), with the track and the drop named plainly.

---

### Task 1: The curtain in the rules, the flow and the guide table

**Files:**
- Modify: `src/js/rz/rules.js`, `src/js/rz/flow.js`, `src/js/rz/guides.js`, `src/js/rz/ladder.js`, `src/js/rz/fit.js`
  (+ their tests)

**Interfaces:**
- `rules.js`: `CURTAIN = { past: { in: 8, cm: 20 }, gap: { in: 0.5, cm: 1 } }`, `CURTAIN_DROP_MAX_IN = 120`;
  `widthToMake({ mount: 'curtain', readings, unit })` → `{ value: readings[0] + 2 * past, reason: 'track' }`;
  `heightToMake({ mount: 'curtain', readings, unit })` → `{ value: readings[0] - gap, reason: 'off-floor' }`;
  `checkSize({ width, height, unit, kind })`: for `kind: 'curtain'` only the drop is checked here (max
  `CURTAIN_DROP_MAX_IN`); widths are the ladder's job.
- `flow.js`: `screensFor({ mount: 'curtain' })` → `['ready', 'track', 'width', 'height', 'name']`;
  `resumeAt` for a curtain: `ready` (no covers) → `track` (no track) → `width` → `height` → `name`;
  `toOutside` never applies to a curtain.
- `guides.js`: `guideFor({ mount: 'curtain', track, screen })` (exists for blinds; its width case already yields
  `measure-curtain-width` from the id pattern) → `measure-curtain-width` (width),
  `measure-curtain-drop` / `measure-curtain-drop-ceiling` (height, by track); `null` for other screens.
- `ladder.js`: `ladderFromVariants(variants, { max })`, `max` defaulting to 90 (blinds); curtains pass `Infinity`.
  `productRules(tags)` (exists: `{ depthMinIn }`) gains `kind`: `'curtain'` for `product-type:curtains`, else `'blind'`.
- `fit.js`: `fitFor(win, ladder, rules)` returns `{ ok: false, reason: 'kind' }` when the window's kind
  (`mount === 'curtain'`) differs from `rules.kind`; a curtain's drop over the max → `'too-long'`; an empty ladder →
  `'not-online'`.

- [ ] **Step 1: Write the failing tests** (in the existing test files):
  - `curtain width: the trim plus 8 in each side` → `widthToMake({ mount: 'curtain', readings: [41.5], unit: 'in' })`
    = `{ value: 57.5, reason: 'track' }`; in cm `[105.4]` → `145.4`.
  - `curtain drop: the reading less 1/2 in` → `heightToMake({ mount: 'curtain', readings: [85.25], unit: 'in' })` =
    `{ value: 84.75, reason: 'off-floor' }`; cm `[216.5]` → `215.5`.
  - `checkSize for a curtain checks only the drop` → width 150 in passes; drop 121 in → `too-large`.
  - `screensFor a curtain` → `['ready', 'track', 'width', 'height', 'name']`.
  - `resumeAt a curtain` → `{covers:'window', mount:'curtain'}` → `'track'`; with `track:'wall'` → `'width'`; with
    width → `'height'`; with height → `'name'`.
  - `guideFor a curtain` → width → `measure-curtain-width`; height wall → `measure-curtain-drop`; height ceiling →
    `measure-curtain-drop-ceiling`; depth → `null`.
  - `ladderFromVariants keeps wide curtain steps` → variants titled 50…150 with `{ max: Infinity }` keep 150; the
    default still drops 91.
  - `productRules kind` → curtains tag → `'curtain'`; zebra → `'blind'`; `depthMinIn` unchanged.
  - `fitFor keeps blinds and curtains apart` → a curtain window on a blind → `'kind'`, and the reverse;
    `fitFor a curtain with no ladder` → `'not-online'`; `a curtain 120 in wide on a 50–150 ladder fits`.
- [ ] **Step 2:** `npm test`. Expected: the new tests fail; the old ones pass.
- [ ] **Step 3:** Implement to the interfaces.
- [ ] **Step 4:** `npm test`. Expected: all pass.
- [ ] **Step 5:** Commit "feat: curtains in the measuring rules, flow, guides and fit".

### Task 2: The curtain's order properties and cart pairing

**Files:**
- Modify: `src/js/rz/properties.js`, `src/js/rz/order-keys.js`, `src/js/rz/cart-model.js` (+ tests), both locales
  (`products.product.cordless_zebra_blinds.order`: new `keys.track` "Track", `words.wall` "On the wall",
  `words.ceiling` "On the ceiling", `words.curtain` "Curtain", `reasons.track` "plus {x} each side for the track",
  `reasons.off_floor` "less {x} to clear the floor")

**Interfaces:**
- `lineProperties(win, L)` for a curtain: `Mount Type` = "Curtain", `Track` = "On the wall"/"On the ceiling", no
  `Depth`; `Width measured` (the trim) and `Width` ("57 ½ in, plus 8 in each side for the track"), `Height measured`
  (the floor to the mark) and `Height` ("84 ¾ in, less ½ in to clear the floor").
- `rebuildWindow(item, labelsByLocale)` (cart-model.js, exists) reads a curtain line back to
  `{ mount: 'curtain', track, width, height, depth: null, … }`.

- [ ] **Step 1: Failing tests:** `curtain line properties name the track and the drop` (en and fr), `a curtain line
  rebuilds into a curtain window`, and `order-keys.test.js` (keys and words match the locales).
- [ ] **Step 2:** `npm test`. Expected: the new tests fail.
- [ ] **Step 3:** Implement; add the strings through the locales (`node scripts/locale-strings.mjs` is for blocks;
  edit this nested block by hand, then copy into `order-keys.js` as the file says).
- [ ] **Step 4:** `npm test`. Expected: all pass.
- [ ] **Step 5:** Commit "feat: curtain order lines: the track and the drop, read back in both languages".

### Task 3: The measuring drawer measures a curtain

**Files:**
- Modify: `src/js/rz-ui/measure-drawer.js` (a `track` screen; the `width` and `height` screens' curtain words and
  guides; a new curtain starts with `mount: 'curtain'` when the drawer opens from a curtain product), the measuring
  strings (block `measure` → `curtain.*`, en and fr), `snippets/rz-measure-strings.liquid` (regenerated)

**Interfaces:**
- Consumes Task 1 (`screensFor`, `resumeAt`, `guideFor`, `widthToMake`, `heightToMake`, `CURTAIN`).
- The `track` screen: "Where does the track go?" — two option tiles, "On the wall, above the window" and "On the
  ceiling", each with its guide's last frame; the choice saves `track` and moves on.
- The `width` screen for a curtain: "Measure across the trim" with `measure-curtain-width`, one reading, then "Your
  track: {total}" (the reading plus 8 in twice).
- The `height` screen: the drop guide for the track, one reading, then "Your curtain: {length}".

- [ ] **Step 1:** Build the screens on the existing screen pattern; reuse the reading inputs and the unit lock.
- [ ] **Step 2:** `npm test`; `npm run build`. Expected: pass; compiled.
- [ ] **Step 3:** Commit "feat: the measuring drawer measures a curtain: track, width, drop".

### Task 4: Your windows and the buy bar on a curtain product

**Files:**
- Modify: `src/js/rz-ui/your-windows.js` (the product's kind from its tags; the curtain ladder with no cap; windows of
  the other kind never listed; "Measure a curtain" wording where it differs), `templates/product.v2.liquid`
  (`rz_windows` true for curtains; the blind-only specs card and depth rows hidden for curtains),
  `snippets/component.your-windows.liquid`, `snippets/rz-buy-bar.liquid` (curtains count as windows), both locales
  (`your_windows.curtain_*` where words differ, e.g. `not_online`: "This curtain can't be ordered online yet. Call or
  text (450) 912-9327 and we'll make it to your sizes.")

**Interfaces:**
- Consumes Tasks 1 to 3, plan 5's `rz:buy-state` (unchanged: a curtain is a windows product).

- [ ] **Step 1:** Wire it; with today's one-variant curtain the card shows the `not_online` message (Review Focus 4).
- [ ] **Step 2:** `npm test`; `npm run build`; Tailwind; theme check. Expected: pass; 0 new errors.
- [ ] **Step 3:** Commit "feat: curtains order like the blinds: your windows, the price by width, the buy bar".

### Task 5: The cart and the order email

**Files:**
- Modify: `src/js/rz-ui/cart-windows.js` (curtain rows read "Track 57 ½ in · drop 84 ¾ in · on the wall"),
  `docs/redesign/email/order-confirmation.{en,fr}.liquid` and `notification-changes.md` (curtain lines name the track
  and the drop).

- [ ] **Step 1:** Wire it; `npm test`; `npm run build`. Expected: pass.
- [ ] **Step 2:** Commit "feat: curtains in the cart and the order email".

### Task 6: The check, and the owner's steps

- [ ] **Step 1:** With sample data in the browser (a test copy of the curtain with width variants, or by stubbing the
  ladder JSON in the preview): measure a curtain on the wall and on the ceiling, in inches and centimetres, see the
  price, add it, see it in the cart; a blind page never lists it; Review Focus 1 to 5.
- [ ] **Step 2:** `npm test`, theme check, build. Expected: all pass.
- [ ] **Step 3:** Owner items in `docs/redesign/build-report.md`: enter the width variants; set the curtain's
  template to `v2` (a store write: ask); confirm the numbers and the 120 in drop limit. Commit
  "docs: curtain order flow: built, and what the store needs".
