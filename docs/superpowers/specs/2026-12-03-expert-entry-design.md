# Expert entry: the full measuring form, for pros only

Mockups (version 5): https://claude.ai/artifact/3qc4a1fMcrzZMv7zenj8fp. The builder is
`scratchpad/render/skip/build.mjs` in the session that wrote this spec, so the mockups are not in the repo.

## Why

Today a small link under "Measure a window" on every product page ("Already have your sizes? Enter them →") opens
the `quick` screen in the measuring drawer: one form for several windows, with no guide and no checks. Shoppers tap
it by accident, type the wrong numbers, then blame the store for a complicated tool. Pros (installers, designers,
anyone who already measures for blinds) still need a fast way in that skips the guide, the way a game lets you skip a
cutscene you've already seen.

The owner's rulings, in the order they came:

- The way in should feel like an escape hatch that goes straight to the full form, not step by step.
- The full form stays. It lets them choose whether they're typing what they measured or the blind's own size.
- A skip button over the animation is too easy to tap. Normal shoppers must not click it, but pros must find it.
- Easy wording ("Already measured?") invites everyone, so the wording has to say who it's for. A quiet link under
  the progress bar or under Next doesn't work: rethink it globally.
- The one door inside the measuring flow is a single line at the end of the guide's opening screen.

## Goals

- Shoppers only ever see the guided steps. Nothing on a product page, and nothing on a guided step, leads out.
- Pros find expert entry where pros look: the footer, the end of How to measure, and the guide's opening screen.
- Every way in uses wording a homeowner doesn't identify with ("Installer or designer?", "For installers and
  designers").
- The first time on a device, a gate says what expert entry leaves out. Its button stays off until the person ticks
  that they know inside and outside mounts.
- A device that has used expert entry opens it directly the next time.
- The form takes either what was measured (we work out the blind, as the guide would) or the blind's finished size.
- An order made through expert entry says so on its line, so the tick is on record if a size comes back wrong.

## Non-goals

- Accounts, trade pricing or a trade programme. This is about measuring, not who the person is.
- Curtains. Expert entry covers blinds for windows and patio doors only, as `quick` does today. A curtain product's
  drawer never shows the door and never opens expert entry, even on a device that remembers it.
- Changing the guided steps themselves.

## Anti-goals (a failure even if it works)

- A shopper who reaches expert entry without reading what it leaves out.
- Any way out on a guided step: over the animation, under the progress bar or near Next.
- Wording a homeowner would answer "yes" to ("Already measured?", "Have your sizes?").
- A red or yellow warning look on the gate. The gate is plain information plus a confirmation tick box, not an
  alarm.

## Approaches considered

1. **A way out on every guided step** (a skip pill on the animation, a quiet link under the bar or under Next, a
   tap-twice prompt). Mocked up in versions 2 and 3. Rejected: it's too easy to tap, and the wording invited
   everyone.
2. **A plain mode, one step at a time, with the guides hidden** (version 1). Rejected: the owner wants a hatch that
   lands straight in the full form.
3. **Doors outside the guide, named for pros, behind a one-time gate, remembered per device, plus one line on the
   guide's opening screen.** Chosen (versions 4 and 5).

Left out on purpose: unlocking expert entry after someone finishes one guided window. It would put a way out back
inside the guided flow.

## Design

### What goes

| Where | Today | After |
|---|---|---|
| Product page, under "Measure a window" (`your-windows.js:143`, `data-yw-quick`, `your_windows.have_sizes`) | Opens `quick` | Removed |
| How to measure, hero (`sections/rz-how-to-measure.liquid:18`, `measure_page.have`) | Opens `quick` | Removed |
| Cart, "Enter several sizes at once" (`cart-windows.js:180`, `data-cw-quick`, `cart_windows.several`) | Opens `quick` | Removed |
| Empty cart, "Already measured? Enter your sizes" (`sections/cart-drawer.liquid:71` and the cart page, `templates/cart.liquid:16`, both `cart_windows.empty_have`) | Opens `quick` | Removed from both |

Delete the strings along with them, in both languages. *My call:* the two cart links go too. They're the same easy
wording, and a pro in the cart reaches expert entry through the opening screen's door, or directly once the device
remembers it.

