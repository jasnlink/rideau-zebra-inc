# Item product template — design

Date: 2026-12-03. Status: for the owner's approval.

## Intent

Rideau Zebra is growing past made-to-measure blinds into regular store products: accessories for blinds (remotes,
motors, hubs, brackets, samples) and home furnishings and decor (the camping chair first; lamps, cushions, throws and
the like later). These are bought the way any online store sells things: pick, choose a quantity, add to cart. They
need no measuring.

Today the one such product, the camping chair, sits on the pre-redesign `general` template: below its buy box the page
talks about blinds (measuring help, the blinds FAQ, "Ce qui nous distingue" with a zebra-blind case study), it has no
phone buy bar, and it still carries the old payment-icon row and SSL badge. The goal is one template every such product
can use, that looks and reads like the redesigned store, and that a product fills from data, not from hand-built pages.

Success: the owner adds a new decor item or accessory in the Shopify admin, picks the "item" template, fills a few
fields, and the page is finished in both languages at 375 px and 1440 px with nothing about blinds on it.

## Goals

- A product template, `templates/product.item.liquid`, assigned per product in the admin (theme template "item").
- The page is built from structured fields (product metafields) the owner fills per product; every field is optional
  and an empty one leaves no trace (no empty heading, no blank row).
- The redesign's look, voice and copy rules (docs/design-system.md; APP-style copy directives in CLAUDE.md where they
  apply to the storefront): one primary button, buttons with an icon and verb + object, no exclamation marks, counts
  with units, French with Québec usage and OQLF typography, links ending " →".
- Phones get the existing buy bar in its plain "add to cart" mode.
- Accessories can say which blinds they work with, and those blinds link back.

## Non-goals

- No change to the blind and curtain pages (`product.v2.liquid`) beyond the "works with" back-link (see below), which
  renders only when an item points at that blind.
- No theme-editor sections or blocks (this theme is plain Liquid templates throughout).
- No product reviews per item. No new review app.
- No catalogue or collection changes in this piece (where items appear in the catalogue is a later piece).
- No rewriting of product data in this piece: the chair's description and its field values are store data, written
  with the owner's yes as a follow-up (see "After the template").

## Anti-goals (a failure even if it works)

- Anything about blinds or measuring on a chair's page: measuring help, install service, "how to order in 3 steps",
  the blinds FAQ, blind specs.
- Star ratings under an item's title implying the item has reviews (the "10 avis" are Google reviews of the store and
  its blinds).
- Promises beyond the five the owner confirmed for every product (below), such as a made-to-measure delay.
- A field the owner left empty showing up as an empty heading, a dash, or "N/A".
- Two lines on any button at 375 px, or Shopify's chat bubble covering a button.

## Approaches considered

- **A. A separate item template assigned per product (chosen by the owner).** Built from the redesigned page's parts.
  Keeps the blind page untouched; matches how the theme is built. Cost: picking the template is one step per product.
- B. One product template that switches layout when a product has no measuring tag. Nothing to pick per product, but
  it puts a second mode inside the store's most complex, most settled page; changes to one would risk the other.
- C. A theme-editor (JSON) template with blocks. Most flexible to rearrange, but no page in this theme works that way,
  and freely movable blocks make the copy and layout rules hard to hold.

## The page

```
[gallery]                    Title
                             Price
                             • highlight
                             • highlight            (rz_v2.highlights, up to 4)
                             [option pills]         (only if the product has variants)
                             Quantity  [−] 1 [+]
                             [ + Add to cart ]
                             promise line           (shipping · pickup · returns)
                             Orbis donation block   (as on the blinds)
Description                  (product.description, as written)
Specs card                   Dimensions · Weight · Materials · Care   (rows only for filled fields)
Works with                   cards of the blinds it fits (rz_v2.works_with; accessories only)
Store reviews                component.reviews, as on the blinds (decided by the owner: the store's reviews belong)
FAQ                          component.faq without the blinds group (delivery, returns, warranty, contact)
Phone: buy bar, plain mode
```

Decided by the owner:
- Approach A, the item template.
- Structured fields (below), every one optional.
- The store reviews section stays on item pages ("an extension of our store").

