# The guide kit, and the outside mount on the trim

Design, 2026-12-02. From the owner's words in conversation: the outside mount goes on the frame, not above it ("when
adjusting the blinds, it keeps rubbing against the frame"); it is 2 inches extra each side, not 2 ½; extra length
under the sill or the trim "so the blind can sit comfortably when rolled down"; and the measuring and installing
animations rebuilt from consistent base components, "almost like a mini framework", for "maximum consistency,
easiness of implementation".

## Why

**The outside mount is wrong.** Every outside guide, the size rule and the copy put the blind on the wall above
the trim. Hung there, the fabric rubs on the trim as it goes up and down. The owner mounts it on the trim itself,
with 2 in each side, not 2 ½.

**The guides are hard to change consistently.** There are 19 guides (`docs/redesign/animations/`). Each scene file
writes its own timings in milliseconds. The measurement beat the owner signed off is the same story every time:
the tape goes out, a close-up shows the reading, a line with its value stays. But each file times it by hand, so
the rhythm drifts. There are three separate tape measures:
- inside scenes draw their own, inline;
- `RZOutside` runs only along an axis;
- `RZPatio` runs any direction and has its own close-up and labels.

Helper blocks are copied between scene files, with a load-order trap (HANDOFF.md, "Load order"). Fixing the bubble
or the tape means editing many files, and a new guide starts by copying an old one.

## Goals

1. **One kit.** Every guide is built from one set of base components. A fix to a component reaches every guide.
2. **Beats.** Every recurring moment is a beat with its timing defined once ("measure this", "add this much each
   side", "the blind rolls down and back up", "mark this spot", "drill here"). A guide is a list of steps, each a
   list of beats. Its durations come from the beats, never hand-written milliseconds.
3. **Ported.** All 19 guides move onto the kit. Each guide not touched by the outside-mount correction keeps its
   story: same steps, same camera path in spirit, same words. The measurement rhythm becomes identical everywhere.
   The seven outside guides take the new steps below.
4. **Outside mount on the trim.** The rules, copy, order lines and the outside guides follow the corrected facts
   below.
5. **The theme still plays them.**
   - The `RZScenes[id]` contract is unchanged: `{ viewBox, durations, units, title, frame(t, copy, units) }`.
   - The player is unchanged, and `scripts/sync-guides.mjs` still syncs.
   - The theme loads one kit file instead of `scene3d` + `models3d`.

## Non-goals

- No new guides. No change to the player, the How to measure page layout or the drawer layout.
- No change to the look: the same renderer, shading, palette, fonts, viewBox (480×400) and pace.
- Inside-mount, patio-inside and curtain facts don't change, and neither do their words.

## Anti-goals (the owner's rules, HANDOFF.md "Rules the owner set")

- Never a cut, cross-fade or cross-section. Real camera moves only.
- Never faster. A beat's length is the slowest the owner already approved, not an average.
- Nothing toy-like or techy. Tools and box contents stay in the UI, not in the animation.
- Every guide works in inches and centimetres. Every measuring guide ends with the blind going up and down.

## The corrected outside mount (window and patio door)

| | Was | Now |
|---|---|---|
| Where | On the wall, brackets topped on a pencil line 2 ½ in above the trim | **On the face of the trim**, bracket tops level with the top of the trim. No pencil line. |
| Width | Trim's outer edges + 2 ½ in (6 cm) each side | Trim's outer edges + **2 in (5 cm) each side** |
| Height, sill | Line → top of sill | **Top of the trim → top of the sill, + 2 in (5 cm)**, so the blind rests on the sill when it's all the way down |
| Height, no sill | Line → bottom of trim, + 2 ½ in | **Top of the trim → bottom of the trim, + 2 in (5 cm)** |
| Height, patio door | Line → floor | **Top of the casing → floor** (nothing added: it stops at the floor) |
| Brackets | On the wall, ¾ in past the trim's outer edges; wall anchors, 3/16 in bit | **On the trim, 1 in (2.5 cm) in from each outer edge**, plus a middle one when the two marks are more than 32 in (80 cm) apart. Screws straight into the wood through a **⅛ in (3 mm) pilot hole, no anchors.** |

The owner confirmed the trim, the 2 in, and extra length under both the sill and the trim. These are calls to
confirm, each one number in the kit:
- the extra under the sill being 2 in;
- the brackets 1 in in from the trim's edges;
- pilot holes and no anchors.

**What the picture shows** (my call, from "so the blind can sit comfortably when rolled down"):
- The blind's top (its cassette) sits level with the top of the trim. The brackets sit wherever that requires, on
  the trim's face.
- The blind hangs in front of the trim but behind the sill's nose. So all the way down, its bottom rail rests on
  the sill, and the extra 2 in is simply what lets it rest there rather than stop short.
- To get there, the kit makes the outside blind and bracket shallow enough. The sill doesn't change, because
  every inside guide shares it.
- With no sill, the blind comes 2 in below the trim.

**The outside guides' steps** (my call, English drafted by the builder in the guides' current voice, French
proposed; the owner reviews them in the gallery):