### The doors

All of them open the drawer with `startAt: 'expert'` (see Routing).

1. **Footer, Help column** (`sections/footer.liquid`). Add a link after How to install: "Expert entry for
   installers". It's a `<button data-measure-open data-from="page" data-start-at="expert">` styled like its
   neighbours. *My call:* it shows on every page, as How to measure does. The drawer is rendered on every page
   through `layout/theme.liquid`. It passes no product, so on a curtain product page it still opens expert entry,
   which saves windows to the device and adds nothing to the cart. Only a curtain product's own Measure button stays
   off expert entry.
2. **The end of How to measure** (`sections/rz-how-to-measure.liquid`). A new last section, after the curtains'
   section, `id="expert"`, with:
   - eyebrow: "For installers and designers";
   - heading: "Expert entry";
   - text: "Every window on one form. Type what you measured and we add the overlap the guide would, or type each
     blind's finished size. There's no guide and nothing checks your numbers, so it's for people who already measure
     for blinds.";
   - an outline button with the document icon: "Open expert entry".
3. **The guide's opening screen** (the `ready` screen, `measure-drawer.js:140`). One line at the very end of the
   body, after the note, the same-window line and the storage line, above a `border-t` with `mt-6 pt-4`:
   `text-sm text-content-secondary` "Installer or designer?" followed by a button,
   `font-semibold text-content underline`, "Expert entry →". It never shows when:
   - the draft is a curtain;
   - the drawer was opened on an existing window (`windowId`).

### Routing

- `openMeasuring({ startAt: 'expert' })` resolves to:
  - `'quick'` when the device remembers expert entry;
  - otherwise the new `'expert-gate'` screen.
- `openMeasuring()` with no `windowId` and no `startAt` (Measure a window, from anywhere) opens `'quick'` instead of
  `'ready'` when all of these hold:
  - the device remembers expert entry;
  - the product, if any, isn't a curtain;
  - the drawer wasn't opened to resume a window.
- Keep the internal screen name `quick`. Only the words change.

### The gate (`'expert-gate'`)

It has no Back, no step count and no progress bar, like `quick`. The body:

- heading: "Expert entry";
- lede: "For installers, designers and anyone who already measures for blinds.";
- three points, each with a bold lead:
  - "**No guide.** Every window goes on one form, in inches or centimetres."
  - "**No checks.** The guide's three readings, its depth check and its warnings don't run here."
  - "**Your numbers, cut as given.** Type what you measured and we add the overlap, or type each blind's finished
    size."
- a bordered confirmation tick box: "I measure for blinds and know the difference between an inside and an outside
  mount." It's unticked every time the gate opens;
- a small note: "This device will remember it: next time, Measure a window opens expert entry."

The foot holds:

- the primary button, with the document icon: "Open expert entry". It's disabled until the box is ticked. Pressing it
  remembers expert entry on the device and goes to `quick`.
- below it, a link: "Measure with the guided steps instead →". It goes to `ready`.

### Remembered on the device

- Store a new key, `rz-expert`, holding `'1'`, alongside `rz-units`. Add `store.expert()` and
  `store.setExpert(on)`. It falls back to memory for the visit when storage refuses, like the other keys.
- "Measure with the guided steps instead →" on the expert form clears the memory and goes to `ready`. *My call:*
  someone who picks the guide gets the guide next time. A pro who wanted it only once passes the gate again, with one
  tick.

### Expert entry (the `quick` screen)

The layout stays as it is (room, which one, covers, inside/outside, the sizes, depth, add another, save), with these
changes:

- The title becomes "Expert entry". The lede becomes "One block per window. Nothing here checks your numbers."
- Under the lede and cm/in, a "You're typing" choice in the same segmented control: "What you measured" or "The
  blind's size". It covers the whole form, like cm and in, and starts on "What you measured". Switching keeps the
  typed numbers and changes only what they mean. *My call:* the choice is remembered for the visit (`state`), not on
  the device.
