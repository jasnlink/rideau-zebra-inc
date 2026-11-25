# Product matrix — foundation for the redesign

Source: live storefront `/products.json` on 2026-10-30 (16 products), plus the tags each product carries. No product data was changed.

## 1. The taxonomy already in the store

Four tag namespaces exist and agree with the product families:

| Namespace | Values in use |
|---|---|
| `product-type:` | `zebra-blinds`, `opaque-blinds`, `curtains` |
| `color-group:` | `zebra-standard`, `zebra-standard-motorized`, `zebra-standard-blackout`, `zebra-premium`, `opaque-standard`, `curtain-standard` |
| `operation:` | `cordless`, `motorized`, `cord` |
| `tier:` | `standard`, `premium` |

**Colour is a separate product, not a variant option.** Each colour has its own product (e.g. `cordless-window-zebra-blinds-white`), and the 79–82 variants inside a product are width × height combinations. Colour never changes the light-control behaviour because each `color-group` is scoped to one product family — that rule already holds.

## 2. Inventory

| Family / colour group | Product | Colour | Price | Variants in stock | Operation |
|---|---|---|---|---|---|
| Zebra standard | `cordless-window-zebra-blinds-white` | Snow White | $145 | 82 / 82 | cordless |
| Zebra standard | `cordless-window-zebra-blinds-black` | Midnight Black | $145 | 82 / 82 | cordless |
| Zebra standard | `cordless-window-zebra-blinds-gray` | Slate Gray | $145 | 82 / 82 | cordless |
| Zebra standard | `cordless-window-zebra-blinds-beige` | Taupe Beige | $145 | 82 / 82 | cordless |
| Zebra motorised | `motorized-cordless-zebra-blinds-for-patios-and-windows-snow-white` | Snow White | $335 | 71 / 81 | motorized |
| Zebra motorised | `motorized-cordless-zebra-blinds-for-patios-and-windows-midnight-black` | Midnight Black | $335 | 71 / 81 | motorized |
| Zebra motorised | `motorized-cordless-zebra-blinds-for-patios-and-windows-slate-gray` | Slate Gray | $335 | 70 / 81 | motorized |
| Zebra motorised | `motorized-cordless-zebra-blinds-for-patios-and-windows-taupe-beige` | Taupe Beige | $335 | 71 / 81 | motorized |
| Zebra blackout | `cordless-blackout-zebra-blinds-for-bedroom-swan-white` | Slumber White | $203 | 79 / 79 | cordless |
| Opaque | `cordless-blackout-blinds-for-bedroom-silver-birch` | Silver Birch | $203 | 79 / 79 | cordless |
| Opaque | `cordless-blackout-blinds-for-bedroom-simply-white` | Simply White | $203 | 79 / 79 | cordless |
| Zebra premium | `cordless-premium-zebra-blinds-for-office-windows-dove-white` | Dove White | $135 | 79 / 79 | cordless |
| Curtains | `silken-white-curtain-with-curtain-track` | Silken White | $185 | 1 / 1 | cord |
| Add-on | `professional-window-blind-installation-service` | — | $60 | 1 / 1 | — |
| Other | `camping-chair-with-4-inclination-modes` | — | $119 | 1 / 1 | — |
| Donation | `charity-donation` | — | $0.01 | 1 / 1 | — |

## 3. Proposed family matrix for the homepage (four choices)

Two groupings fit the data. The plan's journey starts with **room and light needs**, so the recommendation is A.

### A. By light need (recommended)

| Tile | Light need | Products | Colours | From |
|---|---|---|---|---|
| Zebra | Filter and soften daylight | 4 standard cordless products | Snow White, Midnight Black, Slate Gray, Taupe Beige | $145 |
| Blackout | Darken bedrooms and media rooms | blackout zebra + 2 opaque products | Slumber White, Silver Birch, Simply White | $203 |
| Premium | Tighter, office-focused weave | premium zebra | Dove White | $135 |
| Curtains | Soft, layered window treatment | curtain with track | Silken White | $185 |

Motorised then becomes an **operation choice inside the Zebra family** (same four colours, $335), not a fifth tile.

### B. By product line

| Tile | Family | Colours |
|---|---|---|
| Zebra cordless | `zebra-standard` | 4 |
| Zebra motorised | `zebra-standard-motorized` | 4 |
| Blackout | `zebra-standard-blackout` + `opaque-standard` | 3 |
| Curtains | `curtain-standard` | 1 |

Premium zebra then surfaces only under the catalogue or as a badge, because it has a single colour.

## 4. Data issues found (fix before build)

1. **Stale handle**: `cordless-zebra-blinds-for-patios-and-windows-simply-white` now sells `Cordless Blackout Blinds for Bedroom - Simply White` and is tagged `opaque-blinds`. The handle still says "zebra blinds". The plan says preserve URLs, so keep the handle and link by product, not by handle naming.
2. **Handle says motorized + cordless** in the same product (`motorized-cordless-…`). The `operation:motorized` tag is the source of truth; do not parse the handle.
3. **Unavailable variants**: motorised products have 10–11 of 81 variants out of stock, while cordless are fully available. Family tiles must not promise "all sizes available" for motorised.
4. **Only one variant for curtains** — a family tile built on colour choice has nothing to choose. Either present it as a single product or keep it out of the four tiles.
5. **No tags on** installation, camping chair and charity donation. They should stay out of the blind family system (add-on / other / donation).

## 5. Decisions needed

1. **Grouping A or B** for the four homepage tiles?
2. If A: should motorised appear as a toggle inside Zebra, or as a fourth preference visible on the tile ("also motorised")?
3. **French names** for the four families and the six colour labels (the store currently sells colours only in English).
4. Confirm the **buying guide** URL/slug (plan §2 asks for a dedicated page linked from navigation and product pages).
5. Confirm the **approved booking destination** (plan §5) before replacing Calendly.
