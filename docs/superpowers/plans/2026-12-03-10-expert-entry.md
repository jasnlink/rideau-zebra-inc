# Expert Entry Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the ungated "Already measured?" links with Expert entry. It's the measuring drawer's full form for
pros, reached from three places named for pros, behind a one-time gate, remembered on the device, and editable in
place.

**Architecture:** The decisions are pure functions, each with a test:
- what to make from what was measured (`rules.js`);
- which screen the drawer opens on (`flow.js`);
- the device memory (`store.js`);
- what the order line says (`properties.js`, `order-keys.js`, `cart-model.js`).

The drawer (`measure-drawer.js`) only renders and wires them. Its `quick` screen keeps its name and becomes Expert
entry. A new `expert-gate` screen sits in front of it.

**Tech Stack:** Vanilla ES modules, `node --test`, Liquid, Tailwind (`assets/output.css`), webpack (`npm run build`),
`scripts/locale-strings.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-03-expert-entry-design.md`. Read it first: its copy table and its
"Editing a window saved through expert entry" section are binding.

## Global Constraints

- Every string goes in both locales (`locales/en.default.json`, `locales/fr.json`). For a block with a source in
  `scripts/strings/`, edit the source and run `node scripts/locale-strings.mjs <block> <snippet> <source>`:
  - `measure`: `rz-measure-strings`;
  - `measure_page`: `rz-measure-page-strings`;
  - `cart_windows`: `rz-cart-windows-strings`;
  - `your_windows`: `rz-your-windows-strings`.

  `guides_links` has no snippet. Edit its source and both locale blocks by hand, keeping them identical.
- The order block (`products.product.cordless_zebra_blinds.order`) is edited by hand in both locales. Keep it in step
  with `src/js/rz/order-keys.js` and `snippets/rz-order-labels.liquid`; `order-keys.test.js` checks all three.
- Copy rules:
  - no exclamation marks;
  - every action button has an icon and a verb with an object;
  - navigating text links end with " →";
  - French has no space before "?" (the theme's convention).
- Use the copy from the spec's Copy table exactly, in both languages.
- Expert entry is blinds only. A curtain product's own Measure button never opens the gate or the form.
- Source values:
  - `'expert'`: typed what they measured;
  - `'expert-size'`: typed the blind's size;
  - `'quick'`: legacy, ungated. It never gets the expert mark and reopens in the guided steps, as today.
- Never commit `.harness/`. Always `git add` files by name. Commits end with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Don't push.
- Test command for the whole suite: `npm test`.

## Review Focus

1. **A window that's in the cart, edited in expert entry.** The blind in the cart must take the new size (or show
   the refusal). The window must not be duplicated, and its id and cart link must stay. Task 6, edit-mode save.
2. **Switching "You're typing" after typing.** The numbers stay and their meaning flips. Saving afterwards uses the
   mode on screen, not the one the numbers were typed in. Task 5.
3. **A device whose storage refuses (private mode).** The gate still works for the visit, and nothing throws.
   Task 2.
4. **"Outside instead" on an expert window from the cart.** `toOutside` empties its sizes. Edit mode must open with
   Outside picked and the size fields empty, not crash on `null`. Tasks 1 and 6.
5. **A size over the limit only after the overlap.** An outside reading of 87 in becomes 91 in, which is over the
   90-in limit. It must be refused with the width message. Tasks 1 and 5.

---

### Task 1: The decisions (rules and routing)

**Files:**
- Modify: `src/js/rz/rules.js` (`heightToMake`, new `expertToMake`)
- Modify: `src/js/rz/flow.js` (new `isExpert`, `startScreen`)
- Test: `src/js/rz/rules.test.js`, `src/js/rz/flow.test.js`

**Interfaces:**
- Produces:
  - `isExpert(win) -> boolean`: true when `win.source` is `'expert'` or `'expert-size'`.
  - `startScreen({ win, startAt, remembered, curtainProduct }) -> { screen: string, edit: boolean }`.
  - `expertToMake({ covers, mount, w, h, unit }) -> { width: number, height: number, widthReason: string, heightReason: string }`.
  - `heightToMake` returns reason `'below-trim-top'` for an outside window whose `sill` is `null`.

