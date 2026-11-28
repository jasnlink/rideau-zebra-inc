# Plan 3 of 3: "About this blind", the two guide pages, and everywhere else — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the product page's two tab groups with the settled "About this blind" (highlights, the static Specs
card, five answer rows and one help line), add the How to measure and How to install pages, point every other mention
of measuring and installing at them, and retire the old drawings.

**Architecture:** Liquid snippets for the Specs card (inline SVG drawings, numbers as locale text inside `u-in` /
`u-cm` spans), the five rows (the theme's plus-to-× expander, as the FAQ), and two page templates that reuse Plan 1's
guide player and drawer. The installation opt-in is a small module writing Plan 1's `rz-install` flag. Live-store
writes (creating the two pages, the blog edits, the shipping email) are owner-gated checklist items, never automatic.

**Tech Stack:** as Plan 1.

**Spec:** `docs/superpowers/specs/2026-11-27-measuring-windows-design.md`, section "Installing, specs and the two
guide pages". Mockup: "Guides and installing" board (sections 1–4). Settled list: Specs card static, Installation row
as reassurance plus one opt-in, two guide pages.

**Depends on:** Plan 1 (`store.installPref/setInstallPref`, `store.units`, `guideFor`, `installGuides`,
`loadGuides`, `mountPlayer`, `openMeasuring`). Independent of Plan 2.

## Global Constraints

Everything in Plan 1's Global Constraints, plus:

- The Specs card is static: no animation, no interaction beyond the page's unit switch redrawing its numbers.
- Every row: one answer sentence, a picture only where it helps, a short tick list (indigo check, 14 px), at most one
  link on its own line. One help line under the section: "Questions about sizes, installing or delivery? Call us at
  (450) 912-9327."
- Each fact in one place: sizes and operation in Specs; materials and care in Materials & care; hardware in the box
  row ("All the hardware to hang it comes in the box"); the Installation row lists only the tools the shopper brings.
- The product page loads no guide scripts: the Installation row shows stills only.
- Installation photo: `assets/installer.jpg` (Unsplash, free licence, photo bAGo7O4prtY) until the store has its own;
  credit kept in the asset's `alt`-free usage note in the snippet comment.

## Review Focus

1. Premium blinds (`tier:premium`): the Specs card's cassette numbers and depth rule switch (2.8 in / 72 mm high,
   3 to 3.4 in / 75.5 to 87 mm deep, needs 3 ½ in / 90 mm). Browser check in Task 1.
2. The unit switch on the product page and on both guide pages: every number in the Specs card and in the guide
   captions follows it, and the choice persists across pages (`rz-units`). Browser check in Tasks 1, 4, 5.
3. Opting in to installation, then adding a blind from the drawer on another product: the drawer's installation row
   starts ticked there too; undoing it ("I'll install them myself") unticks future blinds only. Test in Task 3.
4. Pages that don't exist yet in admin: the theme must not link to a 404 before the owner creates them. Expected:
   links render only when `pages['how-to-measure']` / `pages['how-to-install']` exist. Check in Task 6.
5. Phones at 390 px: the drawings keep their labels readable (no text inside the SVGs), and the rows' pictures stack.
   Browser check in Tasks 1 and 2.

---

### Task 1: The Specs card

**Files:** Create `snippets/rz-specs-card.liquid`, `snippets/rz-spec-width.svg.liquid`,
`snippets/rz-spec-height.svg.liquid`, `snippets/rz-spec-cassette.svg.liquid`; Modify `templates/product.v2.liquid`
(remove both tab groups, lines ~296–566, and render the new section; keep the highlight badges), `input.css`
(`.u-cm{display:none} html[data-units=cm] .u-cm{display:inline} html[data-units=cm] .u-in{display:none}` if not
already present), locales

**Interfaces:**
- Consumes: `store.units()` sets `html[data-units]` on load (Plan 1 Task 4 owns the attribute; add it there if
  missing).
- Produces: `<div id="product-specifications">` (the depth link's target).

- [ ] **Step 1:** Port the three drawings from the board's flat SVGs (theme colours only: outlines `#a8a29e`, ghost
  `#c7d2fe`, measures `#4f46e5`); no text inside the SVGs.
