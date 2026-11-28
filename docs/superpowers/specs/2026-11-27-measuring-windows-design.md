# Measuring, rethought: "Your windows" (design, 2026-11-27)

Part of the Phase 3 redesign ([../../redesign/phase-3-design.md](../../redesign/phase-3-design.md)). The mockups are on
the canvas: https://claude.ai/artifact/Y85AzsuEWZNcffLuoe6ZZw.

## Why

The product page shows the attractive parts openly: the photos, the overview and the showcases. Measuring is the one
hard part of buying a made-to-measure blind. Today it is shown all at once in steps 2 to 4: the mount tiles and the
70 mm depth rule, the cm / in switch, a box of measuring tips, the width, height and depth fields, the size limits, and
the window name. That is seven fields and about ten pieces of guidance before Add to cart. A first-time buyer finds it
overwhelming.

The owner wants that complexity hidden until it is needed, and taken one step at a time. They also want it saved as
the shopper moves across the site, not only on one product page.

## Two kinds of buyer (the owner's words, condensed)

- **First-timer:** "I don't know how to do this, it's my first time." They start with the one window they want to
  change and learn as they go, one window at a time.
- **Planner:** they have already measured, often several windows, and want to enter the sizes quickly.

Most shoppers are at home, so they can usually measure right away, but not always. Nobody can measure without
standing at the window, so the flow must survive leaving halfway and coming back.

## Goals

- The product page never shows measuring fields. It shows finished windows, or one invitation to measure.
- Measuring is guided: one question per screen, each with its own animated guide, and the drawer does the arithmetic
  (the narrowest, the longest, the outside overlap).
- Every answer is saved as soon as it's entered. A shopper who stops comes back to the same step, on any page, the
  next day.
- Saved windows work site-wide:
  - product cards show the price for the shopper's window;
  - the cart lists every measured window by room, each with its blind or the blinds that fit it (no separate
    "Your windows" list or header control, 2026-11-28).
- Planners can enter several windows in about a minute.

## Non-goals

- No customer accounts or sync between devices. Windows live on the device.
- No email or "text me the steps" feature for now. Add it later if the owner hears people asking.
- No change to how orders reach the workshop. The cart line properties keep their current names and format.

## Anti-goals (a failure even if it works)

- A first-timer sees a form before they've decided they like the blind.
- A saved window silently goes into an order it doesn't fit (the wrong depth for premium, or a size out of range).
- The planner is forced through the five guided screens for every window.
- The theme's look changes. The drawer, buttons, tiles and type are the theme's own (see "Settled" in the Phase 3
  notes).

## Constraints from the live theme

- **Price comes from the width.** Each product has one variant per width step (inches). The live script converts the
  entered width to inches, rounds it up, and picks the matching variant. If the product has a 91 in "extra large"
  variant, anything wider uses it (`src/js/product.js`, `selectVariant`). Every product has its own ladder, so a
  window's price is worked out per product.
- **Cart line properties** (`src/js/lib.js`): Width, Height and Depth (each as "value unit", Depth "N/A" when empty),
  the room name and the mount. Their keys are the localized field placeholders, so the French site sends French keys.
  Keep both the keys and the values exactly as they are, since the workshop reads them.
- **Installation** is a separate service product added beside the blind (+$60 per blind, Montreal, North and South
  Shores). **The Orbis donation** is added once per order, as one line. Its 1%, 2% or 3% is a percent of the order total, as it
  always has been (the owner, 2026-11-27). With several blinds added at once, the amounts shown on the product page
  use the total of the ticked blinds, and the cart keeps the donation in step with the order total.
- **Size limits** (the spec sheet): width 52 to 228.6 cm (20.5 to 90 in), height 52 to 213.4 cm (20.5 to 84 in).
  These are hard limits, as already settled for step 3. The drawer won't finish a window outside them, and gives the
  phone number. The live script's "anything over the top step uses the 91 in extra-large variant" is not reachable
  from the drawer. The 91 in step and the 10 in first step are owner items (trim the ladder to the spec).
- **Inside mount needs frame depth:** at least 70 mm (2.75 in) for standard blinds and 90 mm (3.5 in) for premium.
  The motorized depth is unconfirmed (owner item).
- **The drawer** is the theme's shared one (`component.drawer`): it opens from the right, with a scrim and a labelled
  close button, keeps focus inside, and closes on Escape. The mount and measuring guides already use it.