- The labels depend on the choice:

  | Typing | Inside, window | Inside, patio door | Outside, window | Outside, patio door |
  |---|---|---|---|---|
  | What you measured | Narrowest width · Longest height | Narrowest width · Shortest height | Across the trim · Height from the top of the trim | Across the casing · Casing top to floor |
  | The blind's size | Width to make · Height to make | same | same | same |

- When typing what they measured, each block whose width and height both parse shows the trust-coloured check line
  (`answer`) "We'll make it {w} × {h}." Work it out with `widthToMake` and `heightToMake` from `rules.js`, using the
  readings and `sill: null`. Outside adds 2 in (5 cm) each side to the width, and 2 in (5 cm) to a window's height.
  A patio door's outside height is as typed.
- The note under the blocks:
  - What you measured: "Type what your tape read. We work out each blind's size the way the guide does."
  - The blind's size: "Sizes are the blind's own: an outside width already includes the overlap."
- The link at the end, "Not sure how to measure? Use the guided steps", becomes "Measure with the guided steps
  instead →". It clears the device memory and opens `ready`.
- Saving:
  - The size limits (`checkSize`) apply to the size we'll make, so an outside reading of 87 in fails as 91 in.
  - **What you measured:** save `source: 'expert'`, `readings: { width: [w], height: [h] }`, `sill: null`, and
    width and height set to the values to make.
  - **The blind's size:** save as today, but with `source: 'expert-size'`. *My call:* windows saved through today's
    ungated form keep `source: 'quick'` for up to 180 days on a device. They were never through the gate, so they
    must not be marked as expert entries. `'expert-size'` behaves exactly like `'quick'` everywhere.
  - The name checks (`quickNameProblems`) and the depth requirement stay as they are.

### Editing a window saved through expert entry

The owner's ruling: a window saved through expert entry reopens in expert entry, not in the guided steps.

- This applies to every way of reopening a window whose source is `'expert'` or `'expert-size'`:
  - Edit and Continue (`your-windows.js`, `cart-windows.js`);
  - the cart's Resize and "outside instead" fixes;
  - any other `openMeasuring({ windowId })`.

  All of them open `quick` in edit mode, with that one window loaded.
- **Edit mode:**
  - It has a single block, filled from the window. The typing choice starts on "What you measured" for `'expert'`,
    with the block holding its readings, and on "The blind's size" for `'expert-size'`, holding its width and
    height.
  - "Add another window" is hidden.
  - The foot button is "Save this window", with the same icon as Save.
  - Saving writes over the same window id (keep `id`, the cart link and everything else), not alongside it.
  - The name checks leave out the window itself.
  - A fix that came with a request (Resize to a narrower size, outside instead) opens with that change already made
    in the block, the way the guided width screen does it today.
