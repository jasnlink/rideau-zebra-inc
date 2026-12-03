# Item Product Template Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A product template, "item", for accessories and home goods that are added to the cart without measuring, filled from optional structured fields, in the redesign's look, in English and French.

**Architecture:** A new Liquid template `templates/product.item.liquid` assembled from the blind page's parts (gallery extracted into a shared snippet, the buy bar in its existing plain mode) plus three item snippets (specs, works-with, strings). Pure logic (quantity, label, variant choice, cart lines) lives in `src/js/rz/item.js` with node tests; `src/js/rz-ui/item-page.js` wires it to the page. The store data (six metafield definitions, a collection, the chair) is a separate task gated on the owner's yes.

**Tech Stack:** Shopify Liquid, Tailwind (`input.css` → `assets/output.css`), vanilla JS bundled by webpack (`npm run build` → `assets/main.js`), node:test (`npm test`).

**Spec:** `docs/superpowers/specs/2026-12-03-item-product-template-design.md`

## Global Constraints

- Template suffix `item`; preview any product on it with `?view=item` (no store write needed).
- Fields: `rz_v2.highlights` (list.single_line_text_field, up to 4 shown), `rz_v2.dimensions` (single_line_text_field), `rz_v2.weight` (weight), `rz_v2.materials` (multi_line_text_field), `rz_v2.care` (multi_line_text_field), `rz_v2.works_with` (list.collection_reference). Every field optional; an empty one leaves no heading, row, dash or "N/A".
- Nothing about blinds or measuring on an item page: no measuring help, install service, how-to-order, blinds FAQ, blind specs, questions scheduler.
- No star rating under the title, in the top buy bar, or in JSON-LD (`aggregateRating`) on item pages. The store reviews section (`component.reviews`) stays.
- Payment-icon row and SSL pill stay in the buy box, as on `product.v2.liquid`.
- Quantity 1 to 10, default 1. The Orbis percentage applies to price × quantity.
- Promises (owner, 2026-12-03): free shipping across Canada except remote areas (U.S. at Canada Post rates), free local delivery by electric vehicle, free pickup and showroom in Montréal and Longueuil by appointment, 2-year warranty, 30-day returns. No made-to-measure wording ("3 weeks", "your measurements") on item pages.
- Copy: one primary button per page; buttons carry an icon and a verb with an object (French infinitive); no exclamation marks; links in running text end " →"; French uses Québec usage, a no-break space (` `) before ":" and between a number and its unit, "$" or "%".
- Every button stays on one line at 375 px in both languages; Shopify's chat bubble never covers a button (input.css already handles drawers and the phone buy bar).
- `product.v2.liquid` changes only by the gallery extraction (identical HTML) and the accessories line.
- Never commit `.harness/` or `.claude/`; `git add` files by name. Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Store writes need the owner's yes in chat.

## Review Focus

1. A product whose variants are all sold out: the main button and the bar say "Sold out" / "Épuisé", are disabled, and nothing is added. (Task 1 test `addLabel says sold out`; Task 5 browser check.)
2. Options whose combination doesn't exist as a variant (Colour Blue + Size L missing): that pill reads unavailable, and choosing it never sends a stale variant id. (Task 1 tests `variantFor returns null for a missing combination`, `optionState marks a missing combination`.)
3. Quantity typed or stepped out of range (0, 11, "abc", 2.5): clamped to 1–10 before it reaches the cart. (Task 1 test `clampQty`.)
4. `works_with` naming an unpublished or empty collection, or all of them: those cards are skipped and with none left the block doesn't render. (Task 4 verification step.)
5. A long French title and four long highlights at 375 px: text wraps, no horizontal scroll, the add button stays one line. (Task 8 check.)

---

### Task 1: Item logic

**Files:**
- Create: `src/js/rz/item.js`
- Test: `src/js/rz/item.test.js`

**Interfaces:**
- Produces:
  - `clampQty(value: unknown) -> number` — integer 1..10; non-numbers and < 1 give 1; > 10 gives 10; decimals floor.
  - `addLabel(T: {add, add_qty, sold_out}, n: number, available: boolean) -> string`
  - `variantFor(variants: {id, options: string[], available: boolean}[], chosen: string[]) -> variant | null`
  - `optionState(variants, chosen: string[], index: number, value: string) -> 'available' | 'sold_out' | 'missing'` — the state of picking `value` at option `index` with the other choices kept.
  - `cartItems(ids: (string|number)[], quantity: number) -> {id: number, quantity: number}[]`

- [ ] **Step 1: Write the failing tests** in `src/js/rz/item.test.js`:

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clampQty, addLabel, variantFor, optionState, cartItems } from './item.js';