| Guide | Steps |
|---|---|
| `measure-outside-width` | 1 Measure across the trim · 2 Add {extra} each side · 3 A blind {total} wide, on the trim |
| `measure-outside-height` | 1 Measure from the top of the trim to the sill · 2 Add {extra} so it rests on the sill · 3 A blind {total} high (it rests on the sill, rolls up and down) |
| `measure-outside-height-no-sill` | 1 Measure from the top of the trim to its bottom edge · 2 Add {extra} so it covers the trim · 3 A blind {total} high |
| `measure-patio-outside-width` | as the window width, on the casing |
| `measure-patio-outside-height` | 1 Measure from the top of the casing to the floor · 2 A blind that tall, down to the floor |
| `install-outside` | 1 Mark a bracket 1 in in from each end of the trim · 2 A middle mark when they're more than 32 in apart · 3 Hold each bracket, mark its screw holes · 4 Drill a ⅛ in pilot hole at each mark · 5 Screw the brackets on |
| `install-clip-in-outside` | as today, with the brackets on the trim ("by the trim", not "by the wall") |

The pencil line and the wall anchors go. "Go past the sill" goes too: on the trim, the blind rests on the sill.

**Rules** (`src/js/rz/rules.js`):
- `OVERLAP = { in: 2, cm: 5 }`. Outside width: `readings[0] + 2 * OVERLAP`, reason `overlap`.
- Outside height with a sill: `readings[0] + OVERLAP`, new reason `on-sill`.
- With no sill: `readings[0] + OVERLAP`, reason `past-trim`.
- Patio: `readings[0]`, reason `to-floor`.
- Tests change with them. Nothing is deployed, so no saved window or cart line needs migrating.

**Words** (English; French follows the same sense, proposed). Drawer (`scripts/strings/measure.json`):

| Key | New text |
|---|---|
| `mount.outside_desc` | "On the trim around it, a little wider" |
| `height.to_sill` | "From the top of the trim to the sill" |
| `height.to_trim_bottom` | "From the top of the trim to its bottom edge" |
| `height.to_floor` | "From the top of the trim to the floor" |
| new `height.result_on_sill` | "We'll make it {h} high: {x} more, so it rests on the sill." |

The outside instructions on the How to measure page (`scripts/strings/measure-page.json` and the locales) follow
the table. Any "pencil line above the trim" goes. The order-line reasons get `on_sill`: "{x} more, to rest on the
sill" / "{x} de plus, pour reposer sur le rebord". The outside install guide's UI tools list (HANDOFF.md and
wherever the theme shows it) becomes: tape, pencil, drill with a ⅛ in (3 mm) bit, screwdriver.

## Approaches (decided)

1. **A kit of components and beats (chosen by the owner).** Base components (settings, the blind, tools, marks)
   take plain parameters. Beats are built only from those components, and timing is defined once. Guides are
   short lists of beats. All 19 are ported.