## Approaches considered

1. **A measuring drawer (picked by the owner, 2026-11-27).** "Start measuring" opens the side drawer with one
   question per screen. The same drawer opens from the product page, the header and the cart, so there is one
   measuring flow wherever the shopper starts. The product page only ever shows finished windows. Trade-off: the
   shopper's attention moves into a panel, which fills the screen on phones.
2. **Steps that open inside the page.** The windows card expands in place, one question at a time. It keeps the
   context and shows the price changing. But measuring then lives only on the product page, so the header and cards
   would have to send people there, and the buying column jumps in height.
3. **A separate measuring page.** Clearest for planners, but it pulls first-timers away from the blind they were
   looking at, right when they're most likely to give up. Dropped.

## The design

### A saved window

One record per window, stored on the device (`localStorage`, key `rz-windows`):

- an id, the room ("Living room") and which one ("Right", empty for a room's only window), kept apart, what it covers (window / patio door), the mount (inside / outside), the unit
  (cm / in), and whether it has a sill (it picks the height guide);
- width, height, and depth (inside only), the sizes the blind is made to;
- the readings behind them, so Edit shows what was measured: the three widths and three heights for an inside mount,
  the trim width for an outside mount (**my call**);
- the next step for an unfinished window (for example "height");
- when it was last changed, and when it was last used.

The record never stores a color or a product: a window can get any blind. (`rz-measure` existed only in the
mockups; nothing ships with it, so there is nothing to migrate. The build starts from the current form on
`redesign-v2`.) Windows are kept for 180 days after their last change
(**my call**: long enough for someone who measures now and orders next season).

### Product page, buying area

Before any window is saved:

```
From $145.00 CAD, priced by width
1. Choose your color          [swatches]
2. Your window
   ┌──────────────────────────────────────────┐
   │ Let's measure your window                │
   │ About 5 minutes with a tape measure.     │
   │ We'll show you each step.                │
   │ [ RULER  START MEASURING ]               │
   │ Already have your sizes? Enter them →    │
   └──────────────────────────────────────────┘
   Have us install your blinds (+$60 each)
   Support Orbis Canada
   [ Add to cart ]   → names what's missing: "Measure your window first"
```

With saved windows:

```
2. Your windows
   ☑ Living room · 35 × 60 in · inside            $189.00
   ☐ Bedroom · 28 × 52 in · outside               $165.00
   ⚠ Office · inside, 62 mm deep. This blind needs 70 mm for an inside mount.
       Switch Office to an outside mount →
   ◌ Kitchen · width next                    Continue measuring →
   + Measure another window
   Have us install your blinds (+$60 each)
   Support Orbis Canada
   Your order: 1 blind, Snow White, $189.00
   [ BAG  ADD 1 BLIND TO CART ]
```

- Each window is a checkbox row (`rz-option-tile`). Ticking it means "this blind for this window". The price is this
  product's price for that width.
- The most recently used window starts ticked. The others start unticked.
- **A window that doesn't fit this product** can't be ticked. It says why in one line, in yellow (check this), with
  the fix as a link. The cases are a depth too shallow for this product's inside mount, and a size outside this
  product's ladder.
- **Switching a window to an outside mount means measuring again** (**my call**): outside sizes are taken around the
  frame, so inside sizes can't be reused. "Switch Office to an outside mount →" sets the mount, clears width and
  height, and opens the drawer at width with the outside tip. The window shows as unfinished until both are entered.
- **An unfinished window** shows its next step and "Continue measuring →", which opens the drawer at that step.
- Each row has an edit action (pencil, "Edit Living room") that opens the drawer on that window.
- **Add to cart** adds one blind per ticked window, in the chosen color, each with its own line properties. With
  installation on, it adds one installation per blind. The button says how many: "Add 2 blinds to cart". Nothing
  ticked: the button names what's missing, as today.
- The phone's sticky bar follows: "Add 2 blinds · $354.00".
- The summary ("Your order") replaces today's "Your blind" summary and lists each ticked window with its price.

#### Kinds of blinds and colours

Each product page sells one kind of blind (the catalog's `color-group` tags: standard zebra, motorized zebra,
blackout zebra, blackout roller, premium zebra), and its swatches are that kind's colours, each its own product. A
window never stores a blind, so the same windows show on every product page, priced for that page's blind.

- **Different kinds:** tick the living room windows on the zebra page and add them, then tick the bedroom on the
  blackout page.
- **Different colours of one kind:** add some windows in one colour, switch the swatch (the windows follow to the
  other colour's page), then tick the others.
- **A window's blind shows with its photo** (the cart line's own `image` from `/cart.js`, 44 px, rounded), its kind
  and colour, under the window's row. Three states:
  - In the cart, unticked: "In your cart" and "Cordless Zebra, Snow White".
  - Ticked, no blind yet: "Picked for this window" and this page's blind.
  - Ticked, already has one: "Replaces the blind in your cart", the old photo faded with its name struck through,
    then the new one.
- **Each row reads the cart.** A window that already has a blind in the cart (found by the line's `_window`) starts
  unticked.
- **One blind per window** (**my call**): adding a ticked window that already has a blind removes that line (and its
  installation) and adds the new one. A line under the summary says which blind leaves the cart and its price.
- The section's line counts coverage with its denominator: "2 of 6 windows have a blind in your cart."
- Each page checks its own limits: blackout and premium start at 12 in wide, motorized stops at 90 in, premium needs
  90 mm of depth inside.

### The measuring drawer: guided (first-timer)

It opens from the right, full screen on phones. At the top it shows "Measuring: Living room" once a name exists,
"Step 2 of 5", and Back. Each screen has one primary button that says what comes next ("Next: height"). Every answer
is saved as soon as it's valid.

Each measuring screen carries its own animated guide from `docs/redesign/animations/` (see "The guides in the
drawer" below). The guide shows how; the screen asks for the numbers and does the arithmetic.

1. **Get ready.** "What are you covering?": A window or A patio door, as two pictures (each the last frame of its
   guide: the blind in place). The choice picks the window or patio guides for every later step. Then "You'll need": a
   steel tape measure (a cloth one stretches), a pencil, and paper to write each number down, the list the guides
   assume. Pick cm or in. A note: stand at the window, and your answers are saved as you go.
2. **Inside or outside?** Two tiles, each the last frame of that mount's guide (the blind inside the frame; the blind
   on the wall over it), with its one-line description. "Not sure?": choose inside, and the next step shows whether
   there's room at the top. If there isn't, it says so and offers the outside mount.
3. **Room at the top** (inside only). A window: the `measure-inside-depth` guide and one field. A patio door: the
   `measure-patio-inside-depth` guide and two fields, "At the top" and "In front of the handle"; both must be at least
   2 ¾ in so the blind hangs clear of the handle. The answer says whether an inside mount fits, in the shopper's unit
   and in mm. The guide's rule is 2 ¾ in (7 cm); the line
   under the field adds "Premium blinds need 3 ½ in (90 mm)". The product page re-checks each blind's own rule.
4. **Width.**
   - Inside: the `measure-inside-width` guide and three fields, Top, Middle and Bottom, as the guide measures them.
     The drawer picks the narrowest and says so: "We'll make it 35 in wide, the narrowest of the three."
   - Outside: the `measure-outside-width` guide and one field, "Across the trim". The drawer adds the guide's 2 ½ in
     (6 cm) on each side and says so: "We'll make it 46 ½ in wide: 2 ½ in past the trim on each side."
   - The size limit appears only when the result is outside it.
5. **Height.**
   - A window: "At the bottom, your window has: A sill / No sill", a switch above the guide that swaps it for the
     no-sill version, so the shopper picks the one that looks like their window. The answer is saved with the window.
     A patio door has no switch: it stops at the floor.
   - Window, inside (sill or not): three fields, Left, Middle and Right. The drawer picks the longest: "We'll make it
     60 in high, the longest of the three."
   - Window, outside, with a sill: one field, from the pencil line down to the sill. That number is the height.
   - Window, outside, no sill: one field, from the line down to the bottom of the trim. The drawer adds 2 ½ in so the
     blind covers the trim: "We'll make it 59 ½ in high: 2 ½ in past the trim, so it covers it."
   - Patio door, inside: three fields from the floor. The drawer picks the **shortest**, so the blind clears the
     floor everywhere: "We'll make it 76 ⅞ in high, the shortest of the three, so it clears the floor."
   - Patio door, outside: one field, from the line down to the floor, as measured.
6. **Which window is this?** (reworked 2026-11-28)
   - **Room:** quick picks (Living room, Bedroom, Kitchen, Office, Bathroom, Dining room), and always last,
     "Other…". Other opens a text field, "Which room?"; a typed room joins the picks for the next window. Rooms that
     already have windows show a count.
   - **Which one, for every window** (changed 2026-11-28, owner's call: kitchens have patio doors and several
     windows, and going back to rename an earlier window was confusing). Once a room is picked, a second row asks
     which one. For the room's first window it's optional: "Which one in the kitchen? Pick one if the room has more
     than one window."; left empty, the window is named after the room alone ("Kitchen"). Once the room has a
     window, it's required: "Which one in the living room?", and it says which ones exist. Picks, most common
     first: Left, Right, Centre, Big window, Small window, By the door; measuring a patio door puts Patio door
     first. Always last, "Other…", which opens a text field, "Which one?" ("Above the sink"). Picks already used
     are greyed out; tapping the chosen pick again clears it. **No numbered names** ("Window 3" is gone): the
     shopper describes the window.
   - A line under the picks shows the result: "It's called Living room, right."
   - Names are unique. There is no link back to rename an earlier window: a room's first window stays "Kitchen"
     unless the shopper names it, and the second must say which one.
   - Room and which one are stored and sent apart (see In the order), and shown joined: "Living room, right".
   - **The last button depends on where measuring started** (2026-11-28). From a product page it adds the blind,
     with the installation choice on this screen: "Add Living room, right to cart, $189". From the cart it saves the
     window and goes on to "Choose its blind" (see The cart).
7. **Done (from a product page).** "Living room, right is in your cart", the blind with its photo, size and price,
   with "See your cart" and "Measure another window", and a link to the install guide for that mount ("See how an
   inside mount installs →", `install-brackets` or `install-outside`).

#### The guides in the drawer

The guides are the measuring and installing animations in `docs/redesign/animations/`; follow its `HANDOFF.md` for
porting them. What this drawer adds:

What the shopper picks decides the guide: window or patio door (Get ready), inside or outside (step 1), and sill or
no sill (the height step, windows only). All twelve measuring guides have a place:

| Screen | Window, inside | Window, outside | Patio door, inside | Patio door, outside |
|---|---|---|---|---|
| Room at the top | `measure-inside-depth`: one reading, at least 2 ¾ in | not asked | `measure-patio-inside-depth`: the top and in front of the handle, both at least 2 ¾ in | not asked |
| Width | `measure-inside-width`: three readings, the narrowest | `measure-outside-width`: across the trim, plus 2 ½ in each side | `measure-patio-inside-width`: three readings, the narrowest | `measure-patio-outside-width`: across the casing, plus 2 ½ in each side |
| Height, with a sill | `measure-inside-height`: three readings, the longest | `measure-outside-height`: line to the sill, as measured | `measure-patio-inside-height`: three readings, the shortest | `measure-patio-outside-height`: line to the floor, as measured |
| Height, no sill | `measure-inside-height-no-sill`: three readings, the longest | `measure-outside-height-no-sill`: line to the bottom of the trim, plus 2 ½ in | (no sill choice) | (no sill choice) |
| Done (link) | `install-brackets` | `install-outside` | `install-brackets` | `install-outside` |

- **Patio doors in the list and the cart:** the window line says so ("70 × 80 in · patio door · inside"). In the
  naming step, "Patio door" joins the "Which one" picks, so a living room's door reads "Living room, patio door".
- **Quick entry** rows default to a window; each row has Window / Patio door next to the mount, so Edit later opens
  the right guides. A sill answer isn't asked there: Edit asks it if the shopper re-measures the height.
- **Edit** reopens a window with its own kind, mount and sill answer, so the same guides play again.

- **The player** is the one the owner approved (`preview.template.html`): the caption above the drawing ("Step 2 of
  3", `aria-live`), the drawing left clean, a button per step, Pause and "Replay all steps". In the drawer the step
  buttons are numbered circles with the step name as their label (the caption already shows the name), so the row
  fits a 400 px drawer.
- **When it plays:** when its screen opens, once, resting on the last frame; it stops when the screen changes or the
  drawer closes. Reduced motion shows the steps as stills.
- **The fields never wait for the guide.** A shopper who knows the step types straight away.
- **Units:** the drawer's cm / in switch is the site's one switch (`rz-units`, `html[data-units]`) and redraws the
  guide.
- **Scripts load when the drawer first opens:** `scene3d.js`, `models3d.js`, then only that kind's scenes.
- **Example numbers stay in the guide.** The guides show their own example window (34 ⅞ in and so on). The
  shopper's numbers appear only in the fields and the answer line, never drawn over the guide.
- The old `article-measure-*.svg` and `product-forms-*` drawings leave the drawer. The full measuring guide stays one
  link away.

### The measuring drawer: quick entry (planner)

"Already have your sizes?" opens the same drawer as a short form, one block per window (reworked 2026-11-28, so
the cart can group it by room):

- First line: **Room** (a select with the same picks, ending with "Other…", which turns it into a text field),
  **Which one (optional)** (the same picks; empty means the room's only window), and **Covers** (Window / Patio
  door).
- Second line: Inside / Outside, **Width to make**, **Height to make**, and Depth (inside only).
- One cm / in switch for all blocks, "+ Add another window", and the primary button "Save 3 windows". Limits and
  missing depth show per block only when wrong. A link goes back to the guided steps.
- The sizes are the blind's own: an outside width already includes the overlap, so the form adds nothing
  (**my call**: a planner has done the arithmetic). The sill isn't asked, so those blinds carry no Sill property.

### The cart: your windows and their blinds (2026-11-28)

The shopper sees one place, the cart. Windows and blinds are still stored apart (see A saved window), but there is
no separate "Your windows" list or header control. The cart drawer is organised by window:

- **Heading line** counts with its denominator: "3 blinds for 6 measured windows".
- **Rooms**, each with its count, then one entry per window ("Left · 35 × 60 in · inside"; a room's only window
  shows just its size).
- **A window with a blind:** the blind's photo (64 px), its name, "+ Installation, $60.00" when on, its price, and
  three actions: Change sizes, Change blind, Remove blind. Removing the blind keeps the window.
- **A window without a blind:** "Choose its blind", the blinds that fit it, each with its photo, its number of
  colours and its price for this window. A blind that can't fit says why in one quiet line ("Premium blinds need a
  90 mm deep frame; this one is 83 mm"). Picking one opens that blind's page with the window ticked: the photos sell
  it, and one click adds it.
- **A window nothing fits** (too shallow for any inside mount): the yellow line with the reason and the fix
  ("Measure Office for an outside mount →").
- **An unfinished window:** where it stopped, and "Continue measuring →".
- **Below the windows:** "Measure another window" opens the measuring steps right in this drawer (a Back link
  returns to the cart), and "Enter several sizes at once" opens quick entry.
- **Footer:** Orbis, then a quiet line naming the windows that aren't in this order ("They stay measured for
  later"), then "Check out, 3 blinds, $797.90". Windows without a blind never block checkout.
- **Measuring from the cart ends on "Choose its blind"**: the window's sizes, the blinds that fit, priced for it,
  "See all living room blinds →" (the products' `room:` tags), and "Back to your cart".
- **Empty cart:** "Start with a window", a short line on why, "Measure a window", "Already measured? Enter your
  sizes", and "Shop all blinds →".
- **Header:** only the cart. Its count is blinds.
- **Product cards** (home grid, carousels, collection page): the price line becomes "$189.00 for your Living room",
  using the most recently used window that fits that product. If none fits or none exists: "From $145.00 CAD" as
  today. Computed in the browser from each product's width ladder, which the card needs as data.
- **Cart lines** carry everything measured (see In the order).

#### What each action does

| Action | Result |
|---|---|
| Remove blind | The window stays in the cart, with the blinds that fit it |
| Change sizes | The measuring steps open on that window. Its blind takes the new sizes, swapping the variant if the price step changed, and the saved screen says so with the price: "Its blind in your cart is updated too … Still $284.00." If the blind can't be made at the new size, it keeps the old size and says why in yellow |
| Change blind | The blinds that fit, as for a window without one; picking one replaces it |
| Rename (in the window's edit screen) | The line's room name changes with it |
| Forget a window (in its edit screen) | Asks first: "Its blind leaves your cart too." |
| A blind added on another device | It shows under its room name and becomes a window here on its own |
| Quantity | A window gets one blind, so there is no quantity stepper (**my call**). Two windows the same size are two windows |
| Check out | Buys the blinds. Windows without one aren't in the order; after the order, the windows stay measured for the next one. Without accounts the store can't show what was ordered |

### In the order: what each blind carries (2026-11-28)

Everything measured goes with its blind as **line item properties** (per blind, not cart attributes, which are one
set per order), keyed in the store's language as today's keys are.

**Everything the shopper entered shows** at checkout, in the emails, on the order and in the cart (under "Your
measurements" on each blind), so nothing at checkout looks like a number they didn't give. Each number they typed
sits next to the size we make from it, and the size says how it came from their numbers. **Only data that means
nothing to them is hidden**: the link to the saved window, keyed with `_` (the theme must filter it, as
`templates/cart.liquid` does; the cart drawer's script must too).

| Property (English / French) | Example | Shows | Notes |
|---|---|---|---|
| Room name / Nom de la pièce | Living room | everywhere | Existing key, now the room alone |
| Window / Fenêtre | Left | everywhere | New; when the room has several, or a typed name |
| Covers / Pour | Window, Patio door | everywhere | New |
| Mount Type / Type de montage | Inside | everywhere | As today |
| Depth / Profondeur | 3 ¼ in (83 mm), N/A outside | everywhere | As today |
| Handle clearance / Dégagement de la poignée | 3 in | everywhere | New; patio door, inside |
| Width measured / Largeur mesurée | 35 · 35 ⅛ · 35 ¼ in; or "23 in across the trim" | everywhere | New; exactly what they typed |
| Width / Largeur | 35 in, the narrowest; or "28 in, 2 ½ in past the trim each side" | everywhere | As today, the width to make; the value now says why |
| Height measured / Hauteur mesurée | 59 ⅞ · 60 · 59 ¾ in; or "49 ½ in, line to the bottom of the trim" | everywhere | New; exactly what they typed |
| Height / Hauteur | 60 in, the longest; "76 ⅞ in, the shortest, to clear the floor"; "52 in, 2 ½ in past the trim" | everywhere | As today, the height to make, with why |
| Sill / Rebord | Yes, No | everywhere | New; windows measured with the steps |
| _Window / _Fenêtre | w_8f3a2c | order only | New; links the line to its window |

- A blind from quick entry carries only what was typed: no "measured" lines, no Sill, and Width and Height without
  a reason.
- **For the owner:** Width and Height keep their keys so the workshop reads them as today, but their values now carry
  a short reason after the size ("35 in, the narrowest"). If anything reads those values by machine, keep the size
  alone there and move the reason to its own line.
- The French keys are proposed copy (owner item). New keys go in both locale files.
- Confirm on a test order that `_Window` stays on the order and out of the confirmation email.
- The store's Order confirmation template is customized to print every line property, so `_window` would show:
  it needs the property filter in `docs/redesign/email/notification-changes.md` §1 before the redesign ships
  (owner pastes it in admin; English and French). The shipping email's install link (§2) is deferred.

### Installing, specs and the two guide pages (2026-11-28)

The owner chose two guide pages over drawers only. Mockup: the canvas board "Guides and installing".

**Product page, "About this blind"** (direction A stays: the Specs card always open, then the answer rows):
- **Specs card** (redone 2026-11-28; static by the owner's rule: a spec is never animated or interactive). Flat
  drawings in the theme's colours, with every number set as page text, so they follow the inch / cm switch and the
  language:
  - **Width tile:** "20 ½ to 90 in", "52 to 228.6 cm, made to your window"; the blind with the widest it can be as a
    faint dashed outline behind it, arrows outward, and a range bar from 20 ½ in to 90 in.
  - **Height tile:** "Up to 84 in", "213.4 cm long, from 20 ½ in · stops at any height"; the blind part way down a
    window, faint dashed lines where else it can stop, up and down arrows at the bottom rail, and the full length
    marked beside it.
  - **Cassette tile:** the cassette end on under the top of the frame, its height and depth marked; "2.4 in high,
    2.3 to 2.6 in deep" (61 mm, 59 to 67 mm), and "An inside mount needs 2 ¾ in (70 mm) from the window to the front
    of the frame". Premium: 2.8 in (72 mm) high, 3 to 3.4 in (75.5 to 87 mm) deep, needs 3 ½ in (90 mm).
  - Then Operation (cordless, one hand), Fabric, Cassette material, Colors.
  - The card gets `id="product-specifications"`, so the depth field's "See product specifications" link lands.
  - The 3D spec stills drawn earlier are dropped.
- **Installation row** (2026-11-28, settled shape: reassurance plus a one-click opt-in, never a form). Closed: "Easy
  to put up yourself, or we install it for $60". Open:
  - **"Easy to put up yourself"** (strengthened 2026-11-28), "Three steps, about the same for an inside or an outside
    mount.": three stills from the guides, "1 Mark and drill", "2 Screw in the brackets", "3 Clip the blind on";
    one tick, "You need a drill, a screwdriver, a tape measure and a pencil"; then "Watch each step in our guide →" (How to install). Doing it yourself is the default and asks nothing of the shopper. If the owner
    knows a typical time per blind, it belongs in the subtitle.
  - **"Rather we do it?":** an installer photo (Unsplash, free licence, photo bAGo7O4prtY, until the store has its
    own), "Our installer puts it up for you: $60 a blind, in Montreal and on the North and South Shores.", and one
    secondary button, "Have us install it".
  - **After the click:** the panel turns light indigo: "We'll install your blinds", "Installation ($60) goes into your
    cart with each blind you add. You'll see it on the last measuring step.", and the way back, "I'll install them
    myself".
  - **Remembered** on the device with the windows (`rz-install`, **my call**: a flag, not per product), until undone.
  - **Applied at add to cart:** the last measuring step and the buying area's installation row start ticked ("Ticked
    because you asked us to install your blinds"), so installation joins the cart with each blind. Unticking it there
    applies to that blind only. Lines already in the cart are not changed by the click (**my call**; the cart has its
    own per-blind installation).
  - No guide player in the row: the guides play on How to install, so the product page loads no animation scripts.
- **What's in the box row:** the blind; 3 brackets, 6 screws and 6 wall anchors (a narrower blind: 2, 4 and 4);
  motorized blinds add the MagicRemote. Owner to confirm the counts against what ships.

**The whole section, as one family** (polished 2026-11-28):
- Every row has one shape: an answer sentence, a picture only where it helps, a short tick list, and at most one
  link. Closed, each row's line is that answer in a few words.
- One tile style (white, light border), one tick list (indigo check, 14 px), one link style. Indigo is only for ticks,
  measures and the installation opt-in.
- Each fact lives in one place: sizes and how it works in Specs (its list keeps Operation and Colors); materials and
  care in Materials & care; the box contents in the box row ("All the hardware to hang it comes in the box"); the Installation row lists only
  the tools the shopper brings. Never say "everything" is in the box: the tools are not.
- Row answers: box "All the hardware to hang it comes in the box."; installation "Three short steps with a few basic tools." with the tick "You need a drill, a screwdriver, a tape measure and a pencil"; delivery "Made to measure in 1 to 2 weeks, then free to your door." (closed: "Made in 1 to 2
  weeks; free shipping or free pickup"); warranty "Covered for two years, with 30 days to change your mind."; care
  "Light, strong and easy to keep clean."
- Onward (reworked 2026-11-28): at most one link per row, on its own line, so its arrow points only at its words:
  installation "Watch each step in our guide →", delivery "Shipping policy →", warranty "Refund policy →" (its 30 days still wait
  on the refund policy, an owner item); the box and care rows end on their last tick.
- One way to reach a person for the whole section, not per row: a single line under the last row, "Questions about
  sizes, installing or delivery? Call us at (450) 912-9327." (How to install keeps its own "if it doesn't roll
  smoothly" help.)

**How to measure page** (`/pages/how-to-measure`, template `page.measure`): title and lede, "Measure a window"
(opens the drawer) and "Already measured? Enter your sizes"; a bar with What are you covering, Mount, At the bottom
(sill), the unit switch and the tools; the two mounts explained with their last frames; then one block per step (the
guide in the player, the step's rule in words, "order the narrowest / longest"); a closing "Ready to measure yours?"
with the drawer button. The bar swaps every step's guide and words, using the drawer's guide table.

**How to install page** (`/pages/how-to-install`, template `page.install`): title and lede ("Your mount is on your
order confirmation, under each blind"), Your mount and unit switches, In the box and You'll need, then two blocks:
Put up the brackets (guide plus its six step names) and Clip in the blind (guide plus its three), then "If it doesn't
roll smoothly" (check every clip clicked and the brackets are level; the phone number) and "Rather not drill?".

**Everywhere else:**

| Where | After |
|---|---|
| Product page help pills and their two drawers | Gone; measuring is the drawer |
| FAQ "How do I measure?" (says the smallest of three) | Narrowest width, longest height, shortest for a patio door, then "How to measure →" |
| FAQ "Can I install the blinds myself?" | Two jobs, the tools, the $60 service, then "How to install →" |
| Home "How to order" step 2; "Your measurements, our expertise" | Each links How to measure |
| Footer | Help: How to measure, How to install, Contact |
| Default product template (curtain, installation service) | Drop the blinds' Installation tab; the service page links How to install |
| Blog "How to Install Zebra Blinds" | Short intro and a link to How to install, same address (live store write: owner's yes) |
| Blog "Home Blinds Installation… Playbook" | Overlap fixed to 2 ½ in; links both pages (live store write: owner's yes) |
| Shipping confirmation email | "How to install your blinds →" (store setting: owner's yes) |
| Assets | Retire the 12 measuring and mount drawings, 2 mount photos, the installation PNG and the 4 spec SVGs |

- The two pages must exist in admin (title, handle, template); creating them is a live store write.
- The header nav stays Catalog, Blog, Contact (**my call**: the footer, the FAQ and the product page reach the
  guides; a fourth nav item would crowd the header).
- Removing the blind from its brackets isn't covered by a guide, so the install page doesn't explain it until the
  owner says how.

### States to cover

| State | What shows |
|---|---|
| Empty | The invitation card and the "From" price on product pages; "Start with a window" in the cart |
| Partial | The window row with its next step, and the drawer resumes there |
| Doesn't fit | A yellow line with the reason and the fix, and the row can't be ticked |
| Out of range | In the drawer, the limit on that screen only, with the phone number |
| Storage unavailable (private mode) | Works for the visit, plus one quiet line: "Your windows won't be saved on this browser" |
| Added | Today's confirmation, naming the windows: "Added 2 blinds: Living room, Bedroom" |

## Settled elsewhere and kept

- The color swatches, tooltips, help pills, the installation row, Orbis, the payment row and "About this blind" stay
  as settled.
- The product page's settled line "Buying steps 1 to 4" and "Measurements carry over (`rz-measure`)" are replaced by
  this design once approved. Update the Settled list when it is.

## Left to the builder

- Where the width ladders come from for cards (a JSON block per product, or a metafield) and how to keep it light.
- Exact screen and field order inside the drawer's markup, and animation between screens (keep it short, respect
  reduced motion).
- Which fractions the size fields accept ("35 1/8", "35.125", "35⅛") and how the answer line writes them (to the
  eighth, as the guides do).
- The cart drawer's script prints every line property except `donation_type` (`src/js/lib.js`, `renderCartItems`).
  It must skip keys that start with `_`, as `templates/cart.liquid` already does, or `_window` shows in the drawer.
- How the room links pick blinds: the `room:` tags map to a collection or a filtered catalog.
- Whether to flag three readings that differ a lot (the guides say they "differ a little"); if so, as a yellow "check
  this" line, never a block.
- How cart "Edit" swaps a variant (a remove and add, keeping properties and installation together).

## For the owner

- The smallest size: the spec says 52 cm, but the price ladder starts at 10 in (already an owner item).
- The motorized depth rule (already an owner item).
- The quick-pick room names are proposed copy, in English and French.
- The motorized and premium price ladders go down as well as up (premium: $311 at 35 in, $230 at 36 in; motorized:
  $425 at 35 in, $395 at 36 in). "Priced for this window" shows whatever the ladder says, so check these first.
- Patio door heights (2026-11-28): the guides' example door is now 77 in, so its outside mount reads 83 in, under the
  84 in tallest blind (it was an 80 in door reading 86 in). A real 80 in patio door still needs about 86 in for an
  outside mount to the floor, so it gets the limit and the phone number like any other size out of range. Is a taller
  blind, or a rule to stop short of the floor, wanted for those?
- The drawer adds 2 ½ in (6 cm) on each side of an outside-mount trim width, as the guide does. Is that the store's
  rule for every blind?
- The guides' own open calls (the outside install, patio door details, box counts and bit sizes) stay with the
  animations' handoff.