- [ ] **Step 2:** The card: Width tile ("20 ½ to 90 in" / "52 to 228.6 cm", "made to your window", range bar ends),
  Height tile ("Up to 84 in" / "213.4 cm long, from 20 ½ in · stops at any height"), Cassette tile (standard 2.4 in /
  61 mm high, 2.3 to 2.6 in / 59 to 67 mm deep, "An inside mount needs 2 ¾ in (70 mm)…"; premium from the
  `tier:premium` tag with its own numbers and 3 ½ in / 90 mm), then Operation and Colors.
- [ ] **Step 3: Browser check** at 1440×1000 and 390×844, a standard and a premium product, both units: numbers
  switch, premium numbers appear, labels readable at 390. `bin/shopify theme check`: no new errors.
- [ ] **Step 4:** Commit `feat: static specs card with width range and stops-at-any-height drawings`.

### Task 2: The five rows and the help line

**Files:** Create `snippets/rz-about-rows.liquid`, `assets/installer.jpg`, `assets/guide-still-mark.svg`,
`assets/guide-still-screw.svg`, `assets/guide-still-clip.svg` (generated by a `--stills` flag added to
`scripts/sync-guides.mjs`: `install-brackets` at step 4 middle, step 6 middle, and `install-clip-in`'s last frame,
inches); Modify `templates/product.v2.liquid`, locales

**Interfaces:** none new (markup only; the opt-in is Task 3).

- [ ] **Step 1:** Rows, closed lines and bodies exactly as the board's "Every row opened" column and the spec's "The
  whole section, as one family": What's in the box (hardware list; motorized adds the MagicRemote), Installation
  (three stills "1 Mark and drill / 2 Screw in the brackets / 3 Clip the blind on", the tools tick, "Watch each step in
  our guide →", then the "Rather we do it?" tile with the photo and "Have us install it"), Delivery & pickup
  ("Shipping policy →"), Warranty & returns ("Refund policy →"), Materials & care; then the help line.
- [ ] **Step 2:** Expanders use the theme's plus that turns into an × (as `component.faq`), `aria-expanded`, one open
  at a time is not enforced (each toggles alone).
- [ ] **Step 3: Browser check** at both widths: matches the board; Specs open, rows closed on load.
- [ ] **Step 4:** Commit `feat: about this blind as five answer rows and one help line`.

### Task 3: The installation opt-in

**Files:** Create `src/js/rz-ui/install-optin.js` (imported by `product.js`), `src/js/rz/install-pref.test.js`

**Interfaces:**
- Consumes: `createStore` (Plan 1).
- Produces: `initInstallOptin(root, store)` — "Have us install it" → `store.setInstallPref(true)`, the tile turns to
  "We'll install your blinds" / "Installation ($60) goes into your cart with each blind you add. You'll see it on the
  last measuring step." / "I'll install them myself"; that link sets it back. The buying area's installation row and
  the drawer's last step read `store.installPref()` on render (Plan 1 Tasks 10–11) and say "Ticked because you asked
  us to install your blinds".

- [ ] **Step 1:** Test (store level): opt in, a new store instance on the same storage reads `true`; opt out reads
  `false`; lines already in the cart are untouched (the module never calls the cart). Fail, implement, pass.
- [ ] **Step 2: Browser check:** opt in on one product, open the drawer on another and finish a window — the row is
  ticked and the cart gets the service; undo, add another — not ticked.
- [ ] **Step 3:** Commit `feat: one-click installation opt-in, remembered and applied when adding`.

### Task 4: How to measure page

**Files:** Create `templates/page.measure.liquid`, `sections/rz-how-to-measure.liquid`, locales

**Interfaces:** Consumes `guideFor`, `loadGuides`, `mountPlayer` (start `'in-view'`), `openMeasuring`.

- [ ] **Step 1:** The board's "How to measure" page: title and lede, "Measure a window" (opens the drawer) and
  "Already measured? Enter your sizes →"; the bar (What are you covering, Mount, At the bottom, unit switch, tools);
  the two mounts with their last frames; one block per step (player, the rule in words); "Ready to measure yours?".
  The bar swaps each block's guide and words via `guideFor`; the sill choice hides for a patio door; depth hides for
  outside.
- [ ] **Step 2: Browser check** via the preview's `/pages/<any>?view=measure` (the template works before the page
  exists): all four combinations plus no sill; guides play once when half in view.
