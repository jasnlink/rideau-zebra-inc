# Phase 2 — Catalogue data in Shopify

Read from the Admin API on 2026-11-25 (`bin/shopify store execute`, API 2026-10). Stage 0 of section 3 was applied
the same day; see section 4.

## 1. What the store holds today

**Collections.** All seven are manual (no smart collections), all on the `v2` template:

| Handle | Products | Problem |
|---|---|---|
| `frontpage` | 17 | Includes drafts and the camping chair; the homepage list reads it |
| `all` | 15 | Manual "all", includes the camping chair |
| `zebra-blinds` | 9 | Also holds the two opaque (solid) shades and Sweet Dream Black (draft) |
| `standard-zebra-blinds` | 9 | Same nine, so it also holds the premium Dove White |
| `premium-zebra-blinds` | **0** | Empty page, live |
| `opaque-blinds` | 1 | Holds only the Ivory White draft; the two live opaque shades are missing |
| `motorized-cordless-zebra-blinds` | 5 | The four motorised zebras plus a motorised opaque draft |

**Products** (16 live, 4 drafts). The tags are clean and agree with the families: `product-type:`, `color-group:`,
`operation:`, `tier:`. Colour is a separate product; the one `Size` option is the **width in inches** (10–91, where 91
prices anything wider). Height is not part of the price, so no product records a maximum height.

**Corrections to the redo plan:**

- **Sweet Dream Black exists** as a draft (`cordless-blackout-zebra-blinds-for-bedroom-game-room-or-home-theater-sweet-dream-black`),
  tagged into the blackout zebra family. It carries Snow White's colour data (copied).
- **French colour names already exist** as Shopify translations of the titles: Blanc neige, Noir minuit, Gris ardoise,
  Beige taupe, Blanc pur, Gris Bouleau Argenté, Blanc colombe. Slumber White's French title has no colour name.
- **Colour metafields are copied wrongly.** Slumber White and Dove White carry Snow White's `color_key_name`, hex and
  texture. Silver Birch and Simply White have none, so the colour selector cannot link those two shades to each other.
- **Width limits come from the variants**, so `width_min` / `width_max` metafields would duplicate data. Dropped.

## 2. Metafields already defined

`custom.color_key_name` (text), `custom.alternate_product` (product), `custom_filters.color` (colour),
`custom_filters.texture` (file), `custom_filters.is_motorized` (boolean), plus Shopify's category fields
(`shopify.light-control`, `mounting-type`, `lift-mechanism`, `control-technology`, `color-pattern`). The theme reads
`color_key_name`, `custom_filters.color` and `custom_filters.texture` in `component.color-selector`.

## 3. Transition plan: old and new shapes side by side

There is one store, and the live theme (from `main`) reads the current data. So nothing it reads gets changed until
the theme that replaces it is live. New data goes into a separate **`rz_v2` metafield namespace** and into **new
smart collections**, which the live theme never reads. The redesigned theme reads `rz_v2` first and falls back to the
old shape, so it works before, during and after the data switch.

What the live theme reads (frozen until stage 3): tags `color-group:` / `product-type:`, `custom.color_key_name`,
`custom_filters.color`, `custom_filters.texture`, `custom.alternate_product`, the manual collections `all`,
`frontpage`, `zebra-blinds` and `motorized-cordless-zebra-blinds`, and the colour locale keys.

Draft products stay drafts throughout: they are not ready in real life.

### Stage 0 — Add the new shape (now; no visible change to the live store)

**A. Seven smart collections**, published to the Online Store so the preview theme can read them. They are not linked
from anywhere until the new catalogue ships. The rules match published and draft products, but drafts never show on
the storefront.

| Handle | Rule (tag equals) | English title | French title | Live products |
|---|---|---|---|---|
| `zebra-blinds-light-filtering` | `color-group:zebra-standard` | Zebra blinds | Stores zébrés standards | 4 |
| `zebra-blinds-blackout` | `color-group:zebra-standard-blackout` | Blackout zebra blinds | Stores zébrés occultants | 1 (+ Sweet Dream Black, draft) |
| `roller-shades-blackout` | `color-group:opaque-standard` | Solid blackout shades | Toiles unies occultantes | 2 (+ Ivory White, draft) |
| `zebra-blinds-premium` | `color-group:zebra-premium` | Premium zebra blinds | Stores zébrés Premium | 1 |
| `zebra-blinds-motorized` | `color-group:zebra-standard-motorized` | Motorized zebra blinds | Stores zébrés motorisés | 4 |
| `curtains` | `product-type:curtains` | Curtains | Rideaux | 1 |
| `outdoor` | `product-type:outdoor` | Outdoor | Extérieur | 1 (after B) |