2. **Shared parts only.** One tape, bubble and label, but each guide keeps hand timing. Rejected: the rhythm still
   drifts, and timing fixes stay per file.
3. **Guides as data read by a player.** Rejected: a full rewrite, and the special moments (clipping in, drilling)
   are awkward to express as data.

## The kit

Three layers, each built only from the one below.

### 1. The engine: `scene3d.js`, kept

Camera, `Scene` (face, box, prism, line, render), ease and `seg`/`fade`, label, tag, the zoom close-up, `dirOf`,
`DEFS`. Kept as it is, except that the close-up drawing moves into the bubble component (below).

### 2. Components: `parts3d.js`, replaces `models3d.js` and every copied helper block

Every component is a function `(scene, params)` or, for 2D marks, `(camera, params) → svg`. It is stateless and
the same everywhere. Positions are in world inches. Params are plain objects with defaults; opacity is always
`op`.

- **Settings.**
  - `room(s, { kind: 'window' | 'patio' })`.
  - `windowFrame(s, { sill: true | false })`.
  - `patioDoor(s)`.
  - Their key dimensions are exported once as `WINDOW` and `PATIO`, replacing `WIN`, `RZPatio.H` and the rest.
- **What gets made.**
  - `blind(s, { mount: 'inside' | 'outside', box, drop, op })`. `box` is `{ x0, x1, top, z }`, worked out by
    `mountBox(mount, setting)`, which is the one place the outside geometry lives: on the trim's face, 2 in past
    its edges, top level with its top.
  - `blindGhost(s, { mount, box, op })`.
  - `curtain(s, …)`, `track(s, …)`, `curtainGhost(s, …)`.
- **The tape.** `tape(s, { hook, dir, face, length, op, units })`, one tape for every direction:
  - `hook` is the hooked end;
  - `dir` is the unit vector it runs along;
  - `face` is the normal of the surface it lies on.
  - It draws the hook folded over the edge, the blade with its ticks in the given units, and the case at
    `hook + dir*length`.

  It replaces the inside inline tapes, `RZOutside.bladeX`/`bladeY`/`caseFront` and `RZPatio.blade`/`hook`/`tapeCase`.
- **Tools.** One look per tool, each placed by `tip` (a world point) and `aim` (a direction):
  - `pencil(s, { tip, aim, op })`;
  - `drill(s, { tip, aim, op })`;
  - `screwdriver(s, { tip, aim, turn, op })`;
  - `screw(s, { at, aim, depth, op })`;
  - `anchor(s, …)` (inside drywall only);
  - `bracket(s, { kind: 'inside' | 'outside', at, op })`.