- [ ] **Step 1: Write the failing tests.**

In `rules.test.js`:
```js
test('an outside window with no sill answer adds the overlap, worded neutrally', () =>
  assert.deepEqual(heightToMake({ covers: 'window', mount: 'outside', sill: null, readings: [60], unit: 'in' }), { value: 62, reason: 'below-trim-top' }));
test('expert entry, what was measured: outside window', () =>
  assert.deepEqual(expertToMake({ covers: 'window', mount: 'outside', w: 41.5, h: 60, unit: 'in' }), { width: 45.5, height: 62, widthReason: 'overlap', heightReason: 'below-trim-top' }));
test('expert entry, what was measured: outside patio door stops at the floor', () =>
  assert.deepEqual(expertToMake({ covers: 'patio', mount: 'outside', w: 70, h: 82, unit: 'in' }), { width: 74, height: 82, widthReason: 'overlap', heightReason: 'to-floor' }));
test('expert entry, what was measured: inside is as read', () =>
  assert.deepEqual(expertToMake({ covers: 'window', mount: 'inside', w: 34.875, h: 59.25, unit: 'in' }), { width: 34.875, height: 59.25, widthReason: 'narrowest', heightReason: 'longest' }));
test('expert entry, in cm: 5 cm each side', () =>
  assert.equal(expertToMake({ covers: 'window', mount: 'outside', w: 100, h: 150, unit: 'cm' }).width, 110));
test('an outside reading under the limit can make a blind over it', () => {
  const made = expertToMake({ covers: 'window', mount: 'outside', w: 87, h: 60, unit: 'in' });
  assert.deepEqual(checkSize({ width: made.width, height: made.height, unit: 'in' }).map((p) => [p.field, p.problem]), [['width', 'too-large']]);
});
```

In `flow.test.js`, a table test, `startScreen picks the screen`, with one row per case:

| `win` | `startAt` | `remembered` | `curtainProduct` | → `screen` | `edit` |
|---|---|---|---|---|---|
| none | none | false | false | `'ready'` | false |
| none | none | true | false | `'quick'` | false |
| none | none | true | true | `'ready'` | false |
| none | `'expert'` | false | false | `'expert-gate'` | false |
| none | `'expert'` | true | false | `'quick'` | false |
| `{source:'expert', …}` | `'width'` | false | false | `'quick'` | true |
| `{source:'expert-size', …}` | none | false | false | `'quick'` | true |
| `{source:'quick', width:null, …}` | none | true | false | `resumeAt(win)` | false |
| `{source:'guided', …}` | `'width'` | true | false | `'width'` | false |

Plus a test named `isExpert knows the two expert sources only`.

- [ ] **Step 2: Run them.** Run `npm test`. Expected: FAIL, because `expertToMake`, `startScreen` and `isExpert`
  aren't exported yet, and the null-sill reason is `'on-sill'`.

- [ ] **Step 3: Implement.**
  - `heightToMake`: when `sill === null`, return `'below-trim-top'` with `value + OVERLAP[unit]`, before the
    `on-sill` line.
  - `expertToMake`: call `widthToMake` and `heightToMake` with `readings: [w]` / `[h]` and `sill: null`.
  - `startScreen`, in this order:
    1. `win` is an expert window → `quick`, edit;
    2. `startAt === 'expert'` → `quick` if remembered, otherwise `expert-gate`;
    3. any other `startAt` → that screen;
    4. a `win` → `resumeAt(win) || 'name'`;
    5. remembered and not a curtain product → `quick`;
    6. otherwise `ready`.

- [ ] **Step 4: Run them.** Run `npm test`. Expected: PASS, the whole suite included.

- [ ] **Step 5: Commit.**
```bash
git add src/js/rz/rules.js src/js/rz/rules.test.js src/js/rz/flow.js src/js/rz/flow.test.js
git commit -m "feat: expert entry: what to make from what was measured, and which screen the drawer opens on"
```

### Task 2: The device remembers expert entry

**Files:**
- Modify: `src/js/rz/store.js`
- Test: `src/js/rz/store.test.js`

**Interfaces:**
- Produces: `store.expert() -> boolean` and `store.setExpert(on: boolean)`. The key is `rz-expert` (`'1'` / `'0'`),
  and it's added to the `storage` event key list.

