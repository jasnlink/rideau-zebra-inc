# The Guide Kit and the Outside Mount Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the guide kit (components and beats) and put the corrected outside mount (on the trim, 2 in each
side, extra length under) into the rules, the words and the seven outside guides, rebuilt on the kit, ready for
the owner's gallery review.

**Architecture:** Two new files sit on the existing engine:
- `parts3d.js`: components with plain parameters.
- `beats3d.js`: `RZGuide` declares a guide as steps of beats with fixed lengths.

The kit is `scene3d.js` + `models3d.js` + `parts3d.js` + `beats3d.js`, loaded in that order everywhere. `models3d.js`
stays only for the guides not yet moved; it is folded into `parts3d.js` in plan 10. Each moved guide is
`<id>.guide.js`, replacing `<id>.scene.js`. The `RZScenes[id]` contract and the player don't change.

**Tech Stack:** plain browser JS (IIFE, globals, no build), Node `vm` for checks, `node --test` (`npm test`), Liquid
locales via `scripts/locale-strings.mjs`, `scripts/sync-guides.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-02-guide-kit-and-outside-mount-design.md` (read it, especially "The
corrected outside mount", "What the picture shows", "The outside guides' steps" and "The kit").

## Global Constraints

- **The owner's rules** (`docs/redesign/animations/HANDOFF.md`, "Rules the owner set"):
  - never a cut, cross-fade or cross-section;
  - unhurried;
  - premium, nothing toy-like;
  - tools and box contents in the UI, not the animation;
  - inches and centimetres;
  - every measuring guide ends with the blind going down and up.
- **Outside numbers, defined once** (in `parts3d.js` `OUT` and `rules.js` `OVERLAP`):
  - 2 in (5 cm) past the trim each side;
  - 2 in (5 cm) extra under the sill, or under the trim with no sill;
  - patio door: the top of the casing to the floor, nothing added;
  - brackets 1 in (2.5 cm) in from each outer edge of the trim, plus a middle bracket when the outer two are more
    than 32 in (80 cm) apart;
  - a ⅛ in (3 mm) pilot hole, no anchors.
- **The picture:**
  - the blind's top level with the top of the trim, on the trim's face;
  - its fabric plane in front of the trim and behind the sill's nose (z ≤ 1.75 in; the sill's front is z = 2);
  - all the way down with a sill, its bottom rail rests on the sill top (y = 30). With no sill, the rail is 2 in
    below the trim's bottom edge.
- **Values:**
  - each guide declares its values' numbers in both units (`RZGuide(…, { values })`), because the theme's
    `frame(t, copy, units)` never sees the JSON;
  - `check.mjs` makes the JSON words equal those numbers formatted;
  - this is how the spec's "one source" is held.
- **Beat lengths** live only in `BEAT` (`beats3d.js`). A guide never writes milliseconds except in `hold(ms)`.
- **Words:** the guides' current voice. English in `<id>.json`, French in `<id>.fr.json` (proposed). Drawn labels
  use ″ (`41 ½″`), step texts use "in" (`41 ½ in`).
- Never commit `.harness/`. Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. No push.
- **After any guide change, all of these:**
  - `node docs/redesign/animations/check.mjs` passes;
  - `node docs/redesign/animations/build.mjs`;
  - `node scripts/sync-guides.mjs` (it rewrites the `guide_animations` locale blocks and assets);
  - `npm test`.

## Review Focus

1. **Centimetres:** every outside guide in `cm` draws its own numbers, not inch numbers relabelled. A 5 cm
   addition looks the same as 2 in.
2. **A camera path through the trim:** no frame puts the eye inside the trim or the wall (z < 0.75 near the
   window) while it follows a tool.
3. **Statelessness:** `frame(t)` called out of order, or twice for the same t, returns identical markup. The
   theme's unit switch redraws at the current moment.
4. **The rest still plays:** the 12 guides not moved in this plan still pass `check.mjs` with the kit loaded, and
   the theme still loads them.
5. **The middle bracket** appears only when the outer marks are more than 32 in apart. The example window (trim
   41 ½ in, marks 39 ½ in apart) has one.

---

### Task 1: The outside rule and its words

