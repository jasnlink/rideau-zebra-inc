# Build report: measuring, the cart and the guides (redesign-v2, 2026-11-28)

Three plans (`docs/superpowers/plans/2026-11-28-*`), built task by task with tests, then one fresh review of the whole
branch and one fix pass. 92 tests pass. This file keeps the decisions made along the way (the build ledgers were
scratch files) so they can be checked.

## What is still yours

- **Paste the two order confirmations** (`docs/redesign/email/order-confirmation.{en,fr}.liquid`) before the redesign
  goes live, so customers never see the internal window code. The shipping confirmations (`shipping-confirmation.{en,fr}`)
  whenever you like; the install section in them is optional. Details: `docs/redesign/email/notification-changes.md`.
- **Publish the theme** when ready (the How to measure / How to install pages and the two blog posts are already live
  in the store; the current live theme shows the pages' short body until then).
- **Confirm** (each is in the copy as noted): box counts (3 brackets, 6 screws, 6 anchors; narrower 2/4/4); a real
  installer photo (Unsplash stand-in, now a man fitting a window, CDC on Unsplash, 2026-11-29); how to take a blind down (left out); the refund policy's 30 days; the outside
  overlap (2 ½ in / 6 cm) for every blind; a typical install time (left out); the motorized depth rule (uses the
  standard 2 ¾ in); the motorized Operation sentence; the French drafts of every new string; the premium and
  motorized price ladders; the 10 in / 91 in ladder steps (kept in data, unreachable); blackout/premium "start at
  12 in" in the spec versus the 52 cm (20 ½ in) minimum everywhere; whether the Playbook post should keep cellular,
  faux-wood and vertical blinds the store doesn't sell.
- **Skipped by you:** the test order. The email filter is written and rendered with sample orders, not proven on a real one.

## Store changes made (each with your yes)

- Pages "How to measure" and "How to install" created, published, French titles.
- Blog "How to Install Zebra Blinds": rewritten in English and French, same address, three guide images in Files.
- Blog "Home Blinds Installation… Playbook": 10 English and 11 French corrections (overlap, heights, depth, $60, guide links).

## Rulings: Plan 1: the measuring drawer and the product page

- (Task 1) `node --test src/js/rz/` runs the folder as a file in Node 24 — test script is `node --test 'src/js/rz/*.test.js'` — none if wrong (same tests run).
- (Task 1) bundled JS changes ship with a production build (`npm run build`) of assets/*.js in the same commit, as earlier commits do; dev builds are never committed — cost if wrong: a stale asset on the preview.
- (Task 2) tests also cover patio outside (to-floor) and quick entry (as-typed), which the brief lists in the interface but not the tests — none if wrong.
- (Task 3) added `whichPicksFor(covers)` so the patio door's extra pick has one home — none if wrong.
- (Task 6) labels object is the locale's `order` object as is (snake_case keys: width_measured, past_trim…) instead of camelCase — no mapping layer between Liquid JSON and JS — none if wrong.
- (Task 6) depth in cm is written in mm ("83 mm"); in inches as "3 ¼ in (83 mm)" — the spec gives only the inch form — cost if wrong: one string.
- (Task 6) outside-with-sill height measured reads "53 ¾ in, line to the sill"; patio outside "83 in, line to the floor"; "as measured" heights carry no reason — the spec gives only the no-sill example — cost if wrong: copy.
- (Task 6) the cart-drawer filter is a tested helper `visibleProperties` (properties.js) used by lib.js, hiding every "_" key and donation_type — checked live: `_window` absent from the drawer — none if wrong.
- (Task 7) guide words live under a top-level locale key `guide_animations.<id_with_underscores>` with steps keyed "1".."N" (Shopify locales hold no arrays) — sync replaces only that block because a full JSON rewrite reformats the files — cost if wrong: a re-sync.
- (Task 7) French guide text is drafted in `<id>.fr.json` beside each guide, values in "po" with decimal commas — owner to review — cost if wrong: copy only.
- (Task 7) committed docs/redesign/animations (it was untracked, the other session's finished work) because the theme's guide assets are synced from it — cost if wrong: an extra 0.7 MB in history (preview.html).
- (Task 7) #rz-guides (all 16 guides' words, ~23 KB uncompressed) renders site-wide because the measuring drawer opens from any page — cost if wrong: page weight; could move to per-template later.
- (Task 8) captions are rendered in the chosen unit by JS (fillValues, tested in guides.test.js) rather than as paired .u-in/.u-cm spans — the drawer builds its own DOM — cost if wrong: none; unit switch calls setUnits.
- (Task 8) at the end of a guide the Pause/Next toggle hides and "Replay all steps" restarts it (the gallery's "Play from the start" duplicates Replay) — cost if wrong: one button.
- (Task 8) the player's words (Step n of N, Pause, Replay…) are locale keys `guide_player.*`, written by the sync script and carried in #rz-guides — none if wrong.
- (Task 9) main.js's initDrawers now exposes `window.RZDrawer.open/close` and fires `rz:drawer-open` / `rz:drawer-close` on the drawer, so the measuring drawer can stop its guide on close — none if wrong.
- (Task 9) drawer strings live in a `measure` locale block rendered as #rz-measure-strings by a reusable generator (`scripts/locale-strings.mjs <block> <snippet> <json>`; sources in scripts/strings/) — cost if wrong: none.
- (Task 9) answer lines read in the shopper's language (French: "po", decimal comma) while order properties keep "in"/"cm" as the live cart sends — cost if wrong: copy.
- (Task 9) size fields use the full keyboard (inputmode text) so "35 1/8" can be typed on phones — cost if wrong: a slower keypad on phones for decimals.
- (Task 9) answers save on `change` (leaving the field), not on every keystroke, so half-typed numbers never save — cost if wrong: an answer typed then the drawer closed without leaving the field is lost.
- (Task 9) the mount and covering tiles draw each guide's last frame live from its scene instead of new image assets — none if wrong.
- (Task 9) the drawer has no warning colour in the theme; problems use the existing danger tint (bg-danger/10); the yellow "check this" lines (Task 11) use Tailwind's default yellow — cost if wrong: a colour token to add.
- (Task 10) the cart change is a tested pure plan `planAdd(items, entries, installVariantId)` in cart-pairs.js (remove lines paired with the same window, then add the blind and, when asked, the installation carrying `_window`); addBlindsToCart applies it after re-reading /cart.js — none if wrong.
- (Task 10) the installation service's variant id and the How to install URL ride in #rz-order-labels (all_products / pages); the done screen's install link shows only once that page exists — cost if wrong: none.
- (Task 10) "Name the other kitchen window too" opens that window's naming screen (leaving the current one saved as is) — cost if wrong: one extra tap back.
- (Task 10) quick entry closes the drawer after saving (the product page and cart then show the windows); the guided link from quick entry starts a new guided window — cost if wrong: flow.
- (Task 10) the add button's price includes the $60 installation when ticked ("Add this blind to cart, $265") — the spec's "$189" example has none — cost if wrong: copy.
- (Task 11) your-windows.js starts from main.js, not product.js — main and product are separate webpack bundles, so importing the drawer into product.js would make a second store and a second drawer controller on the same DOM — cost if wrong: none visible; product.js stays free of window code.
- (Task 11) add-to-cart buttons opt in with data-rz-windows; lib.js asks window.RZYourWindows (ready / variantIds / add) and keeps the Orbis second request as is — the smallest change to the shared handler — cost if wrong: other templates unaffected.
- (Task 11) the buying-area price and the sticky bar's price use data-yw-price ("From $145.00 CAD", or the ticked total) so the hidden variant selector no longer overwrites them; product.js skips its Orbis update when Your windows is on the page — cost if wrong: Orbis chips show the ticked total, not the first variant.
- (Task 11) Your windows shows only on blinds (product-type zebra-blinds / opaque-blinds); the curtain is sold in set sizes and keeps the plain variant button — the old form gave it width/height fields that priced nothing — cost if wrong: curtain orders carry no room name.
- (Task 11) the ladder JSON lists only available variants, so a sold-out width step is never offered — cost if wrong: a window whose step is sold out is priced at the next step up.
- (Task 11) the buying-area install checkbox and the About row share one choice (rz-install): ticking either remembers it — the spec's opt-in is one remembered choice — cost if wrong: unticking here also clears the About row's choice.
- (Task 11) rows sort tickable first, then unfinished, then doesn't-fit, each newest first; the first tickable window without a blind starts ticked; names in the confirmation are joined with "; " (names contain commas); the depth line reads "Office: the frame is 62 mm deep…" (no possessive on "Living room, left"); the needed depth rounds to 5 mm (premium 3.5 in → 90 mm, as the spec says) — copy and order calls — cost if wrong: copy edits.
- (Task 11) the width warning block in the buying area is removed; fit lines on each window replace it — cost if wrong: none.

## Rulings: Plan 2: the cart as the windows place

- (Task 1) groupCart takes a fifth argument, the order labels in both languages, and returns `others` (lines that aren't a window's blind: donation, legacy installs, anything else) — it must rebuild windows from lines in either language and Task 3 must render the rest as today — cost if wrong: none; the signature only grows.
- (Task 1) any blind-like line (has _window, or a room / width property) whose window isn't saved here becomes an entry with rebuilt: true and id = its _window or "line:<key>"; Task 3 saves it to the device and gives the line its _window — Review Focus 1 — cost if wrong: an older "Test room" line shows as a window.
- (Task 1) an entry whose every kind's ladder failed to load is "choose" with no options, not "nothing-fits" — nothing-fits is only when kinds loaded and none fit — cost if wrong: an empty "Choose its blind" while offline.
- (Task 2) catalog.js exports createLadderLoader(get) (the cache lives in the loader) and loadLadder = createLadderLoader(); loadLadder(handle) has the plan's behaviour, the factory makes the cache testable without a global — cost if wrong: none.
- (Task 2) kinds are ordered standard, motorized, blackout zebra, blackout roller, premium, then any new group; each carries group, name (new catalog_kinds locale block, French names proposed), image and url of its first product (no per-group collection exists); sold-out widths are left out of the ladder — cost if wrong: copy edits; "See all … blinds" uses the room: tags (bedroom, home-office, living-room, patio-door).
- (Task 3) cart-windows.js hooks in through window.RZCartWindows.render(container, items), called first by lib.js renderCartItems; it claims each window's blind, installation and orphaned installation lines, and the template renders the rest as before (with stepper) — lib.js is in two bundles, the drawer state is in main's — cost if wrong: none.
- (Task 3) the cart page keeps its server-rendered, no-JS form; the windows view renders above the lines and hides the lines it shows ([data-line-key]); any cart change made from the windows view reloads /cart — cost if wrong: a reload after Remove on /cart.
- (Task 3) order-keys.js holds both languages' order keys and words (a test fails when they drift from the locales), so a line written in French is read back on the English site — cost if wrong: none.
- (Task 3) toOutside(win) moved to rz/flow.js (tested) and is shared by the product page and the cart — cost if wrong: none.
- (Task 3) the cart list is held to the footer's max-w-2xl column on the full-width desktop drawer; the checkout button reads "Check out, N blinds, $total" (blinds = lines that aren't installation or donation); the not-in-order line counts ("6 of your 7 windows…") beyond three names, and lists with semicolons when a name holds a comma — cost if wrong: copy edits.
- (Task 3) the drawer's summary (Orbis, checkout) hides when the cart holds nothing, even with windows saved — there is nothing to check out — cost if wrong: none.
- (Task 4) the drawer learns about the cart through setCartHooks({ entryFor, syncBlind, removeBlind, chooseHtml, roomLink }) from cart-windows.js; whenever the done screen is reached for a window whose blind is in the cart (from the cart or from a product page's edit), its line takes the new sizes and name: same step → cart/change.js with new properties; new step → addBlindsToCart (replaces blind and installation together); out of the blind's ladder → the line keeps its size and a yellow line says why — covers "Rename updates the line" too — cost if wrong: an edit from the product page also updates its cart line (intended).
- (Task 4) "Still $205.00" whenever the new step costs the same, even if the variant swapped — the shopper cares about the price — cost if wrong: none.
- (Task 4) re-measuring a window with the steps marks it source 'guided', so its line regains "the narrowest/longest" reasons — cost if wrong: none.
- (Task 4) "See all {room} blinds" links to the room's collection (living-room-blinds, bedroom-blinds, home-office-blinds, patio-door-blinds for patio doors), else /collections/all — the plan's "kind whose rooms include the room" would link to one product, and these collections exist — cost if wrong: a link target.
- (Task 4) Forget sits on the window's naming (edit) screen as a quiet link; with a blind in the cart an inline confirm asks "Forget Living room, left? Its blind leaves your cart too." with "Forget Living room, left and its blind" / "Keep it"; without one it forgets at once — cost if wrong: from the cart it's reached through Change sizes → name (the product page's pencil goes straight there).
- (Task 4) on /cart, changes made inside the measuring drawer re-render the windows view and reload the page only when the drawer closes, so the drawer's message stays readable — cost if wrong: one reload later.
- (Task 4) Change blind lists every kind that fits, the current one included (another colour of the same kind is a real change) — cost if wrong: one extra row.
- (Task 5) cards carry only available widths up to 90 in as [[width, cents], …] and only on blinds; a window counts once it has a room; the price shows in full ("$215.00 CAD") like the card's "From" price it replaces, followed by "for your Living room, centre" — cost if wrong: copy edit.

## Rulings: Plan 3: About this blind, the guide pages, everywhere else

- (—) Pre-flight: Task 3 consumes Plan 1 store.installPref/setInstallPref (exists); Task 2 renders the opt-in tile Task 3 wires; Tasks 4-5 consume loadGuides/mountPlayer/guideFor/installGuides (exist); Task 6 links to pages Task 8 creates (guarded by pages[] checks); Task 7 deletes assets Tasks 1-2 replace. Ruling: Plan 1 Task 11 already made the buying-area install checkbox write rz-install too (one remembered choice), consistent with Task 3.
- (Task 1) the unit CSS defaults to centimetres (.u-in hidden until html[data-units=in]) — the store's default unit is cm, so the page doesn't flash inches first — cost if wrong: an inches shopper sees cm for a moment.
- (Task 1) one shared unit switch (snippets/rz-unit-switch.liquid + rz-ui/unit-switch.js, setUnits exported from the drawer) for the Specs card and both guide pages — cost if wrong: none.
- (Task 1) "About this blind" keeps Direction A's head: the heading and four highlight tiles in the board's words (motorized swaps "Cordless, one-handed EasyGlide" for "MagicRemote remote control"); the old fifth highlight (stain-resistant) now lives in Materials & care — cost if wrong: copy edit.
- (Task 1) the motorized Operation line is new copy ("Motorized: raise or lower it with the MagicRemote, and stop it at any height…") — the board shows only cordless — owner to review.
- (Task 1) all copy (and French drafts) in a new top-level `about` locale block; the old tab copy stays in the locales until Task 7 removes what's unused — cost if wrong: none.
- (Task 2) rows are native <details> (the FAQ's expander: plus turning into an ×); the browser handles open state, so no aria-expanded is set by hand — cost if wrong: none.
- (Task 2) the stills show as 4:3 crops of the guides' portrait frames — cost if wrong: re-crop.
- (Task 2) the policy links render only when the store has that policy; the help line's number is a tel: link — cost if wrong: none.
- (Task 3) install-optin.js starts from main.js with the drawer's shared store, not from product.js (separate bundles would make a second store) — cost if wrong: none.
- (Task 3) the opt-in also ticks or unticks the buying area's installation row live (the choice is about the next blind); lines in the cart are never touched (a test reads the module for any cart call) — cost if wrong: none.
- (Task 4) each step block's title and rule are new copy per guide (12 guides × title/rule, French drafts), written from the guides' own words; the outside steps say 2 ½ in (6 cm) as the drawer's overlap rule — owner to review (outside overlap rule is an owner item).
- (Task 4) the two mount tiles show the drawer's choice-tile frames (inside: measure-inside-height's last frame; outside: measure-outside-width's), patio versions for a patio door; they explain, they don't select — cost if wrong: none.
- (Task 5) the bracket step's words and the drill bits are written in both units (u-cm / u-in), metric equivalents rounded the way a shopper measures (1 ½–2 in → 4–5 cm, 32 in → 80 cm, ⅛ in → 3 mm, 3/16 in → 5 mm); step names come from the guides' own words — cost if wrong: copy edits.
- (Task 5) "Rather not drill?" links "Open your cart" (opens the cart drawer), as the board — cost if wrong: none.
- (Task 6) the footer gets a Help group (How to measure, How to install, Contact) as its first column; Contact moves there from the About group; the existing group names (About, Company) stay — cost if wrong: one link moved.
- (Task 6) the FAQ answers are rewritten in both languages (narrowest / longest / shortest for a patio door; two jobs, the tools, what's in the box, the $60 service), and the guide link is a separate optional param on the FAQ item, shown only when the page exists — cost if wrong: copy edits.
- (Task 6) on the default product template the second tab group keeps only Pickup & Delivery (one tab); the installation service's page gets "Rather put them up yourself? Each step is in our guide." and "How to install →" when the page exists — cost if wrong: none.
- (Task 7) before deleting, the store's 21 articles and 2 pages were read (Admin API, read-only) for any of the 19 file names: none. Deleted the 19 assets.
- (Task 7) besides the plan's install.media, guides.* and product_forms.*, the other copy blocks no template uses any more were removed too (install, included, product_details, specifications, width_warning) in both locales, by a block-only edit (the files don't round-trip through JSON.stringify) — cost if wrong: restoring from git.
- (Final) reviewer's "Declined to judge" — cart.liquid unescaped properties (pre-existing, own cart only), outside overlap 6 cm vs 2 ½ in (spec), sold-out step priced at next (ruled), #rz-guides on every page (ruled), cm decimal point on FR lines (ruled), blackout/premium 12 in vs 52 cm minimum (owner question), product.js bundle staleness (only imports one lib function; rebuilt with every build since), browser behaviour (checked here), Task 8 (owner) — all stand as ruled — cost if wrong: as each original ruling.
- (Final) "Keep" restores the window from the line's sizes with its readings cleared, so later lines carry plain sizes (no "measured" rows) — the original readings no longer match the blind — cost if wrong: less detail on a re-added line.
- (Task 8) pages published with a short real body rather than left unpublished — an unpublished page isn't on the storefront, so the theme's links would stay hidden; the body is what the current live theme shows at those addresses until the redesign ships — cost if wrong: two short public pages on the live site early.

## Plan 4: the catalogue page (2026-11-29)

`docs/superpowers/plans/2026-11-29-4-catalogue-page.md`, built inline task by task (106 tests pass).

**What was built**
- One page for `/collections`, a collection's address and a room's or need's address (`snippets/rz-catalogue.liquid`):
  a compact head named after the address; desktop "Find your blinds" panel (rooms, needs, collections); on phones the
  picks as photo icons that become a bar of chips once scrolled past, with Browse; every collection stacked, the
  address's collection first, then "More collections".
- After the collections (`rz-catalogue-after`): Compare, the reviews and press, How ordering works, the questions in an
  order that follows the address, Help, Guides.
- Picks filter in place and keep every control in step (`src/js/rz-ui/catalogue.js`); the address becomes the pick's own
  collection page. The phone menu carries the same picks.
- SEO: one h1 per address, the catalogue's title and description, older collections canonical to their new home,
  JSON-LD (breadcrumb, collection page with its products, FAQ).
- Timing copy everywhere: no dates; "Most orders arrive within 3 weeks", we call or email to confirm when an order comes
  in, and email when it's ready or on its way (tracking when it ships). Theme, order email, shipping policy page, mockups.

**Rulings**
- The snippets take the collection's handle; `rz-catalogue-route` decides focus, pick and canonical in one place, and
  `rz-catalogue-faq-keys` gives the visible questions and the FAQ structured data the same list.
- `/collections/zebra-blinds-motorized` is both the motorized collection and "Windows you can't reach": the collection
  wins (same products; the pick isn't highlighted there).
- An unknown collection handle shows the whole catalogue.
- A pick writes the pick's own address (`/collections/bedroom-blinds`), not `?pick=`; `?pick=` still works on load.
- The phone bar sits flush under the header: 1 px tucked under it, the header height unrounded.
- Phone scroll uses a scroll listener with slack (hiding the promo strip moves the page by its height).
- Help reuses the built "Not sure where to start?" card (call booking, email), not the mockup's four cards, whose
  showroom address isn't confirmed.
- Compare's light, opening and inside-mount values come from the copy per collection, not product tags.
- Guide card photos: a zebra product photo (measure), the install article's photo (install), the fitting article's own.
- Product cards: the first row loads at once; a photo with no alt text uses the product title.
- An emptied room or need collection shows "Nothing fits" with the call-or-text line, not everything.
- How ordering works, step 3, is the home page's own "We do the rest", word for word (your call, 2026-11-29).

**Final review (fresh reviewer) and fixes**
- Fixed: the phone bar showed from the first paint and never hid; Compare's "From" prices were garbled; a pick
  counted products it never showed; no way back to everything on phones after a pick; a possible page jump on iPhones
  as the promo strip hides (not checked on an iPhone); stale "1 to 2 weeks" in a copy source; the catalogue copy
  sources now live in `scripts/strings/`.
- Deferred minors: Outdoor reads "1 products" without JavaScript; "Nothing fits all of those" reads as if several picks
  could be on; no "Nothing fits" message without JavaScript; "More collections" hides if its section empties under a
  pick; focus falls to the page after a pick made in Browse; Tab can leave the Browse panel.

**What is yours**
- **Sign in to the Shopify CLI** so the preview runs again: every browser check of this plan (1440 and 390, French, the
  bar under the header, Browse, picks, the structured data) is still owed.
- **The Google reviews link:** the theme has none, so "Read all reviews on Google →" is left out.
- **Collection images:** none of the 16 collections has one; tiles use the first product's photo.
- **Make the "all" collection automatic** (every product): it's a manual list of 15 of your 16 products today, and
  "Other products" relies on it, so a new product in no collection would show nowhere.
- **The chip order** is a guess (bedroom, living, sleep, privacy, office, patio, budget, reach, bright).
- **French copy** for the catalogue is proposed.
- **The shipping policy page** still says "$25 flat-rate delivery", against free shipping across Canada. Only its
  delivery time was changed.
- **Paste the order confirmation** again: its made-to-measure line changed (no "1 to 2 weeks").

## Plan 5: the product page's order area and buy bar (2026-11-29)

`docs/superpowers/plans/2026-11-29-5-product-buy-bar.md`, built inline (119 tests pass).

**What was built**
- The order area: the price and the four promises under the title; the steps numbered "1." and "2.".
- The main button measures first ("Measure a window", "Continue measuring"), then adds ("Add 2 blinds to cart").
- The buy bar: under the header on desktop and tablets (in place of the old drop-down overlay), at the bottom on phones;
  colors with "+N" panels, every state in the measuring flow's words; "Add" presses the main button.
- iPhones: `viewport-fit=cover`, with the safe areas added to the page gutters, the catalogue bar, the buy bar and the
  two drawers' bottom rows.

**What is yours**
- **Sign in to the Shopify CLI** so the preview runs: the browser checks of plans 4 and 5 (and the iOS Simulator check
  of the home bar and corners) are owed.
- **French copy** for the promises and the bar is proposed.

**Final review (fresh reviewer) and fixes**
- Fixed: the bar could miss a jump past the main button (a reload mid-page, a long scroll to the reviews); a moment
  under the header where neither the button nor the bar showed; curtains got no feedback in the bar; the desktop bar
  overflowed at 1024–1279 px; the phone button was clipped at 360 px.
- Deferred minors: a tick while adding drops the bar's spinner; the phone's red failure line is cut before the phone
  number; French reads "Cuisine: Prochaine étape : hauteur"; curtains' phone price keeps the server's format; the
  desktop color panel sits off at very wide and 1024–1279 px screens; in landscape, the phone color panel and the phone
  menu don't clear the notch.

## Plan 6: measuring for a curtain (2026-11-29)

`docs/superpowers/plans/2026-11-29-6-curtain-measuring-guides.md`. Three animated guides in the same system as the
blinds' (19 guides now): the track's width; the drop from a track on the wall; the drop from a track on the ceiling.
They play on the How to measure page in a "Measuring for a curtain" section (`#curtain`), and the curtain's product
page links there.

**What is yours (built from common practice; adjust when you know):**
- The track 4 in (10 cm) above the trim, or on the ceiling.
- The track 8 in (20 cm) past the trim each side, so the open curtain gathers clear of the glass.
- The curtain ½ in (1 cm) off the floor.
- **Answered (2026-11-29):** curtains are cut to order, width and drop adjusted to the window. Still to do in the
  store: enter the curtain's sizes and prices (today it's one variant: 3.6 m wide, 304 cm drop, 2 m track). Once they're
  in, the curtain can get the same order flow as the blinds (measure, then the price for those sizes).
- French copy is proposed.

## Plan 7: ordering a curtain (2026-11-29)

`docs/superpowers/plans/2026-11-29-7-curtain-order-flow.md`. A curtain now orders like a blind, on the new product
page: "Measure for a curtain" asks where the track goes (wall or ceiling), the width across the trim, then the drop;
the price comes from the track's width (the trim plus 8 in / 20 cm each side); the drop (the reading less ½ in / 1 cm)
doesn't change the price. The window card, buy bar, cart and emails say "curtain"; blinds and curtains never offer
each other's windows. Checked on a local page built from the theme's snippets, in English and French, desktop and
390 px; the live preview is still owed (it needs your Shopify sign-in).

**Works with today's store data (2026-12-02):** the curtain's one variant ("3.6 m wide x 304 cm height on 2 m curtain
track", $185) is read as one size: any track up to 2 m (78 in) and any drop up to 304 cm (119 ⅝ in) orders that
variant at $185, with the measurements on the line. A wider track or a longer drop is said on the step where it's
measured. Installation ($60, the same service as the blinds) is offered on the page, in the About section and on the
last measuring step. The page has its own "About this curtain": highlights from the curtain's description, a Specs
card (track, drop, fabric, how it hangs, colour) and rows for the box, installation, delivery and returns.

**A blind and a curtain on the same window (2026-12-02):** they share the window's name. Kept quiet on purpose: the
first measuring step for a new curtain ends with "Already measured this window for a blind? Living room, left,
Office", and a new blind's with "…for a curtain?". Picking one starts with that window's name (a curtain also takes
an outside mount's across-the-trim reading; a blind goes straight to inside or outside). In the cart the window shows
once, its blind then its curtain.

**Later, if you price by width:** add one variant per inch of track, titled with the width in whole inches ("58"); those
take over from the one size. The Specs card's "Up to 2 m" and "Up to 304 cm" are words in the about_curtain block:
change them if the curtain's size changes.

**Still a store change (I'll ask first):** switch the curtain to the new product page (template `v2`).

**To confirm:**
- About this curtain: "Everything to hang it comes in the box", "Silky and light-filtering", "30 days to change your
  mind" for a curtain cut to order. No warranty or care row: the store doesn't say them for the curtain yet.
- The 52 cm (20 ½ in) shortest drop, from the blinds.
- French copy is proposed.

**Deferred minors (plan 7's final review):** the French "Notre plus étroit rail" / "Notre plus large rail" should read
"Notre rail le plus étroit" / "le plus large".

## Plan 8: the cart by window (2026-12-02)

Plan `docs/superpowers/plans/2026-12-02-8-cart-by-window.md`, design
`docs/superpowers/specs/2026-12-02-cart-by-window-design.md`.

- **One window, once.** In the cart drawer and on the cart page, a window with a blind and a curtain shows its label
  once, with both underneath, each with its own sizes, price and buttons. The label is the window's "which" ("Right"),
  or its name when it has none, and only shows when the room holds more than one window. A curtain measured but not
  ordered keeps its one quiet line under its window.
- **Also in this order.** Products that aren't for a window (the camping chair) sit under "Also in this order", shown
  only when something made to measure is in the order; an installation on its own or the donation never makes it
  appear (an installation with no window shows under the windows without the heading).
- **Checkout counts honestly.** "Check out, 2 blinds, …" only when everything counted is a blind; with a curtain or
  another product, "Check out, 3 items, …"; installations and the donation are not counted; with nothing made to
  measure (the chair alone) the button keeps its own label. Before, the chair counted as a blind.
- **Checked** on the local test page's cart drawer at 1440 and 390, English and French: the shared window, Change blind
  opening under the blind, Remove curtain leaving the curtain's quiet line, blinds only, the chair only. **The cart
  page** (`templates/cart.liquid`) is checked from the code only: look at it on the real preview.
- **To confirm:** the French "Aussi dans cette commande" (proposed).

## Plan 9: the guide kit, and the outside mount on the trim (2026-12-02)

Plan `docs/superpowers/plans/2026-12-02-9-guide-kit-outside-mount.md`, design
`docs/superpowers/specs/2026-12-02-guide-kit-and-outside-mount-design.md`.

- **The outside mount is on the trim.** The blind goes on the face of the trim, its top level with the top of the
  trim, 2 in (5 cm) past it each side (was 2 ½ in on the wall above a pencil line). The height is from the top of the
  trim to the sill plus 2 in, so it rests on the sill (new order reason "2 in more, to rest on the sill"), or to the
  trim's bottom edge plus 2 in with no sill. A patio door: the top of the casing to the floor, nothing added.
  - The size rule (`rules.js`), the drawer's words, the How to measure page, the How to install page (⅛ in bit, no
    anchors, brackets 1 in in from the trim's ends) and the order lines all say so, in English and French.
- **The guide kit.** `parts3d.js` (components with plain parameters) and `beats3d.js` (`RZGuide`: a guide declared
  as steps of beats, each beat's length fixed once). The theme loads one `guide-kit.js`, then the guide; the
  load-order trap is gone. `check.mjs` now also checks that every mark stays inside the drawing, that every
  measurement has the same rhythm, and that the JSON words carry the guide's own numbers. `contact.mjs` shows any
  guide before and after.
- **Seven guides rebuilt on the kit, on the trim:** the outside width and both heights, the patio door's outside
  width and height (now 2 steps), installing the outside brackets (now 5 steps, 88.5 s, was 7 and 111 s: no pencil
  line, no anchors) and clipping the blind in. The other twelve are unchanged and still play; they move in plan 10.
- **Checked:** `check.mjs` (all 19), `npm test` (202), theme check (34 errors, none new). The gallery plays the seven
  in inches and centimetres at 1440 and 390.
- **To confirm with the owner (gallery: `docs/redesign/animations/preview.html`):**
  - 2 in added under the sill; brackets 1 in in from each end of the trim, a middle one past 32 in; screws into the
    trim through ⅛ in pilot holes, no anchors.
  - The brackets' tops level with the top of the trim, so the clipped-in cassette sits about ¾ in under it (the
    measuring guides draw it level).
  - The outside blind and its brackets are drawn shallow (1.3 in) so it hangs behind the sill's nose.
  - The clip-in close-up is framed looser than before.
  - The French for every changed guide, the drawer's new lines ("Sur le cadrage, un peu plus large", "Du haut du
    cadrage jusqu’au rebord", "… pour qu’il repose sur le rebord") and the install page are proposed.
- **Noted for plan 10:** eleven of the old guides let a value label slide off the edge during a camera move (cut
  for a few frames); the kit's labels fade before the edge instead.

## Deferred minors (from the final review, not fixed)

- drawer's add label hard-codes $60 (6000) instead of the service price; buying-area total leaves installation out.
- install_variant null drops installation silently.
- replacing a blind drops its installation unless the box is ticked; the "leaves" line names only the blind.
- every ladder failing shows "Finding the blinds that fit…" forever.
- failed Remove blind shows no message.
- checkout label counts curtains as blinds and sums line prices (not cart.total_price).
- older lines with other mount wording rebuild as mount null → read "outside".
- displayName lowercases a typed "which" ("TV wall" → "tV wall").
- the drawer has no "How to measure" link (spec: the full guide stays one link away).
- install stills stay 3-up at 390 px (checked readable).
- buttons without icons (Back to your cart, Measure another window, guide page bottom button); English aria-label "Breadcrumb".
- playGuide / drawLastFrames lack .catch; rz-catalog and the Specs card loop collections.all.products (50 max).

