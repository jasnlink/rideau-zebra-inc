# Rideau Zebra — redo plan from baseline

Date: 2026-11-25. Baseline: `main` at `62e7d05` (the live theme). Supersedes the `?view=b` approach on
`redesign-20261029`.

Goal: more completed orders, on phones especially, by making the path
**room and light need → family → colour → mount and measurements → price → cart** obvious, while the store
keeps (and raises) its premium, lifestyle feel.

---

## 1. Verdict on the existing work

The branch holds 22 commits plus one uncommitted file. The research is good; the delivery approach is not one we
should promote.

| Keep (carry over as input) | Why |
|---|---|
| `docs/redesign/product-matrix.md` | Accurate inventory, tag namespaces, data issues (stale handle, motorised stock gaps) |
| `docs/ux-conversion-audit.md` | Product model (made to measure, one line per window, add does not open the cart) and the defect list |
| `b_*` copy in `locales/*.json` | Draft bilingual copy; re-key into real namespaces after owner sign-off |
| Buying-guide content (`templates/page.buying-guide.liquid`) | Content is reusable; the template gets rebuilt in the new system |
| Colour-switch measurement persistence (`assets/product.b.js`) | The right behaviour; reimplement inside `src/js/product.js` |
| The journey list in `harness/recipe.json` | Becomes the acceptance list for a smaller test suite |

| Drop | Why |
|---|---|
| Parallel `*.b.liquid` templates and `?view=b` | `product.b.liquid` is a 776-line fork of `product.v2.liquid`; every fix must land twice and promotion is a second migration |
| `snippets/b-variant.a11y.liquid` + `assets/b-variant.a11y.js` | Patches the header's accessible names at runtime instead of fixing `sections/header.liquid` |
| Family tiles built from `all_products['handle']` | Hardcoded handles, colour names parsed from titles, and Shopify caps `all_products` at 20 unique handles per page |
| `harness/harness.mjs` (1,728 lines), `artifact-retention.mjs`, `perf-mobile.mjs` | Far larger than a theme needs; `artifact-retention` belongs to agent tooling (`.dsh`), not the storefront |
| **The uncommitted change to `harness/artifact-retention.mjs`** | Same tooling, not theme work; discard |

How to start clean: leave `redesign-20261029` as an archive (do not delete), branch `redesign-v2` from `main`, and
copy over only the "keep" files above.

---

## 2. What the baseline gets wrong (verified on the live site, 2026-11-25)

Conversion blockers first.

| # | Problem | Evidence | Effect |
|---|---|---|---|
| 1 | `/cart` and `/fr/cart` return **404** | No `templates/cart.liquid` | Checkout's "return to cart" link, and any shared cart link, dead-ends |
| 2 | Checkout conversion tag never fires | `layout/theme.liquid:31` looks up `#checkout` in `<head>`, before the body exists; `id="checkout"` is also duplicated (drawer + cart section) | Google Ads gets no checkout conversions; the GA4 funnel stops at `add_to_cart` |
| 3 | Phone product page: Add to cart is **3,400 px** down, page is **25,000 px** | Measured at 375 px | Most shoppers never see the price or the button |
| 4 | Product gallery is blank on first paint on phones | First image is `loading="lazy"` inside Glide (`product.v2.liquid:137`) | Slow LCP, first impression is an empty grey box |
| 5 | Sticky header is ~160 px on phones (three-line promo bar + logo bar) | Screenshot | 20% of the viewport lost on every page |
| 6 | No `<h1>` on home or product pages; hamburger and cart links have no name | Audit D4, D7 | SEO and screen-reader cost |
| 7 | Ratings are constants (5.0, 10 reviews) on every card | `product-card.liquid:83`, `component.reviews.liquid:4` | Untrustworthy proof; risky under advertising rules |
| 8 | Home has no "which blind for which room" step | Live home is a long product list grouped by type, two hero videos | The plans' core ask |
| 9 | 26 TTF font files, two autoplaying hero videos (1.3 MB) | `snippets/fonts.liquid`, `templates/index.liquid` | Weight on every phone visit |
| 10 | Delivery promise, showroom address, booking path disagree across theme, policy and the owner plan | $25 flat in policy vs free shipping proposed; Montréal in schema vs Longueuil | Trust and policy risk |

