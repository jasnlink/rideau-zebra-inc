# Measuring and installing animations: handoff

For the agent putting these guides into the theme. Everything here is in `docs/redesign/animations/` and none
of it is in the theme yet. Don't redraw or retime the animations to fit a layout: the owner has signed off how
they look and move. If a guide itself needs changing, change its scene file, rebuild the gallery and run the
checks below.

## See them

Serve the repo and open the gallery, which plays all 19 guides with step buttons, captions and the inch/cm switch:

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Then open `http://localhost:8765/docs/redesign/animations/preview.html`. For one frame large:
`frame.html?id=<id>&t=<ms>&u=cm`.

`preview.html` is generated, so never edit it by hand. After changing a scene or its JSON, run
`node docs/redesign/animations/build.mjs`.

## The guides

Every guide runs once when it scrolls into view, then stops on its last frame (the blind in place). Each step is
something the customer does or decides, and every measurement follows one beat: the tape goes out, a close-up of
the tape shows the reading, then a line with the value stays where it was taken.

| Group | Id | Steps | Length |
|---|---|---|---|
| Window, inside mount | `measure-inside-depth` | 3 | 33.3 s |
| | `measure-inside-width` | 4 | 36.4 s |
| | `measure-inside-height` | 5 | 50.4 s |
| | `measure-inside-height-no-sill` | 5 | 50.4 s |
| Window, outside mount | `measure-outside-width` | 3 | 27.5 s |
| | `measure-outside-height` | 3 | 26.0 s |
| | `measure-outside-height-no-sill` | 3 | 26.0 s |
| Patio door, inside mount | `measure-patio-inside-depth` | 3 | 34.4 s |
| | `measure-patio-inside-width` | 4 | 42.1 s |
| | `measure-patio-inside-height` | 4 | 42.0 s |
| Patio door, outside mount | `measure-patio-outside-width` | 3 | 28.9 s |
| | `measure-patio-outside-height` | 2 | 23.0 s |
| A curtain on a track | `measure-curtain-width` | 3 | 29.6 s |
| | `measure-curtain-drop` | 3 | 37.0 s |
| | `measure-curtain-drop-ceiling` | 3 | 35.0 s |
| Installing, inside mount | `install-brackets` | 6 | 109.0 s |
| | `install-clip-in` | 3 | 27.5 s |
| Installing, outside mount | `install-outside` | 5 | 88.5 s |
| | `install-clip-in-outside` | 3 | 28.2 s |