**Files:**
- Modify:
  - `src/js/rz/rules.js` and `src/js/rz/rules.test.js`;
  - `src/js/rz/properties.js` and `src/js/rz/properties.test.js`;
  - `src/js/rz-ui/measure-drawer.js` (result keys);
  - `scripts/strings/measure.json` and `scripts/strings/measure-page.json`, regenerated into their snippets and
    locales;
  - the order reasons: `products.product.cordless_zebra_blinds.order.reasons.*` in both locales, and
    `snippets/rz-order-labels.liquid`.

**Interfaces:**
- Produces:
  - `OVERLAP = { in: 2, cm: 5 }`;
  - `heightToMake` (outside, window, sill) returns `{ value: readings[0] + OVERLAP[unit], reason: 'on-sill' }`;
  - reason `'on-sill'` in `properties.js`, with words from `reasons.on_sill`.

- [ ] **Step 1: Write the failing tests.**
  - `rules.test.js`:
    - `outside width: trim plus 2 in each side` → `{ value: 45.5, reason: 'overlap' }` for 41.5 in, and
      `115.4` for 105.4 cm;
    - `outside height with a sill: plus 2 in to rest on it` → `{ value: 55.75, reason: 'on-sill' }` for 53.75 in;
    - `no sill: plus 2 in past the trim` → 59 for 57 in;
    - `patio outside: to the floor` → 83 for 83 in, reason `to-floor`;
    - constants: `OVERLAP` deep-equals `{ in: 2, cm: 5 }`.
  - `properties.test.js`: a window outside with a sill gives a Height line ending "2 in more, to rest on the sill".
  - The strings-source test pins the new keys.
- [ ] **Step 2:** `npm test`. Expected: those tests fail; the rest pass.
- [ ] **Step 3: Implement.**
  - The rule and the reason.
  - `measure-drawer.js` maps `on-sill` to `result_on_sill`.
  - The words, English and French, from the spec's table:
    - `mount.outside_desc` "On the trim around it, a little wider";
    - `height.to_sill` "From the top of the trim to the sill";
    - `height.to_trim_bottom` "From the top of the trim to its bottom edge";
    - `height.to_floor` "From the top of the trim to the floor";
    - `height.result_on_sill` "We'll make it {h} high: {x} more, so it rests on the sill.";
    - `reasons.on_sill` "{x} more, to rest on the sill" / "{x} de plus, pour reposer sur le rebord".
  - The How to measure page's outside rules lose the pencil line and use 2 in (5 cm).
  - Grep `2 ½`, `6 cm`, `above the trim`, `pencil line` in `scripts/strings/` and the locales outside
    `guide_animations` (which Task 6 regenerates). Expected: none left for blinds; the curtain's track "above the
    trim" stays.
- [ ] **Step 4:** Regenerate the blocks; `npm test`. Expected: all pass.
- [ ] **Step 5:** Commit "feat: the outside mount sits on the trim: 2 in each side, 2 in under the sill".

### Task 2: The components (`parts3d.js`)

**Files:**
- Create: `docs/redesign/animations/parts3d.js`, `src/js/rz/guide-kit.test.js` (loads the kit with `vm`; a helper
  `loadKit()` reads `scene3d.js`, `models3d.js`, `parts3d.js` and `beats3d.js` when it exists).

**Interfaces:**
- Consumes: `RZ3D` (Scene, label, tag, zoom, dirOf, lerp3, seg, fade); `RZModels` (room, windowFrame, blind, WIN);
  `RZPatio` (room, door, H).
- Produces `root.RZParts`:
  - `OUT = { past: 2, extra: 2, bracketIn: 1, middleOver: 32 }` (inches).
  - `fmt(v, unit, style)` returns a string:
    - `unit` is `'in'` or `'cm'`;
    - `style` is `'mark'` (″) or `'words'` (" in" / " cm");
    - inches to the nearest ⅛ with ⅛ ¼ ⅜ ½ ⅝ ¾ ⅞; cm to one decimal without a trailing `.0`.
  - `mountBox(mount, setting, o)`:
    - `mount`: `'outside'`; `setting`: `'window'` or `'patio'`; `o.sill` defaults to true;
    - returns `{ x0, x1, top, zb, zf, ch, full }`;
    - `full` is the fabric drop to the resting point (sill top, 2 in under the trim, or the floor);
    - this is the only place outside geometry is decided.
  - `blind(s, { box, drop, op })`, `blindGhost(s, { box, op })`: draw with `RZModels.blind` at layer 5.
  - `tape(s, { hook, dir, face, length, op, units })`: one tape in any direction (hook folded over the edge,
    blade with ticks every 1 in / 2 cm, finer under a foot as today, case at `hook + dir*length`). Its parts come
    from `RZPatio.blade`, `hook` and `tapeCase`, generalised.
  - `line3d(s, { a, b, k, tick, op })`: today's `sum`.
  - 2D marks:
    - `value(cam, { at, text, off, dark, size, op })`;
    - `tag(cam, { at, text, off, op })`;
    - `bubble(cam, { at, toward, reading, unit, text, op, id })`. It wraps `RZ3D.zoom`: `dir` is
      `RZ3D.dirOf(cam, at, toward)`, and it is placed clear of the projected point and inside 480×400 (centre
      clamped so its box stays 8 px inside the edges).