---

## 3. Principles for the redo

1. **Edit the live templates in place** (`index`, `list-collections`, `collection.v2`, `product.v2`, header, cart) on
   `redesign-v2`. Preview with `shopify theme push --unpublished`; production still deploys from `main`.
2. **Data drives the UI.** Families are Shopify collections, product facts are metafields, colour siblings come from
   the collection. No handles or colour names hardcoded in Liquid.
3. **Ship in small merges.** Phase 1 fixes go live within days, without waiting for content sign-off.
4. **Measure before changing the experience.** Events land first, so there is a before/after.
5. **Nothing invented.** No fake reviews, no unconfirmed "85 %", no free-shipping claim until checkout charges it.

---

## 4. Design direction: same aesthetic, higher standard

Keep what makes it feel premium: large lifestyle photography, STIX Two Text serif headings, Archivo body, open
spacing, hairline dividers, restrained colour.

Raise the standard:

| Area | Today | Proposed |
|---|---|---|
| Neutrals | Cool grey (`#f5f5f5`) page with white cards and heavy `shadow-lg` | Warm linen/stone surface, white reserved for product cards, hairline borders instead of shadows |
| Accent | Indigo `#4f46e5` on promo bar, CTAs, stars, mount diagrams | **Decision needed.** Recommended: deep ink (`#1c1917`) for primary buttons, a single warm accent (brass/sand) for highlights, indigo retired. Alternative: keep indigo for CTAs only |
| Mount and measure diagrams | Solid indigo fills | Thin ink line drawings with one highlighted dimension |
| Type | Serif used everywhere, long product titles as page headings | Serif for display only; a short display title ("Stores zébrés — Blanc neige") with the SEO title kept in `<title>` |
| Swatches | Mixed; family tiles use text pills | Fabric-photo swatches everywhere colour is chosen, with the colour name beside the selected one |
| Photography | Mixed crops | One ratio per context (4:5 cards, 3:2 lifestyle), room context in every family image |
| Motion | Two autoplay videos on home | Still hero image (fast LCP); one short operation video on the product page, click to play |
| Promo bar | Three lines on phones | One slim line; phone number moves to the help block and header icon |
| Fonts | 26 TTFs | 4 subset WOFF2 files (STIX 400/600, Archivo 400/500), preloaded, `font-display: swap` |

Deliverable before any template work: a token update in `tailwind.config.js` + `input.css` and three static
mockups (home, collection, product at 1440 and 390) for owner approval. That is the plans' "approve the mock-ups"
step.

---

## 5. Phases

Each phase is one or more merges to `main`. Phases 1 and 2 need no owner content.

### Phase 0 — Owner inputs (runs alongside Phases 1–2)

From the owner plan §5 plus gaps found in the data:

- [ ] French and English colour names per product, including Blanc nuage / Slumber White and Noir Grasse
      Matinée / Sweet Dream Black. **Sweet Dream Black does not exist in the store**; create it or drop it from the
      blackout zebra family.
- [ ] What the 85 % figure measures; privacy and blackout levels per family (until then: "filtre la lumière",
      "favorise l'intimité").
- [ ] Delivery: free or $25, threshold, exclusions, eligible products, lead time. Shopify shipping settings must
      match before any banner says it.
- [ ] Showroom: Longueuil or Montréal, hours, and whether the Google calendar link books a visit, a call, or both.
- [ ] Real reviews source (Judge.me, Shopify Product Reviews, or Google reviews) or remove ratings until one exists.
- [ ] Brand accent decision (section 4).
- [ ] Photography: one room image per family (four), plus swatch close-ups.

