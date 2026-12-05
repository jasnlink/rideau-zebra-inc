# Phase 3 — Mockups for approval

> The brand, voice and component standards now live in [../design-system.md](../design-system.md). Where this file
> and that one disagree, that one wins. Mockups resume after its clean-up steps 1–2.

Mockups: https://claude.ai/artifact/Y85AzsuEWZNcffLuoe6ZZw (private until shared). The canvas has home, collection
and product, each at 1440 and 390 px, in English like the live site.

## Settled: don't change without asking

The owner has settled these. When a change comes in, change only what it names. If it would touch anything on this
list, or a request could mean more than one thing, ask first. When the owner settles something new, add it here.
When they reverse something, replace its line. The dated sections below keep the history and the detail.

**Every page**
- The theme's look as it is: tokens, `rz-*` components, colours, type, buttons, header and footer. Change structure,
  copy and behaviour only (2026-11-25).
- No content section is removed without asking. Reordered sections are re-fitted, and each block ends in a next step
  (2026-11-26).
- Text links that navigate end with an arrow after the words; phone and email links stay plain (2026-11-26).
- Expanders use the theme's plus that turns into an ×, never the browser's triangle (2026-11-26).
- Grey and white bands alternate, so no two neighbouring sections share a background (2026-11-26).
- Every color swatch shows its name in a dark tooltip on hover and focus (2026-11-27).
- Every product card shows its color as a chip on the photo, with the fabric texture (2026-11-26).
- Every product photo that opens a blind switches to the blind's second photo (open/closed) on hover: product cards,
  the compare cards and the other-colour tiles. No zoom on top of it (owner, 2026-12-05).
- The shop menu slides down as it opens and lifts away as it closes (2026-12-05).
- Measuring panel: on phones and tablets the next-step bar floats at the bottom the whole time; on desktop the button
  follows the screen's last line instead of sitting at the bottom of the window (owner, 2026-12-05).
- The footer carries the site's structure: Shop, By room and What you need, Help, Advice (the blog's guides), Company
  and Policies, with the phone, email and showroom line above them (owner, 2026-12-05: "all 3 and any other thing").
- Header: "Catalog" opens the shop menu, with by room, by need and the collections (2026-11-26).
- Pages that end on a call to action end on one: "Ready to start?", a line on measuring, Measure a window and See the
  blinds (`component.cta-statement`). The separate "Discover our selection today / Shop now" is gone (2026-12-04).
- Free shipping across Canada, and free pickup in Montreal or Longueuil (2026-11-27).
- The booking calendar loads as its card comes into view and opens slowly (the box grows over 900ms), with no large
  placeholder held in advance; while it loads, the calendar's outline breathes in grey with one line saying so, and if
  it fails, a link opens it in a new tab (owner, 2026-12-05). It is the owner's Google Calendar booking page (link given 2026-12-05).