const T = { add: 'Add to cart', add_qty: 'Add {n} to cart', sold_out: 'Sold out' };
const V = [
  { id: 1, options: ['Blue', 'S'], available: true },
  { id: 2, options: ['Blue', 'M'], available: false },
  { id: 3, options: ['Red', 'S'], available: true },
];

test('clampQty', () => {
  assert.equal(clampQty(3), 3);
  assert.equal(clampQty('4'), 4);
  assert.equal(clampQty(0), 1);
  assert.equal(clampQty(11), 10);
  assert.equal(clampQty('abc'), 1);
  assert.equal(clampQty(2.5), 2);
});
test('addLabel names the quantity past one', () => {
  assert.equal(addLabel(T, 1, true), 'Add to cart');
  assert.equal(addLabel(T, 3, true), 'Add 3 to cart');
});
test('addLabel says sold out', () => assert.equal(addLabel(T, 2, false), 'Sold out'));
test('variantFor finds the chosen combination', () => assert.equal(variantFor(V, ['Red', 'S']).id, 3));
test('variantFor returns null for a missing combination', () => assert.equal(variantFor(V, ['Red', 'M']), null));
test('optionState marks a missing combination', () => {
  assert.equal(optionState(V, ['Red', 'S'], 1, 'M'), 'missing');
  assert.equal(optionState(V, ['Blue', 'S'], 1, 'M'), 'sold_out');
  assert.equal(optionState(V, ['Blue', 'M'], 0, 'Red'), 'missing');
  assert.equal(optionState(V, ['Blue', 'M'], 1, 'S'), 'available');
});
test('cartItems sends the quantity for every id', () =>
  assert.deepEqual(cartItems(['12', 34], 2), [{ id: 12, quantity: 2 }, { id: 34, quantity: 2 }]));
