# Phase 3 — Mockups for approval

> The brand, voice and component standards now live in [../design-system.md](../design-system.md). Where this file
> and that one disagree, that one wins. Mockups resume after its clean-up steps 1–2.

Mockups: https://claude.ai/artifact/Y85AzsuEWZNcffLuoe6ZZw (private until shared). The canvas has home, collection
and product, each at 1440 and 390 px, in English like the live site.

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
- **Removed:** the 10,000 px product overview section.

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
