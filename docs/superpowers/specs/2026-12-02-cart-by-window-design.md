# The cart by window, and what else is in the order

Short design, approved in conversation (2026-12-02). Builds on plan 7 (curtains) and the Settled rule "the cart is
where windows live: windows by room, each with its blind or the blinds that fit it".

## Why

A window can now carry a blind and a curtain. The store keeps them as two saved windows that share a name, so the
cart draws them as two rows under the room, each repeating the window's label ("left · …"). The room's count already
says "1 window", but the page reads as two. And products that aren't for a window (the camping chair today) sit in the
cart as plain lines with nothing to say they're apart, while the checkout button counts them as blinds ("Check out,
2 blinds" for one blind and one chair).

## Goals

- In the cart (drawer and page), a window appears once: its label once, then what will be made for it underneath (its
  blind, its curtain, or both), each with its own sizes, price and actions as today.
- Products that aren't for a window get their own short group after the windows, "Also in this order".
- The checkout button counts honestly: "blinds" only when every counted line is a blind; otherwise "items".

## Non-goals

- Product pages don't change. Each still lists only the windows its product can go on (a blind's page, blind windows;
  the curtain's page, curtain windows); the way between the two stays the quiet line in the measuring drawer.
- No change to how windows are saved (a blind and a curtain stay two saved windows with one name), to order line
  properties, or to the emails.
- The chair's own page doesn't change (a plain product page on either template).

## Anti-goals

- The curtain doesn't get louder in the cart: a window measured for a curtain but not ordered keeps its one quiet line.
- No new badges or labels where the product title already says what the item is.

## Approaches

1. **One card per window (chosen).** Group a room's entries by window (`windowKey`) and draw the window's label once,
   its items beneath. The model already sorts a window's entries together and counts by window, so this is a
   rendering change plus a small grouping in the model.
2. **Keep separate rows, add a "same window" note on the second.** Least work, but still two rows that look like two
   windows; the note explains a layout instead of fixing it.
3. **Merge a blind and a curtain into one saved window.** Truest model, but it reworks the store, the measuring
   flow, line properties and the cart's rebuild of lines from other devices, for a product that isn't fully ready.

## The design

**Cart, windows.** `groupCart` gives each room `windows: [{ key, label, entries }]` (entries in today's order: the
blind, then the curtain). `renderCartWindows` draws one `<li>` per window: when the room holds more than one window,
the window's own label (its `which`, e.g. "left") as a small line at the top; then each entry's body as today, without
repeating the label in its size line. Entries of one window are separated by a light gap, not a rule; windows keep the
rule between them. The `data-cw-window` hooks move to each entry's wrapper so every button keeps working.

```
Bedroom                                          2 windows
  Left
    34 ¼ × 58 in · Inside
    Snow White Zebra Blind                        $189.00
    Change sizes   Change blind   Remove blind

    57 ½ × 84 ¾ in · Wall track
    Silken White Curtain                          $185.00
    Change sizes   Remove curtain
  ─────────────────────────────────────────────────────
  Right
    Measured for a curtain. See the curtains →
```

**Cart, everything else.** Lines the windows don't claim (the chair, an installation with no window) already stay as
the cart's own rows under the windows block. A heading "Also in this order" goes above them, shown only when windows
are shown and at least one such row is visible. The donation keeps its own place and is not in this group.

**Checkout button.** Count = made-to-measure lines (blinds and curtains) + other product lines, by quantity, leaving
out installations and donations (either donation property). Words: "Check out, {n} blinds, {total}" when every
counted line is a blind; otherwise "Check out, {n} items, {total}" (the curtain's existing words).

**Words.** New: `cart_windows.also` "Also in this order" / "Aussi dans cette commande" (French proposed). The
checkout words already exist.

## Left to the builder

- Where the "Also in this order" heading is inserted on each surface (drawer list, cart page list), as long as it sits
  directly above the first visible unclaimed row and hides with it.
- Tests: `groupCart` groups a blind and a curtain of one name into one window, and keeps two different names apart;
  the checkout count with a chair is "items"; with blinds only, "blinds".
- Check in the browser at 1440 and 390, English and French, on the local test page: a room with a blind and a curtain
  on one window, a curtain waiting, and a chair in the cart.