```

- [ ] **Step 2: Run and watch it fail**

Run: `node --test src/js/rz/item.test.js`
Expected: FAIL, cannot find module `./item.js`.

- [ ] **Step 3: Implement the five exports in `src/js/rz/item.js`** (plain ES module, no DOM). `addLabel` fills `{n}` the way `fill` in `src/js/rz/buy-bar.js` does.

- [ ] **Step 4: Run the tests and the suite**

Run: `node --test src/js/rz/item.test.js && npm test`
Expected: all pass (276 + 7).

- [ ] **Step 5: Commit**

```bash
git add src/js/rz/item.js src/js/rz/item.test.js
git commit -m "feat: item logic: quantity, add label, variant choice, cart lines"
```

---

### Task 2: Item words

**Files:**
- Modify: `locales/en.default.json`, `locales/fr.json` (new top-level `item` block; new `components.faq.item.delivery`)
- Create: `snippets/rz-item-strings.liquid`
- Test: `src/js/rz/item-strings.test.js`

**Interfaces:**
- Produces: locale keys below; `<script type="application/json" id="rz-item-strings">` holding `{add, add_qty, sold_out, unavailable}` for Task 5.

| Key | English | French |
| --- | --- | --- |
| item.region | Order this item | Commander cet article |
| item.quantity | Quantity | Quantité |
| item.less | One fewer | Un de moins |
| item.more | One more | Un de plus |
| item.add | Add to cart | Ajouter au panier |
| item.add_qty | Add {n} to cart | Ajouter {n} au panier |
| item.sold_out | Sold out | Épuisé |
| item.unavailable | Not available in this combination | Pas offert dans cette combinaison |
| item.promise | Free shipping across Canada · Free pickup in Montreal or Longueuil · 30-day returns | Livraison gratuite partout au Canada · Ramassage gratuit à Montréal ou à Longueuil · Retours sous 30 jours |
| item.specs_title | Details | Détails |
| item.dimensions | Dimensions | Dimensions |
| item.weight | Weight | Poids |
| item.materials | Materials | Matériaux |
| item.care | Care | Entretien |
| item.works_with_title | Works with | Compatible avec |
| item.see_blinds | See these blinds → | Voir ces stores → |
| item.accessories_for_this | Accessories for this blind: | Accessoires pour ce store : |
| components.faq.item.delivery.question | How long does delivery take? | Quel est le délai de livraison? |
| components.faq.item.delivery.answer | Most orders ship within a few business days, and we email you the tracking when they do. Shipping is free across Canada, except to some remote areas; orders to the U.S. ship at Canada Post rates. Local delivery in our electric vehicle is free, and so is pickup in Montreal or Longueuil, by appointment. | La plupart des commandes partent en quelques jours ouvrables, et nous vous envoyons le suivi par courriel. La livraison est gratuite partout au Canada, sauf vers certaines régions éloignées; les commandes vers les États-Unis sont expédiées aux tarifs de Postes Canada. La livraison locale dans notre véhicule électrique est gratuite, tout comme le ramassage à Montréal ou à Longueuil, sur rendez-vous. |

- [ ] **Step 1: Write the failing test** `src/js/rz/item-strings.test.js`: loads both locale files and asserts
  - `Object.keys(en.item)` deep-equals `Object.keys(fr.item)`;
  - every `{placeholder}` set matches between EN and FR for each key;
  - no string in `fr.item` or `fr.components.faq.item` contains `!`, a plain space before `:` (`/ :/`), or a plain space between a digit and `$`, `%` or a unit word (`/\d (\$|%|jours|kg|cm)/`);
  - `fr.item.add` is `'Ajouter au panier'` and `fr.item.promise` contains `'30 jours'`.

- [ ] **Step 2: Run it**: `node --test src/js/rz/item-strings.test.js` → FAIL (`en.item` undefined).

- [ ] **Step 3: Add the keys** to both locale files (JSON edits; keep each file's existing formatting), and create `snippets/rz-item-strings.liquid` with the four keys Task 5 reads, each `| t | json`, following `snippets/rz-your-windows-strings.liquid`.

- [ ] **Step 4: Run** `npm test` → all pass.

- [ ] **Step 5: Commit** the two locales, the snippet and the test: `feat: item words in English and French`.

---

### Task 3: Shared gallery

**Files:**
- Create: `snippets/rz-product-gallery.liquid` (param: `product`)
- Modify: `templates/product.v2.liquid` (the gallery block inside `<div class="col-span-7">`, about lines 103–158)

**Interfaces:**
- Produces: `{% render 'rz-product-gallery', product: product %}` — the desktop media grid and the phone glide with its thumbnail controls, exactly as v2 renders them.

- [ ] **Step 1: Capture the blind page before**: `curl -s "http://127.0.0.1:9292/fr/products/cordless-window-zebra-blinds-white" > /tmp/v2-before.html` (dev server running: `npm run dev`).
- [ ] **Step 2: Move the gallery markup** (the contents of the `col-span-7` div) verbatim into the snippet and render it from v2.
- [ ] **Step 3: Compare**: fetch again into `/tmp/v2-after.html`; `diff <(sed 's/?v=[0-9]*//g' /tmp/v2-before.html) <(sed 's/?v=[0-9]*//g' /tmp/v2-after.html)`
  Expected: no differences in the gallery markup (asset version query strings stripped; only whitespace lines may differ).
- [ ] **Step 4: Commit** the snippet and v2: `refactor: the product gallery is a shared snippet`.

---

### Task 4: The item template

**Files:**
- Create: `templates/product.item.liquid`, `snippets/rz-item-specs.liquid` (param `product`), `snippets/rz-item-works-with.liquid` (param `product`)
- Modify: `snippets/component.faq.liquid` (new param `item`)

**Interfaces:**
- Consumes: `rz-product-gallery` (Task 3), the `item.*` and `components.faq.item.delivery` keys and `rz-item-strings` (Task 2), `product.component.add-cart-button`, `component.charity-donation`, `component.reviews`, `rz-buy-bar` (part `bottom`).
- Produces (for Task 5), in the buy box:
  - option pills: one `<fieldset data-item-option="{index}">` per product option, each pill `<button type="button" data-item-value="{value}" aria-pressed>` — only when `product.has_only_default_variant == false`;
  - `<script type="application/json" id="rz-item-variants">` with `[{id, options, available, price}]`;
  - quantity: `<div data-item-qty>` with `<button data-item-less aria-label="{{ 'item.less' | t }}">`, `<input type="number" min="1" max="10" value="1" inputmode="numeric" data-item-qty-input aria-label="{{ 'item.quantity' | t }}">`, `<button data-item-more aria-label="{{ 'item.more' | t }}">`;
  - the add button from `product.component.add-cart-button` with `button_text: 'item.add' | t`, and the attribute `data-add-cart-quantity="1"` added to that snippet's `<button>` only when passed `quantity: true`;
  - the price element keeps `data-product-display-price` and `data-product-display-price-cents`.

Page order (spec "The page"): JSON-LD (copy of v2's block without `aggregateRating`) → gallery | buy box (h1 title, price, up to 4 highlights as a list, option pills, quantity, add button, `item.promise` line in `text-sm text-content-secondary`, `component.charity-donation` with `context: 'product'`, payment icons, SSL pill) → description (`rz-prose`) → `rz-item-specs` → `rz-item-works-with` → `component.reviews` → `component.faq, item: true` → `rz-buy-bar, part: 'bottom'`.

- `rz-item-specs`: heading `item.specs_title` and a definition list with one row per filled field among dimensions, weight, materials, care; weight shows `value` with its unit, with a decimal comma when `request.locale.iso_code == 'fr'`; multi-line fields keep line breaks (`newline_to_br`). No field filled → renders nothing.
- `rz-item-works-with`: heading `item.works_with_title` and one card per `rz_v2.works_with.value` collection that has `products_count > 0` (published collections only reach Liquid): image (`collection.featured_image` or its first product's), title, `item.see_blinds` link to `collection.url`. None → nothing.
- `component.faq` with `item: true`: group `items` only, and for i == 1 it uses `components.faq.item.delivery.question/answer` instead of `items.1`. Update its header comment with the new param.

- [ ] **Step 1: Write the check script** `docs/redesign/item-check.sh` (curl + grep against `?view=item` on the chair, both languages) that fails (exit 1) unless:
  - `data-item-qty` is present and `data-item-option` is absent (the chair has a single variant, so no pills);
  - it contains none of: `aggregateRating`, `data-measure-open`, `how-to-order`, `questions-scheduler`, `professional-window-blind-installation-service`;
  - FR page contains `Quel est le délai de livraison` and `Retours sous 30 jours` (as the UTF-8 no-break space);
  - the EN page contains `id="reviews"` (the store reviews section) and `data-buy-bar="bottom"`.
- [ ] **Step 2: Run it**: `sh docs/redesign/item-check.sh` → FAIL (the template doesn't exist; `?view=item` falls back).
- [ ] **Step 3: Build the template and the two snippets** as described; extend `component.faq`; add `quantity` support to `product.component.add-cart-button`.
- [ ] **Step 4: Run** `sh docs/redesign/item-check.sh` → PASS. Also open `?view=item` for a blind (`/fr/products/cordless-window-zebra-blinds-white?view=item`) and confirm option-less products and multi-variant products both render without Liquid errors (`grep -c "Liquid error"` → 0).
- [ ] **Step 5: Empty-field check** (Review Focus 4): with the chair's fields empty, `curl … | grep -c "item.specs_title\|Détails\|Compatible avec"` → 0.
- [ ] **Step 6: Commit** the template, three snippets, the faq and add-button changes and the check script: `feat: the item product template`.

---

### Task 5: Page behaviour

**Files:**
- Create: `src/js/rz-ui/item-page.js` (`export function initItemPage()`)
- Modify: `src/js/main.js` (import and call `initItemPage()` beside `initBuyBar()`), `src/js/lib.js` (the plain add sends the quantity)

**Interfaces:**
- Consumes: Task 1 exports; Task 4's data attributes; `updateCharityDonationAmounts(priceCents)` and `formatMoney(cents)` from `src/js/lib.js`; `#rz-item-strings`.
- Produces: nothing for later tasks.