Calls I made (the owner can correct), including the builder check's points:
- No star rating under the title on item pages (the count is store reviews, not this product's).
- Quantity selector, 1 to 10, default 1. `lib.js`'s add-to-cart sends quantity 1 today; it takes the chosen
  quantity, and the Orbis percentage applies to the line total. Blinds never need one; furnishings do.
- Variants as option pills (the measuring drawer's pill style), one row per option, only when the product has more
  than the default variant. The price and the add button follow the chosen variant; a sold-out variant shows its pill
  struck through and the button says why.
- Orbis donation block kept, as on the blinds.
- The payment-icon row and SSL pill stay, as on the blind page (design-system: "Trust: the SSL pill and payment
  icons, as today"). The questions scheduler ("Vous ne savez pas par où commencer?") is left off: its copy is about
  choosing blinds.
- Desktop gets the redesigned top buy bar too: `sections/header.liquid` renders it for the `item` suffix as well as
  `v2`, in an item mode: no star rating, the region label says "Order this item" / "Commander cet article", and its
  reassurance line is the store’s `buy_bar.reassure`. Without this, item pages would fall back to the old purchase overlay.
- The FAQ on item pages is its own short group, `components.faq.item`, not the store FAQ (whose answers talk about
  blinds made to measure and are settled on the homepage). Four questions: delivery, returns, warranty, contact. Their
  answers come from the five promises below; `component.faq` gets a parameter to show that group
  alone.
- The structured data (JSON-LD) on item pages has no aggregateRating: the hard-coded 5.0 / 10 reviews would claim
  product reviews this item doesn't have.

## Structured fields

Product metafields in the existing `rz_v2` namespace (the redesign's own), defined once in the admin so they show as
labelled fields on every product. All are translatable text where they hold words, so French goes in through
Shopify's Translate & Adapt like the rest of the store's content.

| Field | Key | Type | Shows as |
| --- | --- | --- | --- |
| Highlights | `rz_v2.highlights` | list.single_line_text_field | up to 4 short lines beside the price |
| Dimensions | `rz_v2.dimensions` | single_line_text_field | specs row, as written ("85 × 20 × 20 cm folded") |
| Weight | `rz_v2.weight` | weight | specs row, formatted per language ("2,83 kg") |
| Materials | `rz_v2.materials` | multi_line_text_field | specs row |
| Care | `rz_v2.care` | multi_line_text_field | specs row |
| Works with | `rz_v2.works_with` | list.collection_reference | "Works with" cards, and a link back on each blind |

Dimensions stays free text (with units as the owner writes them) rather than three numbers: furnishings have
"folded", "open", "seat height" and the like that a W × H × D triple can't hold.

Creating the six definitions is a write to the live store: it needs the owner's yes, or the owner creates them in
Settings → Custom data → Products with the table above.

## "Works with"

Every blind colour is its own product, so an accessory points at blind **collections** (the catalogue's groups, such
as `zebra-blinds-motorized`), not at colours. A remote that fits every motorized zebra blind is one reference, not a
dozen. (My call, from the builder check.)

- On an item: a short heading and one card per referenced collection (its image, its title, "from" price, link), the
  catalogue's group card style. Unpublished or empty collections are skipped; with none left, the block doesn't render.
- On a blind (`product.v2.liquid`): one line in its "about" area, "Accessories for this blind:" followed by up to 3
  item names as links ("Télécommande MagicRemote →"). Liquid can't query reverse references, so every accessory is
  also in a manual collection `blind-accessories` (the owner adds it there when filling `works_with`; added to "After
  the template"). The blind loops over that collection (under 50 items, Liquid's limit) and lists the items whose
  `works_with` includes any collection in `product.collections`. No match, no line.

## Words

All new copy in `locales/en.default.json` and `locales/fr.json` under a new `item` block (plus generated sources if a
JS module reads them, following `scripts/strings/` and `strings-sources.test.js`). Initial strings, to be reviewed
with the owner:

| Key | English | French |
| --- | --- | --- |
| item.region | Order this item | Commander cet article |
| item.quantity | Quantity | Quantité |
| item.add | Add to cart | Ajouter au panier |
| item.add_qty | Add {n} to cart | Ajouter {n} au panier |
| item.sold_out | Sold out | Épuisé |
| item.specs_title | Details | Détails |
| item.dimensions | Dimensions | Dimensions |
| item.weight | Weight | Poids |
| item.materials | Materials | Matériaux |
| item.care | Care | Entretien |
| item.works_with_title | Works with | Compatible avec |
| item.accessories_for_this | Accessories for this blind: | Accessoires pour ce store\u00a0: |

The promise line and FAQ copy are under "The store's promises on item pages".

## Constraints

- Verified in a real browser at 1440 × 1000 and 375 px, both languages, before it is called done: no horizontal
  scroll, every button on one line, the chat bubble clear of the buy button and the buy bar.
- `npm test` and `node docs/redesign/animations/check.mjs` stay green; new pure logic (variant choice, quantity
  clamping, the add label) gets unit tests in `src/js/rz/`.
- The add flow reuses `src/js/lib.js`'s add-to-cart (and its charity second request) and tells the buy bar
  `{ windows: false, phase }` as it already does; the buy bar's simple mode is already built.
- The cart drawer already shows plain products; nothing there changes.
- Never commit `.harness/` or `.claude/`; `git add` by name.

## After the template (separate steps, each with the owner's yes)

1. Create the six metafield definitions and the manual collection `blind-accessories` (store writes).
2. Move the chair to the "item" template, fill its fields, and rewrite its description in the store's voice in both
   languages (it is now the chair talking in the first person, with exclamation marks).
3. Retire `templates/product.general.liquid` and `sections/product-overview-general.liquid` once nothing uses them
   (only the chair does today).

## The store's promises on item pages (answered by the owner, 2026-12-03)

All five hold for every product, not only blinds: free shipping across Canada except remote areas (U.S. orders at
Canada Post rates), free local delivery by electric vehicle, pickup and showroom in Montréal and Longueuil by
appointment, the 2-year warranty, the 30-day refund.

- Under the add button, one line: "Free shipping across Canada · Free pickup in Montréal or Longueuil · 30-day
  returns" / "Livraison gratuite partout au Canada · Ramassage gratuit à Montréal ou Longueuil · Retours sous 30
  jours". It wraps as a sentence on phones; nothing in it is a button.
- The top buy bar's reassurance line is the store's existing `buy_bar.reassure` ("Free shipping across Canada · 30-day
  returns"), which now holds for items too.
- The item FAQ answers: delivery (most orders ship within a few business days; free shipping in Canada except remote
  areas, U.S. at Canada Post rates; free local delivery by electric vehicle; free pickup by appointment), returns
  (30 days from delivery, new and unused, in the original packaging; return shipping free as the refund policy says),
  warranty (2 years from delivery; contact us for a replacement), contact (email and phone as on the site).
- Item pages are not made to measure: no "made to your measurements" or "3 weeks" wording. The delivery time for items
  ("ships within a few business days") is the one claim to confirm with the owner when the FAQ copy is reviewed.

## Left to the builder

- Exact spacing and type, from the blind page's buy box and the design system.
- Gallery: reuse the blind page's gallery markup.
- How the quantity stepper and option pills are wired, within the constraints above.