- [ ] **Step 1: Write the failing tests** in `guide-kit.test.js`:
  - `fmt writes both units`: `fmt(41.5,'in','mark') === '41 ½″'`, `fmt(53.75,'in','words') === '53 ¾ in'`,
    `fmt(2,'in','words') === '2 in'`, `fmt(105.4,'cm','words') === '105.4 cm'`, `fmt(5,'cm','mark') === '5 cm'`.
  - `the outside blind sits on the trim`: `mountBox('outside','window')` has `x0 === -5.25`, `x1 === 40.25`,
    `top === 81.25`, `zb >= 0.75`, and fabric plane `zf - 0.7 <= 1.75`.
  - `all the way down it rests on the sill, or 2 in under the trim`: `top - ch - full === 30` (sill);
    `=== 24.75` with `{ sill: false }`.
  - `a tape runs any way`: `tape()` into a Scene for dirs `[1,0,0]`, `[0,-1,0]`, `[0,0,-1]` and
    `[0.6,-0.8,0]`, rendered with a camera, contains no `NaN`, `undefined` or `Infinity`, and has more than 3
    items.
  - `the bubble stays in the drawing`: for `at` projected near each corner, the bubble's bounding box (from its
    rect attributes) is inside 0..480 × 0..400.
- [ ] **Step 2:** `npm test`. Expected: the new file fails (no `RZParts`).
- [ ] **Step 3:** Write `parts3d.js` to the interface.
- [ ] **Step 4:** `npm test`. Expected: all pass. Then `node docs/redesign/animations/check.mjs` (with `parts3d.js`
  added to its kit list). Expected: PASS; the old guides are unchanged.
- [ ] **Step 5:** Commit "feat: guides: the kit's components (parts3d.js)".

### Task 3: The beats (`beats3d.js`)

**Files:**
- Create: `docs/redesign/animations/beats3d.js`.
- Test: `src/js/rz/guide-kit.test.js`.

**Interfaces:**
- Consumes: `RZParts`, `RZ3D.cameraAt`.
- Produces `root.RZGuide(id, opts)`. `opts` is `{ title, setting, mount, sill, values }`, where
  `values = { key: { in: Number, cm: Number } }` gives each value's number in each unit. It returns a builder:
  - `.step(fn)`: `fn(b)` adds beats; returns the builder.
  - `.register()`: sets `RZScenes[id] = { viewBox: '0 0 480 400', durations, units: ['in','cm'], title, frame }`.
