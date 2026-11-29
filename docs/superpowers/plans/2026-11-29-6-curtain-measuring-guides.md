# Curtain Measuring Guides Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Three animated measuring guides for a curtain on a track (the width of the track; the drop from a track
above the window; the drop from a track on the ceiling), built in the same 3D guide system as the blind guides,
shown on the How to measure page and linked from the curtain's product page.

**Architecture:** A curtain model joins the shared models (`RZCurtain` in `docs/redesign/animations/models3d.js`):
a slim track with end caps, and a sheer two-panel curtain drawn as vertical pleats that slide open and closed. Three
scene files use it with the existing tape, close-up, summary-line and label helpers. The manifest gains a "Measuring
for a curtain" group, so `scripts/sync-guides.mjs` copies the scenes and words into the theme as it does for the
blind guides. The How to measure page gets a curtain section with three players.

**Tech Stack:** the guide system in `docs/redesign/animations/` (scene3d.js renderer, models3d.js, `*.scene.js` +
`*.json`/`*.fr.json`, `build.mjs` gallery, `check.mjs`), `scripts/sync-guides.mjs`, Liquid, node tests.

**Spec:** the owner's instruction (2026-11-29): "plan the animations for curtain measuring from what you know about
curtains; get the system built; we will adjust it later". The owner hasn't confirmed the curtain's fit facts (can it
be shortened; the widest opening its track covers), so the guides use common practice, below, and every number lives
in the scene's `UNITS` table and the JSON `values`, so changing them later is one place each. The rules in
`docs/redesign/animations/HANDOFF.md` ("Rules the owner set") bind every scene.

## Global Constraints

- **The owner's guide rules:** customers aren't technical, plain words; every step is something they do or decide;
  premium and lifestyle, nothing toy-like; real camera moves, never a cut, cross-fade or cross-section; unhurried; the
  tools and contents go in the UI, not in the animation; every guide works in inches and centimetres.
- **Every measurement has one beat:** the tape goes out, a close-up shows the reading, then the indigo line with its
  value stays where it was taken (as in `measure-outside-width`).
- **The ending:** where the blind guides end with the blind going up and down, every curtain guide ends with the
  curtain on its track closing, then opening part way.
- **The same room and window** as every guide (`RZModels.room`, `windowFrame`); the curtain sits in front of the wall.
- **Assumptions (adjust later):** the track 4 in (10 cm) above the trim, or on the ceiling; the track 8 in (20 cm)
  past the trim each side, so the open curtain stacks clear of the glass; the curtain ½ in (1 cm) off the floor.
- **No dates, no product claims** the store hasn't confirmed (no "fits up to 2 m", no hemming promise).
- Words in both languages; French is proposed. Never commit `.harness/`. Commits end with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. No push.

## Review Focus

1. **Every frame draws:** both units, every 100 ms, no `NaN`, `undefined` or `Infinity`; durations match the JSON
   steps (`check.mjs`).