### Phase 1 — Fix and measure (ship first, ~2–3 days)

- Add `templates/cart.liquid` reusing `sections/cart-content.liquid`; give the drawer and page distinct checkout ids.
- Move the checkout conversion into a delegated click listener in `src/js/main.js`; send GA4 ecommerce events
  `view_item_list`, `view_item`, `add_to_cart` (with value), `view_cart`, `begin_checkout`, and `purchase` through
  Shopify's Google & YouTube channel or a customer-events pixel. Add Consent Mode v2 defaults (Québec Law 25).
- Header: real accessible names on menu and cart, `<h1>` on home and product, remove the duplicate purchase
  overlay so a product page has one add form and unique ids.
- Product gallery: first image eager with `fetchpriority="high"` and real dimensions.
- Fonts to subset WOFF2.
- Then let 2–4 weeks of baseline data accumulate (desktop and mobile split) while Phases 2–4 are built.

### Phase 2 — Catalogue data in Shopify (admin work, confirm each write)

- Smart collections by tag, one per family and line:
  `zebra-standard`, `zebra-blackout`, `opaque-blackout`, `zebra-premium`, `motorized`, `curtains`, `outdoor`.
  Tag the camping chair `product-type:outdoor`.
- Product metafields (`custom.*`): `family`, `light_control`, `privacy`, `colour_name` (translated), `swatch`
  (file), `width_min` / `width_max` / `height_max`, `lead_time`, `short_title`.
- Collection metafields: `need` ("Lumière", "Obscurité", "Sobriété", "Raffinement"), `purpose`, `room_image`.
- These replace tag parsing, title splitting and `all_products` lookups.

### Phase 3 — Design system (after mockup approval)

- Token update (colour, radius, shadow, type scale) in `tailwind.config.js` and the `rz-*` components in
  `input.css`; rebuild `assets/output.css`.
- Shared snippets: `swatch-list`, `family-card`, `price`, `help-contacts`, `sheet` (accessible mobile drawer),
  `section-heading`. Every later page uses these.

### Phase 4 — Homepage (`templates/index.liquid`)

Order, per both plans:

1. **Intro**: still lifestyle image, h1 ("Des stores sur mesure pour chaque pièce"), one line of value, CTAs
   "Choisir mes stores" (anchors to 2) and "Voir les collections", trust line (made to measure, delivery, rating
   only if real).
2. **Four families**: room photo, need word, one-sentence purpose, swatches, "à partir de" price, link to the family
   collection. Motorised shown as an option on the zebra card. Premium never described as blackout.
3. **Three steps**: Choisissez → Mesurez et obtenez votre prix ("mesurez deux fois, installez une fois") →
   Nous préparons votre commande (fabrication, lead time, delivery ready to install).
4. **Rooms gallery**: installation photography linking to the families shown.
5. **Proof**: real reviews, press logos normalised to one height and greyscale, payments.
6. **Help**: call or text 450-912-9327, email (other colours), showroom visit, measuring guide.
7. Short FAQ; Orbis partnership kept, lower on the page.

Removed: duplicate hero video, product-overview section, the long product listing (the catalogue carries it).
Target: under 9,000 px on a phone (today 29,309 px).

### Phase 5 — Catalogue and collections (`list-collections`, `collection.v2`)

- One layout for both: family intro header (need, purpose, room image), product grid, `paginate`, empty state.
- Desktop: left sidebar of collections, current one marked with `aria-current`.
- Phone: a sticky "Collections" button under the header that opens a bottom sheet (focus trapped, Esc closes).
- Cards: 4:5 image, short title, swatches of sibling colours, light-control label, "à partir de" price, one
  action ("Configurer ce store" for blinds, "Ajouter au panier" for simple products).

### Phase 6 — Product page (`product.v2`) — the biggest lever

Above the fold on a phone: gallery, h1, light-control and privacy chips, price "à partir de", colour swatches across
the family.