- Timing: no calendar dates anywhere (the process isn't standard enough for one). Every surface says "Most orders
  arrive within 3 weeks", that we call or email to confirm the details when an order comes in, and that we email when
  it's ready or on its way, with tracking when it ships. "1 to 2 weeks" is gone everywhere (2026-11-29).

**Home**
- A small hero with only the headline, then the product section right away (2026-11-25).
- The conversion order in "Conversion order and polish", with Shop by room after the reviews (2026-11-26).
- "Our products" shows every frontpage product with nothing to click, stacked by kind, full width, in the carousels'
  order: each kind has its name (rz-h2), its one line and "See all N", then its cards (square photo, colour chip,
  1 / 2 / 3 columns). Kinds with one product share the last row. The "Shop by type" carousels are folded into it and
  gone from the page, with their second payments band; kinds are never mixed side by side (2026-12-05; replaces "One
  carousel per collection").
- The product rows share one heading: every kind in Our products, every Shop by need carousel and "Shop by room" is
  an rz-h2 (36 / 24) on the left, with "See all N" on the right where there is a collection. There is no visible
  "Our products" or "Shop by need" heading or line: the products are evident (owner, 2026-12-05); both stay as
  screen-reader headings. Every other section (reviews, the 3 steps, featured project, FAQ, What sets us apart,
  Orbis, the photo stories, the blog) keeps its original centred heading with no added line, in Title Case in
  English, as on product pages (2026-12-05; replaces "One heading system from Our products down").
- Product card titles are rz-h4 everywhere, so a group's name is never smaller than its cards' titles (2026-12-05).
- "Shop by need" after the reviews: one carousel per need, the catalogue's five (Sleep in, Daylight with privacy,
  Windows you can't reach, A bright, airy room, Under $150), each with a cover slide and square cards with the colour
  chip; then Shop by room. The carousels came back by need, not by type (owner, 2026-12-05: "just another angle to sell
  our products").
- "After you order" under the home page's 3 steps too, with "Choose your blinds ↑" back to Our products (2026-12-05).
- Payment logos sit on the brand band, not as a loose row (2026-11-26).

**Collection**
- One page with every collection stacked, one under the next (2026-11-26).
- The page head names the address and stays compact: "Catalog", a collection's name, or a room or need's store
  title ("Bedroom blinds"), with one line under it (what it is, or "5 blinds for the bedroom · Show everything") and
  "‹ Catalog" above it off the main catalogue. Desktop: left-aligned over the panel and the blinds, the promise as one
  line of three on the right (made to measure, most orders within 3 weeks; free shipping across Canada; free pickup in Montreal or
  Longueuil). Phones: centred, the promise shortened to one line (2026-11-29).
- One collection's address opens with that collection first, under the page head (its own heading folds into it),
  then "More collections" with the rest; it is marked in the panel. This replaces "scrolled to its section"
  (2026-11-29).
- On phones, a collection's or a room or need's address shows the compact bar in place of the icon band, right under
  the head and sticky from there, so that collection's blinds start above the fold. On a collection's address the bar
  leads with the collections (hers first, marked), on a room's with the rooms and needs (2026-11-29).
- On phones, off the main catalogue (or with a pick on), the bar starts with an "‹ All" tile back to the whole catalogue;
  the head's "‹ Catalog" link and "Show everything" are desktop only (2026-11-29).
- Browse opens right under whatever is above it: under the bar while the bar shows, under the header at the top of
  the catalogue; its close button is the 32 px icon-button variant (2026-11-29).
- Browse adapts to the address: "You're in Blackout zebra blinds." under its title; on a collection's address the
  collections come first, hers marked with the brand-50 fill and a check (2026-11-29).
- After the collections, on every catalogue address: "What our customers say" (the rating once, the three Google quotes
  as written, a swipe row on phones), then "Questions about <the page>" with the theme's FAQ word for word, ordered by
  the address (motorized first for motorized, child and pet safety first for bedrooms and blackout), the first open,
  ending "Another question? Call or text (450) 912-9327." The phone bar stops sticking where the collections end
  (2026-11-29).
- After the collections, the full order, each band alternating white and grey: Compare the types (a table, the current
  collection highlighted; only matching collections on a room or need), What our customers say with "As mentioned by"
  logos, How ordering works with "Most orders arrive within 3 weeks" (no date; step 3 is the home page's own "We do the
  rest", word for word: taken care of, without the detail), the FAQ, Help (book a call, call or text,
  email, the showroom; it replaces the small "Not sure which color?" card), Guides (how to measure, how to install,
  the article that fits). Every section ends in a next step. The page's SEO: one h1 per address, a crawlable link for
  every pick and collection, breadcrumbs, product list and FAQ structured data, no review stars markup (2026-11-29).
- "Find your blinds" offers ready-made shortcuts, one pick at a time, each one a collection in the store (2026-11-26).
- "Find your blinds" on desktop: the left panel, one card in three parts: the rooms as the Catalog menu's photo tiles,
  what you need as a hairline list (brand-50 fill and a check on the pick), then the collections in the same list
  (2026-11-29).
- On phones and tablets: under the title, a white "Find your blinds" band: the serif heading with a compact outlined
  "Browse" button on its right, then every pick as round 56 px photo icons in two rows that swipe sideways (rooms and
  needs in the most common order, a thin rule, then the collections), with short names (Sleep in, Daylight, Hard to
  reach, Bright, airy, Under $150). Once she scrolls past them, the same picks become one bar under the header: two
  rows of compact photo chips (32 px) that swipe together, and Browse in its own segment on the right (a dark round
  icon over "Browse", set apart by a rule). Browse opens the whole catalogue menu (full names and hints, photos) over
  a dimmed page. The header stays in place; the promo bar shows only at the very top (2026-11-29).
- The phone menu and the catalogue's picks are one set: the same groups and names. On the catalogue a menu pick turns
  it on and closes the menu; from another page it opens the catalogue with that pick on (2026-11-29).
- No "Measure your window" button on product cards: the shopper sees the product first (2026-11-29).

**Product**
- Curtains: three animated measuring guides (the track's width; the drop from a track on the wall; the drop from a
  track on the ceiling) on the How to measure page (#curtain). The curtain's page keeps its "How to measure for a
  curtain" link (2026-11-29). Curtains are cut to order: width and drop are adjusted to the window; the product's
  sizes and prices aren't entered in the store yet (owner, 2026-11-29). Priced by width, like the blinds: the drop doesn't
  change the price, as the blinds' height doesn't (owner, 2026-11-29). The numbers (4 in above the trim, 8 in past
  it, 1/2 in off the floor) are common practice until the owner confirms them.
- Order area: title, stars, "From $145" and the four promises under it (made to measure, most orders within 3 weeks;
  free shipping across Canada; free pickup in Montreal or Longueuil; 30-day returns, 2-year warranty), the description,
  "1. Choose your color", "2. Your window", installation, Orbis, the price and the main button, the payment cards and
  "Secure payments". The main button measures first: "Measure a window", then "Continue measuring", then "Add 2 blinds
  to cart" (2026-11-29).
- The buy bar, for the shopper who has decided (not a section index): whenever the main button is out of view, from
  the top of the page until the button comes into view and again once it has scrolled away, to the end of the page
  (owner, 2026-12-04: the first screen had no way to start measuring). Desktop keeps its room under the header so it never
  covers the photo or the title; the title is 36 px there, the description stays. The desktop bar is 56 px tall at
  every width (2026-12-04): a 36 px photo, 32 px swatches, a 40 px button, the status line on one line.
  Desktop: under the header, flush; photo, name, stars; the current color named and up to six more as
  swatches ("+N" past that); the price over one quiet line (free shipping, 30-day returns); the button. Phones: at the
  bottom, two slim rows (name and price; colors and a 40 px button), "+N" past four colors, no badges; the bottom adds
  the safe area (viewport-fit=cover). The same words as the main button in every state (2026-11-29).
- Gallery on desktop: all six media stacked full size down the left, as live. No viewer, no grid. On phones: the swipe
  carousel with six thumbnails (2026-11-27).
- Buying area: step 1 fabric swatches, then "Your windows": one invitation before anything is measured, then the
  measured windows as rows to tick, each priced for this blind and showing its blind in the cart with its photo. Then
  the summary, Add to cart and the compact payment row. Replaces the old steps 2 to 4 and `rz-measure` (approved
  2026-11-28; detail in `docs/superpowers/specs/2026-11-27-measuring-windows-design.md`).
- Measuring happens in the side drawer, one question per screen, each with its animated guide; the drawer does the
  arithmetic (narrowest, longest, overlap) and names windows by room and "which one", always with "Other…"
  (2026-11-28).
- The cart is where windows live: windows by room, each with its blind or the blinds that fit it; no separate "Your
  windows" list or header control (2026-11-28). Each window shows once, with its blind and/or its curtain under it;
  products that aren't for a window go under "Also in this order"; the checkout button says "blinds" only when
  everything is a blind, otherwise "items" (2026-12-02).
- Everything the shopper entered goes into the order as line properties and shows at checkout; only the window link
  is hidden (2026-11-28).
- Unit switch: the small, light pill (2026-11-26).
- About this blind: the four highlight rows, the always-open spec card, then five answer rows. No tabs (direction A,
  2026-11-27).
- Specs card: static flat drawings in the theme's colours (width range, "stops at any height", the cassette); never
  animated or interactive (2026-11-28).
- Installation row: reassurance (three steps, what it takes, the phone) plus a one-click "Have us install it" opt-in,
  remembered and applied when each blind is added. Never a form or a radio choice (2026-11-28).
- Two guide pages, How to measure and How to install, rather than drawers only (2026-11-28).
- The page promises 30-day returns, and the store's refund policy is to be updated to match (2026-11-27).
- The page order in the 18-row table under "the overview in buying order" (2026-11-27).
- Compare cards: the photo and name open the product, there is one link at the bottom, and swatches on every card
  (2026-11-27).
- Other colors: "Four colors, one price", a carousel with a line on each color (2026-11-27).

## The look does not change (decided 2026-11-25)

The mockups use the current theme as it is: the `tailwind.config.js` tokens and the `rz-*` components in
`input.css`.

- **Page and cards:** cool grey page (`surface-100` and `rz-gradient-surface`), white bordered cards (`rz-card`,
  6 px radius).
- **Indigo** (`brand-600`) stays on the promo bar, stars, cart badge, selected swatches and mount diagrams.
- **Buttons:** black uppercase primary buttons, white outline secondary buttons.
- **Type:** bold STIX Two Text headings, light (300) Archivo body text, uppercase overlines.
- **Header:** translucent, with a shadow, uppercase light navigation and the round black cart button.
- **Footer:** near-black.

No token changes are planned. Shared snippets are built from the existing components.

## What the mockups change: structure and copy only

**Home**
- **Hero:** stays small (about 300 px on desktop, 200 px on phones), with only the headline over the photo, so the
  products start right below. With a catalogue this small, a tall hero delays the products and pulls people away from
  buying.
- **Order:** press logos, then the products, as today.
- **Products:** "Our blinds" shows the eight cordless blinds in the current product-card style, with "See more
  details" plus an arrow.
- **Shop by type:** five compact tiles after the products: Standard, Motorized, Blackout zebra, Solid blackout and
  Premium, each with a one-line purpose, a "From" price and "See all N" plus an arrow.
- **Steps:** the three steps keep their style. The copy now says what happens, including the 1 to 2 week lead time and
  Montreal pickup, both from the site's FAQ.
- **Help:** "Not sure where to start?" keeps the free call and adds call or text, email, and the showroom.
- **FAQ:** the theme's own expander (`component.faq`): a plain `icon-plus` on the right that rotates 45° into an ×.
  No browser triangle and no circled plus/minus. "How can I contact you?" is replaced by the installation question, since contact has its
  own block.
- **Kept as they are:** the FM 103.3 project, the Google reviews and the footer.
- **Removed:** nothing. The product overview and the other sections came back on 2026-11-26 (see "Every live section kept").

**Collection**
- The current catalogue title style, with a collection list on the left on desktop (counts included).
- On phones, a "Collections" button opens a sheet.
- Cordless and motorised buttons, the current product cards with a colour square, and a "Not sure which color?"
  strip (text a photo, or book a call).

**Product**
- The current cards, swatches, indigo mount diagrams and measurement layout.
- **Added:**
  - Numbered card titles (1 to 4).
  - A price under the title that follows the real width ladder, also shown above Add to cart.
  - A minimum-width message.
  - A motorised link under the colours.
  - The one-blind-per-window note and a help line.
  - A sticky Add to cart bar on phones.
- Installation and Orbis stay as they are.

## Rules for buttons and controls (apply in the build)

- **Two-way switch** (Cordless / Motorized, cm / in): one outlined control with the selected side filled black.
  - Buttons with `aria-pressed`; each side at least 38 px inside a 44 px control.
  - Never two separate buttons with equal weight.
  - On phones it takes its own full-width row.
- **Text-only links** that lead somewhere ("See more details", "See all", "Book a visit", "our guide") end with an
  arrow icon after the words. Phone and email links stay plain.
- **FAQ and other expanders** use the theme's `component.faq` pattern (plain plus rotating into an ×), never the
  browser's disclosure triangle.
- **Actions** use the theme's buttons: black uppercase primary, white outline secondary, at least 44 px tall. Use one
  primary per area.
- **Help pills** ("Choosing your mount type", "Measuring tips & help"):
  - Keep the current pill look, but at least 36 px tall, with an SVG info icon rather than a ⓘ character.
  - They open a dialog (`aria-haspopup="dialog"`).
- **Colour swatches** are links to the other colour products (`aria-current` on the one shown), 64 px, as today. They
  are buttons only in the mockup.
- **Mount** is a real radio group; the whole card is the label.
- **Orbis amounts**:
  - Pick one or none: the selected amount has the indigo border and `brand-50` fill, and tapping it again clears it.
  - Each amount shows its dollar value once the price is known.
- **Add to cart is never silently disabled.**
  - On tap it names what is missing ("Enter your width and height in step 3…").
  - On success it confirms the add and says how to order the next window.
  - The phone's sticky bar repeats both messages.
- **The Collections sheet** is a dialog: move focus into it, close on Escape, and return focus to the button. The close
  button is 44 px with a label.
- **Hover and focus:** hover states come from the theme's classes (`hover:bg-brand-500` and so on). Every control keeps
  a visible keyboard focus ring.

## Check with the owner

- **Dove White Premium starts at $135,** below the standard zebra ($145). Check the variant prices.
- **Approximate swatch colours** for Slumber White, Dove White, Silver Birch and Simply White. The store has no
  correct colour data for them yet (Phase 2, stage 2).
- **Showroom address:** shown as a placeholder.

## Rebuilt on the design system (2026-11-26)

After clean-up steps 1 to 7, the three pages (1440 and 390) use only the components in
[../design-system.md](../design-system.md).

- **Layout:**
  - The 1280px `rz-container` with 16 / 32px gutters, as in the theme.
  - The three section spacings.
  - Product grids at 1 / 2 / 3 columns.
- **Type:** the theme's sizes:
  - `rz-h1` 30 / 36 / 48 for page and centred titles.
  - `rz-h3` 20 / 24 / 30 for card titles.
  - `rz-title` (sans medium 18) for card and form titles.
- **FAQ:** the plain `icon-plus` that turns into an ×, with `content-tertiary` rules. The circled plus and minus are
  gone.
- **Controls:**
  - Swatches, mount and donation amounts use `rz-option-tile`.
  - Cordless / motorized and cm / in use the two-way switch (44px).
  - Install is the checkbox row card with `icon-success`.
  - Help pills keep the theme's black "i" dot, with a 36px target.
- **Links and buttons:**
  - Navigational links are `rz-link font-semibold` with `icon-arrow-right`.
  - Buttons carry an icon and a verb.
  - "View the project" is `rz-btn-secondary` (indigo), as on the site.
- **Collections drawer:** on phones it is now the shared drawer from the right (scrim, labelled close button), not a
  top sheet.
- **Vocabulary:** collection names follow section 3 ("Zebra blinds", "Solid blackout shades"…). Prices use the price
  snippet's formats: full "$145.00 CAD", short "$1.45" for add-on amounts. There is one review count.
- **Customer quotes** are shown in full, as written.
- **Proposed copy, for approval:**
  - the product description ("Alternating sheer and opaque bands…")
  - the step texts
  - the shop-by-type lines
  - "Not sure which color?"
- **Kept until the owner decides:** the home h1, and the claims in section 12 (warranty, $60 installation,
  "free pickup").

## One carousel per collection (2026-11-26)

On the home page, the "Shop by type" tiles are replaced by one product carousel per collection: Zebra blinds,
Motorized zebra blinds, Blackout zebra blinds, Solid blackout shades, Premium zebra blinds and Curtains.

- **Curtains and the camping chair (decided 2026-11-26):** the Silken White curtain gets its own Curtains row (its
  room photo as the cover, "A sheer curtain on its own track, for a soft, airy room." as proposed copy). It stays
  out of "Our blinds", since it is not a blind. The camping chair stays off the home page; it is reachable through
  the catalogue and the Outdoor collection.

- **Order:** the "Our blinds" grid of all eight blinds stays first, right after the logo bar, so the products still
  come first. The carousels follow it. A product can appear in both; to the customer the grid is the offer and the
  rows are the way to compare by type.
- **Above the rows:** the "Shop by type" group header and its line ("Soften the daylight, darken the room, or raise
  them with a remote.").
- **Each row:**
  - the collection name in the serif (`rz-h2`) with "See all N" plus an arrow on the right
  - a cover slide first: a tall photo with a dark gradient, the colour dots ("4 colors"), the collection's one-line
    purpose in the serif and its "From" price
  - then its products in the current product card (square photo, serif title, stars, "From", "See more details")
- **Size:** 376 px slides on desktop (about three and a half in view, the next one peeking in from the right edge),
  300 px on tablets, 80% of the width on phones.
- **Controls:** a thin progress bar and two round black arrow buttons (`rz-icon-btn`, 44 px, labelled per row, such
  as "Show more zebra blinds"), greyed at either end. Rows that fit on screen show no controls, so on desktop the
  three small collections are a still row. Phones swipe. No autoplay; the photo zooms slightly on hover.
- **Build:** a CSS scroll-snap track (swipes and scrolls with the keyboard without a library) and a few lines of JS for
  the arrows and the bar. The rows come from the collections, so a new collection gets a row without a code change.
- **Cover photos** come from each collection's image. Blackout zebra, Solid blackout and Premium have no room photo of
  their own, so for now they use their product photo, which repeats next to the card. Ask the owner for one room
  photo per collection.
- **Colour dots** for the four colours the store has no colour data for are approximate (see "Check with the owner").

## Colour chip on every product card (2026-11-26)

Every product card (the home grid, the collection carousels and the collection page) shows its colour on the photo:
a white chip in the bottom-left corner with a 24 px swatch and the colour name ("Snow White"). The colour reads at a
glance, before the long product title. It replaces the small swatch row under the stars on the collection page, so
there is one card everywhere.

- The chip is `aria-hidden`; the title already names the colour.
- **The swatch is the fabric, not a flat colour:** a 28 px square of the real texture with a `content-tertiary`
  (#a8a29e) edge, so white fabrics stand out from the white chip. The collection covers use the same textures as
  round dots with a light ring.
- **Where the textures come from:**
  - Snow White, Slate Gray, Midnight Black and Taupe Beige use the store's own swatch images (`custom_filters.texture`,
    copied to `rz_v2.swatch_image` in stage 0).
  - Silver Birch uses a crop of the store's own close-up of the fabric.
  - Slumber White, Simply White, Dove White and Silken White have no swatch photo, and crops of their product photos
    showed the blind rather than the fabric. They use generated woven textures, made with a small script: a fine
    twill for Slumber White and Simply White, and a linen-like plain weave for Dove White. The Silken White curtain
    has no weave at all: smooth silky cloth with two soft drape folds and a light sheen. They are drawn soft (rounded threads, smooth shading, no grain) and at chip size (64 px, sharp
    at 2x), so the browser doesn't shrink them into a gritty pattern. These can be uploaded as `rz_v2.swatch_image` in
    Phase 2, stage 2, or replaced by real swatch photos if the owner has them.

## Every live section kept (decided 2026-11-26)

The owner's rule: the home page keeps all of the live page's content. Sections are restructured or restyled, never
dropped without asking. The redo plan's removals (the second video band, the product overview) are cancelled: the
video band is a break between content, and the overview answers the questions people have before they buy.

**Order on the home page (the live order, with the new top):**

1. Promo bar, header, small hero, press logos.
2. "Our blinds" grid, then one carousel per collection.
3. Accepted payments: the brand band with the store's payment icons.
4. The 3 steps.
5. The FM 103.3 featured project.
6. The "Transform your decor" video band with "Shop now".
7. Reviews.
8. FAQ.
9. What sets us apart: the six benefits with the theme's line icons.
10. The brand band "Discover our selection today" with "Shop now".
11. The Orbis Canada partnership with its three numbers.
12. The product showcases:
    - "Your measurements, our expertise", "Effortless operation" (video) and "A breeze to clean" (video).
    - The brand band "Experience the perfect balance…".
    - Three features: aluminum frame, polyester weave, cordless.
    - "Let more light into any space".
    - The dark band: "Or keep it out." and "Your choice."
    - The wide photo statement.
    - The "Quality you can trust" video band.
13. The three newest articles, "Expert Advice and Ideas for Your Space".
14. The mission line.
15. Help, in place of the live call scheduler, last before the footer.

**Copy:** as on the live site, except two buttons that now name their object: "Read the article" and "See the rest of
the articles" (were "Read" and "See the rest"), for approval.

**Build:** the videos show a still frame first and load and play only when they scroll into view, so the page stays
light on phones. Measured in a local render: about 23,100 px at 1440 and 27,900 px at 390 (live today: 29,309 px on a
phone).

## Conversion order and polish (approved 2026-11-26)

Every section stays. The order now follows the buying decision instead of the live page's history: offer, proof,
reasons to buy, how the blinds work, more proof, final call to action, help and objections.

1. Promo bar, header, small hero, press logos.
2. "Our blinds" grid.
3. **Reviews,** right after the products, with "Read all reviews on Google" plus an arrow.
4. One carousel per collection.
5. The 3 steps, with "Choose your blinds" plus an arrow (to the grid).
6. **What sets us apart,** now a 3 × 2 grid with the theme's line icons at 64 px (was two tall columns at 96 px):
   about 940 px tall at 1440 instead of 1,391.
7. "Transform your decor" video band.
8. Product showcases, the "style and functionality" band, the three features, "Let more light in", "Or keep it out." /
   "Your choice.", the wide photo and the "Quality you can trust" video.
   - "See the cordless blinds" under "Effortless operation" and "See the blackout blinds" under "Or keep it out.".
9. FM 103.3 featured project.
10. Orbis Canada.
11. "Discover our selection today": the final call to action.
12. **Accepted payments,** directly under it, in `brand-700` with a light top rule so it reads as the end of that band.
13. Help ("Not sure where to start?").
14. FAQ.
15. Latest articles, mission line, footer.

**Polish:**
- **Video bands:** the hero's 50% scrim, so the white headline reads on any frame.
- **Buttons:** "Shop now" becomes "Shop all blinds" plus an arrow, following the button rules. This is proposed copy.
- **Spacing:** the old overview's own gaps (144, 192 and 256 px) are replaced by the three section spacings:
  - `rz-section-gap` for content
  - `rz-section-gap-lg` for the statement bands and the dark "Your choice." band
  - 96 px between showcase blocks on desktop, 64 px on phones

**Decided and open:**
- **Mission line (decided 2026-11-26):** it keeps the sentence and gets the live code's commented-out "Read our
  mission" link, with an arrow, pointing to the Our Story page. The footer keeps its copy of the sentence.
- **Benefit claims:** "10+ years" and the 2-year warranty wait for the owner with the other claims.

**Measured** in a local render: about 22,400 px at 1440 and 27,150 px at 390, with no sideways overflow.

## The sections support the order (2026-11-26)

Reordering left runs of same-looking sections with nothing to do at the end. Within the theme:

- **Every content block ends in a next step:**

  | Block | Next step |
  |---|---|
  | Reviews | "Read all reviews on Google" |
  | Steps | "Choose your blinds" (to the grid) |
  | "Your measurements, our expertise" | "Read our measuring guide" |
  | "Effortless operation" | "See the cordless blinds" |
  | "A breeze to clean" | "See the colors" (to the grid) |
  | Three features | "Compare the blinds by type" (to the carousels) |
  | "Let more light into any space" | "See the zebra blinds" |
  | "Or keep it out." | "See the blackout blinds" |
  | "Quality you can trust" band | "Shop all blinds", like "Transform your decor" |

  "What sets us apart" leads straight into the "Transform your decor" band and its button.
- **Grey and white bands alternate,** so no two neighbouring sections share a background (the theme's
  `rz-gradient-surface-white` band, as the featured project, Orbis and help already used):
  - **White:** reviews, steps, Orbis, help, articles.
  - **Grey:** the grid, carousels, benefits, showcases, features, featured project, FAQ, mission.
  - The featured project moves to the grey page so it no longer merges with the white Orbis band after it.
- **Measured** in a local render: about 22,530 px at 1440 and 27,460 px at 390, with no sideways overflow.

## Payment logos wherever products are (approved 2026-11-26)

The theme shows payment logos in two forms, and the mockups now use both where they belong:

- **The compact trust row** (the product page pattern, `product.v2` under Add to cart):
  - the store's payment logos at 32 px
  - the green `rz-btn-trust` pill, "Secure payments | Powered by Shopify", with `icon-secure`

  It now appears:
  - under the home "Our blinds" grid, right under the first prices
  - once under all the home carousels, not per row
  - under Add to cart on the product page; the mockup had left it out, and the live page has it
- **The full band** stays in two places only:
  - the home page's final call to action
  - the footer's "Shop with Confidence" band (`sections/footer`). That band is at the top of the footer on every
    page; all three mockups had left it out, and it is now back on home, collection and product.

Repeating the full indigo band after each product area would break up the page and wear out the colour; the compact
row sits next to the products without crowding them.

**Frames:** heights now match a local render of each page:

| Page | 1440 | 390 |
|---|---|---|
| Home | 22,950 | 28,050 |
| Collection | 2,450 | 3,800 |
| Product | 3,300 | 3,700 |

The product frame had been too short (3,000 at 1440).

### Home: the logos on the brand band (revised 2026-11-26)

On a wide screen the compact row (white logo chips plus the green pill) looked loose on the grey page. On the home
page the logos now use the live home page's own pattern instead: the full-width brand band ("Accepted Payments"
overline plus logos, `bg-brand-700 rz-gradient-brand`), right under the "Our blinds" grid and once under the
carousels. The compact row stays under Add to cart on the product page, where it sits in a narrow column as it does
today. Frames: home 22,850 at 1440 and 28,000 at 390.

## Collection page: every collection laid out (2026-11-26)

The collection page no longer hides collections behind clicks. The Cordless / Motorized switch and the phone
"Show collections" drawer are gone.

- **One page, every collection, in the home page order:** Zebra blinds, Motorized zebra blinds, Blackout zebra blinds,
  Solid blackout shades, Premium zebra blinds, Curtains, Outdoor. Each has the group header (rule, serif name, its
  one-line description, "4 colors") and its product cards.
- **One collection under the next** (corrected 2026-11-26: the user wants the small collections stacked, not side by
  side). Every collection starts its own row with the same three-column card grid, even with one product.
- **Getting around:** see the collections card below.
- **Title:** "Catalog", matching the header link. Proposed subline: "Every blind, shade and curtain we make, by
  collection. Made to measure, and most orders arrive within 3 weeks, delivered to your door or picked up in Montreal."
- **For the build:** each collection's own URL shows this same page with that collection first (changed 2026-11-29,
  see the Settled list), so links and SEO keep working.
- **Open items:** the camping chair's photo and price come from the store (placeholder in the mockup), and the Outdoor
  line "For the patio and the campsite." is proposed copy.
- **Frames:** collection 7,800 at 1440 and 12,100 at 390.

### "Find your blinds": ready-made shortcuts by need and by room (2026-11-26)

A first version let people combine picks across four groups (light, how it opens, room, color). The user turned it
down: with a catalogue this small it narrows to nothing in two clicks. It is replaced by ready-made shortcuts, written
from the customer's side, picked one at a time.

- **The shortcuts (proposed copy), each with its count:**

  | Shortcut | Hint | Shows |
  |---|---|---|
  | Show everything | Every collection, every color | all 14 (the default) |
  | Sleep in, even in summer | Blackout for bedrooms | blackout zebra, solid blackout (3) |
  | Daylight with privacy | Zebra bands you shift to let light in | zebra, motorized, premium (9) |
  | Windows you can’t reach | Motorized, raised with a remote | motorized (4) |
  | A bright, airy room | Light whites and the sheer curtain | Snow White (both), Dove White, the curtain (4) |
  | Under $150 | Cordless zebra blinds from $135 | zebra, premium (5) |

- **By room (added 2026-11-26), in the same card and still one pick at a time:** Bedroom (blackout and the curtain, 4),
  Living room (zebra, motorized, premium, the curtain, 10), Home office (zebra, motorized, premium, 9), Patio door
  (zebra and motorized, which the titles say are for patios, 8). Smaller two-column tiles; the line above the
  products reads "4 for the bedroom".
- **Look:** a white `rz-card` with the serif heading "Find your blinds" ("Pick what you need, or the room."), small
  uppercase labels "What you need" and "By room", and one full-width option tile per need
  (`rz-option-tile-text`: indigo border and brand-50 fill when picked), title over a one-line hint, a check when picked. No product counts on any pick (owner, 2026-12-04).
- **What the page does:** only the products for that shortcut stay; a collection with none steps aside. A line above
  the products says what is showing ("3 for “Sleep in, even in summer”") with "Show everything".
- **The collections have their own section:** on desktop, a second card under the shortcuts lists every collection,
  jumping to its section, with what it has under the current shortcut (dimmed at zero). On phones and tablets they are
  the links under the title, and the shortcuts card sits above the products (two columns on tablets).
- **The left column fits the screen** (937 px at 1440 × 1000) and stays in place while the products scroll.
- **Data for the build:** each shortcut is a rule on product data (light, how it opens, color family, price), kept in
  a metafield or tags, so a new product joins the right shortcuts without code. The owner should confirm the list.

## Every shortcut is a collection; shop menu; shop by room (2026-11-26)

The user confirmed the room mapping and asked for a collection per shortcut, a pick for the home page, and a wider nav.

### Collections created in the store (2026-11-26, with the owner's yes)

Created on rideauzebra.ca as automatic collections and published to the online store (the same channel as the
type collections). Each fills itself from a product tag, so a new product joins by being tagged. Nothing links to
them until the new theme ships; they are reachable by URL.

| Shortcut | Collection | Handle | Rule | Products |
|---|---|---|---|---|
| Sleep in, even in summer | Blackout blinds | `blackout-blinds` | tag `need:blackout` | 4 |
| Daylight with privacy | Blinds for daylight and privacy | `daylight-privacy-blinds` | tag `need:daylight` | 9 |
| Windows you can’t reach | Motorized zebra blinds (existing) | `zebra-blinds-motorized` | existing | 4 |
| A bright, airy room | Bright, airy rooms | `bright-airy-rooms` | tag `need:bright` | 4 |
| Under $150 | Blinds under $150 | `blinds-under-150` | tag `product-type:zebra-blinds` and a variant under $150 | 5 |
| Bedroom | Bedroom blinds | `bedroom-blinds` | tag `room:bedroom` | 5 |
| Living room | Living room blinds | `living-room-blinds` | tag `room:living-room` | 10 |
| Home office | Home office blinds | `home-office-blinds` | tag `room:home-office` | 9 |
| Patio door | Patio door blinds | `patio-door-blinds` | tag `room:patio-door` | 8 |

- **Tags added** (nothing removed) to the 14 active blinds: `need:daylight` on the 4 standard and 4 motorized zebras
  and Dove White; `need:bright` on both Snow Whites, Dove White and the curtain; `need:blackout` and `room:bedroom` on
  Slumber White, Sweet Dream Black, Simply White and Silver Birch; `room:living-room` on the zebras, motorized, Dove
  White and the curtain; `room:home-office` on the zebras, motorized and Dove White; `room:patio-door` on the standard
  and motorized zebras; `room:bedroom` also on the curtain.
- **Handle note:** "Daylight with privacy" uses `daylight-privacy-blinds` because the store already has a "Zebra
  blinds" collection at `zebra-blinds-light-filtering` (the 4 standard zebras).
- **Not tagged:** the two Ivory White blackout drafts. If they are published later, tag them `need:blackout` and
  `room:bedroom`.
- **Sweet Dream Black** ($203, blackout zebra, published 2026-11-25) was missing from the mockups and is now in them
  (version 41): the ninth card in the "Our blinds" grid (3 × 3 on desktop), the second color in the blackout zebra
  carousel and catalogue section, and the counts (catalogue 15, "Sleep in" 4, Bedroom 5, Blackout zebra blinds 2).
  Card photo: the store's game-room shot, cropped square; its swatch is a crop of that fabric. Color family: black.
- Each collection has a one-line description (proposed copy) the owner can edit in admin.

### Home page: Shop by room

The four room collections go on the home page as photo tiles (the blog-card pattern: photo, dark gradient, serif
name, "4 blinds →"), right after the reviews and before "Shop by type". Four across on desktop, two by two on phones.
Photos: the blackout bedroom, the wide living room, the white home office, the zebra over a glass door. The needs stay
on the catalogue and in the menu; their types already have carousels on the home page.

### Header: "Catalog" opens the shop menu

- **Desktop:** "Catalog ▾" opens a panel under the header (white band, shadow) with three groups: By room (the four
  photo tiles), What you need (the five needs with their one-line hint) and Collections (the seven), then
  "See the whole catalog →". Blog, Contact and FR stay as they are. Escape, a click outside or a link closes it.
- **Phones and tablets:** the menu button opens the theme's drawer from the left (scrim, close button, focus kept
  inside) with the same three groups, then Blog, Contact and Français.
- **Built 2026-12-04** (it had been designed but not built: Catalog still went straight to the catalogue page). Both
  menus render one snippet, `rz-shop-menu-groups`; the desktop band is `rz-shop-menu`. No counts on any pick.
- Same header on home, collection and product.
- **Frames:** home 23,500 at 1440 and 29,250 at 390.

## Product page: a lighter unit switch (2026-11-26)

The user found the cm / in switch too big and its black frame too heavy for the theme. It is now a small pill like the
"Measuring tips & help" pill beside it:

- **Track:** surface-100 (#f5f5f4) with the light rule (content-light, #e7e5e3) instead of a black 1px frame.
- **Picked unit:** a white chip with a soft shadow and semibold text, instead of a solid black fill. The other unit is
  regular weight in stone-600.
- **Size:** 34 px tall overall (28 px chips), down from 44; 13 px lowercase "cm" / "in" instead of uppercase 14 px.
- **For the build:** change `.rz-switch` and `.rz-switch-option` in `input.css` to match (`rounded-full`,
  `border-content-light`, `bg-surface-100`; picked: `bg-surface-white shadow-sm font-semibold`), so every switch
  in the theme gets the lighter look, not only this one.
- **Placement on phones (2026-11-26):** the heading wraps on a phone, which pushed the help pill under it on the left
  and left "Unit" alone with the switch far right. On phones the help pill and the switch now share one row (help
  left, "Unit" and the switch together on the right) under the heading. Tablets and desktop keep the pill beside the
  heading and "Unit" on the left of its own row, as before.

## Product page: fabric swatches and question pills (2026-11-26)

- **Color tiles show the fabric:** "1. Choose your color" now uses the same fabric textures as the color chip on
  every product photo (the store's `custom_filters.texture`), with the color as the fallback. They were flat color
  squares before, so the tile and the chip on the photo didn't match. The live color selector already shows the
  texture when a product has one; keep it that way in the build.
- **Help pills ask the customer's question (proposed copy):** "Choosing your mount type" is now "Which mount do I
  need?", and "Measuring tips & help" is now "How do I measure?". Both still open the same help drawer.

## Product page: the funnel and the whole page (2026-11-26)

Every blind is made to measure, so each order turns on two decisions customers find hard: the mount and the
measurements. The page now helps with both where they happen, shows every choice before Add to cart, and brings back
the live page's content below the buying area.

**Buying area (top to bottom)**
- **Gallery, as live (corrected 2026-11-27):** a single photo with thumbnails was a step down from the live page. It
  now follows `product.v2`: on desktop all six of the product's media (five photos and the video, from the store) are
  stacked full size down the left, about as long as the steps beside them; on phones and tablets a swipe carousel
  (scroll-snap) with the six thumbnails under it, the one showing with the indigo border. The video plays muted and
  looped from its poster frame.
- **Under the price:** four promises from the store's own copy, with checks: Made to measure, most orders within 3 weeks, Free
  pickup in Montreal, 30-day returns, 2-year warranty.
- **2. Mount:** a line under each tile ("Sits in the frame, for a clean, built-in look" / "On the wall around it; fits
  any frame") and the rule that decides it, from the store's measuring guide: less than 70 mm (2.75 in) of frame depth
  means Outside.
- **3. Measurements:** a short "Measuring for an inside / outside mount" box that follows the mount picked (narrowest
  width, longest height; or add 5 to 8 cm on each side). Depth says "At least 70 mm (2.75 in)"; a shallower depth
  shows a yellow note with "Switch to an outside mount".
- **4. Name this window** (was "Assign a room name"), with why: "So you know which blind goes where when you order
  several."
- **Install:** now says where: "Montreal, North and South Shores".
- **Your blind:** a summary before the total (color, mount, size, window, installation, donation). A missing size is
  flagged in yellow ("Enter your width and height in step 3").
- **Under Add to cart:** the payments and secure pill as before, then "Questions before you order? Call or text … or
  book a free 15-minute call →" (the live call scheduler).

**Below the buying area, each block ending in a next step**
1. **About this blind**: see below (now in the buying column).
2. **Reviews** (white band), with "Read all reviews on Google →".
3. **Product overview** (as live, same as the home page): What sets us apart, the video bands, the showcases, the
   features, "Or keep it out.", the wide photo and "Quality you can trust". Its buttons say "Start your order" and
   lead back to the steps.
4. **FAQ** (white band, as live), ending with "Another question? Call or text (450) 912-9327."
5. **3 Easy Steps** (grey, as live) last, ending with "Start with step 1 ↑".

The phone's sticky Add to cart bar now follows the whole page, not only the buying area.

**Copy to approve:** the mount hints, the measuring tips (condensed from the store's guide), "Name this window" and its
helper, the summary labels, the six detail lists (condensed from the store's tab copy), and the "Start your order"
links. **Owner to confirm:** the depth rule shown is for standard blinds (premium needs 90 mm / 3.5 in), and the
specification widths (52 cm minimum) don't match the 10 in smallest width the price ladder accepts.
- **Frames:** product 15,550 at 1440 and 17,500 at 390.

### Shipping and pickup corrected (2026-11-27)

- **Free shipping across Canada:** confirmed in the store (every Canadian shipping rate is $0, at any order total). The
  U.S. is charged at Canada Post rates. The theme's old line "fixed-rate shipping to the rest of Canada and the U.S."
  is out of date.
- **Free pickup in Montreal or Longueuil, by appointment** (the owner). Shopify only has one pickup location set up,
  Montreal (1915 Rue Poupart), so checkout won't offer Longueuil until a Longueuil location with local pickup is added.
- **Updated in the mockups:** the product promises (Made to measure, most orders within 3 weeks · Free shipping across Canada ·
  Free pickup in Montreal or Longueuil · 30-day returns, 2-year warranty), the product's "Pickup and delivery" list,
  the FAQ answer, step 3 of "3 Easy Steps" (home and product) and the catalogue subtitle.
- **For the build:** update the locale strings that still say Montreal-only pickup or fixed-rate shipping
  (`pickup_delivery`, `highlight_badges`, `pick_up_available_montreal`, the FAQ answer).

### "About this blind", rethought (2026-11-27)

The first version laid the live tabs out as six plain lists on a white band; the user didn't like it and pointed back
to the live tabs and their decoration. It now sits where the live page has it, in the buying column right under Add
to cart (beside the sticky gallery), so the answers are next to the button:

- **Highlights, always visible:** the live decorated rows (surface-200 rows, the theme's line icons from
  `icon-childsafe`, `icon-weave`, `icon-hand`, `icon-style`): "Child and pet safe: no cords", "Superior quality
  polyester weave", "Cordless, one-handed EasyGlide", "Style and function in one blind".
- **One tab set instead of two** (3 × 2 on desktop and tablet, 2 × 3 on phones; the picked tab is semibold with an
  indigo underline, like the theme's tab text): Specs, What's included, Installation, Delivery & pickup, Warranty &
  returns, Materials & care. Build: `role="tablist"`, arrow keys, the same `data-product-tab` script.
- **The live decoration in the panels:** Specs shows the two drawings (`product-specifications-full-*.svg` and
  `-cassette-*.svg`, basic or premium by tier) over a dimensions table that adds the 70 mm inside-mount depth.
  Installation shows `product-install-instructions-transparent.png`, the three steps and the $60 install offer.
  Delivery and Warranty open with the theme's shipping and warranty icons in a grey circle.
- Copy is the store's, condensed; Delivery uses the corrected free shipping and Montreal or Longueuil pickup.
- **Bands below now:** Reviews (white) → product overview → FAQ (white) → 3 Easy Steps (grey).

## Product page: the overview in buying order, and four sections (2026-11-27)

**Checked against the live page** (`templates/product.v2.liquid`, used by all 10 blinds). The live page renders
`{% section 'product-overview' %}` after the FAQ, and on product pages that section adds parts the mockup was missing.
Now restored:

- "We are mentioned by": the six logos, then the FM 103.3 featured project, on the light indigo band (`bg-brand-50`).
- The Orbis Canada partnership.
- The latest three articles, then the mission line.
- The mount and measuring guide drawers. The "Which mount do I need?" and "How do I measure?" pills, the showcase's
  "Read our measuring guide" and step 2's "our measuring guide" now open them. The copy and drawings are the store's
  (`guides.mount_type`, `guides.measuring`, `article-measure-*.svg`).
- The help card (`component.questions-scheduler`): the four ways to reach us, on the FAQ's white band.

The live overview does not show the cta-statement brand band on product pages. The mockup keeps it, as a break before
the three features, with its link now going back to the order.

**Order.** Each block answers the next doubt and ends back in the order (`#buy`) or the next helper. No content was
dropped. The brand band, the wide photo and the decor video now sit between groups as breaks.

| # | Block | Band | Ends with |
|---|---|---|---|
| 1 | Buying area, About this blind | grey | Add to cart |
| 2 | Reviews | white | |
| 3 | Transform your decor (video) | photo | Start your order |
| 4 | Let more light into any space | grey | Choose your color ↑ |
| 5 | Or keep it out. Your choice. | dark | Compare with the blackout blinds ↓ |
| 6 | **New:** Is this the right blind for your window? | white | per type |
| 7 | **New:** This blind in other colors | grey | Choose your color in step 1 ↑ |
| 8 | Wide photo | photo | |
| 9 | Measurements, operation, cleaning | grey | measuring guide; compare ↑; other colors ↑ |
| 10 | Style and function statement | indigo | Start your order ↑ |
| 11 | Three features | grey | Compare the blinds by type ↑ |
| 12 | Quality you can trust (video) | photo | Start your order |
| 13 | What sets us apart | grey | Start your order ↑ |
| 14 | We are mentioned by + FM 103.3 | light indigo | View the project |
| 15 | Orbis Canada | white | Learn more |
| 16 | 3 Easy Steps + **new** "After you order" | grey | Start with step 1 ↑ |
| 17 | FAQ + help card | white | four ways to reach us |
| 18 | Articles, mission line | grey | See the rest; Read our mission |

**New sections** (the user picked all four; "In real homes" turned out to be the live FM 103.3 project):

- **Compare:** cordless zebra (this one), blackout zebra, premium zebra, motorized zebra. Each card shows its "from"
  price, light, how it raises, the inside-mount depth, its colors and the rooms it suits. The data comes from the store
  (prices, `need:` and `room:` tags, the measuring guide's depths). The current type has the indigo border and
  "You're looking at it". On phones the cards scroll sideways.
- **Other colors:** the line's four product photos with the fabric chip; the picked color has the indigo border.
  In the build each card links to that color's product.
- **After you order** (was "If you order today"; dates dropped 2026-11-29): no dates. The steps in order: we call or
  email to confirm the details, we make it to your measurements, we email when it's ready or on its way (tracking when
  it ships), then install. Above them: "Most orders arrive within 3 weeks." It is its own card with a photo (assets/after-you-order.jpg, Unsplash RLaaGzDN-xE by
  Vitaly Gariev, free licence: a couple carrying the box in), beside the steps on desktop and above them on phones; the four steps run top to bottom as
  a numbered timeline (dots on a line) at every width, never a grid;
  "Start with step 1" sits under the three steps it starts (2026-11-29).

**For the owner:**

- Premium zebra starts at $135 in the store, below the standard cordless at $145. Is that intended?
- Does the motorized blind's inside mount need 70 mm, like the standard blinds?
- Shipping transit times are not stated anywhere; the timeline says only "Then".

### Compare: swatches and two links; measurements follow the shopper (2026-11-27)

- **Swatches on every compare card:** the fabric chips (the same textures as the step 1 swatches and the photo chips)
  for each type's colors. On this blind's card, picking a chip changes the color; on the other cards each chip is a
  link to that color's product.
- **Two links per card:** one to a product ("See the Slumber White blind", the one in the card's photo), and one to
  its collection, with a count ("See both blackout zebra blinds", "See all 4 motorized zebra blinds").
- **Measurements are kept** when the shopper changes color, opens another blind, or browses the catalog and comes
  back. Saved on the device (`localStorage` key `rz-measure`, 30 days): unit, mount, width, height, depth, window
  name and the install choice. Never the color. Every product page fills them in on load, and the price, depth check
  and summary follow from them.
- **A note says so** in step 3 (light indigo, not a warning): "Your measurements came with you from Snow White:
  35 × 60 in, inside mount. Check them for this blind." There is a "Clear these measurements" button.
- **Build:** one small script on product pages reads and writes the key. Recompute everything per product, because
  premium blinds need 90 mm for an inside mount, not 70, and each line has its own price ladder. The mockup does the
  same with the canvas's storage.

### Swatch names, one link per card, other colors as product cards (2026-11-27)

- **Every color swatch names its color** on hover and on keyboard focus: the theme's dark chip above the swatch
  (`.rz-tip`, ink background, 12px), with a small pointer. This covers the step 1 swatches and the compare chips.
  The native `title` is gone so the name doesn't show twice; screen readers still get `aria-label`. On touch it shows
  while pressed, and in step 1 the picked name is also in the heading.
- **Compare cards have one link at the bottom.** The photo and the name (with an arrow) open the product in the
  photo. The bottom link opens the collection, with a count ("See both blackout zebra blinds"). On this blind's card
  there is no product link, and the bottom link is "Choose your color ↑".
- **"This blind in other colors"** now uses the home page's product card (photo with the color chip, full title,
  stars, "From" price) for the line's other three colors, with "Switch to Slate Gray →" pinned to the bottom so
  every card lines up. Three across on desktop and tablet; on phones the cards swipe sideways, like the compare cards.

### Other colors, refined (2026-11-27)

The product-card version repeated the whole listing (title, stars, price, link) three times. It is now "Four colors,
one price": four square photo tiles, each labelled only with the theme's photo chip (fabric swatch and color name).
The color showing has an indigo ring and a check. Four across on desktop, 2 × 2 on phones, the same height
everywhere. The whole tile is the link (build: that color's product; the measurements come along), with a slight
photo zoom on hover.

### Other colors as a carousel, with a line on each color (2026-11-27)

The small tiles had no information, and the photo chips were too big for them. Now it's a carousel built like the
home page's: a scroll-snap track that runs to the page edge, a progress bar and the two round arrows. About 3.4
slides show on desktop and 1.2 on phones. Each slide has:

- a large square photo, with no badge on it; the color showing is ringed in indigo;
- the fabric chip and the color name, plus a "Showing" pill on the current one;
- one line on what the color does for a room (**proposed copy for the owner to approve**; the store has no copy per
  color);
- "Switch to Slate Gray →" (build: that color's product, with the measurements carried along), or "Continue with
  Snow White ↑" on the color showing.

## Product details: the six tabs, rethought (2026-11-27, three directions on the canvas)

**What's wrong today:**
- The size limits and the depth rule sit in a tab under Add to cart, but they're needed in step 3.
- Five of the six panels are hidden, and a 3 × 2 grid of tabs reads as a grid, not as tabs.
- Most of the copy repeats the promises, the timeline, the FAQ and the overview.
- Some real questions aren't answered: "More colors available on request" (from the live specs) was lost.
- Some facts conflict:
  - The store's refund policy excludes custom products, yet the page promises 30-day returns.
  - The specs give 52 cm (20.5 in) as the smallest blind, but the price ladder and the width check start at 10 in.
  - The specs give 90 in as the widest, but the price ladder has a 91 in step.
  - Premium blinds have a different cassette (75.5 to 87 mm deep) and need 90 mm for an inside mount.

**Returns (the user's call):** keep "30-day returns" on the page. The store's refund policy, which excludes custom
products, must be updated to match before launch. That's an owner item.

**Three directions**, side by side on the "Product details — three directions" board, all clickable:

- **A. Specs, then answer rows** (recommended): an always-open spec card (drawings plus a table), then five rows with
  the FAQ's plus icon. Each row shows its one-line answer before it's opened.
- **B. Four tabs on one row:** Specs, Box & install, Delivery & returns, Care. Each panel opens with its answer in one
  line.
- **C. A full-width band:** "Everything about this blind", with a large spec sheet and five open cards. No clicks.

Whichever is picked, step 3 also gets the size limits and the depth rule.

**Picked: A** (2026-11-27), now on the product page:

- The four highlight rows stay.
- The spec card is always open: the two drawings, then width, height, inside-mount depth, cassette, fabric and
  colors ("4 online, more on request", back from the live specs). Build: tier-aware. Premium blinds get their own
  drawings, a 72 mm cassette and 90 mm for an inside mount.
- Five answer rows follow (in the box, installation, delivery & pickup, warranty & returns, materials & care). Each
  shows its answer in one line and opens with the FAQ's plus icon. They're closed by default.
- **Step 3** now states the size limits under the fields, and checks them. A width outside 52 to 228.6 cm
  (20.5 to 90 in), or a height outside 52 to 213.4 cm (20.5 to 84 in), shows a red note with the phone number, and
  Add to cart won't take it. This follows the spec sheet, not the price ladder's 10 in first step. The owner should
  confirm and trim the ladder.

### Gallery: stacked full size on desktop, as live (2026-11-27)

The owner wants every photo laid out on desktop, not behind a viewer to click through. A sticky viewer with a thumbnail
strip, and then a two-column grid, were tried and dropped. Desktop keeps the live layout: all six media (five photos
and the video) stacked full size down the left with the theme's 8 px gap, scrolling beside the steps. Phones and
tablets keep the swipe carousel with six thumbnails; the video's thumbnail has a play mark.

## Home: "Our products" and one heading system (approved 2026-12-05)

The owner asked for every product on the home page, then for "small inner sections to slightly separate them". A
bento of mixed kinds was rejected ("unacceptable, rethink this"). What was approved, and built into
`templates/index.liquid`:

- `component.our-products`: the kinds stacked as described in the Settled list. Names and lines come from
  `catalogue.groups.*`; leftovers in the frontpage collection fall under "More products".
- `component.section-head` heads every section from "Our products" to the blog. The shared components take
  `home: true` (`component.reviews`, `component.how-to-order`, `component.featured-project`, `component.faq`,
  `component.orbis-partnership`); `sections/product-overview.liquid` switches on `request.page_type == 'index'`.
  Product pages and the About page keep their centred headings.
- The reviews put "Read all reviews on Google" beside the heading (the URL is still a Google search until the
  business profile link is known). Featured project and Orbis turn their overlines into the section heading and
  their titles into inside headings. The Orbis numbers drop to rz-h2. The blog's link moves up beside its heading.
- New copy, in English and French: the lines under each section heading, "Our products", "Shop by room", "Why zebra
  blinds", "Read all reviews on Google". English titles went to sentence case in the locale, so product pages read
  "What our customers say" too. The blog's own title ("Expert Advice and Ideas for Your Space") is store data, still
  in Title Case.

## Product page: the approved order, built (2026-12-05)

The 2026-11-27 design for a blind's page (the 18-block table in "Product page: the overview in buying order") had
been approved on the canvas but not built: the live page still showed how-to-order, reviews and the FAQ above the
overview in the old order, with no compare cards, no other colors, no "After you order" and no decor video. Built on
`templates/product.v2.liquid` (all 13 blinds); the curtain (`product.liquid`), the item page and the home page are
unchanged.

- `sections/product-overview.liquid` captures each block and, on `product.v2`, prints them in the table's order. Every
  other page keeps the old order. The order area is `id="buy"`; the blocks end with the table's links ("Choose your
  color ↑", "Compare with the blackout blinds ↓", "Compare the blinds by type ↑", "Start your order ↑"). A blind
  with one color (Dove White) says "Start your order" where the others say "Choose your color", and skips the colors
  section.
- `snippets/rz-product-sections.liquid`: the reviews on a white band, and the decor video with "Start your order ↑"
  (the home page's band and title, no overlay, as on the home page).
- `snippets/rz-product-compare.liquid` (`#compare`): one card per kind, this blind's kind first with the indigo border
  and "You're looking at it", built from the catalogue's comparison words, the store's prices and `room:` tags. Each
  other card shows a color no earlier card shows (the motorized blinds reuse the standard blinds' photos).
- `snippets/rz-product-colors.liquid` (`#colors`): "Four colors, one price" as the carousel in "Other colors as a
  carousel"; the title counts the colors in words ("Two colors, one price").
- `component.how-to-order` takes `after: true`: "Start with step 1 ↑", then the "After you order" card. The install
  price comes from the installation product ($60).
- The help card stays in the buying column, where it has been since 2024, not after the FAQ as on the canvas.
- Color chips now read French titles, which put an en dash before the color name; chips show on French cards too.
- **For the owner:** the French copy for these sections and the one-line descriptions of each color are proposed, not
  yet approved. Slate Gray's store photo looks almost the same as Snow White's (the same room, a light blind).

## Home: Shop by need and After you order; the calendar opens gently (2026-12-05)

- `component.collection-rows` is now "Shop by need": the catalogue's five need collections (`blackout-blinds`,
  `daylight-privacy-blinds`, `zebra-blinds-motorized`, `bright-airy-rooms`, `blinds-under-150`), named with
  `catalogue.needs.*.label`, the hint on the cover slide, the home section heading (`component.section-head`). It sits
  on the grey band with Shop by room. The cards are square with the colour chip, as in Our products. The payments band
  that once followed the carousels stays gone: the one under Our products is enough.
- `component.how-to-order` with `home: true, after: true` shows "After you order" on the home page, linking up to
  `#blinds`.
- `component.questions-scheduler`: the old way held Calendly's full height (1,154 / 1,090 px) as a grey placeholder
  from the start. Now the box is one loading line (48 px) until the calendar is ready, then grows to its height over
  900ms (instant with reduced motion). The booking link is one `assign` at the top of the snippet: a Google Calendar
  appointment link shows as a frame (640 px tall on desktop, 760 on phones, as it doesn't report its height); a
  Calendly link keeps Calendly's widget and follows its height reports. The owner's Google link arrived the same day
  (see "The footer, and the Google calendar" below).

### Menu motion, the photo switch everywhere, the calendar's outline (2026-12-05)

- **Shop menu:** opens with the bar sliding down (280 ms) and its content easing in; closes by lifting 8 px and fading
  (160 ms) before it hides (`[data-closing]`, `src/js/rz-ui/shop-menu.js`). Reopening mid-close cancels the close.
  Instant with reduced motion.
- **The open/closed photo switch** (`initProductHover` in `src/js/main.js`) had stopped on square cards (home Our
  products and Shop by need): `[&_picture]:block` showed the hidden second photo under the first. Now
  `[&_picture:not(.hidden)]:block`. The compare cards and the other-colour tiles use the same switch instead of a zoom.
- **Calendar loading:** a white panel with the calendar's outline (title, month, two arrows, a 7 × 4 grid of days)
  breathing in grey (`rz-skeleton`), a spinner and "Loading the calendar…". Once the calendar is ready the outline
  fades and the box grows to the calendar's height; after 25 s without it (or at once if the script is blocked), the
  box eases down to the line with the new-tab link. The box is pinned at its current height without a transition
  first, because the theme's `interpolate-size: allow-keywords` would otherwise ease from `auto`, which is already the
  new content's height, and jump.
- **Product page:** the features block ("Compare the blinds by type ↑") ends with the section gap (64 px phones,
  96 px desktop) before the quality video band, instead of touching it.

### The footer, and the Google calendar (2026-12-05)

- **Booking calendar:** the owner's Google Calendar appointment page (`calendar.app.google/Z7VMJUVQyd3jjK1v9`, which
  redirects to `calendar.google.com/appointments/schedules/AcZss…`). The frame uses the
  `/calendar/appointments/schedules/…?gv=true` form, as the other one refuses to be framed (`X-Frame-Options:
  SAMEORIGIN`); `hl` is the shopper's language, so French shoppers get Google's French. Google doesn't report its
  height, so the frame is 780 px from 640 px wide (content measured 690–790) and 1,300 px on phones (1,150–1,600);
  past that the page scrolls inside the frame. The "didn't load" link opens the same page in a new tab.
- **For the owner, on Google's side:** the booking page shows the calendar owner's name and photo initial, the title
  "Book a Visit to our Showroom" (the button says "Book a free 15-min call" and the type is "Phone call"), and an
  English-only description. Those are set in Google Calendar, not the theme.
- **Footer:** who we are, then the phone (tap to call), the email and "Showroom and pickup in Montreal and Longueuil,
  by appointment"; the newsletter beside it on desktop. Below, six columns (two on phones, three on tablets):
  - **Shop:** All blinds and curtains (`/collections`), the seven kinds as in the Catalog menu
    (`catalogue.groups.*.name`), Professional installation (the installation product).
  - **By room** (4) and **What you need** (5): the catalog's picks, with the menu's labels.
  - **Help:** How to measure, How to install, Enter your measurements (the pros' form), Book a free 15-min call, Contact
    us. The call link goes to the home page's calendar, or to the page's own where there is one (home, blinds,
    catalogue): `component.questions-scheduler` points `a[data-rz-call-link]` at `#rz-calendar-embed`.
  - **Advice:** six blog guides with short names (`sections.footer.learn.*`: new homes, types of zebra blinds, light
    and opacity, motorized pros and cons, care, child safety), then All articles.
  - **Company:** Our story, Customer reviews (home `#reviews`), Our work at FM 103.3 (the project article), Visit the
    showroom (contact page), Blog.
  - **Policies:** the four store policies (this column was headed "Company" before). Every old link is kept.
  Any page, collection, article or product that doesn't exist is left out. Footer links stay plain, without arrows, as
  before. Not added: an order lookup (the store has no customer accounts), the showroom addresses (Longueuil's isn't on
  the site), an accessories link (the collection is empty), a warranty page (the warranty lives in the Terms).

### Measuring panel: the next step, floating on phones, under the form on desktop (2026-12-05)

- `snippets/rz-measure-drawer.liquid`: the foot (`data-measure-foot`) now sits inside the scrolling area
  (`data-measure-body`), after the screen's column. Below 1024 px it is `sticky bottom-0`, frosted white with an
  upward shadow like the product page's bar, and the screen scrolls under it (`scroll-pb-28` keeps a focused field
  clear of it); a short screen still has it at the bottom, as the column grows to fill the panel. From 1024 px it is in
  the flow, 32 px under the screen's last line, with room below.
- Guided steps (room at the top, width, height) keep their Next under the answer on desktop, as before.
- Checked at 1440 × 900 and 375 × 667 on every screen: start, inside or outside, the three guided steps, which window,
  done, the pros' gate and "Enter your measurements". The reviewer's "blank step" was Shopify's preview bar covering the
  button on the preview link; shoppers never see that bar.

## Home: one heading for the product rows, the other sections as they were (2026-12-05)

The owner on the heading system: "when i said to do the titles properly, and reconcile with the bottom, i meant the
carousels etc. now you added a title to each of the sections that were already fine without a title desc. also
still seems to serve no purpose to have a products title and desc when the products are evident".

- Undone: `component.section-head` (deleted) and the `home: true` modes of the reviews, how to order, featured project,
  FAQ, Orbis and the overview section ("Why zebra blinds" is gone, the stories are rz-h1 again, the blog's link is back
  under the cards). Their English titles are back in Title Case; the lines written for them are removed in both
  languages. "See all articles" stays (it was "See the rest").
- Kept: the 3 steps' "Choose your blinds ↑" back to `#blinds` and "After you order" on the home page; product card
  titles at rz-h4.
- Our products and Shop by need open straight on their rows; Shop by room's heading is the rows' size, with no line.

