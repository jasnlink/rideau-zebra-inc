# Sections and a full drawer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The cart shows each room as a card with its windows as rows; the measuring drawer opens full width, with
expert entry as a settings band and window cards, and the guided steps as the picture beside a named step list; the
measuring guides get their new words.

**Architecture:** Logic that can be tested without a DOM goes in `src/js/rz/` (the only place `npm test` runs):
the drawer's column per screen, the step list's rows, the cart's state lines, and a check of the guide words. The
markup changes live in `src/js/rz-ui/` and two snippets, checked in the browser.

**Tech Stack:** Shopify theme (Liquid), Tailwind 3 (classes are picked up from `.js`, `.liquid` and `.json`), plain ES
modules bundled by webpack, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-03-sections-and-full-drawer-design.md`. Read it first. Its tables of state
lines and new labels, and `docs/superpowers/specs/2026-12-03-sections-and-full-drawer/guide-copy.{en,fr}.json`, are
binding copy.

## Global Constraints

- Keep the theme look: tokens from `tailwind.config.js` (`surface-*`, `brand-*`, `content-*`), `rz-*` classes, the
  serif (`font-serif font-bold`) for headings. No new colours.
- Copy: no exclamation marks; buttons have an icon and a verb with an object; navigating text links end with " →";
  counts carry units; French has no space before "?" and keeps the space before ":".
- Every string goes in both locales. For a block with a source in `scripts/strings/`, edit the source and run
  `node scripts/locale-strings.mjs <block> <snippet> <source>`: `measure` → `rz-measure-strings`; `cart_windows` →
  `rz-cart-windows-strings`.
- Guide words are edited in `docs/redesign/animations/<id>.json` and `<id>.fr.json`, never in the locales; then
  `node scripts/sync-guides.mjs` (it runs `check.mjs` and must print PASS).
- After any change under `src/js` or to classes: `npm run build` (writes `assets/main.js`) and
  `npx tailwindcss -i ./input.css -o ./assets/output.css` (unminified). Commit both built files with the task.
- Commit by name (`git add <files>`), never `.harness/` or `.claude/`. Messages end with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Don't push.
- Browser checks run on the theme preview (`npm run dev`, http://127.0.0.1:9292, terminal tab c4) at 1440 × 1000 and
  390 wide, English (`/`) and French (`/fr/`). Look at the screen before saying it works.

## Review Focus

1. A field that loses focus because the shopper clicks the in-column Next on desktop must still move on: the click
   must land (Task 4 keeps the Next node across `renderKeepFocus`; browser check pins it).
2. Switching units on a guided step refills the step list's fixed amounts ("Add 2 in each side" → "Add 5 cm each
   side") (Task 2, unit test with `cm`).
3. A window with both a blind and a curtain in the order shows two state lines, and an unfinished window shows no
   size (Task 6, unit tests).
4. With reduced motion the player jumps to the end: the step list shows the last step current and the others done,
   and clicking a row still shows that step (Task 2 unit test for the rows; Task 4 browser check).
5. Long French names ("Ajoutez {extra} pour reposer sur le rebord", "Il manque son rideau") wrap inside the step list
   and the cart's 148 px column without pushing anything sideways at 390 and 1440 (Tasks 4 and 6 browser checks).

---

### Task 1: The new guide words

**Files:**
- Modify: `docs/redesign/animations/measure-*.json` and `measure-*.fr.json` (the 15 guides named in
  `guide-copy.en.json`; keys are the file ids with `-` → `_`, e.g. `measure_inside_depth` ↔ `measure-inside-depth`)
- Generated: `locales/en.default.json`, `locales/fr.json`, `snippets/rz-guide-assets.liquid`
- Test: `src/js/rz/guide-words.test.js` (create)

**Interfaces:**
- Produces: `guide_animations.<key>.steps.<n>.label/text` in both locales with the new words. Nothing in code changes.

- [ ] **Step 1: Write the failing test** `src/js/rz/guide-words.test.js`, reading files with `node:fs` from the repo
  root (`new URL('../../../', import.meta.url)`):
  - `test('every measuring guide has the approved words')`: for each `[key, steps]` of `guide-copy.en.json` and
    `guide-copy.fr.json`, the guide file (`<id>.json` / `<id>.fr.json`) has `steps.length === steps.length` and
    `steps[i].label === steps[i][0]`, `steps[i].text === steps[i][1]`.
  - `test('the words use only fixed amounts')`: every `{name}` in every label and text of those 30 files is one of
    `extra, above, gap, min, premium`; and no text matches `/Here it reads|Ici, |here the /i`.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL on both tests.
- [ ] **Step 3: Write the words.** A one-off script in the scratchpad (not committed) sets each step's `label` and
  `text` from the copy files, leaving `title`, `values` and `copy` untouched and keeping each file's formatting
  (`JSON.stringify(j, null, 2) + '\n'`). Then run `node scripts/sync-guides.mjs`. Expected: ends with `PASS`.
- [ ] **Step 4: Run** `npm test`. Expected: PASS (all suites).
- [ ] **Step 5: Commit** the 30 guide JSONs, both locales, `snippets/rz-guide-assets.liquid` and the test. Message:
  `feat: guides: named steps, one or two sentences each, no example readings`.

### Task 2: The player: steps outside the picture, names in the caption

**Files:**
- Modify: `src/js/rz/guides.js`, `src/js/rz-ui/guide-player.js`
- Test: `src/js/rz/guides.test.js`

**Interfaces:**
- Produces: `stepRows(steps, values, unit, current) -> Array<{ n: number, name: string, line: string|null, state: 'done'|'now'|'next' }>`
  in `src/js/rz/guides.js`. `steps` is `[{label, text}]`; `name`/`line` are filled with `fillValues`; `line` is set
  only for the `now` row.
- Produces: `mountPlayer(root, { id, units, start, strings, steps = 'inside', onStep })` returns
  `{ play, stop, setUnits, destroy, show(i) }`. With `steps: 'outside'` it draws the picture and the Pause/Resume/Next
  step and Replay buttons only (no count, no caption, no number buttons) and calls `onStep(i)` whenever the shown step
  changes (and once on mount). `show(i)` plays step `i` alone (what a number button did). With `'inside'` the caption
  is: count, then the step's name (`block font-semibold`), then its text.

- [ ] **Step 1: Write the failing tests** in `guides.test.js`:
  ```js
  const STEPS = [{ label: 'Measure across the trim', text: 'From one outer edge to the other.' },
    { label: 'Add {extra} each side', text: 'So the blind covers the trim.' },
    { label: 'Order the total width', text: 'The trim plus {extra} on each side.' }];
  const VALUES = { extra: { in: '2 in', cm: '5 cm' } };
  test('step rows: done, now with its line, next', () => {
    assert.deepEqual(stepRows(STEPS, VALUES, 'in', 1), [
      { n: 1, name: 'Measure across the trim', line: null, state: 'done' },
      { n: 2, name: 'Add 2 in each side', line: 'So the blind covers the trim.', state: 'now' },
      { n: 3, name: 'Order the total width', line: null, state: 'next' }]);
  });
  test('step rows follow the unit', () => {
    assert.equal(stepRows(STEPS, VALUES, 'cm', 2)[2].line, 'The trim plus 5 cm on each side.');
    assert.equal(stepRows(STEPS, VALUES, 'cm', 2)[1].name, 'Add 5 cm each side');
  });
  test('step rows at the end (reduced motion): the last is now, the rest done', () => {
    assert.deepEqual(stepRows(STEPS, VALUES, 'in', 2).map((r) => r.state), ['done', 'done', 'now']);
  });
  ```
- [ ] **Step 2: Run** `npm test`. Expected: FAIL, `stepRows` is not exported.
- [ ] **Step 3: Implement** `stepRows` in `guides.js`, then the player options above in `guide-player.js`. Keep the
  `inside` look as today apart from the name line; the How to measure and install pages keep calling it without
  `steps`.
- [ ] **Step 4: Run** `npm test`. Expected: PASS. Then build, and on `/pages/how-to-measure` (1440 and 390) check a
  window guide's caption shows "Step 2 of 4", the name, then the line, and the number buttons still play their step.
- [ ] **Step 5: Commit** `src/js/rz/guides.js`, `src/js/rz/guides.test.js`, `src/js/rz-ui/guide-player.js`,
  `assets/main.js`, `assets/output.css`. Message: `feat: guide player: steps can sit outside the picture; captions name the step`.

### Task 3: The measuring drawer opens full width, with a column per screen

**Files:**
- Create: `src/js/rz/drawer-layout.js`, `src/js/rz/drawer-layout.test.js`
- Modify: `snippets/rz-measure-drawer.liquid`, `src/js/rz-ui/measure-drawer.js` (`init`, `render`,
  `renderKeepFocus`, the `quick` screen's return)

**Interfaces:**
- Produces: `columnFor(screen: { guide?: string|null, width?: 'form'|'guide'|'narrow' }) -> 'guide'|'form'|'narrow'`
  and `COLUMN_CLASS = { guide: 'max-w-6xl', form: 'max-w-3xl', narrow: 'max-w-2xl' }` in `drawer-layout.js`. A screen
  with a guide is `guide`; otherwise its `width`, defaulting to `narrow`.
- Produces: in the drawer, `els.body` is the inner column `[data-measure-col]` (so every existing
  `els.body.querySelector` keeps working); `els.scroll` is the scrolling `[data-measure-body]`; `els.footCol` is the
  inner `[data-measure-foot-col]` that receives the foot's HTML; `els.foot` stays the outer foot (hidden toggling,
  `querySelector`). Task 4 relies on these.

- [ ] **Step 1: Write the failing test** `drawer-layout.test.js`:
  - `columnFor({ guide: 'measure-inside-width' }) === 'guide'`; `columnFor({ guide: null, width: 'form' }) === 'form'`;
    `columnFor({}) === 'narrow'`; `columnFor({ guide: 'x', width: 'form' }) === 'guide'`;
    `COLUMN_CLASS.form === 'max-w-3xl'`.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement.**
  - `drawer-layout.js` as above.
  - `rz-measure-drawer.liquid`: `drawer_class: 'bg-surface-white w-full'`; the top part `px-4 sm:px-8`; inside
    `[data-measure-body]` (keeps `grow overflow-y-auto`, now `px-4 sm:px-8`) one `<div data-measure-col class="mx-auto w-full">`;
    inside `[data-measure-foot]` (`px-4 sm:px-8`) one `<div data-measure-foot-col class="mx-auto w-full">`.
  - `measure-drawer.js`: `init` sets `els` as in Interfaces; `render` and `renderKeepFocus` write the foot into
    `els.footCol`, and set the column class (`COLUMN_CLASS[columnFor(sc)]`, replacing the previous one) on both
    `els.body` and `els.footCol`; `go` scrolls `els.scroll`. The `quick` screen returns `width: 'form'`.
- [ ] **Step 4: Run** `npm test` (PASS), build, then in the browser at 1440: the drawer covers the window like the
  cart drawer; ready, mount and name sit in a 672 px column, expert entry in 768 px, and a guided step is still usable
  (Task 4 lays it out). At 390 nothing changes but the side padding.
- [ ] **Step 5: Commit** the five files plus `assets/main.js`, `assets/output.css`. Message:
  `feat: measuring drawer: full width, with a column that fits each screen`.

### Task 4: Guided steps: the picture beside the named steps

**Files:**
- Modify: `src/js/rz-ui/measure-drawer.js` (`render`, `renderKeepFocus`, `playGuide`, the `depth`, `width` and
  `height` screens, and the screens' Next binding)

**Interfaces:**
- Consumes: `stepRows`, `mountPlayer({ steps: 'outside', onStep })`, `show(i)` (Task 2); `els.body`, `els.footCol`,
  `columnFor` (Task 3).
- Produces: guided screens return `{ head, body, foot, guide }`: `head` is the `title(...)` markup, `body` no longer
  starts with the title or `<div data-guide>`. A helper `onNext(fn)` sets `onclick = fn` on every `[data-next]` in
  `els.body` and `els.foot`; the three screens use it instead of `els.foot.querySelector('[data-next]').onclick`.

- [ ] **Step 1: Lay out the body.** When `sc.guide` is set, `render` writes into `els.body`:
  ```html
  <div class="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:grid-rows-[auto_auto_auto_1fr] lg:gap-x-10 lg:gap-y-0 lg:items-start">
    <div class="lg:col-start-2">{head}</div>
    <div class="lg:col-start-1 lg:row-start-1 lg:row-span-4 w-full max-w-xl mx-auto lg:max-w-none" data-guide></div>
    <ol class="flex flex-col gap-1 -mx-1 lg:-mx-3 lg:mt-4 lg:col-start-2" data-steps-list aria-live="polite"></ol>
    <div class="lg:col-start-2 lg:mt-2">{body}<div class="hidden lg:block mt-8" data-next-col>{foot}</div></div>
  </div>
  ```
  (phones: title, picture, steps, fields; desktop: picture left across the rows, the rest right). The foot gets
  `lg:hidden` on guided screens only. The picture card is
  `rounded-xl border border-content-light bg-surface-100 overflow-hidden` with the player's controls under the
  picture, on the right.
- [ ] **Step 2: Draw the step list.** `playGuide` mounts the player with `steps: 'outside'` and
  `onStep(i) => drawSteps(i)`. `drawSteps(i)` writes `stepRows(words.steps, words.values, unit, i)` into
  `[data-steps-list]` as the spec's rows: `<li><button type="button" class="w-full text-left flex gap-3 rounded-lg px-3 py-2 …">`
  with done (dark filled circle, check icon, name `font-medium`), now (`bg-brand-50`, circle `border-brand-600
  text-brand-600 font-semibold`, name `font-semibold`, line `mt-0.5 text-sm`), next (grey outlined circle, name
  `text-content-secondary`); each button's `aria-label` is the `guide_player.show` string (`guidesData().player.show`) filled with `{n}` and `{label}`, and its
  click calls `player.show(n - 1)`. Remember the last `i` so a re-render draws the same step.
- [ ] **Step 3: Keep nodes across `renderKeepFocus`.** Like `[data-guide]` today, the new body keeps the existing
  `[data-steps-list]` node, and keeps the existing `[data-next-col]` node when its HTML is unchanged (store it in
  `dataset.src`), so a click on Next that blurred a field lands on the same button.
- [ ] **Step 4: Move the three screens** to `{ head, body, foot, guide }` and `onNext`. Nothing else in them
  changes: fields, notes (the premium note, the wall mark, the sill switch go in `body`, in today's order), results.
- [ ] **Step 5: Check in the browser** (build first), English and French, 1440 × 1000 and 390:
  - inside width, inside height, depth, outside width, outside height (sill and no sill), patio inside height, a
    curtain's width and wall drop;
  - desktop: picture left; title, steps, fields, answer and Next right; no foot; one count ("Step 3 of 5");
  - phone: title, picture, steps, fields; Next in the sticky foot;
  - the current step moves down the list as the guide plays; clicking a done row replays it; switching units
    refills "Add 2 in each side";
  - type a width and click Next without leaving the field first: it moves on (Review Focus 1);
  - with reduced motion (DevTools rendering emulation): the last step is current, the rest ticked;
  - long French names wrap in the list (Review Focus 5).
  Screenshot the inside width step at 1440 and 390.
- [ ] **Step 6: Commit** `src/js/rz-ui/measure-drawer.js`, `assets/main.js`, `assets/output.css`. Message:
  `feat: guided steps: the picture beside the steps by name, the current one with its line`.

### Task 5: Expert entry: a settings band, then a card per window

**Files:**
- Modify: `scripts/strings/measure.json` (then `locale-strings.mjs measure rz-measure-strings`), the `quick`
  screen in `src/js/rz-ui/measure-drawer.js`
- Generated: `locales/en.default.json`, `locales/fr.json`, `snippets/rz-measure-strings.liquid`
- Test: `src/js/rz/strings-sources.test.js`

**Interfaces:**
- Produces: `measure.quick.every` ("For every window" / "Pour toutes les fenêtres"), `measure.quick.window_of`
  ("Window {n} of {total}" / "Fenêtre {n} sur {total}"), `measure.quick.window_n` ("Window {n}" / "Fenêtre {n}").

- [ ] **Step 1: Write the failing test** in `strings-sources.test.js`: `test('expert entry card words')` asserts
  those three keys equal the strings above in `locales/en.default.json` and `locales/fr.json`.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL.
- [ ] **Step 3: Add the strings** to `measure.json` (en and fr) and run the `locale-strings.mjs` command.
- [ ] **Step 4: Rebuild the screen's markup** per the spec's "Expert entry" section: the title and lede; the band
  (`rounded-xl border border-content-light bg-surface-200/60 p-4 sm:p-5`, label `quick.every`, Units and "You're
  typing" side by side with `flex flex-wrap gap-x-8 gap-y-3`, the `note_measured`/`note` line under them); one card
  per block (`mt-4 rounded-xl border border-content-light bg-surface-white overflow-hidden shadow-sm`), header band
  `flex items-baseline justify-between gap-3 px-4 sm:px-5 py-3 bg-surface-50 border-b border-content-light` with
  `displayName({ room, which })` when the block has a room, else `quick.window_n`, and `quick.window_of` on the right
  only when there are two blocks or more; body `p-4 sm:p-5 flex flex-col gap-4` with Room/Which one/Covers in
  `grid grid-cols-2 sm:grid-cols-3 gap-3`, the mount switch, the sizes in the same grid, then problems; the foot band
  `[data-qmade]` (`border-t border-content-light bg-brand-50 px-4 sm:px-5 py-3 text-sm`) present only when
  `madeLine` returns a line, with the in-place update now also showing or hiding the band; "Add another window" as a
  dashed card button (`mt-4 w-full rounded-xl border-2 border-dashed border-content-subtle p-4 flex items-center
  justify-center gap-2 font-semibold`, plus icon); then the guided link. Editing keeps the forget control in place of
  the last two. All `data-q*` attributes and handlers stay.
- [ ] **Step 5: Run** `npm test` (PASS), build, and check in the browser (1440 and 390, both languages): two windows,
  one inside and one outside; type sizes and watch the "We'll make it" band appear without the Save button moving;
  switch units and typing mode; Save; open a saved expert window to edit it.
- [ ] **Step 6: Commit** the strings source, both locales, the snippet, the test, `measure-drawer.js`,
  `assets/main.js`, `assets/output.css`. Message: `feat: expert entry: a band for every window, then one card per window`.

### Task 6: The cart: each room a card, each window a row

**Files:**
- Modify: `src/js/rz/cart-model.js`, `src/js/rz-ui/cart-windows.js`, `scripts/strings/cart-windows.json` (then
  `locale-strings.mjs cart_windows rz-cart-windows-strings`)
- Generated: both locales, `snippets/rz-cart-windows-strings.liquid`
- Test: `src/js/rz/cart-model.test.js`, `src/js/rz/strings-sources.test.js`

**Interfaces:**
- Produces: `stateLines(entries) -> Array<{ key: 'blind_in'|'curtain_in'|'needs_blind'|'needs_curtain'|'no_fit'|'next', ok: boolean, step?: string, win }>`
  in `cart-model.js`, one per entry in order: `with-blind` → `blind_in` or `curtain_in` (by `win.mount`), `ok: true`;
  `choose` → `needs_blind`; `curtain` → `needs_curtain`; `nothing-fits` → `no_fit`; `unfinished` → `next` with
  `step: stepLeft(win)`.
- Produces: `cart_windows.state.{blind_in, curtain_in, needs_blind, needs_curtain, no_fit}`: "Blind in your order" /
  "Store dans votre commande", "Curtain in your order" / "Rideau dans votre commande", "Needs its blind" / "Il manque
  son store", "Needs its curtain" / "Il manque son rideau", "No blind fits it" / "Aucun store ne lui convient" (the
  check mark is an icon, not in the string).

- [ ] **Step 1: Write the failing tests.** In `cart-model.test.js`:
  - `test('state lines: one per entry, a blind then its curtain')`: entries
    `[{ state: 'with-blind', win: { mount: 'inside' } }, { state: 'with-blind', win: { mount: 'curtain' } }]` →
    keys `['blind_in', 'curtain_in']`, both `ok: true`.
  - `test('state lines: each waiting state')`: `choose` → `needs_blind`, `curtain` → `needs_curtain`,
    `nothing-fits` → `no_fit`, all `ok: false`; an `unfinished` entry whose win is
    `{ covers: 'window', mount: 'inside', depth: 3, width: 30, height: null }` → `{ key: 'next', step: 'height', ok: false }`.
  In `strings-sources.test.js`: `test('cart state words')` asserts the five strings in both locales.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement** `stateLines` and add the strings (source, then the command).
- [ ] **Step 4: Rebuild `renderCartWindows`** per the spec's "Cart" section. Room `<section>`: `mt-5 rounded-xl
  border border-content-light bg-surface-white overflow-hidden shadow-sm`; its `<h3>` is the header band (`px-4
  sm:px-5 py-3 bg-surface-50 border-b border-content-light`, name `font-serif font-bold text-xl`). Each window is
  an `<li>` (`border-t border-content-light` except the first) with two parts: on `sm` and up
  `grid grid-cols-[148px_minmax(0,1fr)] gap-5 px-5 py-5`, on phones `px-4 py-4` stacked with the content in
  `mt-3 pl-3 border-l-2 border-content-subtle`.
  - Left part: the window's label `font-semibold` (only when the room has more than one window), then for each entry
    its `sizeLine(e.win)` (`text-sm text-content-secondary`, left out while the win has no width or height) and its
    state line (`ok` lines `flex gap-1.5 text-sm font-medium text-trust-700` with a check icon (copy `ICON_CHECK` from `measure-drawer.js`), as the
    drawer's own answer line uses; the others
    `text-sm text-content-secondary`; `next` uses `next_step` with `steps[step]`).
  - Right part: the entries' bodies as today, each in its `data-cw-window` div, `mt-5` between two. The bodies drop
    their own first size line (`withBlind` keeps it only when `blindMismatch` finds a mismatch, showing the line's
    size next to the amber note; `choose`, `nothingFits`, `curtainWaiting` drop it).
- [ ] **Step 5: Run** `npm test` (PASS), build, and check in the browser (1440 and 390, both languages) in the cart
  drawer and on `/cart`, with: a room of two windows (one with its blind, one choosing); a room of one unfinished
  window; a window with a blind and a curtain; a window whose blind no longer matches; a window nothing fits.
  Screenshot the drawer at 1440 and 390.
- [ ] **Step 6: Commit** the model, its test, the strings source and test, both locales, the snippet,
  `cart-windows.js`, `assets/main.js`, `assets/output.css`. Message:
  `feat: cart: each room a card, each window a row with its state`.

### Task 7: Everything together

- [ ] **Step 1:** `npm test`, `node scripts/sync-guides.mjs` (PASS), `npm run build`, rebuild the CSS; `git status`
  shows nothing to commit but `.harness/`, `.claude/` and the untracked files that were there before.
- [ ] **Step 2:** One pass in the browser, French then English, 1440 and 390: cart → "Measure another window" →
  the guided steps to the end → back in the cart; expert entry from the gate; the How to measure page's window and
  curtain guides (names in the captions and in the curtain list). Note anything off and fix it in the task it belongs
  to, with its own commit.