- [ ] **Step 1: Write the failing tests.**
  - `expert entry is off until set, and on after setExpert(true)`, on a fake storage.
  - `setExpert(false) turns it off`.
  - `expert entry holds for the visit when storage refuses`: storage whose `setItem` throws. `setExpert(true)` then
    `expert() === true`, and nothing throws.

- [ ] **Step 2: Run `npm test`.** Expected: FAIL (`store.expert is not a function`).
- [ ] **Step 3: Implement it beside `installPref` / `setInstallPref`, which use the same pattern.**
- [ ] **Step 4: Run `npm test`.** Expected: PASS.
- [ ] **Step 5: Commit.** `git add src/js/rz/store.js src/js/rz/store.test.js`, with the message
  `feat: expert entry: the device remembers it`.

### Task 3: The order line

**Files:**
- Modify: `src/js/rz/properties.js`, `src/js/rz/order-keys.js`, `src/js/rz/cart-model.js` (`rebuildWindow`)
- Modify: `locales/en.default.json`, `locales/fr.json` (`products.product.cordless_zebra_blinds.order`),
  `snippets/rz-order-labels.liquid`
- Test: `src/js/rz/properties.test.js`, `src/js/rz/cart-model.test.js` (`order-keys.test.js` already checks that
  they stay in step)

**Interfaces:**
- Consumes: `heightToMake`'s `'below-trim-top'` reason (Task 1).
- Produces:
  - a window field `entry: 'expert'`, set on every expert save (Task 5) and read back by `rebuildWindow`;
  - new labels:

    | Group | Key | EN | FR |
    |---|---|---|---|
    | keys | `entry` | Measured with | Mesuré avec |
    | words | `expert_entry` | Expert entry | Saisie experte |
    | words | `from_trim_top` | from the top of the trim | à partir du haut du cadrage |
    | reasons | `below_trim_top` | {x} more | {x} de plus |

- [ ] **Step 1: Write the failing tests** in `properties.test.js`:
  - `an expert window, what was measured, exactly as checkout shows it`. Input: an outside window, `unit: 'in'`,
    `sill: null`, `readings: { width: [41.5], height: [60] }`, `width: 45.5`, `height: 62`, `source: 'expert'`,
    `entry: 'expert'`. Expected entries include:
    - `['Width measured', '41 ½ in across the trim']`;
    - `['Width', '45 ½ in, 2 in past the trim each side']`;
    - `['Height measured', '60 in, from the top of the trim']`;
    - `['Height', '62 in, 2 in more']`;
    - `['Measured with', 'Expert entry']`;
    - no `Sill` entry.
  - `an expert window typed as the blind's size carries only sizes and the mark`. `source: 'expert-size'`: no
    measured lines, and `['Measured with', 'Expert entry']` is present.
  - `a legacy quick window is never marked`. `source: 'quick'`: no "Measured with" line.

  Extend the test file's `EN` fixture with the four labels above.

  In `cart-model.test.js`, `a line marked Measured with: Expert entry rebuilds a window with entry 'expert'`, in both
  languages.
- [ ] **Step 2: Run `npm test`.** Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `properties.js`:
    - `quick` is true for `'quick'` and `'expert-size'`; `'expert'` keeps its readings;
    - the height-measured words for an outside window use `W.from_trim_top` when `win.sill == null`;
    - `reasonText` maps `'below-trim-top'`;
    - write `out[K.entry] = W.expert_entry` when `win.entry === 'expert'`, after the sill line and before `_window`.
  - Add the four labels in both locales, in `order-keys.js` and in the snippet.
  - `rebuildWindow` sets `entry: 'expert'` when the `entry` property reads `expert_entry` in either language.
- [ ] **Step 4: Run `npm test`.** Expected: PASS, with `order-keys.test.js` green.
- [ ] **Step 5: Commit** these files by name: the three JS files and their two tests, both locales and
  `snippets/rz-order-labels.liquid`. Message: `feat: expert entry: the order line says how a window was measured`.

### Task 4: What goes, and every new string