- Beat methods on `b` (each returns `b`). A beat starts when the previous one in its step ends, unless inside
  `together`:
  - `look(shot, { during })`: `shot = { eye, target, fov }`. Its length is `clamp(BEAT.lookPerIn * distance,
    BEAT.lookMin, BEAT.lookMax)`. With `during`, it moves over that beat's length.
  - `measure({ name, from, to, face, read, lineAt, off, bubbleAt })`:
    - the tape goes out from `from` to `to`;
    - the bubble shows `values[read][units]` with the tape oriented on screen;
    - then a line (`line3d`) at `lineAt` (default the tape's line) with its value label stays as `name`.
  - `addEachSide({ line, amount })`: short lines at both ends of line `name`, with `amount`'s labels.
  - `addBelow({ line, amount })`: the same at the bottom end.
  - `total({ from, to, value, clears })`: the total's line with a dark label; it fades the named lines.
  - `ghost({ box })`: shows the outline for `BEAT.ghost`.
  - `blind({ box, roll })`, where `roll` is `'down-up'` (down, then back up 40%) or `'down'`.
  - `together(...fns)`: each fn gets a sub-builder. The group lasts as long as its longest.
  - `hold(ms)`.
- `BEAT`, starting values (from `measure-outside-width`, the approved beat; check `measure-inside-width` and keep
  the slower of each, ledgering any change):
  - `measure`: `{ tapeIn: 300, pull: 1500, bubbleIn: 500, hold: 2500, out: 400, line: 800, value: 400 }`;
  - `ghost`: 3000;
  - `lookMin`: 1500, `lookMax`: 3500, `lookPerIn`: 25;
  - `blindDown`: 3000, `blindUp`: 2500, `blindFade`: 800.

- [ ] **Step 1: Write the failing tests:**
  - `durations add up from the beats`: a guide whose one step is `look(A).measure(m)` has
    `durations[0] === lookLen(A) + measureLen`. Both are computed from `RZGuide.BEAT` in the test, not literals.
  - `together lasts as long as its longest`: `together(b => b.hold(1000), b => b.hold(2500))` gives 2500.
  - `every measure beat has the same length`: two guides measuring different distances report equal measure
    lengths (`RZGuide.lengthOf('measure')`).
  - `frames are stateless`: `frame(t)` for t = [9000, 100, 9000] returns identical strings at 9000.
  - `the line stays, the bubble goes`: just after the measure beat ends, the frame contains `#4f46e5` (the
    line) and no `rz-zoom-` clipPath.
  - `centimetres draw their own number`: the bubble at mid-hold in `cm` contains `105.4`; in `in` it contains
    `41 ½`.
- [ ] **Step 2:** `npm test`. Expected: fail (no `RZGuide`).
- [ ] **Step 3:** Write `beats3d.js`. A beat is `{ start, length, draw(scene, t), marks(cam, t) }`, where `draw`
  and `marks` see `t` relative to the guide. A persistent effect (a line, a mark) draws from its start until a
  later beat clears it. `frame(t)` builds the camera from the `look` beats as a `shots` list for
  `RZ3D.cameraAt`, draws every started beat, renders, then appends the marks.
- [ ] **Step 4:** `npm test`. Expected: all pass.
- [ ] **Step 5:** Commit "feat: guides: beats and RZGuide (beats3d.js)".

### Task 4: The kit everywhere guides load, and the new checks

**Files:**
- Modify:
  - `docs/redesign/animations/check.mjs`, `build.mjs`, `frame.html`, `preview.template.html`;
  - `scripts/sync-guides.mjs`, `src/js/rz-ui/guide-loader.js`, `snippets/rz-guide-assets.liquid` (generated).
- Create: `docs/redesign/animations/contact.mjs`.

**Interfaces:**
- **One list of kit files.** `KIT = ['scene3d.js', 'models3d.js', 'parts3d.js', 'beats3d.js']`, exported from
  `docs/redesign/animations/kit.mjs` for the Node scripts. `frame.html` and `preview.template.html` list the same
  files.
- **The guide file.** Each guide loads `<id>.guide.js` when it exists, else `<id>.scene.js`.
- **The theme:**
  - `sync-guides.mjs` writes `assets/guide-kit.js` (the KIT files concatenated in order) and drops
    `guide-scene3d.js` and `guide-models3d.js`;
  - the `#rz-guides` JSON gets `"kit"` in place of `"scene3d"`/`"models3d"`;
  - `guide-loader.js` loads `d.kit`, then the guide.
- **`check.mjs` adds:**
  - (a) every bubble, value label and tag inside 480×400 every 100 ms (read from the marks' rect attributes);
  - (b) for kit guides, every `measure` beat's parts equal `BEAT.measure`;
  - (c) every `read`/`amount`/`value` key used exists in `<id>.json` and `<id>.fr.json` `values`, and the JSON
    text equals `fmt(values[key][u], u, 'words')` from the guide's numbers.
- **`contact.mjs <id> [<before-ref>]`** writes `docs/redesign/animations/contact.html` (generated, not
  committed). For each step's middle and end, in both units, it shows the frame at `before-ref` (default `HEAD`,
  read with `git show`) beside the working tree's.

- [ ] **Step 1:** Wire the kit list into all loaders. `node docs/redesign/animations/check.mjs`. Expected: PASS for
  all 19 (none moved yet).
- [ ] **Step 2:** Add checks (a) to (c). Run `check.mjs`. Expected: PASS. A guide failing (a) today is a finding:
  ledger it, don't fix it here unless it is an outside guide.
- [ ] **Step 3:** `node scripts/sync-guides.mjs`, `npm run build`, `npm test`, theme check. Expected: the guide page
  on the local test page (or the gallery) plays an old guide through `guide-kit.js`. Theme check: 34 errors, none
  new.
- [ ] **Step 4:** Commit "feat: guides load one kit file; checks for labels, rhythm and values".

### Task 5: `measure-outside-width` on the kit

**Files:**
- Create: `docs/redesign/animations/measure-outside-width.guide.js`.
- Delete: `measure-outside-width.scene.js`.
- Modify: `measure-outside-width.json`, `.fr.json`.

- [ ] **Step 1:** Rewrite the JSON words per the spec's steps.
  - Values: `trim` 41 ½ in / 105.4 cm; `extra` 2 in / 5 cm; `total` 45 ½ in / 115.4 cm.
  - Step 3's text says the blind goes on the trim: "It goes on the trim, a little wider than it."
  - French proposed.
- [ ] **Step 2:** Declare the guide with `RZGuide`:
  - three steps: measure across the trim; add each side, ghost, total; the blind down-up;
  - the same camera path as the old scene (its `shots`, as named shots);
  - the box from `mountBox('outside','window')`.
- [ ] **Step 3:** `check.mjs measure-outside-width`, then `contact.mjs measure-outside-width`. Look at every
  frame pair: same story and camera, blind on the trim, 2 in additions. Expected: PASS, and the pictures read
  right.
- [ ] **Step 4:** `build.mjs`, `sync-guides.mjs`, `npm test`. Commit "feat: guides: outside width on the kit, on
  the trim".

### Task 6: The outside heights on the kit

**Files:**
- Create: `measure-outside-height.guide.js` and `measure-outside-height-no-sill.guide.js`.
- Delete: their `.scene.js` files.
- Modify: their JSONs (en, fr).

- [ ] **Step 1:** Words per the spec's table. The numbers come from the model, so the tape reads true:
  - with a sill: `height` = top of trim (81.25) to sill top (30) = 51 ¼ in / 130.2 cm; `extra` 2 in / 5 cm;
    `total` 53 ¼ in / 135.2 cm.
  - no sill: `height` = top of trim to its bottom edge (26.75) = 54 ½ in / 138.4 cm; `extra` 2 in / 5 cm;
    `total` 56 ½ in / 143.4 cm.
- [ ] **Step 2:** Declare both guides:
  - measure down from the top of the trim;
  - `addBelow` the extra;
  - ghost and total;
  - the blind down-up: with a sill it rests on the sill; with no sill it comes 2 in under the trim.

  Keep the old camera paths where they still frame the action. The step that drew the pencil line goes.
- [ ] **Step 3:** `check.mjs`, `contact.mjs` for both. Expected: PASS. Every frame pair read: the rail rests on
  the sill, and the tape hooks on the top of the trim.
- [ ] **Step 4:** Build, sync, `npm test`. Commit "feat: guides: outside heights on the kit, from the top of the
  trim".

### Task 7: The patio door outside guides on the kit

**Files:**
- Create: `measure-patio-outside-width.guide.js` and `measure-patio-outside-height.guide.js`.
- Delete: their `.scene.js` files.
- Modify: their JSONs.
- Modify: `parts3d.js`, where `mountBox('outside','patio')` comes from `RZPatio.H`: top level with the casing's
  top, 2 in past the casing each side, down to the floor.

- [ ] **Step 1: Write the failing test** `the patio blind goes on the casing to the floor`. In `mountBox('outside',
  'patio')`, `top` equals the casing's top, `x0`/`x1` sit 2 in past the casing, and `top - ch - full` equals the
  height where today's `measure-patio-outside-height.scene.js` stops the rail above the floor (read it from that
  file before deleting it). Run `npm test`. Expected: fail.