- *My calls:*
  - Edit mode never shows the gate. The window already came through it on this device. It doesn't need the device
    memory either.
  - The "Measure with the guided steps instead" link is hidden in edit mode.
  - A legacy `'quick'` window (saved through today's ungated form) keeps today's guided reopening. It never came
    through the gate.
  - After saving, a window that's in the cart updates its blind the way the guided done screen does
    (`cartHooks.syncBlind`), showing the same "updated" or "refused" lines, before the drawer closes.

### On the order line

- `properties.js`: a window whose source is `'expert'` keeps its readings, so the order line shows "Width measured"
  and "Height measured" with their reasons, as a guided window does. For an outside window with `sill: null`, the
  height-measured words are a new, neutral "from the top of the trim". Today `null` falls through to "to the sill".
  *My call:* the height's reason is neutral too. `heightToMake` returns a new reason, `'below-trim-top'`, when an
  outside window's `sill` is null, worded "{x} more" (FR "{x} de plus"). It's added to the reasons in
  `order-keys.js` and the locales. The number doesn't change.
- `'expert'` and `'expert-size'` windows get a new property (legacy `'quick'` windows don't): `K.entry` "Measured with", value `W.expert_entry`
  "Expert entry". Guided windows don't get it. Add the key and the word in `order-keys.js` and the locales in both
  languages, and keep `order-keys.test.js` in step.
- Check every reader of `win.source` (`properties.js`, `cart-model.js`, `same-window.js`, the drawer's resume) so
  that `'expert'` behaves like `'guided'` wherever readings matter, and `'expert'` and `'expert-size'` behave like
  `'quick'` everywhere else. A window
  rebuilt from a cart line keeps `source: 'cart'`, and its order line reads back the "Measured with" property.

## Copy

English, with French drafts. French follows the theme's existing convention: no space before "?".

| Key | EN | FR |
|---|---|---|
| footer link | Expert entry for installers | Saisie experte pour installateurs |
| ready door lead | Installer or designer? | Installateur ou designer? |
| ready door link | Expert entry | Saisie experte |
| page eyebrow | For installers and designers | Pour installateurs et designers |
| page heading | Expert entry | Saisie experte |
| page text | (see The doors, 2) | Toutes vos fenêtres sur un seul formulaire. Entrez ce que vous avez mesuré et nous ajoutons le chevauchement comme le guide, ou entrez la taille finie de chaque store. Il n'y a pas de guide et rien ne vérifie vos mesures : c'est pour les gens qui mesurent déjà pour des stores. |
| open button | Open expert entry | Ouvrir la saisie experte |
| gate lede | For installers, designers and anyone who already measures for blinds. | Pour les installateurs, les designers et quiconque mesure déjà pour des stores. |
| gate no guide | **No guide.** Every window goes on one form, in inches or centimetres. | **Pas de guide.** Toutes les fenêtres vont sur un seul formulaire, en pouces ou en centimètres. |
| gate no checks | **No checks.** The guide's three readings, its depth check and its warnings don't run here. | **Aucune vérification.** Les trois mesures du guide, la vérification de la profondeur et ses avertissements ne s'appliquent pas ici. |
| gate cut | **Your numbers, cut as given.** Type what you measured and we add the overlap, or type each blind's finished size. | **Vos mesures, coupées telles quelles.** Entrez ce que vous avez mesuré et nous ajoutons le chevauchement, ou entrez la taille finie de chaque store. |
| gate tick | I measure for blinds and know the difference between an inside and an outside mount. | Je mesure pour des stores et je connais la différence entre une pose intérieure et une pose extérieure. |
| gate note | This device will remember it: next time, Measure a window opens expert entry. | Cet appareil s'en souviendra : la prochaine fois, Mesurer une fenêtre ouvre la saisie experte. |
| to guide | Measure with the guided steps instead | Mesurer plutôt avec les étapes guidées |
| form lede | One block per window. Nothing here checks your numbers. | Un bloc par fenêtre. Rien ici ne vérifie vos mesures. |
| typing | You're typing · What you measured · The blind's size | Vous entrez · Ce que vous avez mesuré · La taille du store |
| answer | We'll make it {w} × {h}. | Nous le fabriquerons à {w} × {h}. |
| order key / word | Measured with · Expert entry | Mesuré avec · Saisie experte |

The French labels for the measured fields follow the guide's existing French words in `scripts/strings/measure.json`
(the width and height steps). Reuse them instead of new translations. The builder checks the French tone and the
spacing around ":" against the theme's existing strings.

## Left to the builder

- The exact markup and focus order. The tick box is a real `<input type="checkbox">` with its label, and the
  disabled button explains itself through the label next to it.
- The document icon (any 24-px filled glyph in the theme's icon style).
- How `startAt: 'expert'` reaches the drawer from Liquid (`data-start-at="expert"` already flows through
  `openMeasuring`).
- Tests (`node --test 'src/js/rz/*.test.js'`):
  - the measured-to-make sizes for each mount and cover;
  - `checkSize` on the size to make;
  - the store's `expert` key, including when storage refuses;
  - the order line of an `'expert'` window and of a `'quick'` one;
  - the routing rule (remembered or not, curtain, resume, an expert window reopening in edit mode) as a pure
    function;
  - edit mode saving over the same id, with the name check leaving out the window itself.
- Browser check at 1440 × 1000 and 390:
  - the footer;
  - the How to measure ending;
  - the opening screen with and without the door (curtain);
  - the gate, unticked and ticked;
  - the form in both typing modes;
  - a reopen once the device remembers.

## Open with the owner

- Whether the gate should say anything about returns for wrong sizes. Today it says nothing, because the policy
  isn't known here.