2. **No cuts:** the camera never jumps (`check.mjs`'s camera rule, or a recorded-eye check if it lacks one).
3. **Sheer, not solid:** the curtain reads as a light sheer in front of the window (the glass shows through), and its
   pleats stay inside the track's ends when open and closed.
4. **Labels never collide** with tags or each other, and stay inside the 480×400 drawing at every step.
5. **The theme picks them up:** after `node scripts/sync-guides.mjs`, `assets/guide-measure-curtain-*.js` exist, the
   `guide_animations` block holds their words in both languages, and the How to measure page plays them.

---

### Task 1: The curtain model

**Files:**
- Modify: `docs/redesign/animations/models3d.js` (new block `RZCurtain`, after `RZOutside`)

**Interfaces:**
- Produces `RZCurtain`:
  - Constants: `ABOVE` (4: in above the trim), `PAST` (8: in past the trim each side), `GAP` (0.5: off the floor),
    `X0`, `X1` (track ends: the trim's outer edges ∓ `PAST`), `TRACK_Y` (top of trim + `ABOVE`), `CEIL_Y` (99.4: a track
    on the ceiling), `ZT` (the track's front, clear of the trim).
  - `track(s, { y, ceiling, op })`: a 1 in rail with end caps and two small brackets (wall) or two ceiling clips.
  - `curtain(s, { y, bottom, open, op })`: two sheer panels hanging from the rail at `y` down to `bottom`;
    `open` 0 = closed (meeting in the middle) … 1 = stacked at the ends (each stack about 15% of half the track);
    vertical pleats (alternating depth, about every 3 in), white at about 55% opacity so the window shows through,
    a slightly denser hem.
  - `ghost(s, { y, bottom, op })`: a see-through outline of the curtain's area (the blind guides' ghost, for a curtain).

- [ ] **Step 1:** Write `RZCurtain` to the interface, in the file's style (layers 5 to 5.3, in front of the wall).
- [ ] **Step 2:** Run `node docs/redesign/animations/check.mjs`. Expected: passes (nothing uses the model yet).
- [ ] **Step 3:** Commit "feat: guides: the curtain model (track, sheer pleated panels)".

### Task 2: The width guide

**Files:**
- Create: `docs/redesign/animations/measure-curtain-width.scene.js`, `measure-curtain-width.json`, `.fr.json`

**Interfaces:**
- Consumes: `RZCurtain`, `RZOutside` (bladeX, caseFront, sum, value, HOOK), `RZ3D` (cameraAt, zoom, fade, seg).
- Words (en): title "A curtain: the width of the track"; steps:
  1. "Measure across the trim" — "A curtain hangs from a track on the wall, above and past the window. Hook the tape on
     one outer edge of the trim and read it at the other. Here it reads {trim}."
  2. "Add {extra} each side" — "Add {extra} on each side, so the open curtain gathers beside the window and leaves all
     the glass clear."
  3. "A track {total} wide" — "Your track is {total}: {trim} plus {extra} twice. The curtain closes across the whole
     window and opens clear of it."
  - values: trim 41 ½ in / 105.4 cm; extra 8 in / 20 cm; total 57 ½ in / 145.4 cm.

- [ ] **Step 1:** Write the scene on the `measure-outside-width` beat: step 1 (about 11 s) the tape across the top of
  the trim, close-up, the trim line stays; step 2 (about 8 s) the camera eases back, 8 in added at each end, the
  curtain's ghost and the track's outline show what it will cover; step 3 (about 10 s) the track appears, the curtain
  closes across the window, then opens part way.
- [ ] **Step 2:** `node docs/redesign/animations/check.mjs`. Expected: passes, durations match the 3 steps.
- [ ] **Step 3:** Commit "feat: guides: measuring a curtain's track width".

### Task 3: The two drop guides

**Files:**
- Create: `measure-curtain-drop.scene.js` / `.json` / `.fr.json` (track above the window),
  `measure-curtain-drop-ceiling.scene.js` / `.json` / `.fr.json` (track on the ceiling)

**Interfaces:**
- Words (en), `measure-curtain-drop`: title "A curtain: the drop to the floor"; steps:
  1. "Mark the track {above} above the trim" — "The track goes on the wall {above} above the window's trim. Make a
     small pencil mark there."
  2. "Measure down to the floor" — "Hook the tape on the mark and run it straight down to the floor. Here it reads
     {drop}."
  3. "Take off {gap}" — "Take off {gap} so the curtain clears the floor: {length}. It hangs straight, then opens part
     way."
  - values: above 4 in / 10 cm; drop 85 ¼ in / 216.5 cm; gap ½ in / 1 cm; length 84 ¾ in / 215.5 cm.
- `measure-curtain-drop-ceiling`: title "A curtain on the ceiling: the drop"; steps "Measure from the ceiling to the
  floor" (reads {drop}: 100 in / 254 cm), "Take off {gap}" ({length}: 99 ½ in / 252.7 cm), "The curtain hangs from the
  ceiling" (the track on the ceiling, the curtain closes then opens part way).

- [ ] **Step 1:** Write both scenes on the `measure-outside-height` beat (the tape down, the close-up, the line with its
  value), each ending with the curtain closing, then opening part way.
- [ ] **Step 2:** `node docs/redesign/animations/check.mjs`. Expected: passes.
- [ ] **Step 3:** Commit "feat: guides: measuring a curtain's drop, from the wall or the ceiling".

### Task 4: Into the gallery and the theme

**Files:**
- Modify: `docs/redesign/animations/manifest.json` (group "Measuring for a curtain": width, drop, drop-ceiling),
  `HANDOFF.md` (the table), `src/js/rz/guides.js` (+ test: `curtainGuides()` returns the three ids in order)
- Generated: `preview.html` (`build.mjs`), `assets/guide-measure-curtain-*.js`, the `guide_animations` locale block,
  `snippets/rz-guide-assets.liquid` (`node scripts/sync-guides.mjs`)

- [ ] **Step 1:** Write the failing test `curtainGuides lists the three curtain guides in order`; run `npm test`.
  Expected: fails (no export).
- [ ] **Step 2:** Add `curtainGuides()`; run `npm test`. Expected: all pass.
- [ ] **Step 3:** Manifest group; `node docs/redesign/animations/build.mjs`; `node scripts/sync-guides.mjs`. Expected:
  checks pass, three new assets, both locales gain the three guides.
- [ ] **Step 4:** Commit "feat: the curtain guides in the gallery and the theme".

### Task 5: On the How to measure page and the curtain's page

**Files:**
- Modify: `sections/rz-how-to-measure.liquid` (a section "Measuring for a curtain", id `curtain`, after the blinds'
  guide: the three guides as step lists and players, with a one-line intro and the tools line), `src/js/rz-ui/measure-page.js`
  (mount the three players, `start: 'in-view'`, units from the store), `templates/product.liquid` (on curtain products,
  `product-type:curtains`, a "How to measure for a curtain →" link to the page's `#curtain`, under the price),
  both locales (block `curtain_measure`: `title`, `intro`, `link`)

- [ ] **Step 1:** Build the section and the link; rebuild Tailwind; `npm run build`; theme check. Expected: 0 new errors.
- [ ] **Step 2:** Commit "feat: the curtain guides on the How to measure page, linked from the curtain".

### Task 6: Look at them, and the check

- [ ] **Step 1:** Render frames of each guide (the gallery at `http://127.0.0.1:8765/docs/redesign/animations/preview.html`,
  or `frame.html?id=<id>&t=<ms>&u=cm`) at each step's middle and end, in both units, and look: Review Focus 3 and 4.
  Fix what doesn't read, re-run `check.mjs`.
- [ ] **Step 2:** `npm test`, `check.mjs`, theme check. Expected: all pass.
- [ ] **Step 3:** Note the assumptions as owner items in `docs/redesign/build-report.md`; commit
  "docs: curtain guides: what was built, what to confirm".