Behaviour:
- Does nothing unless `[data-item-qty]` exists.
- Pills: clicking sets the choice for that option; `variantFor` picks the variant; each pill's state from `optionState` (`missing` → `aria-disabled="true"` with `title` = `item.unavailable`, struck through; `sold_out` → struck through, still selectable). On a found variant: set the add button's `data-add-cart` and `data-add-cart-selected-product-variant-id` to its id, the price element's text and `data-product-display-price-cents`, and `history.replaceState` `?variant=<id>`. No variant (missing combination): button disabled.
- Quantity: − / + and typing go through `clampQty`; the button's `data-add-cart-quantity` and its default label (`[data-add-state="default"]` and `[data-add-state="loading"]`) become `addLabel(T, n, variant.available)`; disabled when not available.
- Charity: `updateCharityDonationAmounts(price * quantity)` on every change.
- `lib.js` `handleAddCart`: the plain-add `formData.items` comes from `cartItems(productIds, clampQty(targetElement.dataset.addCartQuantity || 1))`.

- [ ] **Step 1: Run the suite first** (`npm test`) to confirm green; Task 1's tests cover the logic this wires.
- [ ] **Step 2: Implement** `item-page.js`, the main.js call and the lib.js change. `npm run build`.
- [ ] **Step 3: Browser check** on `http://127.0.0.1:9292/fr/products/camping-chair-with-4-inclination-modes?view=item` at 375 px: + three times → button reads "AJOUTER 4 AU PANIER" on one line; with an empty cart, the Orbis 1 % chip shows 4,76 $ (1 % of 4 × 119,00 $); typing 25 shows 10; clicking add puts 4 chairs in the cart (cart drawer count), then remove them from the cart.
- [ ] **Step 4: Run** `npm test` → all pass.
- [ ] **Step 5: Commit** `src/js/rz-ui/item-page.js`, `src/js/main.js`, `src/js/lib.js`, `assets/main.js`: `feat: item page: options, quantity, and the quantity reaches the cart`.