- [ ] **Step 2:** Implement. `npm test` passes.
- [ ] **Step 3:** Words: width `extra` 2 in / 5 cm (total = casing + 4 in); height is 2 steps, measure from the top
  of the casing to the floor, then the blind. Declare both guides.
- [ ] **Step 4:** `check.mjs`, `contact.mjs` for both. Expected: PASS, read right. Build, sync, `npm test`.
  Commit "feat: guides: patio door outside on the kit, on the casing".

### Task 8: Tools and install beats

**Files:**
- Modify: `parts3d.js`, `beats3d.js`, `src/js/rz/guide-kit.test.js`.

**Interfaces:**
- Produces, in `RZParts`. Each tool is placed by `tip` (world point) and `aim` (unit vector, the way it points),
  drawn from the shapes in `RZInstall`/`RZOutsideInstall` (copied out of the install scenes):
  - `pencil(s, { tip, aim, op })`;
  - `drill(s, { tip, aim, op, bitTape })`;
  - `screwdriver(s, { tip, aim, turn, op })`;
  - `screw(s, { at, aim, depth, turn, op })`;
  - `bracket(s, { kind: 'outside', at, op })`: on the trim's face, its top so that `mountBox`'s top holds when the
    blind is clipped;
  - `mark(s, { at, face, op })`, `dot(s, { at, face, op })`, `hole(s, { at, face, op })`.