- [ ] **Step 3:** Commit `feat: how to measure page`.

### Task 5: How to install page

**Files:** Create `templates/page.install.liquid`, `sections/rz-how-to-install.liquid`, locales

**Interfaces:** Consumes `installGuides`, `loadGuides`, `mountPlayer`.

- [ ] **Step 1:** The board's "How to install" page: title and lede ("Your mount is on your order confirmation, under
  each blind"), Your mount and unit switches, In the box and You'll need (outside: a 3/16 in / 5 mm bit for the wall
  anchors, or the size on the anchor bag; into wood, ⅛ in / 3 mm and no anchor), two blocks (Put up the brackets with
  its step names; Clip in the blind with its three), "If it doesn't roll smoothly" (every clip clicked, brackets
  level, the phone), "Rather not drill?". Nothing about taking the blind down until the owner says how.
- [ ] **Step 2: Browser check** via `?view=install`, both mounts, both units. **Step 3:** Commit `feat: how to install
  page`.

### Task 6: Everywhere else

**Files:** Modify `locales/*.json` (`components.faq.blinds.1`, `.2`; `templates.homepage.how_to_order.step_2`;
`templates.homepage.showcase_1`), `snippets/component.faq.liquid`, `snippets/component.how-to-order.liquid`,
`sections/product-overview.liquid` (~142–160), `sections/footer.liquid`, `templates/product.liquid` (drop the blinds'
Installation tab and its What's Included tab from the default template; the installation service's page shows one line
and "How to install →")

- [ ] **Step 1:** FAQ answers: measuring (narrowest width, longest height, shortest for a patio door) + "How to measure
  →"; installing (two jobs, the tools, the $60 service) + "How to install →".
- [ ] **Step 2:** Home "How to order" step 2 and "Your measurements, our expertise": "How to measure →".
- [ ] **Step 3:** Footer: a Help group with How to measure, How to install, Contact.
- [ ] **Step 4:** Every guide link renders only when its page exists (`{% if pages['how-to-measure'] %}`), so nothing
  links to a 404 before the owner creates the pages.
- [ ] **Step 5: Browser check:** home, a collection (FAQ), a blind, the curtain and the installation service product.
  Commit `feat: every measuring and installing mention points to the guides`.

### Task 7: Retire the old drawings

**Files:** Delete `assets/product-forms-*.svg` (7), `assets/article-measure-*.svg` (5), `assets/product-guide-
inside-mount.jpg`, `assets/product-guide-outside-mount.jpg`, `assets/product-install-instructions-transparent.png`,
`assets/product-specifications-*.svg` (4); remove their locale keys (`czb.install.media`, `czb.guides.*`,
`czb.product_forms.*` no longer used).

- [ ] **Step 1:** `grep -rn` each file name across `sections snippets templates layout src locales` — Expected: no
  hits. Delete. `npm run build` and `bin/shopify theme check` — no errors.
- [ ] **Step 2:** Commit `chore: retire the old measuring, mount, install and spec drawings`.

### Task 8: Owner-gated store changes (ask first, one at a time)

Each item is a live-store write: describe it, wait for the owner's yes, then do it in admin (or with the Admin API)
and record what was done.

- [ ] Create the pages "How to measure" (`how-to-measure`, template `page.measure`) and "How to install"
  (`how-to-install`, template `page.install`), English and French titles.
- [ ] Blog "How to Install Zebra Blinds": replace the body with a short intro and "How to install →", same address.
- [ ] Blog "Home Blinds Installation… Playbook": overlap 2 ½ in, links to both pages.
- [ ] Shipping confirmation email: "How to install your blinds →" under the items.
- [ ] A test order with a measured blind: `_window` stays on the order and out of the confirmation email; every other
  property shows (spec "In the order").

---

**Owner items this plan surfaces:** box counts against what ships; a real installer photo; how to take a blind down;
the refund policy's 30 days; the outside overlap rule for every blind; a typical install time for the subtitle.
