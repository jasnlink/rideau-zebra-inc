# Rideau Zebra — UX & conversion funnel audit

Branch: `redesign-20261029` (off `main` at `62e7d05`)
Status: evidence base, not a redesign plan. The owner supplies the optimization plan; this file records what the funnel actually does today and what the instrument can prove. The harness is green at desktop and mobile width.

## 1. Product model (owner-confirmed)

These are the constraints the storefront exists to serve, and the harness encodes them rather than treating them as defects.

1. **Every blind is made to measure.** Mount type, width, height, depth and a room name are required before a blind can be cut and ordered. An add-to-cart click without them is an incomplete order, not a broken button — the handler returns early and lets native validation point at the first missing field.
2. **The unit of work is a house, not a room.** A room can have several windows, and a shopper may be outfitting several rooms in one visit. Each window has its own measurements, so each add is a distinct line item.
3. **Add to cart must not open the cart.** Confirmation is the "Added" button state, the cart-icon animation and the badge count. Opening the cart after every window would interrupt the person doing the measuring; they will open it when the house is done.
4. **The Orbis donation ask appears on the product page and in the cart on purpose.** A shopper should be able to discover it while configuring and still change their mind at review time. Its position next to checkout is intentional.

## 2. Funnel as built

```
Home → Catalog → PDP (choose mount, enter measurements for this window) → Add to cart
   → (repeat per window, staying on the PDP) → Cart drawer (review every window, Orbis ask) → Shopify checkout
                                              └─ /cart → 404
```

Verified against the theme running on `127.0.0.1:9292` (theme dev, repo state) and the published storefront (`rideauzebra.ca`, same theme lineage) on 2026-10-29.

## 3. What the harness now encodes

| Journey | What it proves |
|---|---|
| `home` | Hero message renders and the cart control is reachable |
| `catalog` | Collection heading renders and product cards link into products |
| `product` | A product page offers add-to-cart for an in-stock variant |
| `add-to-cart` | A measured window reaches `cart/add.js`, the badge reads 1, and opening the cart shows the line with its measurements and subtotal |
| `multi-window` | **Two windows for two rooms are added from the same product page without leaving it** (URL unchanged between adds), the badge reaches 2, and the cart shows **two separate line items** |
| `faq` | A FAQ answer expands from the home page |

The `multi-window` journey exists because the product depends on it: it would fail if the form stopped distinguishing rooms, if a second add replaced the first, or if the page navigated away after an add.

## 4. Deferred observations (owner: rest can be deferred)

Recorded for the plan; none of these is being acted on now.

| # | Observation | Evidence |
|---|---|---|
| D1 | `snippets/component.product-forms.liquid:43-95` gates add-to-cart; the journey fills measurements because the product requires them | `src/js/lib.js:21-25` |
| D2 | Add-to-cart confirms with badge + button state, and does not open the cart (intended, per model) | `src/js/lib.js:188-238` |
| D3 | Orbis donation block sits above the cart subtotal and checkout (intended placement) | `sections/cart-drawer.liquid:69-70` |
| D4 | The cart control's accessible name is its item count, not "Cart", so it stops matching `role=link name=CART` once non-empty | `sections/header.liquid:32-35`, measured in the harness |
| D5 | `/cart` returns 404 — the theme has no `templates/cart.liquid`; the drawer is the only cart surface | live probe |
| D6 | `/account/login` returns 406 — no customer templates | live probe |
| D7 | The home page has no `<h1>`; the hamburger control has no accessible name | `templates/index.liquid:37`, `sections/header.liquid:8` |
| D8 | Three add-to-cart controls and a duplicated `variant-selector-1` id on a product page (header overlay + template overlay) | `sections/header.liquid:40`, `templates/product.liquid:403` |
| D9 | Mobile home is 29,309 px tall at 390 px wide; a desktop product page is ~18.5k px | `.harness/run-3xla3a/home-home.png` |
| D10 | "Mentioned by" logos vary in scale/alignment; product cards put an "Add to cart" on simple products and "See more details" on blinds | baseline captures |
| D11 | Ratings are hardcoded (`rating: 5.0`, 10 reviews) on cards and the reviews section | `snippets/product-card.liquid:83-90`, `snippets/component.reviews.liquid:4` |

## 5. Measurement gaps for the plan

| Gap | Detail |
|---|---|
| **Events** | GA4 receives `add_to_cart`, `error_add_cart`, and an Ads conversion (`layout/theme.liquid:20`, `src/js/lib.js:303,331`). There is no `view_item`, `view_item_list`, `select_item`, `begin_checkout` or `purchase` in theme code, so the funnel cannot be measured beyond one step |
| **No window-level data** | Nothing records which width/height/mount combinations shoppers enter or abandon, which is the core of a made-to-measure funnel |
| **Consent** | GA and Google Ads load on every page with no consent gate (`layout/theme.liquid:5-12`) |
| **Social proof** | Ratings and review counts are constants, so no review signal can be trusted or tested |

## 6. The harness

`harness/` (Playwright + the theme dev server):

- **Start:** `shopify theme dev` on `127.0.0.1:9292`, requiring HTTP 200 (the dev server answers 404 while it uploads, so a `< 500` readiness rule would start against a half-synced theme).
- **Isolation:** fresh browser context per journey (fresh cart), service workers blocked (their fetches bypass route handlers), `googletagmanager.com` aborted so test traffic never reaches the shop's GA property; the run fails if a declared vendor escapes.
- **Exit codes:** 0 passed, 1 product failed, 2 harness/recipe/app broken — nothing verified.

```bash
npm run harness          # desktop 1440x900
npm run harness:mobile   # 390x844
```

## 7. Constraints

- Verification depends on the Shopify CLI session for `rideau-zebra` (project-local CLI 4.3.0; the global CLI is authenticated to a different org).
- The dev server renders the **live catalog**; journeys only add to a cart and never complete checkout.
- Production deploys from `main` through the store's GitHub connection (`rideau-zebra-inc/main` is the live theme); this branch is not connected until merged.
