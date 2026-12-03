# Rideau Zebra — brand, voice and theme system

This file is the reference for anything shown to shoppers: copy, mockups, Liquid, CSS and JS. It was written on
2026-11-26 from a full read of the theme (`tailwind.config.js`, `input.css`, every live template, section and snippet,
both locale files) and of the store's product data.

How it is laid out:

- Each part says what the theme **does today** and the one **standard** to keep.
- **Proposed** marks a standard that needs your OK.
- Section 11 is the clean-up list. Section 12 lists the questions for you and the owner.

**Rules that hold everywhere:**

- The look does not change. That means the current tokens and the `rz-*` components: cool grey page, white cards,
  indigo accents, black uppercase buttons, bold STIX headings and light Archivo body text (decided 2026-11-25).
- Every new page or mockup uses this file's components. A pattern that is not here gets added here first.

---

## 1. Brand

**Name**

- Always "Rideau Zebra": two words, both capitalised, no accent on Zebra in either language. The legal name is
  "Rideau Zebra Inc.".
- The product is lower case in running text ("zebra blinds", "stores zébrés") and Title Case only inside product
  titles ("Cordless Zebra Blinds for Patios and Windows - Snow White").
- Never use the name as a product line ("Rideau Zebra Blinds are…") or the domain as the brand ("Thank you for
  choosing rideauzebra.ca").

**Logo**

- `snippets/logo-main.liquid`: inline SVG in #1A1A1A / #333, `h-12` on phones and `h-14` from `lg`.
- `logo-inverse` on the dark footer, at `h-16`.
- Proposed: give the SVG `role="img"` and an accessible name "Rideau Zebra".

**What we sell.** Made-to-measure blinds, ordered online by width and fitted by the customer or by us. Colour is its
own product; the size option is the width in inches.

The families, with the owner's French "need" words:

| Need (owner, FR) | Family (EN) | Famille (FR) |
|---|---|---|
| Lumière | Zebra blinds (standard) | Stores zébrés standards |
| Obscurité | Blackout zebra blinds | Stores zébrés occultants |
| Sobriété | Solid blackout shades | Toiles unies occultantes |
| Raffinement | Premium zebra blinds | Stores zébrés Premium |

Also sold:

- Motorized zebra blinds (stores zébrés motorisés).
- Curtains (rideaux).
- Outdoor: currently one camping chair, which is off-brand and off-catalogue (see section 12).
- An installation service.
- An Orbis Canada donation.

The need words have **no English equivalents yet**. "Sobriety" would read wrongly in English. Until the owner
supplies English words, English pages use the family name plus a plain purpose line.

**Promise, in the store's own best words**

- "Made to measure. Delivered to your door." / "Fabriqués sur mesure. Livrés chez vous."
- "3 Easy Steps. That's It." / "3 étapes faciles. C'est tout."

**Audience**

- Homeowners and condo owners in Greater Montreal: living rooms, bedrooms, home offices.
- Families, given the child-safe cordless design.
- Some offices and studios (FM 103.3).
- 50+ shoppers through FADOQ.

**Geography**

- Local delivery and installation: Montreal, Laval, Longueuil and the North and South Shores.
- Fixed-rate shipping to the rest of Canada and the US.
- Pickup: 1915 rue Poupart, Montréal QC H2K 3H1, by appointment. Longueuil too (address not yet on the site).
- The owner's plan mentions a Longueuil showroom, which conflicts with the pickup address (section 12).

**Proof we may use**

| Proof | Status |
|---|---|
| Google reviews (5.0) | Real. The count is hard-coded as 10 in some places and 7 in others: use one source. |
| Press: Le Courrier du Sud, Gravité Média, Ma vie ma région, FM 103,3 | Real. FADOQ is a member discount and Walmart needs confirming: neither is press. |
| FM 103.3 studio project | Real. The "improving acoustics" claim needs the owner's OK. |
| Orbis Canada donation | Real and opt-in. "Every order supports Orbis" is not accurate. |
| Lead time 1–2 weeks, free pickup by appointment, $60 installation per blind | From the FAQ and products. The product description still says $50. |

**Confirmed by the owner (2026-12-03):**

- **Shipping:** free across Canada, except some remote areas. U.S. orders ship at Canada Post rates. Never "fixed rate"
  or "$25".
- **Pickup and showroom:** free, by appointment, in Montréal and in Longueuil. Shopify only has the Montréal location,
  so checkout offers Montréal alone until Longueuil is added.
- **Local delivery:** free within the service area, in the store's own electric vehicle. Say "electric vehicle" /
  "véhicule électrique" or "zero emissions" / "sans émissions"; never "carbon-neutral" or "neutre en carbone".
- **Warranty:** 2 years, limited, against defects in materials or workmanship. Not "comprehensive" / "complète".
- **Returns:** 30 days for a refund. Whether return shipping is free is not confirmed; don't add "free" where it isn't
  already.

**Do not use until the owner confirms:**

- **Lifespan:** "10+ years".
- **Sourcing:** "local suppliers".
- **Support:** "respond within one business day".
- **Payment timing:** "won't charge until shipped". This is probably false with Shopify checkout.
- **The "85 %" figure.**

## 2. Voice and tone

The store has two voices.

- **The newer copy is the one to keep:** how-to-order, help, FAQ, collection groups, Orbis. It is short, plain and
  sure of itself.
- **The older copy is to phase out:** homepage showcases, overview, product descriptions and meta. It is generic
  marketing ("exquisite", "perfect", "elevate", "renowned", "look no further").

**Voice: a capable local person telling you what happens next.**

- **Short sentences, concrete facts.** Prefer "Most orders arrive within 3 weeks." to "Experience superior craftsmanship." Never promise a calendar date.
- **Speak as "we" to "you".** In French, use "vous", plus the conversational Québec "on" where the newer copy already
  does ("On vous guide pour tout", "On s'occupe du reste"). Never "tu".
- **No superlatives or vague praise:** no "perfect", "superior", "exquisite", "flawless", "renowned", "elevate", "look
  no further", "why we're better".
- **No exclamation marks** in UI or product copy.
- **Say what something does,** not how it feels: "Line up the bands to let the day in, shift them to soften it."
- **Help is human and named:** call or text, email, book a call. Use "No pressure. No commitment." / "Sans pression.
  Sans engagement." as written.
- **Customer quotes are quoted as written,** with the source ("Google Review"). Do not edit a customer's words.

**Good examples, from the store:**

- "Alternating sheer and opaque fabric bands. Adjust the light with a simple shift." / "Bandes alternées transparentes
  et opaques. Ajustez la lumière d'un simple geste."
- "We'll walk you through everything — colors, measurements, installation."
- "Or keep it out. Your choice."

**To rewrite:**

- "Elevate your space with a contemporary new look." This is the current homepage h1; keep it until the owner approves
  a replacement.
- "Pourquoi sommes-nous meilleurs ?"
- "Looking for a window treatment… Look no further."
- "traitement de fenêtre" and other calques from English.

**French is written for Québec, not translated.** Use "magasiner", "courriel", "blogue"; "sécuritaire" only for physical safety ("un store sans cordon est
plus sécuritaire"), "sécurisé" for a website or a payment ("paiement sécurisé"). Section 5 lists
the known machine-translation errors to fix.

### French for Québec (reviewed 2026-12-03)

**Register: standard Québec French, said warmly.** The French a good Radio-Canada host or a well-run Québec shop
writes: correct by the OQLF, natural to a Montrealer, never stiff. Two things to stay away from:

- **Too rough:** joual and spoken shortcuts ("pis", "pantoute", "ben", "y'a", "c'est-tu", "faque", "j'sais pas").
  Keep the "ne" of a negation. The store is plain-spoken, not slangy.
- **Not from here:** France French and English calques. A Québec reader notices both at once.

| Write | Not | Why |
|---|---|---|
| fin de semaine | week-end | Québec usage |
| courriel, adresse courriel | e-mail, mail, mél | OQLF |
| magasiner, magasinage | faire du shopping, shopping | Québec usage |
| cellulaire, texto (message texte) | portable, mobile (for the phone), SMS | Québec usage |
| infolettre | newsletter | OQLF |
| rabais, code de rabais | réduction, remise, code de réduction | Québec retail |
| stationnement | parking | OQLF |
| clavardage | chat | OQLF |
| se rendre compte | réaliser (to realize) | calque |
| occasion | opportunité (a chance) | calque |
| soutenir, prendre en charge | supporter (to support) | calque |
| pourvu que, dans la mesure où | en autant que | calque |
| jusqu'à maintenant | à date | calque |
| fixer, planifier (un rendez-vous) | céduler, booker | anglicism |
| annuler, vérifier | canceller, checker | anglicism |
| responsable de | en charge de | calque |
| certainement | définitivement (definitely) | calque |
| appeler, téléphoner | rejoindre (to reach by phone) | calque |
| sans frais | gratuit, for a phone line | Québec usage |
| service à la clientèle | service client, service clientèle | Québec usage |
| passer une commande | placer une commande | calque |
| télécommande | contrôle à distance | calque |
| enclencher (the blind into its brackets) | clipser | France usage |
| état (of an order) | statut | calque |
| demander, lancer (un retour) | initier | calque |
| chiffrement | cryptage | OQLF |
| allure, style | look, design (as a noun for looks) | anglicism |
| renseignements personnels | informations personnelles | Québec legal usage |
| témoins (cookies) | cookies alone | OQLF |
| site Web | site web | OQLF |
| non seulement… mais aussi, used sparingly | a string of "non seulement… mais également" | calque of "not only… but also" |
| ce qu'il faut mesurer | quoi mesurer | spoken |

**Who speaks:** "vous" to the reader, always. "On" for the store in friendly lines ("On s'occupe du reste"); "nous"
where the sentence is formal (policies, warranty) or "on" would be ambiguous. Never "tu".

**Instructions and buttons:**

- **Buttons, links and menu items take the infinitive:** "Ajouter au panier", "Mesurer une fenêtre", "Enregistrer
  cette fenêtre". Never the imperative on a button ("Ajoutez au panier").
- **Instructions in running text take the "vous" imperative:** "Mesurez en haut, au milieu et en bas."
- **Step names in the guides** are imperative too ("Commandez la largeur totale"): they are instructions.

**Write for everyone:** prefer wording with no gender to mark ("votre commande", "les personnes qui", "notre équipe")
over doublets like "client(e)s" or "client·e·s".

**Typography (OQLF):**

- A non-breaking space before the colon and inside « » ("Prochaine étape : la hauteur", « sans cordon »).
- **No space before `?`, `!` and `;`.** This replaces the older rule in section 4: in Québec the OQLF allows no space
  there, and a wrapped "?" alone on a line is worse than none.
- A non-breaking space between a number and its unit or sign: "90 cm", "2 ½ po", "145,00 $", "100 %".
- Decimal comma ("2,75 po"); thousands with a space ("1 200 $").
- Times: "9 h", "9 h 30", "de 9 h à 17 h". Days and months in lower case ("lundi", "le 3 décembre").
- Curly apostrophe ’ everywhere.
- Sentence case for every French title, including the centred titles English keeps in Title Case.
- Ranges: "2 à 3 po", never "2-3 po".
- No "&" in French copy ("Matériaux et entretien"), and no comma before the last "et" of a list.
- A button named inside a sentence goes in « » ("Réessayez avec « Modifier les mesures »").

**Set phrases, one wording each:**

- Contact: "Nous joindre" (page, header and footer).
- "Continuer à magasiner", "Passer au paiement", "Taxes et frais d'expédition calculés au paiement".
- Delivery promise: "La plupart des commandes arrivent en 3 semaines ou moins" ("en moins de 3 semaines" excludes
  3 weeks). Policies may say "dans un délai de 3 semaines".
- Returns: "dans les 30 jours".
- Expert entry is "Mode expert" everywhere a shopper reads it.
- "Rive-Nord" and "Rive-Sud" are proper names: "sur la Rive-Nord et la Rive-Sud", never "les Rives-Nord et Sud".
- Pickup is "ramassage", not "cueillette" (correct in Québec too, but the store uses one word).
- "frais" is always plural, and a cost is never "gratuit": "l'expédition est gratuite", not "les frais sont gratuits".

**Words for measuring:** a window is "grande" or "petite" in height (not "longue" or "courte"); a product has
"dimensions" (not "taille"); the part of an outside-mount blind past the trim is the "débord" (not "chevauchement");
the sill is the "rebord", and the blind's lip a "languette". Floors: the store says "plancher"; the curtain guides
approved on 2026-12-03 say "sol" (open question).

**Filled-in names:** when the page fills in a name (`{name}`, `{room}`, `{blind}`), the French string carries the
article and nothing in it agrees with the name, whose gender and number vary: "Le modèle {blind} se fabrique…",
"Questions sur les {name}". An adjective that would agree goes, or the sentence is turned around.

**Data, not copy:** the cart line labels and values (`products.product.cordless_zebra_blinds.order.keys` and `.words`,
copied in `src/js/rz/order-keys.js`) are read back from existing carts and orders. They change only with that file,
its tests, and the old wording kept as an alias. "Type de montage" and "Intérieur / Extérieur" already match the copy.

**Customer quotes stay as written,** typos included.

## 3. Vocabulary

| Concept | EN | FR | Avoid |
|---|---|---|---|
| The product | zebra blinds | stores zébrés | "store zebra", "stores alternés" |
| No cord | cordless | **sans cordon** | "sans fil" (means wireless), "sans corde" |
| With motor | motorized | motorisé(s) | "motorised" |
| Blocks light (zebra) | blackout zebra blinds | stores zébrés occultants | "opaque blinds" for products |
| Solid, no bands | solid blackout shades | toiles unies occultantes | "roller blinds", "stores opaques" |
| Band types | sheer / opaque bands | bandes transparentes / opaques | — |
| Premium line | premium zebra blinds | stores zébrés Premium | "Basic" / "Basique" (unused tier) |
| Mount | inside mount / outside mount | montage intérieur / montage extérieur (masculine: "un montage intérieur", "Intérieur" on a toggle) | "pose" (France usage; the owner confirmed Québec says "montage", 2026-12-03) |
| Measures | width, height, depth | largeur, hauteur, profondeur | "longueur" for height; "Size" for width |
| Room label | room name | nom de la pièce | "nom de la salle", "nom de chambre" |
| Made to measure | made to measure | sur mesure | "made-to-order", "custom-made", "tailored" |
| Pickup | pickup | ramassage | "collecte", "retrait", "cueillette" |
| Local delivery / shipping | delivery / shipping | livraison / expédition | — |
| Installation | installation (we install) | installation (nous installons) | "chq." |
| Checkout | checkout | paiement | "caisse" (pick one: paiement) |
| Email | email | courriel | "e-mail", "email", "mail" |
| Discount | discount | rabais | "réduction", "remise" |
| Weekend | weekend | fin de semaine | "week-end" |
| Text message | text | texto | "SMS" |
| Blog | blog | blogue | "blog" in FR |
| Remote / lift system | MagicRemote, EasyGlide | same | confirm these are real product names |

**Colour names.** Each colour is its own product; use these exact names.

| EN | FR |
|---|---|
| Snow White | Blanc neige |
| Midnight Black | Noir minuit |
| Slate Gray | Gris ardoise |
| Taupe Beige | Beige taupe |
| Slumber White | Blanc nuage |
| Sweet Dream Black (draft) | Noir Grasse Matinée |
| Silver Birch | Gris bouleau argenté |
| Simply White | Blanc pur |
| Dove White | Blanc colombe |
| Silken White (curtain) | needs a French name |
| Ivory White (draft) | Blanc ivoire |

In French only the first word is capitalised ("Gris bouleau argenté", "Blanc pur"). English keeps the US "Gray" and
"color", as the store already does.

**Collection names** are the `rz_v2` smart collections:

| EN | FR |
|---|---|
| Zebra blinds | Stores zébrés standards |
| Blackout zebra blinds | Stores zébrés occultants |
| Solid blackout shades | Toiles unies occultantes |
| Premium zebra blinds | Stores zébrés Premium |
| Motorized zebra blinds | Stores zébrés motorisés |
| Curtains | Rideaux |
| Outdoor | Extérieur |

## 4. Formatting

**Prices**

- EN: "$145.00 CAD". FR: "145,00 $".
- Today, Liquid's `money_with_currency` prints "$145.00 CAD" on French pages, and `lib.js` `formatMoney` prints "$145"
  in both languages.
- **Proposed:** one `price` snippet and one JS formatter that follow the page locale.
  - Cards and family tiles: "*From* $145.00 CAD" / "*À partir de* 145,00 $", with "From" in italic as today.
- Locale strings already format correctly ("$25" / "25 $").

**Units**

- EN: "in" and "cm". FR: "po" and "cm". Decimal comma in French ("2,75 po").
- Ranges: "2 to 3 in" / "2 à 3 po", never "2-3".
- Dimensions use "×".
- French puts a space before % ("100 %").

**Phone and address**

- Display "(450) 912-9327", always linked as `tel:+14509129327`. The header link is missing `tel:` today.
- Postal code with a space: "H2K 3H1".

**Capitalisation**

- Headings and buttons are written in sentence case.
- Buttons and navigation are uppercased by CSS (`rz-btn`, `rz-link-nav`); never type capitals into copy.
- Section and group labels use `rz-overline`, which is uppercase via CSS.
- Exception kept from the theme: the centred section titles in Title Case ("3 Easy Steps. That's It.", "What Our
  Customers Say", "Frequently Asked Questions"). New centred titles follow that style; everything else is sentence
  case.

**Punctuation**

- French: a non-breaking space before `:` and inside « »; no space before `? ! ;` (see "French for Québec" in
  section 2).
- Use curly apostrophes and quotes (’ “ ” « »).
- Use a spaced em dash " — " in copy and a hyphen " - " only inside product titles.

## 5. Copy fixes found (for the locale clean-up)

**Wrong or mismatched French**

- `cz.pickup_delivery.pickup.0` contains the delivery text.
- `cz.included.motorized.1` and `.2` are swapped.
- The FR Slumber White description is the light-filtering text, so it contradicts the English "absolute darkness".
- Mistranslations:
  - "En vente" should be "En solde".
  - "En bref" should be "À propos".
  - "Compagnie" should be "Entreprise".
  - "Calculée à la caisse" should be "Calculés au paiement".
  - "Expédition taux fixe" should be "Expédition à taux fixe".
  - "Ne manquez pas" is cut off.

**Missing translations.** Still in English on French pages: `sections.cart.new_subtotal`,
`cz.specifications.tab_title`, the Silken White curtain, and the hard-coded English reviews.

**English errors**

- "Comprehensive 2 Years Warranty" should be "2-year warranty".
- "Grand Montreal" should be "Greater Montreal".
- "Aluminium" vs "aluminum": pick aluminum.
- "decor" vs "décor": pick decor.

**Conflicting specs**

- Minimum depth: 70 / 90 mm in the guide, 59 / 75.5 mm in the spec table.
- Width: "52 cm–90 in" in the specs vs variants from 10 to 91 in.

**Off-brand products:** the camping chair (written in the chair's own first-person voice) and the AI-sounding Silken
White curtain copy.

---

## 6. Visual foundations (unchanged look)

### Colour tokens (`tailwind.config.js`)

| Token | Hex | Role |
|---|---|---|
| `content` | #1c1917 | Text, primary buttons, dark bands, icons |
| `content-secondary` | #44403c | Secondary text |
| `content-tertiary` | #a8a29e | Section rules (`rz-divider`) |
| `content-subtle` | #d6d3d1 | Inactive borders |
| `content-light` | #e7e5e3 | Card, input and row borders |
| `content-inverse` | #f5f5f5 | Text on dark or brand |
| `surface-100` | #f5f5f5 | Page |
| `surface-white` | #ffffff | Cards, inputs, drawers, white bands |
| `surface-50` / `200` / `300` | #fafafa / #e5e5e5 / #d4d4d4 | Hover, info panels, raised surfaces |
| `brand-600` | #4f46e5 | Indigo: promo bar, stars, cart badge, accents |
| `brand-500` / `300` / `200` / `100` / `50` | — | Hover, selected border, focus, selected fill, tint |
| `brand-700` / `800` | — | Payment band, badge |
| `trust-*` | green | Security and stock only |
| `danger` | #ef4444 | Errors, out of stock |

**Today**

- No raw Tailwind palette colours anywhere: good.
- Off-token colours remain in a few places:
  - inline styles on popovers and the drawer
  - the `rz-gradient-*` hexes (#f7f7f7, #f2f2f2, #e8e8e8, #231f1d)
  - `icon-error` uses #EB001B instead of `danger`
- `trust-400` green text on light surfaces is too low in contrast.

**Standard**

- Tokens only; no inline colours.
- Indigo marks *state and emphasis*: selected, rating, badge, promo. It never fills large surfaces.
- Primary actions are `content` (black), turning indigo on hover (`hover:bg-brand-500`).

### Type

Fonts: **STIX Two Text** (serif) for headings, **Archivo** (sans) for everything else. Both are self-hosted as subset
WOFF2 (`snippets/fonts.liquid`).

| Class | Font | Sizes (base / sm / lg) | Use |
|---|---|---|---|
| `rz-hero-title` | serif bold | 36 / 48 / 72 | Full-bleed statement bands only |
| `rz-h1` | serif bold | 30 / 36 / 48 | Page titles and centred section titles |
| `rz-h2` | serif bold | 24 / 30 / 36 | Split-media titles, drawer titles |
| `rz-h3` | serif bold | 20 / 24 / 30 | Product-card titles, step titles |
| `rz-h4` | serif bold | 18 / 20 / 24 | FAQ questions, small block titles |
| `rz-h5` | serif bold | 16 / 18 | Overlay title |
| `rz-body` / `rz-body-lg` | sans light | 16 / 18 | Body text |
| `rz-label` | sans medium | 14 | Form labels, card titles inside forms (proposed) |
| `rz-caption` | sans | 12, secondary colour | Captions, sources |
| `rz-overline` | sans medium uppercase, tracking-wide | 14, secondary colour | Group labels ("ZEBRA BLINDS", "FEATURED PROJECT") |

**Today**

- Body weight is usually light (300): 80 uses of `font-light`.
- Ad-hoc sizes `text-[10px]` and `text-[11px]` (25 uses) sit off the scale.
- In-component titles are written six different ways.

**Standard**

- Only these classes.
- The smallest size is `text-xs` (12px).
- Card and form titles use one **proposed `rz-title`** (sans medium 18, matching today's `font-medium text-lg`).

### Shape, depth, motion

- **Radius:** `rounded-md` (6px) for everything; `rounded-full` for icon buttons, pills and badges. Full-bleed media
  have square corners. `rounded-lg` is unused.
- **Borders:** 1px `content-light` on cards and inputs, 2px on option tiles, 1px `content-tertiary` for section rules.
- **Shadows:**
  - Today: `shadow-sm` on tiles, `shadow-lg` on the header, overlay and Orbis image, `shadow-2xl` on the drawer, and
    inline shadows on popovers.
  - Standard:
    - `shadow-lg` for the sticky header.
    - `shadow-2xl` for drawers.
    - One proposed `rz-shadow-pop` for popovers.
    - `shadow-sm` on option tiles.
    - Nothing else.
- **Gradients:** `rz-gradient-surface`, `-surface-white`, `-surface-card`, `-dark` and `-brand` give subtle depth. Keep
  them, but proposed: move their hexes into tokens.
- **Motion:**
  - 200–300ms colour and transform transitions.
  - `rz-fade-in` on reveal.
  - Drawers use 700ms; proposed 300ms.
  - Respect `prefers-reduced-motion`.

### Layout

**Containers.** Today there are four ways to make page gutters, so edges don't line up: the header and footer sit at
32px while content sits at 112px at 1440.

- Standard (proposed): one `rz-container`, equal to `container mx-auto` + `rz-page-gutter` (16px phones, 32px from
  `sm`).
- Used by the header, footer and every section.

**Section spacing.** Today there are about 20 different padding combinations, and `rz-section-gap` is used once.
Standard: three steps only.

| Class | Padding | Use |
|---|---|---|
| `rz-section-gap-sm` | `py-8 lg:py-12` | Logo bars, compact bands |
| `rz-section-gap` | `py-12 lg:py-24` | Default |
| `rz-section-gap-lg` | `py-16 lg:py-36` | Rare statement bands |

The gap from a section header to its content is always `mt-12`.

**Text measure:** `max-w-prose` for running text and `max-w-3xl` for FAQ and long reads.

**Backgrounds**

- `surface-100` is the default.
- White bands always use `bg-surface-white rz-gradient-surface-white`.
- One brand band: `bg-brand-700 rz-gradient-brand`.
- One dark band: `bg-content rz-gradient-dark`.
- Never two white or two brand bands in a row.

**Media**

- Contained images are `rounded-md` with `object-cover`.
- Ratios per context:
  - product gallery 1:1 (`object-contain`)
  - product cards 1:1 (proposed; today the natural ratio)
  - split media 3:2
  - blog cards 1:1
- Overlays on images use one proposed token, `bg-content/50`.

**Breakpoints:** `sm` 640, `lg` 1024 and `xl` 1280 do the work. Use `md` only where a two-column step is needed.

**Header height and sticky offsets** come from one value. Proposed: a CSS variable `--rz-header-h`, used by
`sticky top-*` and hero heights. That replaces `h-[calc(100vh-89px)]`, `top-24` and `top-32`.

**z-index:** 10 for popovers inside the page, 20 for the header, 40 for scrims, 50 for drawers and the menu. No 9999.

## 7. Icons

**Today**

- About 30 `icon-*` snippets. Colour is passed three different ways.
- viewBoxes vary (10, 24, 100 and 1200 units) and intrinsic sizes in `pt`.
- A few tags are unclosed.
- The compliance SVGs contain `<style>` and `<script>`.
- There is no arrow, chevron or menu icon; the one arrow is a typed "→".

**Standard (proposed)**

- **One contract:** every icon takes `class`, uses `currentColor` (fill or stroke), has `aria-hidden="true"
  focusable="false"`, and has no intrinsic size. Size and colour always come from classes (`h-4 w-4 text-content`).
- **Interface icons in one style:** filled, 24px grid, matching today's `icon-cart`, `icon-close` and `icon-plus`.
- **New icons:**
  - `icon-arrow-right` for navigational text links.
  - `icon-chevron-down` for select carets, replacing the base64 caret.
  - `icon-menu` to replace the span hamburger.
- **Feature icons** (`icon-weave`, `-tailor`, `-durable`…) keep their illustrations, but are normalised to the same
  contract.

## 8. Components

Each entry: what exists today → the standard.

### Buttons (`rz-btn-*`)

Sizes `xs` / `sm` / `md` / `lg`. All are uppercase, `font-medium` and `rounded-md`.

| Variant | Look | Use |
|---|---|---|
| `rz-btn-primary` | Black, hover indigo | The one main action in an area: add to cart, checkout, book a call |
| `rz-btn-secondary` | Indigo, hover black | Secondary promotional action (Orbis "Learn more", "View project") |
| `rz-btn-outline` | White with black border, inverts on hover | Neutral alternative beside a primary |
| `rz-btn-ghost` | Light grey, inverts on hover | On dark or image backgrounds |
| `rz-icon-btn` | Black circle, hover indigo | Cart, close |

**Rules**

- A real `<button>`, or `<a>` when it navigates. Never `div role="button"`.
- At least 44px tall on touch.
- One primary per area.
- Loading, success and error states come from `rz-btn-loading` / `-success` / `-error`, with the
  `data-add-state` spans.
- Proposed: move that state markup (copied three times today) into one `button-state` snippet.

**Fix**

- `.rz-btn-primary:disabled` is defined twice (opacity 0.75 and 0.5); standard is 0.5.
- `rz-btn-outline:disabled` should not turn dark.
- `rz-btn-trust` is a badge, not a button. Proposed: rename it `rz-badge-trust-pill`.

### Pills (help and info triggers)

Today ("Choosing your mount type", "Measuring tips & help"): `rounded-full border border-content-tertiary py-1 px-3
text-xs`, sentence case, with a serif "i" in a black dot. It is a `div` and cannot be focused.

Standard: keep the look, but build it as a `<button aria-haspopup="dialog">` with `icon-info`, and a touch target of
at least 36px (padding grows, the visual stays).

### Links

| Class | Use |
|---|---|
| `rz-link` | Text links: underline, offset 4, hover indigo. Navigational standalone links add `font-semibold`. |
| `rz-link-nav` | Header and menu navigation: uppercase light, underline on hover |

Today there are three underline styles and two "Remove" styles.

**Standard**

- **Navigational standalone links** ("See more details", "See all", "Learn more", "Book a visit") use `rz-link
  font-semibold` + `icon-arrow-right` after the words, `h-3.5 w-3.5`, `gap-1.5`.
- Links inside running text use `rz-link` with no arrow.
- `tel:` and `mailto:` links never get an arrow.
- Footer links: `no-underline hover:underline`.
- "Remove"-type actions are `<button class="rz-link text-xs">`.

### Expanders (FAQ)

Today (`component.faq.liquid`):

- `<details class="group border-b border-content-tertiary">` with the browser marker hidden.
- The question in `rz-h4`.
- `icon-plus` (`h-4 w-4`) on the right, which **rotates 45° into an ×** when open (`group-open:rotate-45`).
- The answer in secondary text.

**This is the theme's expander and it stays.** It is a plain plus with no circle and no minus.

Standard:

- Keep the look.
- Add a top border on the first item.
- The answer uses `rz-body text-content-secondary`.
- Item markup is defined once (it is copied twice today).
- `<details>` stays: it is keyboard accessible as is.

### Cards

- `rz-card`: white gradient, 1px `content-light` border, 6px radius.
- `rz-card-padded`: `px-4 sm:px-6 pt-6 pb-8`. Today it is copied by hand with extra `lg:` / `xl:` overrides.
- Standard: use the class, not the copied padding.

**Product card** (`product-card.liquid`). This is the storefront's signature unit; keep its anatomy:

1. image, `rounded-md`
2. `rz-h3` title
3. `component.star-rating`
4. price: italic "From" + light `text-xl`
5. `rz-link font-semibold` "See more details" plus an arrow, or the add-to-cart button for simple products

It has no border and no background.

### Form controls

- **Inputs:** `rz-input`. Today it has no focus style; standard: add the focus ring (below).
- **Selects:** today a bordered row with the label inside and `focus:outline-none`. Standard: keep the row, add the
  focus ring and `icon-chevron-down`.
- **Option tiles** (mount, colour swatches, donation amounts). Today there are three selected styles. Standard
  (proposed): one `rz-option-tile`.
  - default: `border-2 border-content-light bg-surface-white shadow-sm rounded-md`
  - hover: `border-brand-300`
  - selected: `border-brand-500`, adding `bg-brand-50` when the tile has text
  - focus: ring
  - disabled: `opacity-50`
  - Built as a real radio (`sr-only`, not `hidden`) or, for colour swatches, a link with `aria-current`.
- **Checkbox rows** (install, tax receipt): a row card with `icon-success` as the check, and `has-[:checked]:bg-brand-200
  border-brand-500`. Keep it, at one size (today there are three).
- **Two-way switch** (cordless / motorized, cm / in). This is new; proposed:
  - one outlined `rounded-md` group with the selected segment filled `content`
  - segments are uppercase `text-sm font-medium` buttons with `aria-pressed`
  - 44px overall
- **Quantity stepper:** today about 28×20px `div`s. Standard: 44px buttons with `icon-minus` / `icon-plus` and labels.
- **Focus ring** (proposed, one for all): `outline-2 outline-offset-2 outline-brand-500`, which the charity controls
  already use. Never `focus:outline-none` without a replacement.

### Overlays

Today the drawer (cart, mount guide, measuring guide) and the mobile menu are two different builds:

- They differ in direction, scrim (24% blurred vs 40% solid), close position and whether clicking the scrim closes
  them.
- Neither handles Esc, moves focus or uses `role="dialog"`.
- Popovers are styled inline.

Standard (proposed): one `component.drawer` for all of them.

- `role="dialog"` with `aria-modal` and `aria-labelledby` pointing at the title.
- Scrim `bg-content/60` with `backdrop-blur-sm`. Clicking the scrim or pressing Esc closes it.
- Focus moves in and returns to the opener.
- The close button is an `rz-icon-btn` `<button>` with a label, top right.
- 300ms slide. The cart and guides open from the right, the menu from the left.

Popovers use `rz-popover` + `rz-shadow-pop`, opening on hover, tap or keyboard, as the charity popover already does.

### Badges, ratings, trust

- **Stars:** `component.star-rating` everywhere (the reviews section copies it six times today). Indigo, with the real
  rating and count from one data source.
- **Stock:** `rz-badge-stock` / `rz-badge-out-of-stock`. Proposed: `trust-700` text for contrast.
- **Trust:** the SSL pill and payment icons, as today.

### Prices

One proposed `price` snippet: locale-aware money, a "From" variant and a size per context.

| Context | Style |
|---|---|
| Card | `text-xl font-light` |
| Product page | `text-2xl font-light` |
| Purchase overlay | `text-lg font-light` |
| Cart line | `text-xl font-light` |

No bold prices.

## 9. Page patterns

**Section headers: three kinds, always real heading elements.**

| | Pattern | Classes |
|---|---|---|
| A | Centred display: Title Case h2, optional subline | `rz-h1 text-center` + `mt-4 rz-body text-content-secondary max-w-2xl mx-auto` |
| B | Group: rule + overline + description, left aligned | `border-t border-content-tertiary pt-8` > `h2.rz-overline` + `p.mt-2 rz-body text-content-secondary max-w-xl` |
| C | Split media: overline, h2, body, action | `rz-overline` + `mt-2 rz-h2` + `mt-4 rz-body` + `mt-8` button |

Today group names are `<span>`s and some titles are `<div>`s.

**Grids**

- **Product grid:** `grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-8`. Proposed: `sm:grid-cols-2 lg:grid-cols-3`, so
  tablets get two columns.
- **Split row:** `lg:grid-cols-2 gap-10 lg:gap-16 items-center`, media first on phones.
- **Three-up features:** `sm:grid-cols-3 gap-12 lg:gap-16`.

**Heroes**

- The home hero stays small: headline only over the image, about 250–300px.
- With a catalogue this small, products come right after it, then the typed collections.
- Full-height video bands get a height based on `--rz-header-h`, not `calc(100vh-89px)`.

**Repeated blocks become snippets** (proposed). Each exists as a copy today:

- how-to-order steps (index and product)
- featured project (index and overview)
- partner logos (index and product, different layouts)
- the product-type group loop (index, collection, list-collections)
- blog cards (three copies)
- the statement CTA band (three copies)
- the cart donation UI (three copies)

**Dead code to remove** (proposed): sections `index-collection`, `product-overview-legacy`,
`product-details-basic` and `product-details-premium`, snippet `overview.section.blog-articles`, the empty
`page.contact.liquid`, and the unused `cherry-selector` and button variant selector. Before deleting, confirm the
legacy templates `product.liquid`, `collection.liquid` and `product.general.liquid` are not assigned to any product or
collection.

## 10. Accessibility baseline

- Interactive elements are `<button>` or `<a>`, never `div` / `span` with `role="button"`.
- Visible focus on everything (the focus ring above).
- Touch targets at least 44px; pills at least 36px.
- Overlays are dialogs that handle focus and Esc.
- One `h1` per page, real heading elements in order.
- Icons are `aria-hidden`; icon-only buttons have labels.
- Text contrast at least 4.5:1, which rules out `trust-400` text on light surfaces.

## 11. Clean-up list (centralize and standardize)

In order. Each step is invisible to shoppers except where noted.

1. **Foundations.**
   - Add the focus ring, `rz-container`, `--rz-header-h`, `rz-title`, `rz-shadow-pop` and `rz-option-tile`.
   - Fix the double button-disabled rules.
   - Move the gradient hexes into tokens.
2. **Icons.**
   - Apply one contract to all icons.
   - Add `icon-arrow-right`, `icon-chevron-down` and `icon-menu`.
   - Repair the broken SVGs.
3. **Components.**
   - `price` snippet and JS formatter (FR prices change to "145,00 $": visible, and correct).
   - `button-state` snippet.
   - Star rating used everywhere.
   - FAQ item defined once.
   - Pills as buttons.
   - Links with arrows (visible: arrows appear).
4. **Overlays.** One drawer primitive for the cart, guides and menu (visible: the menu scrim and close position change
   slightly).
5. **Layout.** `rz-container` and the three section gaps on every template (visible: header and footer edges line up
   with content).
6. **Repeated blocks into snippets, and dead code removed.**
7. **Copy and locales.**
   - The vocabulary in section 3.
   - Fixes in section 5.
   - One review-count source.
   - Locale-aware prices.
   - Claims left out until the owner confirms them.

Mockups resume after step 1 and step 2's arrow icon. From then on they use these components only: the FAQ uses the
rotating plus, links use `icon-arrow-right`, and the switches use the proposed two-way switch.

### Done: steps 1 and 2 (2026-11-26)

**Foundations** (`input.css`, `tailwind.config.js`, `src/js/main.js`)

- **Focus ring.** One base rule, `:where(a, button, input, select, textarea, summary, [tabindex]):focus-visible`: a
  2px `brand-500` outline with a 2px offset. Components that still say `focus:outline-none` get fixed in step 3.
- **Reduced motion.** Under `prefers-reduced-motion`, animations and transitions are cut to almost zero.
- **`--rz-header-h`.**
  - CSS fallbacks: 113px on phones, 117px from `lg`.
  - `initHeaderHeight()` in `main.js` keeps it equal to the real header height with a `ResizeObserver`.
- **New classes:**
  - `rz-title`
  - `rz-option-tile` (+ `rz-option-tile-text`)
  - `rz-switch` + `rz-switch-option`
  - `rz-container`
  - `rz-shadow-pop`

  They live in Tailwind's components layer, so they only reach `assets/output.css` once a template uses them (from
  step 3). Nothing unused ships.
- **Buttons.**
  - One disabled opacity (0.5), now covering `.disabled` too.
  - The outline button no longer turns dark when disabled.
  - Neither change shows anywhere today: no element uses those states.
- **Gradient colours** are named tokens (`gradient.surface-top`, `surface-bottom`, `card-top`, `dark-bottom`). The
  compiled CSS has the same values.

**Icons** (`snippets/icon-*.liquid`)

- **The contract,** applied to all 26 icon snippets except the three unused compliance icons:
  - `aria-hidden="true" focusable="false"`.
  - `fill="currentColor"` on filled icons; existing `fill-*` classes still win.
  - A `24×24` built-in size in place of `100pt` / `1200pt`, with the same proportions.
- **Repairs:**
  - Unclosed `<path>` tags fixed in `icon-plus`, `icon-minus` and `icon-success`.
  - `icon-error` uses `currentColor` instead of #EB001B, so it takes its caller's `text-danger` (#ef4444).
- **New icons:** `icon-arrow-right`, `icon-chevron-down` and `icon-menu`. They are filled, on a 24-unit grid, and not
  used yet (step 3 uses them).
- **Left for step 6:** the unused `icon-compliant-ce`, `-fcc`, `-rohs`, `icon-item`, `icon-question` and
  `icon-loading`.

**Checked in the browser.** I measured every icon (size, fill, colour) and every button, card and top-level section
(position, size, colours, opacity, shadow) before and after. That covered home, product, `/collections/all` and
`/cart` at 1440, and home and product at 390. There were **0 differences**.

Two intended changes:
- The keyboard focus ring (indigo, checked by tabbing to the header links).
- The width-warning icon is now `danger` red.

## 12. Questions for you and the owner

1. **Approve the proposed standards:** `rz-option-tile`, the two-way switch, the focus ring, the one-drawer behaviour,
   the 2-column tablet product grid and locale-aware FR prices.
2. **English need words** for Lumière, Obscurité, Sobriété and Raffinement, or English pages use family names only.
3. **Claims:**
   - free return shipping
   - "10+ years"
   - "local suppliers"
   - "one business day"
   - installation: $50 or $60
   - Walmart and FADOQ in "mentioned by"
   - review count: 10 or 7
4. **Showroom:** Montréal (rue Poupart) or Longueuil.
5. **Prices:** Dove White Premium starts at $135, below the standard zebra's $145. Is that right?
6. **Off-catalogue products:** keep the camping chair and the Silken White curtain on the site?
7. **Legacy templates:** can `product.liquid`, `collection.liquid` and `product.general.liquid` be removed?

### Done: step 3, shared components (2026-11-26)

**Prices**

- `snippets/price.liquid` (`cents`, optional `short`) prints every price, as text, so it also works inside attributes.
  - English: "$205.00 CAD"; short "$20" / "$1.45".
  - French: "205,00 $"; short "20 $" / "1,45 $", with a narrow no-break space for thousands.
- `formatMoney(cents, { full })` in `src/js/lib.js` is its JS twin. JS now shows line prices and subtotals in the full
  format (it used to print "$205" over Liquid's "$205.00 CAD").
- The cart drawer's donation line is short in both Liquid and JS.
- JS reads cents from `data-selector-variant-price-cents` and `data-product-display-price-cents`, never from formatted
  text.

**Shared snippets**

- **`button-add-states`:** the loading, success and error labels inside add-to-cart buttons (product page and product
  card).
- **`component.star-rating`:** used for every star row (the reviews had 7 hand-copied rows). It now carries
  `role="img"`.
- **`component.faq-item`:** one FAQ question. `component.faq` loops over the general and blinds groups.
- **`component.help-pill`:** the "Choosing your mount type" / "Measuring tips & help" pills as real
  `<button aria-haspopup="dialog">`s.
  - Same look, with the black "i" dot.
  - An invisible `after:` layer takes the tap area to about 38px.

**Links.** `icon-arrow-right` follows the words on:

- "See more details" (product cards)
- "Email us" (scheduler; it goes to the contact page)
- "See product specifications"
- the two overview links
- "Verify security", which replaced a typed "→"

**Focus**

- The `focus:outline-none` overrides are gone from the small cart amount fields.
- The unit select, the variant select rows and the $-prefixed donation field keep the override on the control. The
  ring moves to the bordered row through `rz-focus-within`.

**Option tiles**

- The mount tiles are `rz-option-tile` labels around an `sr-only` radio (it was `hidden`, which blocked keyboard use).
- The colour swatches are `rz-option-tile`. The current colour has `aria-current="true"`.
- Unselected swatches use `content-light` borders (they were `content-subtle`), and the tiles are now white.

**Checked**

- **Layout.** Every page block, card and button was compared with the baseline: home, product, collection and cart at
  1440, and home and product at 390. There were no moves, except a 0.5px shorter product grid on phones (the inline
  arrow).
- **Behaviour.** In the browser:
  - Tapping "Outside" selects it, with the indigo border.
  - The pill opens the mount guide.
  - A typed width updates the price ($150.00 CAD for 40 cm) and the Orbis amounts ($3.55 / $7.10 / $10.65).
- **French pages:** "150,00 $", "3,55 $", "(+ 60 $ chq.)", "À partir de 145,00 $" and the cart "205,00 $".
- **Theme Check:** no new errors (23, all from before).

**Still to do from the component list**

- Donation amount chips onto `rz-option-tile` (their selected state is swapped by JS in three places in `lib.js`).
- The select carets onto `icon-chevron-down`.
- The remaining `div` / `span role="button"` controls: drawer closes, cart steppers, product tabs, gallery thumbnails,
  donation info and remove. These are steps 4–5.
- The "$" prefix in the custom donation field. French should put the symbol after the amount (step 7, with the
  "chq." copy).

### Done: step 4, one drawer (2026-11-26)

**One build: `snippets/component.drawer.liquid` and `initDrawers()` in `src/js/main.js`**

The cart, the two product guides and the mobile menu all use it. `initMobileMenu()` is gone.

- **Markup:** `role="dialog"`, `aria-modal="true"`, an `aria-label` (`drawer_label`) and `side` (`right`, or `left`
  for the menu).
- **Openers:** any `[data-drawer-action="<id>"]`. The script gives them `aria-controls` and keeps `aria-expanded` up
  to date.
- **Closing:** any `[data-drawer-close]` button, a click on the dimmed backdrop (it used to close only the menu), or
  Esc.
- **Focus:**
  - It moves into the drawer, onto its Close button, as soon as it opens.
  - Tab and Shift+Tab stay inside.
  - On close it goes back to the opener.
- **Scrolling:** the page behind is locked and returns to the same scroll position.
- **Motion:** a 300ms slide (it was 700ms). The positions are classes (`translate-x-full` / `translate-x-0`,
  `opacity-0` / `opacity-40`), not inline styles. The panel tint is `bg-surface-white/85` instead of an inline rgba.

**Visible changes**

- Drawers open and close faster.
- The mobile menu uses the same blurred dim backdrop as the cart.
- The menu's Close button moved to the top right.

**Fake buttons replaced**

- **Close buttons:** cart drawer, both guides and the menu. Each is `<button data-drawer-close aria-label="Close">`.
- **Quantity steppers:** `<button>`s labelled from `products.product.quantity.decrease` / `increase`. `lib.js` fills
  in the product name ("Decrease quantity for Cordless Zebra Blinds… – Snow White"). An `after:` layer enlarges the
  tap area without changing the look.
- **Donation controls:** the "info" and "Remove" controls in the cart drawer and the product page's donation block.
- **Popover Esc:** pressing Esc in the donation info popover closes only the popover, not the drawer around it.

**Checked in the browser**

- **Cart drawer:** opened from the header, focus on Close, `aria-expanded` true, Tab trapped both ways.
- **Closing:** Esc returns focus to the cart button. A backdrop click closes it and restores the scroll (1200px).
- **Steppers:** 1 → 2 → 1 gives $410.00 CAD → $205.00 CAD, now in the same format as the page load.
- **Mount guide:** opens from its pill, by tap and by Enter. Focus goes to Close, and Esc returns it to the pill.
- **Mobile menu at 390:** slides in from the left, focus on Close (keyboard), Tab trapped, Esc returns focus to the
  menu button.
- **Layout:** home sections unchanged at 1440, and no sideways overflow.
- **Theme Check:** no new errors.

Testing note: the browser pane was hidden, so the page ran as a background tab. That pauses animation frames and slows
timers, so the drawer opens without either. A mouse click sent through the hidden pane did not show focus moving; the
keyboard and a real tap did.

**Not in this step**

- The "SSL encrypted" badges (footer, cart) are still `div role="button"`. Their popover opens on hover only, so
  making them buttons belongs with the popover work.
- The product tabs and the gallery thumbnails (`product.v2`) are still `div role="button"` (step 5).
- `icon-menu` is not used yet: the header keeps its three-bar span button, so the look stays the same.

### Done: step 5, page margins (2026-11-26)

**Containers**

- Every live template, section and snippet uses `rz-container`, about 50 places. `rz-page-gutter` is gone from the
  live files.
- `container mx-auto rz-page-gutter` and `container mx-auto` compile to the same box as `rz-container`. I checked
  this by swapping the old classes back in the browser: the heights were identical.

**Visible alignment fix**

- The header bar, both footer rows, the product page's price bar and the blog page used to run full width with only a
  gutter. Their backgrounds stay full width, and their content now sits in `rz-container`.
- At 1440 the header logo, the page content and the footer logo all start at x = 105. The header and footer used to
  start at 32.
- The home page's "Not sure where to start?" card gets 16px side margins on phones. It used to touch the screen
  edges.

**Header-based heights**

- `rz-sticky-top` puts sticky elements at the header height + 16px. The product buy column goes from 96px (under the
  117px header) to 133px; the cart summary goes from 128px to 133px.
- `rz-h-below-header` makes a band the screen height minus the header, using `svh`. It replaces
  `h-[calc(100vh-89px)]` on the home video band, which ignored the announcement bar (911px → 883px at 1440), and
  `h-screen` on the overview video band (1000px → 883px).

**Real buttons**

- The product tabs are `role="tablist"` rows of `<button role="tab">`. `product.js` keeps `aria-selected` in step.
- The gallery thumbnails are labelled buttons ("Load image 2 in gallery view").
- The only `div role="button"` left is the "SSL encrypted" badges (popover work).

**Checked**

- At 1440 the home sections are unchanged except for the two video bands. Nothing overflows sideways at 1440 or 390.
- **Unexplained difference at 390.** The home product block measures 455px taller than the phone baseline from step
  1. I checked three things:
  - Swapping the old container classes back gives the same height.
  - Waiting for every image to load gives the same height.
  - Using the fallback heading font does not reproduce it.

  At 1440 the block matches the baseline exactly. So the difference comes from how the first phone baseline was taken,
  not from these changes. It is noted here rather than explained away.

### Applied: three section spacings (approved 2026-11-26)

Sections use about 20 vertical padding sets today. The three most common sets already carry the theme's rhythm:
lighter on top, heavier below. The proposal makes them the only three:

| Class | Padding (phone → desktop) | Used by today, unchanged |
|---|---|---|
| `rz-section-gap-sm` | `pt-12 pb-16 lg:pt-16 lg:pb-20` (48/64 → 64/80) | Home product groups |
| `rz-section-gap` | `pt-16 pb-24 lg:pt-24 lg:pb-32` (64/96 → 96/128) | How to order, FAQ, cart |
| `rz-section-gap-lg` | `py-16 lg:py-36` (64 → 144) | Statement bands |

What would change, at desktop:

| Section | Today (top / bottom) | Proposed | Difference |
|---|---|---|---|
| Collection and catalogue groups | 96 / 112 | 64 / 80 (`-sm`) | 32px less each side |
| Collection and catalogue page header | 96 / 64 | 64 / 80 (`-sm`) | 32 less above, 16 more below |
| Featured project, Orbis | 96 / 96 | 96 / 128 | 32 more below |
| Reviews (`rz-section-gap` today) | 96 / 96 | 96 / 128 | 32 more below |
| What sets us apart | 96 / 128 (`md:`) | 96 / 128 | breakpoint `md` → `lg` |
| Policy and content pages | 48 / 64 (no responsive step) | 64 / 96 → 96 / 128 | more air on desktop |

Margins inside the product column, the guide drawers and the cart drawer are not section spacing and stay as they are.

**Applied.** `rz-section-gap-sm`, `rz-section-gap` and `rz-section-gap-lg` now hold the values above in `input.css`.

| Class | Sections (24) |
|---|---|
| `-sm` (8) | Home product groups (including the uncategorized one); collection and catalogue page headers and groups |
| default (16) | How to order (home, product); featured project; reviews; FAQ; Orbis; what sets us apart; overview blog; cart page; content page; the five policy pages; blog |

Checked at 1440: every one computes to 64/80 or 96/128. At 390 they are 48/64 and 64/96, with no sideways overflow.

**Outside the scale on purpose**

- The home hero and the press-logo bar. They are bands sized by their own content.
- The product page's own layout, the tab panels and the guide drawers. They are spacing inside a component.
- The overview's showcase rows, which use `mt-24 lg:mt-36` margins.
- The statement bands: brand band, dark band and tagline. They are candidates for `rz-section-gap-lg` once you have
  seen them.
- The article page (`pt-4`, sitting close under its image).

### Done: step 6, repeated blocks and dead code (2026-11-26)

**Templates still in use (checked in the store, so kept)**

- `product.liquid` is the default product template. The installation service, the Silken White curtain, the Orbis
  donation and the Ivory White draft have no template suffix, so they use it.
- `product.general.liquid` is used by one product (the camping chair).
- `collection.liquid`: all 14 collections use `v2`. It stays because Shopify's vendor and type pages fall back to it.

**Deleted (no references anywhere)**

- Sections: `index-collection`, `product-overview-legacy`, `product-details-basic`, `product-details-premium`,
  `cart-content`.
- Snippets: `overview.section.blog-articles`, `product.component.cherry-selector`, `component.reviews-data`.
- Icons: `icon-compliant-ce`, `-fcc`, `-rohs`, `icon-item`, `icon-question`, `icon-loading`, and `icon-local` (it was
  only used by the deleted legacy section).
- `templates/page.contact.liquid`, which was empty. The contact page renders through `page.liquid`, and a page set to
  "contact" would fall back to it.
- In `src/js/index.js`, `initPagination()` (no template has its hooks). `assets/index.js` goes from 22.8KB to 0.4KB:
  it was bundling a second copy of `lib.js` only for that code.
- In `component.charity-donation`, the unused cart branches. It is only rendered with `context: 'product'`; the cart
  drawer has its own markup.

**New shared snippets (one copy each)**

| Snippet | Replaces |
|---|---|
| `component.how-to-order` | Identical copies on the home and product pages |
| `component.featured-project` (`heading`: h2 / h3) | Home and overview copies |
| `component.product-type-groups` (`products`, `anchors`) | The group loop on the home, catalogue and collection pages. Each page keeps its own "other products" block, which differs per page. |
| `component.cta-statement` (`inverse`, `button`) | The "Shop the collection" line and button on the overview, About page and articles. Each keeps its own background. |
| `component.blog-card` (`title_class`) | The blog page and overview cards. The six identical `<source>` lines are gone. |

Partner logos stay as two layouts on purpose: the home logo bar and the product page band.

**Checked**

- Home, product, catalogue, a collection, the blog, About, contact, and the chair and curtain products (the older
  templates) all return 200, with no Liquid errors or missing translations. Each shows its steps, featured project
  (h2 on home, h3 in the overview), groups, blog cards and statement as before.
- Theme Check: 17 errors and 23 warnings (was 23 and 36). The remaining errors are older:
  - images without width or height
  - the password layout's missing Dawn files
  - three policy translation keys

### Done: step 7, copy and locales (2026-11-26)

**Vocabulary (section 3), French**

- "Sans fil" / "sans fils" / "sans corde" are now "sans cordon": the cordless filter, the home block, the spec lines
  and the meta descriptions. The catalogue's French page title is now "Stores zébrés sans cordon à Montréal |
  Rideau Zebra".
- "Collecte" and "service de retrait" are now "ramassage": the product tab, pickup availability and the FAQ. "Collecte
  et utilisation des informations" in the privacy policy is about data, so it stays.
- "E-mail" / "email" are now "courriel", and "blog" is now "blogue".
- "chq." is now "chacun", "Nom de la salle" is now "Nom de la pièce", and "Attribuer un nom de chambre" is now
  "Nommez la pièce".
- Cart: "à la caisse" is now "au paiement", and the missing "New subtotal" is now "Nouveau sous-total".
- The opaque group is now "Toiles unies occultantes" / "Solid Blackout Shades". It only holds the Ivory White draft
  today, so shoppers don't see it yet.
- "Opération … télécommandée" is now "Contrôle à distance MagicRemote", and the EasyGlide line is now "Fonctionnement
  EasyGlide sans cordon, à une main".
- "Mount" is "montage" (the owner confirmed it, 2026-12-03).

**Fixes (section 5)**

- The French pickup tab carried the delivery text. Both languages now say: free local pickup in Montreal, by
  appointment only; choose pickup at checkout and we set up a time. The English lost its exclamation mark. The French
  customs line was never shown, so it is gone.
- French "What's included" for the motorised blinds: MagicRemote and the screws were swapped, and the blinds line now
  says "motorisés". Both languages say "made to your measurements" / "faits sur mesure" instead of "tailored".
- These French labels are corrected:
  - "En solde"
  - "À propos"
  - "Entreprise"
  - "Calculés au paiement"
  - "Expédition à taux fixe"
  - "Ne manquez rien"
  - "Fiche technique" (was "Specs")
  - "Ce qui nous distingue" (was "Pourquoi sommes-nous meilleurs ?")
- English corrections:
  - "Comprehensive 2-year warranty"
  - "Greater Montreal"
  - "aluminum"
  - "Stain-resistant"
  - "What sets us apart" (no question mark)
  - "at a fixed rate"
  - "MagicRemote remote control"
- "É. U." is now "É.-U." everywhere.
- The header phone link was `href="+14509129327"`, so it did nothing. It is now `tel:+14509129327` in both languages.
- Contact address: "1915 rue Poupart, Montréal, QC H2K 3H1" / "1915, rue Poupart, Montréal (Québec) H2K 3H1".

**Formatting (section 4), applied by script to every string value (never inside tags or Liquid)**

- Curly apostrophes in both languages.
- In French, a non-breaking space before `:` and `»`, after `«`, none before `? ! ;` (revised 2026-12-03), and one
  between a number and `%` or `$` ("20 $",
  "100 %").

**Centralized**

- **Orbis stats and photo alt:** they were hard-coded `if language == 'fr'` branches. They are now
  `sections.orbis_partnership.stat_N_value` / `stat_N_label` / `image_alt`, with French numbers ("2,2 M+",
  "38 000+").
- **Review count:** it was hard-coded as `count: 10` in four places. It now comes from `snippets/reviews-count.liquid`,
  so changing it is a one-line edit once the owner answers 10 or 7.
- **Prices:** the older `product.liquid` and `product.general.liquid` now use the `price` snippet (and the cents
  attribute that the JS reads), so the chair and curtain read "119,00 $" in French.
- **Custom donation field:** the "$" now follows the amount in French, both on the product page and in the cart drawer.
  The sign is `aria-hidden`; the field keeps its label.

**Left for the owner (needs their words or a decision)**

- Claims in section 12: these strings are unchanged, not removed. Removing a claim from the live site is the owner's
  call.
- **Old marketing copy:** the meta descriptions ("exquisite", "qualité supérieure"), "La combinaison parfaite…", the
  overview blocks and the showcases. Rewriting these is new copy, so it goes with the mockups.
- **Product data:** the French Slumber White description, the Silken White curtain copy and the chair copy. These are
  in the store, not the theme.
- **Conflicting depth and width specs:** the owner needs to say which numbers are right.
- **The three Google reviews hard-coded in English:** they read as translations of French reviews. Customer words are
  quoted as written, so the French pages need the original French text from Google.

**Checked**

- 20 pages (10 in each language, including the cart and the older chair and curtain templates) return 200, with no
  Liquid errors or missing translations.
- On the product page:
  - the tab labels, pickup and included lists
  - the install line ("(+ 60 $ chacun)")
  - the room label
  - the "10 avis" / "10 reviews" count
  - the card prices ("À partir de 145,00 $")
- On the home page: the Orbis numbers, the footer headings and the header `tel:` link.
- Theme Check: unchanged at 17 errors and 23 warnings.