- **Outside mount, on the trim (2026-12-02, the owner's rule):** the blind goes on the face of the trim, its top
  level with the top of the trim, 2 in (5 cm) past the trim each side, and 2 in (5 cm) longer than the top of the
  trim to the sill (it rests on the sill) or to the trim's bottom edge with no sill. A patio door: the top of the
  casing to the floor, nothing added. Brackets 1 in (2.5 cm) in from each outer edge of the trim, a middle one when
  those are more than 32 in (80 cm) apart, screwed into the trim through ⅛ in (3 mm) pilot holes. These seven
  guides are built on the kit (below); the other twelve still use their scene files until plan 10.
- **Depth, inside mount (2026-12-02):** both depth guides (window and patio door) are on the kit. Their second step
  is the depth card (`compare` beat, `RZParts.depthCard`): the line just measured moves into the card, then a row
  for standard blinds (2 ¾ in) and one for premium zebra (3 ½ in), one at a time, each saying whether it fits.
  Which blinds are which is in the step's words. The patio door is measured at the top only; no handle.
- **Curtains (2026-11-29, common practice, to be confirmed by the owner):** the track 4 in (10 cm) above the trim
  or on the ceiling, 8 in (20 cm) past the trim each side, the curtain ½ in (1 cm) off the floor. They end with the
  curtain closing, then opening part way (`RZCurtain` in `models3d.js`).
- **No sill:** `-no-sill` is for a window without a sill (no bottom extrusion). Offer it next to the sill
  version; the customer picks the one that looks like their window.
- **Sets per mount:** windows and patio doors each have their own set per mount, one guide per measurement.
  Keep them as separate guides; don't merge steps across guides.
- **Placement:** `manifest.json` gives the order and groups the gallery uses. Treat it as a suggestion and
  place them where the UI needs them. The measuring guide drawer (`guides.measuring`, today the
  `article-measure-*.svg` drawings) is the obvious home for the measuring ones.

## What goes in the UI, not the animation

The owner wants the tools and the box contents beside the guide in the page UI, not inside the animation.
These are the lists the guides assume:

- **Every measuring guide:**
  - a steel tape measure (a cloth one stretches)
  - a pencil
  - paper to write each number down
- **`install-brackets`:**
  - Tools:
    - tape measure
    - pencil
    - drill with a ⅛ in (3 mm) bit; a 3/16 in (5 mm) bit if the top of the frame is drywall
    - a little painter's tape
    - screwdriver
  - In the box: 3 brackets, 6 screws and 6 wall anchors. A narrower blind comes with 2 brackets, 4 screws and 4
    anchors.
- **`install-outside`:**
  - Tools: a tape, a pencil, a drill with a ⅛ in (3 mm) bit, a screwdriver. The brackets go on the trim and the screws
    go straight into its wood through the pilot holes: no wall anchors.
  - In the box: the same as `install-brackets` (its wall anchors are for an inside mount into drywall; on the trim
    they stay in the box).
- **Both clip-in guides:** no tools, only the blind.

The box counts are this example window's. Check them against what the store actually ships before they go live.

## How a guide is built

Each guide is two files:

- **`<id>.json`** (and `<id>.fr.json`): the words.
  - `title`
  - `steps: [{ label, text }]`, one per step, in order
  - `values: { key: { in, cm } }`: a `{key}` in a step's text is a measurement written in both units
  - `copy: { key: word }`: the few words drawn inside the picture ("Narrowest", "Hooked", "Click"…)
- **`<id>.guide.js`:** the guide, declared on the kit as steps of beats:

  ```js
  RZGuide('measure-outside-width', { title, setting: 'window', mount: 'outside', values: { trim: { in: 41.5, cm: 105.4 }, … } })
    .step((b) => b.hold(300).look(SHOT.trimTop).measure({ name: 'trim', from: HOOK, to: READ, read: 'trim' }))
    .step((b) => b.look(SHOT.back).addEachSide({ line: 'trim', amount: 'extra' }).ghost().total({ …, clears: ['trim'] }))
    .step((b) => b.look(SHOT.threeQuarter).blind({ roll: 'down-up' }))
    .register();
  ```

  `register()` sets `window.RZScenes[id] = { viewBox, durations, units, title, frame, beats, values }`, the
  player's contract. `durations` are the steps' beats summed; `frame(t, copy, units)` has no state, so any moment
  can be drawn in any order. `values` are the guide's numbers in both units: the picture writes its own number in
  the unit shown, and `check.mjs` makes the JSON's words equal them.

  Guides not yet moved (twelve, until plan 10) are still `<id>.scene.js`, timed by hand.

### The kit

Four files, loaded in this order everywhere (`kit.mjs` holds the list; the theme gets them joined as
`assets/guide-kit.js`, then loads the guide):

- **`scene3d.js`:** the camera, the renderer, labels, tags, the tape close-up.
- **`models3d.js`:** the room, the window, the patio door, the blind's look, the install models. Plan 10 folds it
  into the parts.
- **`parts3d.js` (`RZParts`):** components with plain parameters, each the same everywhere.
  - `mountBox(mount, setting)`: the one place the outside mount is decided (`OUT`: 2 in past, 2 in extra, brackets
    1 in in, a middle one past 32 in).
  - `blind`, `blindGhost`, `tape` (any direction; `bendOut` over a sill), `line3d`.
  - Over the drawing: `value`, `tag` (both fade before an edge rather than being cut), `bubble` (the close-up,
    lying the way the tape lies, kept inside the drawing).
  - Tools placed by `tip` and `aim`: `pencil`, `drill`, `screwdriver`, `screw`; `mark`, `dot`, `hole`; the outside
    `bracket`, `bracketMarks`, `bracketHoles`. `fmt(v, unit, style, lang)` writes every number.
- **`beats3d.js` (`RZGuide`):** the beats, each with its length fixed once in `BEAT` (the slowest the owner
  approved). A guide never writes milliseconds except in `hold(ms)`.
  - `look(shot)` (its length from the distance, 1.5 to 3.5 s; `{ during }` moves over another beat);
    `together(…)`; `hold(ms)`.
  - `measure` (the tape out, the close-up holds the reading, the line and its value stay), `addEachSide`,
    `addBelow`, `half`, `total` (clears the lines it sums), `clear`, `ghost`, `blind({ roll })`.
  - Installing: `mark`, `markHoles` (the first slowly), `drill`, `screw` (with `follow`: the camera goes with the
    tool), `bracket`, `bracketsUp`, `lift`, `clipIn` (the "Hooked"/"Click" close-up).

**Drawing order is the kit's job.** The renderer draws by layer (then far to near), and the room's surfaces have fixed
layers: the opening's insides 1–2, the wall 3, the trim or casing's face 4, what hangs in front of it 5. Moving parts
(tapes, measured lines, tools) are marked `zone`, and before each frame `RZParts.zone` cuts them where they cross the
wall and the trim's face and puts each piece on its band's layer (2.5, 3.5, 5.5). A guide never sets a layer.

Every drawing is a `viewBox="0 0 480 400"` SVG. Put `RZ3D.DEFS` (a hidden `<svg>` with the shadow and blur
filters) on the page once; the drawings refer to its ids.

## Watermarks

Every guide's frames, on the kit or not, go through `RZParts.brand` (it wraps `RZScenes`):
- **Visible:** the Rideau Zebra mark (the logo's square of zebra bands) on both round sides of the tape's case, and a
  the store's logo (from `snippets/logo-main.liquid`), about 16 px tall and quiet, in the top right corner.
- **Invisible:** an ID (0x2026) in the tenths of the first 64 path coordinates, each moved 0.1 px at most: it survives a
  copied drawing or a saved SVG, and `node docs/redesign/animations/watermark.mjs <file>` reads it back.
  "rideauzebra.ca" at 0.6% opacity across the frame, about one shade on the wall: it survives a screenshot (pull the
  levels hard around the wall's tone and it shows). A copyright note in each drawing's `<metadata>`, and on every guide file.
- **In the code:** the code word `rz-guide-kit-4c1e7a`, findable with code search; the tape's 7th mark, 0.013 in longer
  than its neighbours, on purpose.
- **The theme's guard** (`guard.js`, joined to the end of `assets/guide-kit.js` by `sync-guides.mjs`, never in the
  gallery): on any site other than rideauzebra.ca, www.rideauzebra.ca, rideau-zebra.myshopify.com, a
  `*.shopifypreview.com` preview or a local copy, every frame is covered with "rideauzebra.ca", and once per visit
  one event, `guide_elsewhere`, goes to the store's GA4 property (G-KGG6TWJPM9) with the page's origin and path (never
  its query). In GA4, filter that event by hostname to see where the guides run. No cookie; a random client id.
- `check.mjs` checks the hidden ID in every guide's frames.

## Putting them in the theme

1. **Scripts.**
   - All the code together is about 360 KB unminified, and much less gzipped.
   - Don't load it on every page. Load `guide-kit.js`, then only the guides a page shows, when the guide drawer
     opens or the guide nears the viewport (`src/js/rz-ui/guide-loader.js`).
   - Put them in `assets/` as plain scripts; there are no dependencies and no build step.
2. **The player.**
   - Port the player script from `preview.template.html`; it's about 110 lines and already does what the
     owner approved.
   - **Steps:** a button per step plays that step; Pause and Resume; "Replay all steps".
   - **Captions:** the caption follows the step (`aria-live="polite"`), with a "Step n of N" count.
   - **When it plays:** once, when half the drawing is in view (IntersectionObserver), resting on the last
     frame before that.
   - **Reduced motion:** steps become still pictures, the toggle steps through them, and there's no replay.
   - **Drawing:** it calls `scene.frame(t, copy, units)` on each animation frame and sets the drawing's
     `innerHTML`.
   - In a drawer, start playback when the drawer opens rather than on intersection, and stop it when it closes.
3. **Words into the locale files.**
   - Move each JSON's title, step labels and texts, values and copy into `locales/en.default.json` and add
     French to `locales/fr.json`. The store is bilingual, and none of these words are translated yet.
   - Render step labels and captions in Liquid, so they read without script and get indexed.
   - Write each `{key}` value as `<span class="u-in">…</span><span class="u-cm">…</span>`, as `build.mjs` does,
     and show one of the pair with `html[data-units]`.
   - Pass the `copy` words to `frame()` from the locale, as an object, through a JSON script tag (see
     `build.mjs`).
4. **Inches or centimetres.**
   - Use one switch for the whole page, remembered in `localStorage` (`rz-units`) and shown on
     `html[data-units]`.
   - On change, redraw every guide at its current moment. The captions already carry both units.
5. **No-script and first paint.**
   - `build.mjs` writes each guide's last frame into the HTML, as the picture shown before the script runs.
   - In the theme, either save those last frames as static SVGs in `assets/` (a small Node script that calls
     `frame(total, copy, 'in')`), or draw the last frame as soon as the scripts load.
   - Don't show an empty box.
6. **Size.**
   - The drawing scales with its container; 480×400 is its shape, not its size.
   - Below about 340 px wide the value labels get hard to read, so on phones give it the full width inside
     the 16 px gutter.
   - Leave the drawing clean: no badges, buttons or text over it.

## Rules the owner set (keep them)

- **Customers:** these are for customers who aren't technical, in plain words. Every step is something
  they do or decide.
- **The look:** premium and lifestyle, nothing toy-like or techy.
- **Camera:** real camera moves, never a cut or a cross-fade, and no cross-sections.
- **Pace:** unhurried. Don't speed it up or skip steps.
- **Ending:** every measuring guide ends with the blind in place going up and down. The bracket guides end on
  the brackets with a faint outline of the blind, and the clip-in guides end with the blind moving.
- **Units:** every guide works in inches and centimetres.
- **Tools and box contents:** in the UI, not in the animation (see above).

## Clean-up before porting

- **The rest on the kit (plan 10):** move the twelve remaining guides from `<id>.scene.js` to `<id>.guide.js`,
  then fold `models3d.js` (and its `RZInstall`, `RZOutsideInstall`, `RZOutside`, `RZPatio` blocks) into
  `parts3d.js`. The load-order trap is already gone: the kit loads as one file before any guide.
- **Old drawings:** delete the seven old flat drawings, `*.svg` next to the scenes. They're from before the 3D
  versions and nothing uses them. `build.mjs` falls back to an `.svg` only when a guide has no `.scene.js`.
- **The gallery:** `preview.template.html`, `preview.html`, `frame.html` and `build.mjs` are for checking the
  guides, not for the theme.

## Checks to run after any change to a guide

- `node docs/redesign/animations/check.mjs [ids…]`: every guide, every 100 ms, in both units (the picture checks
  every 200 ms, on the kit's guides):
  - no `NaN`, `undefined` or `Infinity`; `durations` match the JSON steps; no camera cut (a frame-to-frame jump
    more than three times its neighbours');
  - every close-up, value and tag that shows sits wholly inside the drawing, and no tag sits on a value (a kit
    guide fails; an old scene guide is noted, for plan 10);
  - kit guides: every `measure` beat has `BEAT.measure`'s parts, and the JSON values (en and fr) are the guide's
    numbers, formatted;
  - kit guides, the picture: every tape piece and measured line drawn over each surface it reaches in front of, and
    under the trim's face when behind it; no drill, pencil or screwdriver on screen outside its own moments; no screw
    inside the wood; no close-up sitting on the tape it reads.
- `npm test` also checks that every guide in the manifest is committed (a new `.guide.js` left untracked fails it).
- `node docs/redesign/animations/build.mjs`, then `node scripts/sync-guides.mjs` (the theme's assets, locales and
  snippet), then `npm test`.
- `node docs/redesign/animations/contact.mjs <id> [<ref>]`: before (`git show <ref>`, default HEAD) and after,
  each step's middle and end in both units, side by side in `contact.html` (not committed). Look at it.
- **Look at it:** `frame.html?id=…&t=…&u=cm` draws one moment large; headless Chrome needs a scratch
  `--user-data-dir`, never your real profile.

## Still open with the owner

These calls were made without the owner and haven't been confirmed:

- **Outside mount (plan 9):** 2 in added under the sill (or under the trim with no sill); brackets 1 in in from
  each end of the trim, a middle one past 32 in; screws into the trim through ⅛ in pilot holes, no anchors. The
  brackets' tops are level with the top of the trim, so the clipped-in cassette sits about ¾ in under it.
- **Patio door:** a sliding door about 70 × 77 in, so an outside mount to the floor (80 ½ in) stays under the tallest blind, 84 in. For an inside mount only the depth at the top is checked (the owner dropped the handle, 2026-12-02). The inside height uses the shortest reading so the blind clears the floor. The outside height goes to the floor with nothing added; the owner asked for that.
- **Box counts and bit sizes:** as listed above.

Live playback has only been checked frame by frame, not watched end to end on a phone. Watch each guide once
in the theme on a real phone.