**Files:**
- Modify:
  - `scripts/strings/measure.json`, `scripts/strings/measure-page.json`, `scripts/strings/cart-windows.json`,
    `scripts/strings/your-windows.json`, `scripts/strings/guides-links.json`;
  - both locales and the generated snippets;
  - `sections/rz-how-to-measure.liquid:18`, `sections/cart-drawer.liquid:71`, `templates/cart.liquid:16`;
  - `src/js/rz-ui/cart-windows.js:180,378`, `src/js/rz-ui/your-windows.js:143,237`.
- Test: `src/js/rz/strings-sources.test.js`

**Interfaces:**
- Produces the string keys that Tasks 5 to 7 read (EN and FR from the spec's Copy table; FR labels below):
  - `measure.quick`:
    - changed: `title` "Expert entry", `lede` "One block per window. Nothing here checks your numbers.",
      `guided` "Measure with the guided steps instead";
    - new: `typing` "You're typing", `typing_measured` "What you measured", `typing_size` "The blind's size",
      `note_measured` "Type what your tape read. We work out each blind's size the way the guide does.", `answer`
      "We'll make it {w} × {h}.", `save_this` "Save this window";
    - the measured labels: `w_inside` "Narrowest width" / "Largeur la plus étroite", `h_inside` "Longest height" /
      "Hauteur la plus longue", `h_inside_patio` "Shortest height" / "Hauteur la plus courte", `w_outside` "Across
      the trim" / "D’un bord à l’autre du cadrage", `w_outside_patio` "Across the casing" / "D’un bord à l’autre du
      cadrage", `h_outside` "Height from the top of the trim" / "Hauteur à partir du haut du cadrage",
      `h_outside_patio` "Casing top to floor" / "Du haut du cadrage au plancher";
    - `width`, `height` and `note` keep today's text, for the blind's-size mode.
  - `measure.gate`: `title`, `lede`, `no_guide_lead` "No guide.", `no_guide`, `no_checks_lead` "No checks.",
    `no_checks`, `cut_lead` "Your numbers, cut as given.", `cut`, `tick`, `note`, `open` "Open expert entry".
  - `measure.ready`: `expert_lead` "Installer or designer?", `expert_link` "Expert entry".
  - `measure_page`:
    - delete `have`;
    - add `expert_eyebrow`, `expert_title`, `expert_text`, `expert_open` "Open expert entry".
  - `guides_links.expert_entry`: "Expert entry for installers".
  - Deleted: `measure_page.have`, `cart_windows.several`, `cart_windows.empty_have`, `your_windows.have_sizes`.

- [ ] **Step 1: Write the failing test** in `strings-sources.test.js`, named
  `expert entry has its words, and the old ways in are gone`. It asserts, in both locales:
  - `measure.gate.open`, `measure.ready.expert_link`, `measure.quick.typing_measured`, `measure_page.expert_title`
    and `guides_links.expert_entry` exist;
  - `measure_page.have`, `cart_windows.several`, `cart_windows.empty_have` and `your_windows.have_sizes` are
    `undefined`;
  - `en.measure.quick.title === 'Expert entry'`.

  Add a second test, `nothing opens the old quick screen`. It reads `sections/rz-how-to-measure.liquid`,
  `sections/cart-drawer.liquid`, `templates/cart.liquid`, `src/js/rz-ui/cart-windows.js` and
  `src/js/rz-ui/your-windows.js`, and asserts that none contain `data-start-at="quick"`, `startAt: 'quick'`,
  `data-cw-quick` or `data-yw-quick`.
- [ ] **Step 2: Run `npm test`.** Expected: FAIL.
- [ ] **Step 3: Change it.**
  - Edit the sources and run the four `locale-strings.mjs` commands.
  - Hand-edit `guides_links`.
  - Remove the four links, with their handlers (`data-cw-quick`, `data-yw-quick`) and any now-unused imports or icons.
- [ ] **Step 4: Run `npm test`.** Expected: PASS.
- [ ] **Step 5: Commit** every file touched, by name. Message:
  `feat: expert entry: its words in both languages; the ungated "already measured" links go`.

### Task 5: The gate, the opening screen's door, and the expert form

**Files:**
- Modify: `src/js/rz-ui/measure-drawer.js`:
  - `ready()` at 140;
  - `header()` `noBack` at 389;
  - `openMeasuring` at 443;
  - `quick` at 739;
  - a new `expert-gate` screen.

**Interfaces:**
- Consumes:
  - `startScreen` and `isExpert` (Task 1);
  - `expertToMake` (Task 1);
  - `store.expert()` / `store.setExpert()` (Task 2);
  - `entry: 'expert'` (Task 3);
  - the Task 4 strings.
- Produces:
  - `state.quickMode`: `'measured' | 'size'`, starting at `'measured'`;
  - `state.quickEdit`: a window id or `null` (used by Task 6).

- [ ] **Step 1: Routing.**
  - `openMeasuring` sets `state.screen` from
    `startScreen({ win, startAt, remembered: store.expert(), curtainProduct: product?.rules?.kind === 'curtain' })`.
  - Set `state.quickEdit = edit ? win.id : null`.
  - `noBack` includes `'expert-gate'`. The header label is empty on `expert-gate`, as on `quick`.
- [ ] **Step 2: The opening screen's door.** At the end of `ready()`'s body (after the storage line), unless the
  draft is a curtain or `d.id` is set, add:
  `<p class="mt-6 pt-4 border-t border-content-light text-sm text-content-secondary">{expert_lead} <button type="button" data-expert class="font-semibold text-content underline underline-offset-2 rz-focus">{expert_link} →</button></p>`.
  The button goes to `store.expert() ? 'quick' : 'expert-gate'`.
- [ ] **Step 3: The gate.** Register `expert-gate`, laid out as in the spec and the mockup (artifact version 5):
  - a real `<input type="checkbox">` inside a bordered label;
  - the foot's `primary(gate.open)` with a document icon, `disabled` until the box is ticked;
  - Open runs `store.setExpert(true)`, then `go('quick')`;
  - the link "Measure with the guided steps instead →" runs `go('ready')`;
  - the box is unticked on every render of the gate.
- [ ] **Step 4: The expert form.**
  - In `quick`, add the "You're typing" segmented control under the lede row, bound to `state.quickMode`.
  - The labels come from the table in the spec, with keys from Task 4.
  - In measured mode:
    - each block whose width and height parse shows `answer(fmt(T.answer, { w, h }))`, with the sizes from
      `expertToMake` formatted in the form's unit;
    - the note is `T.note_measured`.
  - The guided link (`data-qguided`) runs `store.setExpert(false)` before reopening the guide.
- [ ] **Step 5: Saving.**
  - `checkSize` runs on the size to make (measured mode: `expertToMake`; size mode: as typed).
  - Measured mode saves `{ source: 'expert', entry: 'expert', sill: null, readings: { width: [w], height: [h] }, width: made.width, height: made.height, … }`.
  - Size mode saves `{ source: 'expert-size', entry: 'expert', readings: { width: [w], height: [h] }, … }`.
  - Everything else is as today.
- [ ] **Step 6: Run `npm test`** (the pure parts stay green), then `npm run build`. Expected: both succeed.
- [ ] **Step 7: Browser check.** The run is described in Task 7; here, check only the drawer screens.
  - Open the ready screen and check the door shows.
  - Tap it: the gate shows, with Open disabled. Tick the box: Open enables.
  - Open it, type an outside window of 41 ½ × 60 in measured mode, and check for "We'll make it 45 ½ × 62 in."
  - Switch to "The blind's size": the numbers stay and the answer line goes.
  - Save. Then reopen Measure a window: it opens straight on Expert entry.
  - In the browser console, `JSON.parse(localStorage['rz-windows']).windows.at(-1)` shows `source: 'expert-size'`,
    `width: 41.5` and `entry: 'expert'`: the mode on screen when Save was pressed wins.
  - Type 87 × 60 for an outside window in measured mode and press Save: the block shows the width-too-large message.
- [ ] **Step 8: Commit** `src/js/rz-ui/measure-drawer.js` and the built assets that changed (`git status`, by name).
  Message: `feat: expert entry: the gate, the door on the opening screen, and the form's two ways of typing`.

### Task 6: Editing a window in expert entry

**Files:**
- Modify: `src/js/rz-ui/measure-drawer.js` (`quick`)

**Interfaces:**
- Consumes:
  - `state.quickEdit` (Task 5);
  - `isExpert` (Task 1);
  - `quickNameProblems(blocks, windows)` from `naming.js`;
  - `cartHooks.entryFor` / `cartHooks.syncBlind` (as the `done` screen uses them).

- [ ] **Step 1: Write the failing test** in `src/js/rz/naming.test.js`,
  `editing one window leaves it out of the name check`. Call `quickNameProblems` with a single block named like an
  existing window, passing the windows list without that window's own id. Expected: `[null]`. Run `npm test` to see
  whether it already passes.
  - If it passes, the drawer only has to filter the list, and no change is needed in `naming.js`.
  - If it fails, add an optional third parameter, `exceptId`, to `quickNameProblems`.
- [ ] **Step 2: Edit mode.**
  - When `state.quickEdit` is set, `state.quick` starts as one block from the window: `covers`, `mount`, `room`,
    `which`, and `d` as its depth.
  - In `'expert'` mode, `w` and `h` come from `readings.width[0]` / `readings.height[0]`. In `'expert-size'` mode,
    they come from `width` / `height`.
  - The mode follows the source.
  - `null` sizes show as empty fields (this happens after "outside instead").
  - Hide `data-qadd` and `data-qguided`.
  - The foot is `primary(T.save_this)`.
- [ ] **Step 3: Save over the window.**
  - Save with `id: state.quickEdit`, so `store.save` merges into the same window.
  - The name check leaves the window out.
  - If `cartHooks && cartHooks.entryFor(id)?.blind`, run `cartHooks.syncBlind(id)` and show its result lines, as
    `done` does, before closing. Reuse `done`'s rendering; don't copy it.
  - Otherwise, close the drawer.
- [ ] **Step 4: Run `npm test` and `npm run build`.** Then check in the browser:
  - Edit an expert window in the cart: the form opens with one block, filled.
  - Change the width and save: the cart line shows the new size, and the windows list has the same count.
  - Use "outside instead" on an inside expert window in the cart: the form opens with Outside picked and the size
    fields empty.
- [ ] **Step 5: Commit** the drawer and the built assets by name, plus `naming.js` and its test if they changed.
  Message: `feat: expert entry: a window saved there is edited there`.

### Task 7: The doors outside the drawer, and the whole check

**Files:**
- Modify: `sections/footer.liquid` (the Help column, after How to install)
- Modify: `sections/rz-how-to-measure.liquid` (a new last section, after `#curtain`)
- Modify: `assets/output.css` (rebuilt)

- [ ] **Step 1: The footer.** After How to install, add
  `<div class="mt-4"><button type="button" data-measure-open data-from="page" data-start-at="expert" class="no-underline hover:underline text-left">{{ 'guides_links.expert_entry' | t }}</button></div>`.
  Match its neighbours' gap logic (`help_gap`).
- [ ] **Step 2: How to measure.**
  - Add `<section id="expert" class="mt-16 pt-10 border-t border-content-tertiary scroll-mt-32">`.
  - Inside it: the eyebrow (`text-xs font-semibold tracking-widest uppercase text-brand-600`), `rz-h2` title,
    text (`max-w-2xl text-content-secondary`), and an outline button
    (`data-measure-open data-from="page" data-start-at="expert"`) with the document icon and `expert_open`.
- [ ] **Step 3: Run `npm test` and `npm run build`.** Both pass.
- [ ] **Step 4: Browser check** on the local preview (`bin/shopify theme dev`; the owner signs in, so ask if it isn't
  running). Check at 1440 × 1000 and at 390 × 844, in English and French:
  - the footer link opens the gate;
  - How to measure ends with the section, and its button opens the gate;
  - a product page shows only Measure a window, and the cart shows no "several" link;
  - a curtain product's Measure opens its guide with no door, even after expert entry is remembered;
  - the gate, unticked and ticked;
  - the form in both modes;
  - the edit check from Task 6, one more time;
  - nothing overflows at 390, and nothing sits under the bottom-centre of the screen.

  Write down anything that differs from the mockup (artifact version 5).
- [ ] **Step 5: Commit** both sections and `assets/output.css`, by name. Message:
  `feat: expert entry: the footer and How to measure lead pros to it`.