- Produces, in beats:
  - `mark({ at, face })`;
  - `markHoles({ bracket })`: hold the bracket, two dots, take it away;
  - `drill({ at, aim, depth })`;
  - `screw({ at, aim })`;
  - `bracket({ at })`: screwed on;
  - `clipIn({ box })`: the clip-in moment as in `install-clip-in-outside`, with its "Hooked"/"Click" close-up
    card;
  - lengths in `BEAT`, taken from `install-outside`'s approved timings.
- `RZParts.bracketMarks(box)` returns the bracket x positions: 1 in in from each trim edge, plus the middle when
  the outer two are more than 32 in apart.

- [ ] **Step 1: Write the failing tests:**
  - `tools point any way`: each tool with `aim` `[0,0,-1]` and `[0,1,0]` renders with no NaN.
  - `brackets 1 in in from the trim, a middle one when wide`: `bracketMarks(mountBox('outside','window'))` deep
    equals `[-2.25, 17.5, 37.25]` (each trim edge is −3.25 and 38.25; 1 in in, centred; the outer two are 39.5 in
    apart, more than 32); for a window 20 in wide, two marks only.
- [ ] **Step 2:** `npm test`. Expected: fail.
- [ ] **Step 3:** Implement. `npm test`. Expected: pass.
- [ ] **Step 4:** Commit "feat: guides: tools and install beats in the kit".

### Task 9: The outside install guides on the kit

**Files:**
- Create: `install-outside.guide.js` and `install-clip-in-outside.guide.js`.
- Delete: their `.scene.js` files.
- Modify: their JSONs; `HANDOFF.md` (the outside install tools list: tape, pencil, drill with a ⅛ in (3 mm)
  bit, screwdriver; no anchors).

- [ ] **Step 1:** Words per the spec's steps.
  - `install-outside` has 5 steps. Values: `in` 1 in / 2.5 cm; `gap` 32 in / 80 cm; `span` 39 ½ in / 100.3 cm;
    `half` 19 ¾ in / 50.2 cm; `bit` ⅛ in / 3 mm.
  - `install-clip-in-outside` says "by the trim".
- [ ] **Step 2:** Declare both. The camera follows the tools with `look(…, { during })` as today. The bracket guide
  ends on the brackets with a faint outline of the blind; the clip-in guide ends with the blind moving.
- [ ] **Step 3:** `check.mjs`, `contact.mjs` for both. Expected: PASS. Read the frames: brackets on the trim's face,
  no anchors, the drill into the trim (never through it: Review Focus 2).
- [ ] **Step 4:** Build, sync, `npm test`. Commit "feat: guides: installing outside on the kit, on the trim".

### Task 10: Ready for the owner

**Files:**
- Modify: `HANDOFF.md` (how a guide is built now: the kit, `RZGuide`, beats, the checks; the table's steps and
  lengths for the seven outside guides; the load-order section replaced by "load `guide-kit.js`, then the guide");
  `docs/redesign/build-report.md` ("Plan 9" section: what changed, the calls to confirm, the French to confirm, the
  gallery link to review).

- [ ] **Step 1:** Write both. `check.mjs` (all 19), `build.mjs`, `sync-guides.mjs`, `npm test`, theme check.
  Expected: all pass, theme check 34 errors.
- [ ] **Step 2:** Open the gallery (`http://127.0.0.1:8765/docs/redesign/animations/preview.html`) in the built-in
  browser. Play each of the seven outside guides in both units, at 1440 and 390. Expected: each plays through, with
  nothing clipped.
- [ ] **Step 3:** Commit "docs: guide kit and outside mount: built, and what to confirm".