- **Marks on surfaces.** `mark(s, { at, face, op })` (a pencil tick), `dot`, `hole`, `line3d` (the summary line
  with end ticks; today's `sum`).
- **Marks over the drawing (2D).**
  - `bubble(cam, { at, toward, reading, unit, op })`: the close-up. Its tape is drawn **oriented the way the
    real tape runs on screen** (`toward`: the screen direction from the hook to the case) and shows the
    measurement (`reading`, in `unit`) at its centre. The bubble places itself clear of the point and inside
    the 480×400 drawing.
  - `value(cam, { at, text, dark, off, op })`: the value label.
  - `tag(cam, { at, text, op })`: the indigo tags ("Narrowest").

### 3. Beats: `beats3d.js`

A guide is declared, not timed:

```js
RZGuide('measure-outside-width', { setting: 'window', mount: 'outside', title: '…' })
  .step((b) => b.look(SHOTS.trimTop).measure({ from: TRIM.right, to: TRIM.left, along: 'x', read: 'trim' }))
  .step((b) => b.look(SHOTS.wide).addEachSide({ line: 'trim', amount: 'extra' }).ghost().total({ value: 'total' }))
  .step((b) => b.look(SHOTS.threeQuarter).blind({ roll: 'down-up' }));
```

- **Beats and their fixed lengths.** Each beat is one function in `beats3d.js` and has its length in one table,
  `BEAT`. The lengths are the approved ones, read from today's outside and inside scenes. The full set:
  - `look(shot)`: a camera move, eased; its length comes from the distance, with a floor and a ceiling.
  - `measure({ from, to, along | dir, face, read })`: the tape goes out, the bubble holds the reading, the line
    with its value stays. This is today's beat, one length everywhere.
  - `addEachSide`, `addBelow`, `total`, `ghost`.
  - `mark({ at })`, `markHoles`, `drill({ at })`, `anchor({ at })`, `screw({ at })`.
  - `bracket({ at })`, `clipIn`.
  - `blind({ roll })`, `curtain({ close })`, `hold(ms)` (a deliberate pause, the only hand-set time).
- **Beats in sequence, or together** (my call). By default, a step's beats run one after another. The approved
  scenes also move the camera with an action: the tape travels down with the camera, the camera follows the drill
  from hole to hole, the blind fades in while the camera turns. So the kit has two ways to run beats at once:
  - `b.together(beatA, beatB, …)` runs beats at once, and counts as the longest of them;
  - `look(shot, { during: beat })` moves the camera over the length of the beat it accompanies.

  A step's duration is its sequence summed, with each `together` counting once. The rhythm check applies to a
  `measure` beat's own parts, whether it runs alone or with a camera move.
- **What a beat does.** A beat only adds components with their timing. Its effect persists, so the line stays and
  marks stay, until a later beat clears it (`total` clears the parts it sums).
- **Values come from the words.** `read: 'trim'` names a key in the guide's JSON `values`. The kit takes the
  number for the drawing from that one source (so the scene's `UNITS` tables go away), and the check makes sure
  every value used exists in both units.
- **Registration.** `RZGuide(…)` registers `RZScenes[id]` with `durations` (each step's beats summed),
  `frame(t, copy, units)` (each beat drawn at `t`, in layer order) and the same `viewBox`, `units` and `title`.

### Files and loading

- `docs/redesign/animations/`: `scene3d.js`, `parts3d.js`, `beats3d.js`, and one `<id>.guide.js` per guide
  (renamed from `.scene.js`, since it's now a declaration). The JSONs don't change.
- `scripts/sync-guides.mjs` writes `assets/guide-kit.js` (the three kit files, in order) and `assets/guide-<id>.js`.
- `src/js/rz-ui/guide-loader.js` loads the kit, then the guide. The load-order trap is gone.
- `build.mjs`, `check.mjs`, `frame.html` and the gallery load the kit the same way.

## Checks

`check.mjs` keeps today's checks:
- every frame every 100 ms in both units, with no NaN, undefined or Infinity;
- durations equal the steps;
- no camera cut.

It adds:
- **Rhythm:** every `measure` beat in every guide has the same length, and so do its parts.
- **Inside the drawing:** every bubble, value and tag sits inside 480×400 at every 100 ms. No tag touches a
  value.
- **Values:** every `read`/`value` key exists in the JSON with `in` and `cm`.

**Porting proof.** A small script, `contact.mjs`, renders each guide's frame at the middle and end of every step,
before and after, side by side in one HTML page (`docs/redesign/animations/contact.html`, generated). It is used to
compare each port by eye, and to show the owner.

## Order of the work

1. **The kit and its checks**, with `measure-outside-width` as the first guide on it (it changes anyway).
2. **The outside mount:** the rules, words and order lines, then the five outside measuring guides and the two
   outside install guides on the kit, on the trim. The owner looks at these in the gallery before the rest moves.
3. **The rest, in batches:**
   - the four inside window guides and the two inside install guides;
   - the three patio-inside guides;
   - the three curtain guides.
4. **The theme:** sync, the loader, delete `models3d.js` and the copied helper blocks, update HANDOFF.md's build
   section and the guide table's lengths.

## Left to the builder

- The exact `BEAT` lengths, read from the approved scenes (the slower where they differ).
- The camera shots per guide: keep each guide's path, expressed as named shots.
- How `look` sizes a move from its distance (floor and ceiling).
- How layers are ordered between beats.
- The French for the changed words, proposed and marked to confirm.
