# Sections you can see, and a full drawer for measuring

Date: 2026-12-03. Branch `redesign-v2`. Approved mockups: the artifact "Cart sections"
(https://claude.ai/artifact/4BLC5Ezt86SG7sPu5cVqVQ, version 6). The approved guide words are in
`2026-12-03-sections-and-full-drawer/guide-copy.en.json` and `guide-copy.fr.json`, next to this file.

## Why

The owner's words: in the cart "we have the room which is the section but then the subs in the section are all aligned
to the same left and only separated by a thin line. Causing everything to look the same at a glance." Expert entry has
the same problem: one window's fields run into the next. And the measuring drawer is narrower than the cart for no
reason the shopper can see: "why is measuring smaller drawer than cart? Why not full drawer for both?"

On the guided steps the guide's own words grew long ("texts are way too long"), and the steps lost their names: only
the numbers 1, 2, 3, 4 show, and the name lives in a screen reader label. The owner wants the balance back without
dumbing the steps down: "be careful that its not too dumbed down which would cut out important details or simplified
so much that the sentence doesnt make sense anymore to read". The names must also be consistent: step 1 "Measure
across the top" and step 2 "Across the middle" read as two different kinds of thing.

## Goals

- At a glance, the cart reads as rooms, and each room as its windows: a room is a card, a window is a row in it with
  its name and state on the left.
- Measuring gets the same room as the cart: the measuring drawer opens full width, for expert entry and for the
  guided steps.
- Expert entry reads as one settings band and then one card per window.
- On a guided step the shopper sees every step of the guide by name, where they are, and one or two sentences for the
  step they're on, next to the picture.
- Every measuring guide's words follow one set of rules, in English and French (the rules and the words are below).

## Non-goals

- No change to what the cart, expert entry or the guided steps do: the same states, fields, checks, saving,
  arithmetic, buttons and words (other than the guide words and the few labels named here).
- No change to the guides' pictures, timing or camera, or to the installation guides' words.
- No change to the How to measure page's layout or the install page's layout (they get the new guide words; see
  "The shared player").
- No new colours, fonts or components outside the theme's tokens and `rz-*` classes.

## Anti-goals (a failure even if it works)

- Steps that lose an instruction: where the tape starts, where you read it, which blinds need what, why the three
  readings differ. Short is not the goal; nothing missing and nothing repeated is.
- A cart that needs more scrolling to see the same thing on a phone. The room card adds a header band and padding, not
  new rows.
- Two counters on a guided step ("Step 3 of 5" and "STEP 1 OF 4").
- A wide drawer with a narrow column lost in the middle of it on desktop, or a phone layout that changes for the worse.

## Constraints

- The settled list (`docs/redesign/phase-3-design.md`, "Settled: don't change without asking") covers the theme look
  and the arrows on text links; it says nothing on the cart's layout, the drawer's width or the guide player, so this
  design changes none of it. Measuring stays in the side drawer, one question per screen, each with its guide.
- Keep the theme look: tokens from `tailwind.config.js` (`surface-*`, `brand-*`, `content-*`), `rz-*` components, the
  serif for headings. Copy rules: no exclamation marks; buttons have an icon and a verb with an object; navigating
  text links end with " →"; counts carry units; French has no space before "?" (and keeps its space before ":").
- The guide principles (memory "measuring-guide-principles"): the customer's lens, inches and cm, real camera moves,
  each guide ending with the blind (or curtain) in place.
- The guide words are checked by `docs/redesign/animations/check.mjs`: each guide's `values` must match its scene in
  both JSONs. The new words drop some values from the text; the values themselves stay in the JSON (the check needs
  them and the picture shows them).

## Approaches considered

**Cart.** A: each window is its own card under a plain room heading. B: each room is a card, and each window a row
inside it with a left column for its name and state. A gives the window the strongest edge but makes a room of one
window look like two nested things and repeats the card border for every window. B makes the room the section (which
is what the owner said was missing) and gives each window an edge of its own with the left column. **The owner chose
B.**

**Drawer width.** Keep the measuring drawer at `max-w-md` (448 px) and only tidy inside it, or open it full width like
the cart with a centred column. At 448 px expert entry is a single column of fields, and a guided step stacks the
picture above everything. Full width lets expert entry put three fields on a row and puts the picture beside the
question on desktop. **The owner chose full width for all three**: the cart (already full width, `max-w-2xl` column),
expert entry and the guided steps.

**Guide steps.** Keep the player's caption ("STEP 1 OF 4" plus the long text) and its numbered buttons, and only
shorten the words; or move the steps out of the picture into a named list beside it, current step highlighted with
its line. The first keeps two counters and hides the names. **The owner chose the named list.**

## The design

### Cart: each room is a card

In `renderCartWindows` (`src/js/rz-ui/cart-windows.js`), each room's `<section>` becomes a card:
`rounded-xl border border-content-light bg-surface-white overflow-hidden shadow-sm`, rooms `mt-5` apart.

- **Header band** (the room's `<h3>`): `px-5 py-3` (`px-4` on phones), `bg-surface-50`, `border-b border-content-light`;
  the room's name in the serif (`font-serif font-bold text-xl`) on the left, "N windows" / "1 window"
  (`text-sm text-content-secondary`) on the right, as today.
- **Window rows**: one per window, separated by `border-t border-content-light` (none above the first).
  - **Desktop** (`sm` and up): a grid, `grid-cols-[148px_minmax(0,1fr)] gap-5 px-5 py-5`. The left column holds the
    window's name (`font-semibold`), its size under it (`text-sm text-content-secondary`), then its state. The right
    column holds what the row holds today: the blind with its photo and price, the curtain, the blinds to choose
    from, the measurements, the mismatch notes and their buttons, or "Continue measuring →".
  - **Phone**: the name, size and state on top, then the content under them, indented with a left rule
    (`mt-3 pl-3 border-l-2 border-content-subtle`), `px-4 py-4`.
  - **A room with one window** shows no window name in the left column (the room's name already says it); the size
    and state stay.
- **The size** in the left column is the window's own measured size (`sizeLine`), never a cart line's: when a blind
  no longer matches the window, its line's size stays in the content column with the amber mismatch note, as today.
- **The state line** in the left column, one per entry of the window (`groupCart` gives a window its blind, then its
  curtain; with both, two state lines stack, and the content column stacks the two entries as today, a hairline
  between them). New strings in `scripts/strings/cart-windows.json` under `state.*`:

  | Entry state | English | French | Look |
  |---|---|---|---|
  | `with-blind` (a blind) | ✓ Blind in your order | ✓ Store dans votre commande | green (the theme's success colour), check icon |
  | `with-blind` (a curtain) | ✓ Curtain in your order | ✓ Rideau dans votre commande | the same |
  | `choose` | Needs its blind | Il manque son store | `text-content-secondary` |
  | `curtain` (measured, not in the order) | Needs its curtain | Il manque son rideau | `text-content-secondary` |
  | `nothing-fits` | No blind fits it | Aucun store ne lui convient | `text-content-secondary`; the amber note with its reason stays in the content column |
  | `unfinished` | the existing "{step} next" / "Prochaine étape : {step}", from `stepLeft` | | `text-content-secondary` |

  The mockup showed the first, `choose` and `unfinished`; the curtain and nothing-fits lines are calls made while
  writing this up. "No blind fits it" holds for every reason (too shallow, too narrow, too wide): the content column
  already says which, and offers the outside mount only for an inside one.
- Everything above and below the rooms (the total heading, "Also in this order", the not-in-order note, checkout)
  stays as it is.

### The measuring drawer opens full width

`snippets/rz-measure-drawer.liquid`: `drawer_class` drops `sm:max-w-md` and becomes full width like the cart drawer.
The top bar (Back, "Step n of N", Close), the window line and the step bar span the drawer with `px-4 sm:px-8`; the
body and the foot centre their content in a column whose width depends on the screen:

- expert entry: `max-w-3xl` (768 px);
- a guided step with a guide: `max-w-6xl`, two columns on `lg` and up (below);
- every other screen (ready, mount, name, done, the gate): `max-w-2xl`, the cart's column.

The column is chosen per screen: `registerScreen` screens may return `width: 'form' | 'guide' | 'narrow'` (default
`narrow`), and the drawer sets the column class on the body and the foot when it renders the screen.

### Expert entry: a settings band, then one card per window

On the quick screen, inside the `max-w-3xl` column:

1. The intro line, as today ("One block per window. Nothing here checks your numbers.").
2. **"For every window"**: a tinted band (`rounded-xl border border-content-light bg-surface-200/60 p-5`, `p-4` on
   phones) with an uppercase label (`text-xs font-semibold tracking-widest uppercase text-content-secondary`) and the
   two switches side by side: Units, and "You're typing". Their behaviour is unchanged. The note that says what the
   numbers mean (`quick.note_measured` / `quick.note`, today under the last block) moves into this band, under the
   switches, since it belongs to "You're typing".
3. **One card per window**, `mt-4`, the same card as a cart room:
   - header band: the window's name as typed ("Living room · Left"), or "Window 2" until it has a room; on the right
     "Window n of N". New strings in `scripts/strings/measure.json` under `quick.*`: "For every window" / "Pour
     toutes les fenêtres", "Window {n} of {total}" / "Fenêtre {n} sur {total}", "Window {n}" / "Fenêtre {n}";
   - body (`p-5 flex flex-col gap-4`): Room, Which one, Covers on one row (three columns on `sm` and up, two on
     phones), the Inside/Outside switch, then the sizes on one row (three columns; two on phones), as today;
   - foot: the "We'll make it …" line in a band, `border-t border-content-light bg-brand-50 px-5 py-3 text-sm`, its
     first part `font-semibold`. No foot until there is a line to show. Problems (`b.problems`) show in the card's
     body under the sizes, as today.
   - With one window (and when editing a saved window) the header shows its name only, no "Window 1 of 1".
4. **"Add another window"**: a dashed card (`rounded-xl border-2 border-dashed border-content-subtle p-4`), plus icon
   and words centred, the whole card the button.
5. The guided link ("Measure with the guided steps instead →"), then Save in the foot, in the same column. When
   editing a saved window, the forget control takes the place of 4 and 5, as today.

### Guided steps: the picture, and the steps by name

On a screen with a guide (depth, width, height; the curtain's width and drop):

- **Top**: unchanged. Back, "Step n of N" (the drawer's own count, the only count on the screen), Close; the window
  line; the step bar.
- **Desktop (`lg` and up)**: two columns, `grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-10 items-start`, in the
  `max-w-6xl` column.
  - Left: the guide's picture in a card (`rounded-xl border border-content-light bg-surface-100 overflow-hidden`),
    with only Pause/Resume/Next step and "Replay all steps" under it, on the right. No caption above it and no number
    buttons.
  - Right: the question (`font-serif font-bold text-3xl`), the **step list**, the fields, the answer line ("We'll make
    it 88.6 cm wide, the narrowest of the three."), any notes, then Next. On desktop Next sits in the column under the
    answer; the drawer's foot is hidden.
- **Phone and tablet (below `lg`)**: one column: the question, the picture, the step list, the fields and the answer
  line; Next in the drawer's sticky foot, as today.
- **The step list** (`<ol>`): one row per step of the guide, `flex gap-3 rounded-lg px-3 py-2`.
  - a done step: a dark filled circle (`bg-content text-content-inverse`) with a check, the name `font-medium`;
  - the current step: `bg-brand-50`, a circle with its number in brand colour, the name `font-semibold`, and its line
    under the name (`mt-0.5 text-sm`);
  - a step still to come: a grey outlined circle with its number, the name `text-content-secondary`;
  - each row is a button that plays that step (what the number buttons did), with the same aria-label as today
    ("Show step {n}: {label}"); the list is `aria-live="polite"` for the current step's line.
  - The step list follows the picture: as the guide plays, the current step moves down the list.
  - Placeholders in the names and lines are filled with the guide's values in the shopper's unit (`fillValues`),
    as the caption does today. The words use only fixed amounts ({extra}, {above}, {gap}, {min}, {premium}), never a
    reading or a result, so the step list can never disagree with the answer line, which gives the shopper's own
    numbers (see "The guide words").
  - The screen's own notes stay as they are, even where they say what a step says (the depth screen's "Premium
    blinds need 3 ½ in (90 mm).", the wall track's "Mark the wall 4 in above the top of the trim…"): they sit with
    the fields, give the mm, and show whichever step is current.

### The shared player

`mountPlayer` (`src/js/rz-ui/guide-player.js`) is used by the drawer, the How to measure page and the install page.

- It takes a new option, `steps: 'inside' | 'outside'` (default `'inside'`, today's look). With `'outside'` it draws
  only the picture and Pause/Replay, and reports the step it's on through `onStep(i)`; it gains `show(i)` to play one
  step. The drawer uses `'outside'` and draws the step list itself.
- With `'inside'` (the How to measure and install pages), the caption shows the step's **name** (`font-semibold`) and
  then its line, under "Step n of N". The names carry meaning the new lines no longer repeat ("The same way as the
  top: …"), so a caption without the name would not make sense. The page layouts don't change.
- The How to measure page's curtain list (`[data-cg-steps]`) already lists the names; it picks up the new names.

### The guide words

The words live in `docs/redesign/animations/<guide>.json` (English) and `<guide>.fr.json` (French), under
`steps[].label` (the name) and `steps[].text` (the line). `scripts/sync-guides.mjs` copies them into the locales and
`snippets/rz-guide-assets.liquid`. The build writes the approved words from `guide-copy.en.json` and
`guide-copy.fr.json` (`{guide_key: [[name, line], …]}`, the same step count as each guide) into those files, then
runs `node scripts/sync-guides.mjs` (which runs `check.mjs`). Titles, `values` and `copy` stay as they are.

The rules the words follow:

- Each step keeps every instruction that changes what you do (where the tape starts, where you read it), every rule
  (which blinds need what), and the reassurance that the three readings differ, in one or two full sentences.
- No example reading ("Here it reads {top}.") and no example result ("here the top", "Order a blind 45 ½ in wide"):
  the tape in the picture shows the reading, and the answer line gives the result for the shopper's own numbers.
  Only fixed amounts appear in the words: {extra}, {above}, {gap}, {min}, {premium}.
- A step the shopper does starts with its verb: Measure, Check, Add, Mark, Take off, Order (Mesurez, Comparez,
  Ajoutez, Marquez, Retirez, Commandez).
- Repeated steps use the same pattern ("Measure across the top / … the middle / … the bottom"); their line says what
  stays the same instead of repeating the name ("The same way as the top: from one side of the frame to the other,
  halfway down.").
- The closing picture step is "Your blind …" or "Your curtain …" ("Votre store … / Votre rideau …").

The names (lines in the JSON files):

| Guide | English | French |
|---|---|---|
| inside_depth, patio_inside_depth | Measure the depth / Check it against the blinds / Order an inside mount | Mesurez la profondeur / Comparez avec les stores / Commandez un montage intérieur |
| inside_width, patio_inside_width | Measure across the top / … the middle / … the bottom / Order the narrowest | Mesurez en haut / au milieu / en bas / Commandez la plus étroite |
| inside_height, inside_height_no_sill | Measure on the left / in the middle / on the right / Order the longest / Your blind at that height | Mesurez à gauche / au milieu / à droite / Commandez la plus longue / Votre store à cette hauteur |
| patio_inside_height | Measure on the left / in the middle / on the right / Order the shortest | … / Commandez la plus courte |
| outside_width | Measure across the trim / Add {extra} each side / Order the total width | Mesurez le cadrage / Ajoutez {extra} de chaque côté / Commandez la largeur totale |
| outside_height | Measure down to the sill / Add {extra} to rest on the sill / Order the total height | Mesurez jusqu'au rebord / Ajoutez {extra} pour reposer sur le rebord / Commandez la hauteur totale |
| outside_height_no_sill | Measure down the trim / Add {extra} to cover the trim / Order the total height | Mesurez jusqu'au bas du cadrage / Ajoutez {extra} pour couvrir le cadrage / Commandez la hauteur totale |
| patio_outside_width | Measure across the casing / Add {extra} each side / Order the total width | Mesurez le cadrage / Ajoutez {extra} de chaque côté / Commandez la largeur totale |
| patio_outside_height | Measure up the casing / Order that height | Mesurez jusqu'en haut du cadrage / Commandez cette hauteur |
| curtain_width | Measure across the trim / Add {extra} each side / Order the total width | Mesurez le cadrage / Ajoutez {extra} de chaque côté / Commandez la largeur totale |
| curtain_drop | Mark the track {above} above the trim / Measure up to the mark / Take off {gap} | Marquez le rail {above} au-dessus du cadrage / Mesurez jusqu'à la marque / Retirez {gap} |
| curtain_drop_ceiling | Measure up to the ceiling / Take off {gap} / Your curtain from the ceiling | Mesurez jusqu'au plafond / Retirez {gap} / Votre rideau au plafond |

Changed after the owner approved the words (2026-12-03), so the step list never shows the guide's example result
next to the shopper's own: six names lost their number ("Order a blind {total} wide" became "Order the total width";
"Order a blind {height} high" became "Order that height") and seven lines lost a reading ("That's {trim} plus {extra}
twice" became "The trim plus {extra} on each side"; "So the curtain clears the floor: {length}." lost the
{length}). The JSON files hold the current words.

Every placeholder in the new words exists in that guide's `values` (checked against the JSON files on 2026-12-03),
and every guide keeps its step count (the steps are the animation's beats).

## Checking it

- Tests (`npm test`, which runs `src/js/rz/*.test.js` only, so the logic goes in plain modules there): the column
  for each screen; the state lines for each entry state, including a window with both a blind and a curtain; the
  step list's rows (done, current with its line, to come) for a step index; every guide's JSON matches
  `guide-copy.*.json` and its words use no placeholder but {extra}, {above}, {gap}, {min}, {premium}; `check.mjs`
  passes. The player's `steps: 'outside'`, `onStep` and `show(i)` are checked in the browser.
- In the browser at 1440 × 1000 and 390 wide, English and French, on the local preview: a cart with a room of two
  windows (one with its blind, one choosing) and a room of one window not finished; expert entry with two windows;
  the width, height and depth steps (inside and outside), and a curtain's drop; the How to measure page's window and
  curtain guides. Look before describing.

## Left to the builder

- How the drawer passes the column choice to the body and foot (a class swap on render is enough).
- Whether the step list and the cart's left column are small shared helpers or written in place.
- The exact check icon and success colour classes, from what the theme already uses for "in your order".