---

### Task 6: The buy bar and header on item pages

**Files:**
- Modify: `sections/header.liquid` (line ~42), `snippets/rz-buy-bar.liquid`

**Interfaces:**
- Consumes: `item.region` (Task 2).

- [ ] **Step 1: Header**: render `rz-buy-bar` part `top` when `template.suffix == 'v2' or template.suffix == 'item'`; otherwise the old overlay as today.
- [ ] **Step 2: Bar**: `assign item_page = false`, true when `template.suffix == 'item'`; on item pages the star rating (line ~93) is not rendered and both bars' `aria-label` is `'item.region' | t`. Colours: an item has no `color-group:` tag, so the colour list is already empty; confirm no empty colour container renders (no `<ul>` without `<li>`).
- [ ] **Step 3: Check** at 1440 × 1000 and 375 px on `?view=item`: scroll past the add button → the bar shows title, price and "Ajouter au panier", no stars; its button adds the chair with the chosen quantity (clicks the main button); the chat bubble sits above the phone bar.
- [ ] **Step 4: Commit** header and bar: `feat: the buy bar on item pages`.

---

### Task 7: Accessories line on the blind page

**Files:**
- Modify: `templates/product.v2.liquid` (inside the "about this blind" section, after `{% render 'rz-about-rows', … %}`, about line 379)

**Interfaces:**
- Consumes: `item.accessories_for_this` (Task 2); collection handle `blind-accessories` (created in Task 8).

- [ ] **Step 1: Add the line**: loop `collections['blind-accessories'].products` (limit 50); keep an accessory when any collection in its `metafields.rz_v2.works_with.value` is in `product.collections` (compare `.id`); render at most 3 as `<a class="rz-link">{{ title }} →</a>` after `item.accessories_for_this`, joined by ", ". No collection or no match → nothing rendered.
- [ ] **Step 2: Check**: with no `blind-accessories` collection yet, the blind page HTML has no `Accessoires pour ce store` (`curl … | grep -c` → 0) and no Liquid error.
- [ ] **Step 3: Commit** v2: `feat: a blind lists the accessories that work with it`.

---

### Task 8: Store setup and the chair (owner's yes first)

Each sub-step is a write to the live store: state it and get a yes in chat before running it.

- [ ] **Step 1: Metafield definitions** — six `metafieldDefinitionCreate` calls, owner type PRODUCT, namespace `rz_v2`, keys and types from Global Constraints, names "Highlights", "Dimensions", "Weight", "Materials", "Care", "Works with"; `works_with` validation limited to collections. Read them back with `metafieldDefinitions(ownerType: PRODUCT)`.
- [ ] **Step 2: Collection** — a manual collection `blind-accessories` ("Blind accessories" / "Accessoires de stores"), unpublished from the catalogue navigation.
- [ ] **Step 3: The chair** — template suffix `item`; fields filled from its current description (highlights: 4 adjustable angles from 95° to 160°; folds into its bag, 85 × 20 × 20 cm; 2,83 kg chair, 3,62 kg with leg rest and bag; holds up to 250 lb (113 kg); dimensions, weight, materials and care, only as far as the description states them; nothing invented). Draft the new description in the store's voice in EN and FR (no first person, no exclamation marks) and show it to the owner before writing it.
- [ ] **Step 4: Check** the chair at its real URL (no `?view=item`), 1440 × 1000 and 375 px, both languages: highlights, specs card with only filled rows, no works-with block, FAQ, reviews, bar.
- [ ] **Step 5: Retire** `templates/product.general.liquid` and `sections/product-overview-general.liquid` once a products query shows no `templateSuffix: "general"`. Commit: `chore: retire the general product template`.

---

### Task 9: Final check

- [ ] `npm test` and `node docs/redesign/animations/check.mjs` → green.
- [ ] `sh docs/redesign/item-check.sh` → PASS.
- [ ] Browser, 1440 × 1000 and 375 px, EN and FR, on the chair: no horizontal scroll; every button on one line; chat bubble clear of the add button and the bar; a long French title and four highlights wrap cleanly (Review Focus 5 — test by temporarily viewing a long-titled product with `?view=item`).
- [ ] The blind page (`/fr/products/cordless-window-zebra-blinds-white`) looks as before apart from the accessories line.
