# Guide pages follow the measuring panel (short design)

Owner's ask, 2026-12-04: the measuring and install guide pages should look and behave like the new measuring panel;
the curtain guide should be one of the measuring page's choices, not a section tacked on at the end; "mode expert"
talks down to people and needs a better name; the curtain product page should not send people to the guide when it
already has the step-by-step measuring. Install page: blinds only for now (no curtain install drawings exist).

## Why

One way of showing a guide everywhere: what someone reads ahead on a page is what they then see while measuring.
A curtain is something you measure on this site like a blind, so it belongs in the same choices.

## Approaches

- **Reuse the panel's step list on the pages (chosen).** The panel's picture-plus-steps layout (player in its
  "outside" mode, steps beside it with tick / current line / to come, a tap plays that step) moves into one shared
  module that the panel and both pages use. One look, one piece of code to keep right.
- Restyle the pages' current player to look like the panel. Rejected: two step lists to keep in step, and the
  install page would still repeat its steps twice.
- Link the pages to the panel instead of showing guides. Rejected: the pages are for reading ahead, sharing and
  search; they need the guides on the page.

## Design

**Shared steps.** The panel's step list (src/js/rz-ui/measure-drawer.js `drawSteps`, its height reservation and
`stepRows` / `stepRowLook` in src/js/rz/guides.js) becomes one module, used by the panel unchanged in look and
behaviour (settled: do not rework it) and by the pages.

**Measuring page (sections/rz-how-to-measure.liquid, src/js/rz-ui/measure-page.js).**
- Each step: its number and title, the rule text, then the picture on one side and the panel's step list on the
  other. The old caption box and numbered buttons go. Phones: picture, then the steps, as in the panel.
- A first choice, "What are you measuring for?" Store / Rideau (EN Blind / Curtain), before the others.
  - Store: today's choices (window or patio door, inside or outside, sill) and steps, unchanged in meaning.
  - Rideau: those three hide; "Where does the track go?" Au mur / Au plafond (the panel's track words) shows. The
    picture tiles under the choices become the wall and ceiling tiles. Steps: the track's width, then the drop
    (from the wall or from the ceiling). Tools line adds the step stool, as in the panel.
- The curtain section at the end goes. `#curtain` in a link still lands on the page with Rideau chosen.
- The "Enter your measurements" section (was Expert entry) shows for Store only (it is blinds only).
- The page's measure buttons follow the choice: Rideau opens the panel on a new curtain (my call; builder confirms the
  panel accepts a curtain without a product and that its last screen points to the curtains, as it does from the
  cart). If it can't, the buttons stay on blinds and this is reported, not forced.

**Install page (sections/rz-how-to-install.liquid, src/js/rz-ui/install-page.js).** Blinds only. Same picture plus
step list for both guides; the duplicate step list beside each guide goes. Mount choice, box and tools unchanged.

**Naming the expert flow (locales en + fr, both pages and the panel).**
- Panel line: "Vous avez déjà vos mesures? Entrez-les toutes ici" / "Already measured? Enter them all here".
- Page section and panel screen title: "Entrer vos mesures" / "Enter your measurements"; button "Entrer mes
  mesures" / "Enter my measurements"; the eyebrow "For installers and designers" goes (it is for anyone with numbers).
- The order line saved with each blind: "Mesures entrées directement" / "Measurements entered directly". The cart
  still reads the old "Saisie experte" / "Expert entry" on blinds already in a cart (src/js/rz/order-keys.js,
  cart-model.js), so nothing in a cart breaks.
- Code names (`expert`, `data-start-at="expert"`) stay; only words change.

**Curtain product page.** The "how to measure for a curtain" link under "Your windows" goes (product.v2 and the old
product template). The box's own measure button is the way in, as on blind pages.

## Not doing

- Curtains on the install page (needs new drawings; later).
- Changing the panel's flow, its screens or its words other than the expert naming.

## Left to the builder

- Exact spacing of the step layout on the pages at 1440 and 375, matching the panel.
- Checks: tests pass; both pages and the panel at 1440 and 375 in French and English; layout steady while steps play;
  `#curtain` lands on Rideau; every reworded control checked in place at 375.