Configurator as numbered steps, all on one screen column:

1. **Montage** — inside/outside, line drawing, one-line explanation, "Comment choisir" opens the guide sheet.
2. **Mesures** — unit as a segmented control (cm / po), width and height with the product's limits shown and
   validated as the shopper types, depth for inside mounts.
3. **Pièce** — window name ("Chambre — fenêtre gauche"), required, so each cart line is identifiable.
4. **Options** — motorisation where it exists, professional installation (+$60), clearly priced.

Then:

- **Configured price updates live**; a sticky bottom bar on phones shows price and "Ajouter cette fenêtre" (placed
  clear of the chat bubble at bottom right). Desktop: the configurator column is sticky.
- After an add, the cart still does not open (product model): the button confirms inline with
  "Fenêtre ajoutée · Ajouter une autre fenêtre · Voir le panier (2)", and the form keeps mount and unit but clears
  dimensions and room.
- Switching colour keeps every entered value.
- Help block beside the measurements: call/text, email, book a visit.
- Below the fold, collapsed: description, specifications, delivery and lead time, care, FAQ, reviews.

Target on a phone: Add to cart reachable without scrolling past the configurator (sticky bar), page under
10,000 px.

### Phase 7 — Cart (drawer and the new `/cart` page)

- Each line: thumbnail, family and colour, room name, mount, width × height (unit as entered), installation and
  motor shown as their own lines, edit (returns to the product with values prefilled) and remove.
- Subtotal with an honest line for taxes, shipping and services ("calculés à la caisse", or a free-shipping progress
  line once confirmed). Lead time repeated.
- Orbis donation stays where it is (owner decision). One checkout button.
- Empty state: link to the four families.

### Phase 8 — Help, booking, delivery, bilingual, SEO

- Replace the Calendly component (`component.questions-scheduler`) with the confirmed Google booking link,
  separating "Visite au showroom" from "Appel de 15 minutes".
- `tel:`, `sms:`, `mailto:` everywhere help appears.
- One delivery message source (a locale key) used by product, cart, FAQ and the shipping-policy section, matching
  Shopify settings.
- LocalBusiness JSON-LD and footer updated to the confirmed address; Product JSON-LD with real `aggregateRating`
  only if reviews are real.
- Every new string in `locales/fr.json` and `locales/en.default.json` in the same commit.
- Buying-guide page (handle `guide-achat` / `buying-guide`) linked from navigation, product pages and home.

### Phase 9 — Verify and launch

- Test suite: one Playwright spec file (~300 lines, not a framework) covering: family → collection → product →
  configure → add two windows → cart shows both with rooms → checkout reached; motorised; installation; colour
  switch keeps values; out-of-range width rejected; `/cart` 200; FR and EN; keyboard through the collection sheet.
- `shopify theme check` clean on changed files; Lighthouse mobile on home, collection and product (target LCP
  < 2.5 s, CLS < 0.1, accessibility ≥ 95).
- Manual review at 1440×1000 and 390×844 on the unpublished theme, owner sign-off.
- Launch by merging to `main`. Compare the GA4 funnel for 4 weeks against the Phase 1 baseline, phones separately:
  product view → add to cart, add → checkout, checkout → purchase, and windows per order.

---

## 6. Order of work

```
Phase 1 (fix + measure) ──► ship
Phase 0 (owner inputs) ─┬─► mockups approved ─► Phase 3 (tokens) ─► Phases 4–7 ─► Phase 8 ─► Phase 9 ─► ship
Phase 2 (Shopify data) ─┘
```

## 7. Decisions needed now

1. **Accent colour**: deep ink with a warm accent (recommended) or keep indigo?
2. **Reviews**: install a reviews app, or remove star ratings until real reviews exist?
3. **Start**: archive `redesign-20261029`, discard the uncommitted harness change, branch `redesign-v2` from `main`,
   and begin Phase 1?
