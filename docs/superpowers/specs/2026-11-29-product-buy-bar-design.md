# Product page: the order area and the buy bar (design, 2026-11-29)

Approved on the canvas (https://claude.ai/artifact/Y85AzsuEWZNcffLuoe6ZZw, v109): "Product — 1440", "Product — 390",
"Product — 1440, scrolled: the buy bar", "Product — 390, scrolled: the buy bar", "The buy bar — every state".

## Why

The product page's long run of sections is deliberate: each one sells the blind again from another angle. The bars are
for the shopper who has decided: their color and the next step, always in reach, so deciding never means scrolling
back up. Today the order area still reads like the old inline form in the mockups, the main button says "Add to cart"
when nothing is measured, and the drop-down bar under the header is a title, a price and a small button.

## Goals

- The order area follows the built measuring flow, top to bottom: title, stars, **"From $145" and the four promises
  under it**, the description, 1 Color, 2 Your window (the measuring drawer; mount and depth are asked inside it),
  installation, Orbis, the price and the main button, the payment cards and "Secure payments", the questions card.
- **The main button says "Measure a window"** (and opens the measuring steps) until a window is measured; then the
  measuring flow's own labels: Continue measuring, Add 2 blinds to cart, adding, added, failed.
- **One buy bar per device**, shown once the main button has scrolled above the screen, kept to the end of the page:
  - Desktop and tablets (lg+): under the header, flush (it hangs from the header itself). Left: a 44 px photo, the
    product name (serif, "…" when long, max 300 px) and the stars with "10 reviews". Then the colors: the current one
    as a named chip (indigo, max 200 px), up to six more as 36 px swatches with their name in a tooltip; more than that:
    five and a "+N" chip that opens every color in a dropdown. Right: the price or total over one quiet line
    ("Free shipping across Canada · 30-day returns", or the step, or the green/red message), then the button.
  - Phones: at the bottom, two slim rows (about 82 px plus the safe area). Row 1: the name (or the step or message) and
    the price or total. Row 2: the colors as 32 px targets (four fit; more: the current, two others and "+N", which
    opens every color in a panel above the bar with a 32 px close button) and a 40 px button with the short label.
  - The bottom padding adds `env(safe-area-inset-bottom)`; the theme's viewport tag gains `viewport-fit=cover`.
- **A color opens that color's page**; the measured windows come along (they're saved per device already).
- Every state, in English and French: nothing measured, partway, ready, adding, added, failed (words from the
  `your_windows` locale block).

## Non-goals

- The page's other sections (compare, the color carousel, After you order, the showcases) are untouched here.
- No section index, no scroll-spy: the bars are for acting, not for finding one's place.
- No payment cards or badges in the phone bar.

## Constraints

- Settled list in `docs/redesign/phase-3-design.md` (the theme's look; verb + object buttons; no dates; text links that
  navigate end with an arrow; Orbis stays where it is).
- Colors come from the `color-group:` tag and `custom.color_key_name` (as `component.color-selector` does), French
  names through the same locale keys.
- The bar must never cover the main button, the cart drawer or the measuring drawer.

## Approaches

1. **The bar mirrors the main button (chosen).** The windows module announces its state (`rz:buy-state`); the bar
   renders from it and, for "Add", presses the main button, so adding, errors and the cart drawer stay in one place.
2. A second, independent add-to-cart path in the bar: duplicate logic, two places to break.
3. Keep the old header overlay and restyle it: it has no colors, no states and no phone placement.

## Left to the builder

Exact class names, the event's detail shape beyond what the plan fixes, the tray's focus handling (within the plan's
rules), and how the "+N" chip reads to screen readers ("3 more colors").