The motorised rule uses the colour group, not `operation:motorized`, so the motorised opaque draft does not land in
the zebra family if it is ever published.

**B. Tag the camping chair** `product-type:outdoor`. The live theme only checks this tag for zebra, opaque and
curtain products, so the chair's page does not change.

**C. `rz_v2` product fields**, filled where the store already has the right answer:

| Field | Type | Filled now |
|---|---|---|
| `rz_v2.family` | collection reference | Every product with a family tag, plus the chair (drafts included) |
| `rz_v2.colour_name` | text, translated | English from the title; French from the existing title translation. Owner's names for Slumber White (Blanc nuage) and Sweet Dream Black (Noir Grasse Matinée) |
| `rz_v2.swatch_colour` | colour | Copied from `custom_filters.color` for the 8 zebra and motorised products, where it is right. Empty for the 5 with copied or missing data |
| `rz_v2.swatch_image` | image | Copied from `custom_filters.texture` for the same 8 |
| `rz_v2.height_max` | decimal, inches | Empty, for the owner |

**D. `rz_v2` collection fields**, empty until the owner supplies them: `need` (one word, translated: Lumière,
Obscurité, Sobriété, Raffinement), `purpose` (one sentence), `room_image` (image), `lead_time` (text).

**Check after stage 0:** fetch the home, catalogue, a product and a collection page from the live domain before and
after, and confirm the markup is unchanged apart from Shopify's own tokens.

### Stage 1 — Theme reads both (Phases 5 and 6)

One snippet resolves a product's family, colour name and swatch: `rz_v2` first, then the tags and old fields. The new
catalogue and colour selector use only that snippet. The theme ships to `main` when those phases are done, and it
works whether or not the `rz_v2` data is complete.

### Stage 2 — Fill the gaps (when the owner has them)

Swatch colour and image for Slumber White, Dove White, Silver Birch, Simply White and Sweet Dream Black. Need words in
both languages, purpose, room images, lead time and maximum heights. Each is a plain data edit; because the theme
falls back, nothing breaks while a field is empty. Publishing a draft product stays the owner's decision.

### Stage 3 — Remove the old shape (after the new theme has run clean for a while)

1. Remove the fallbacks from the theme snippet.
2. Add URL redirects from the old manual collections to the new ones (`zebra-blinds` → `zebra-blinds-light-filtering`,
   `motorized-cordless-zebra-blinds` → `zebra-blinds-motorized`, `premium-zebra-blinds` → `zebra-blinds-premium`,
   `opaque-blinds` → `roller-shades-blackout`, `standard-zebra-blinds` → `zebra-blinds-light-filtering`).
3. Delete the old manual collections and the old metafields (`custom.color_key_name`, `custom_filters.*`), each
   confirmed first.

Not in Phase 2: light control, privacy and the 85% figure (owner, Phase 0).

## 4. Stage 0 result (applied 2026-11-25)

- **Collections:** seven created, published to the Online Store only, on the `v2` template, with French titles:

  | Handle | Products |
  |---|---|
  | `zebra-blinds-light-filtering` | 4 |
  | `zebra-blinds-blackout` | 1 live + Sweet Dream Black (draft) |
  | `roller-shades-blackout` | 2 live + Ivory White (draft) |
  | `zebra-blinds-premium` | 1 |
  | `zebra-blinds-motorized` | 4 |
  | `curtains` | 1 |
  | `outdoor` | 1 |

  They use the 2026 `sources` API (a `productTag` condition); `ruleSet` is deprecated.
- **Chair:** tagged `product-type:outdoor`.
- **Definitions:** nine created in `rz_v2`, five on products and four on collections.
- **Values written (47):**
  - `family` on 16 products (including the three drafts).
  - `colour_name` on 14, with French from the existing title translations. "Beige Taupe" on the motorised beige is
    written as "Beige taupe" in both places.
  - `swatch_colour` and `swatch_image` on the 8 products whose old colour data matches their own colour.
- **Still empty:**
  - Swatches for Slumber White, Dove White, Silver Birch, Simply White, Sweet Dream Black and Ivory White.
  - The curtain's French colour name, `height_max`, and all four collection fields.
- **Not touched:** every old field, tag and manual collection. All drafts are still drafts.
- **Live check:** 8 live pages were compared before and after. Only one changed, and only in markup shoppers cannot
  see. The `main` theme puts `product.collections[0].title` in a hidden `data-info-product-collection` attribute, used
  as GA4 `item_category` on `add_to_cart`.
  - Slumber White now reports "Blackout zebra blinds" instead of "Home page", because the new collection sorts first.
  - The Silken White curtain should now report "Curtains", by the same rule.
  - The redesign branch replaces this attribute with the `product-type:` tag.
