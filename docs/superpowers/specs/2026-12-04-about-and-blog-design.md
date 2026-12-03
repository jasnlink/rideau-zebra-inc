# About page and blog, up to the site's standard (short design)

Owner's ask, 2026-12-04: "redo the about us page and blogs, bring things up to spec". For About, the owner chose new
words over restyling the admin text. Approved as proposed the same day.

## Why

The About page and the blog were the last pages still on the old templates: old marketing copy, vague "Cliquez ici"
links, a button with no icon, cramped blog cards, an article page whose photo comes before its title and whose ending
leads nowhere. They should read and behave like the rest of the redesigned site (docs/design-system.md).

## Approaches

- **Theme-owned About page, restyled blog templates (chosen).** About's words move into the locales (en + fr), in a
  section the page renders; the blog keeps its articles in admin and only its templates and card change.
- Restyle around the admin text. Rejected by the owner: the copy itself is the problem.
- Rewrite the articles too. Not asked; 21 articles of admin content, a separate job.

## Design

**About (`/pages/about-us`).** `templates/page.liquid` already branches on the `about-us` handle; that branch renders
a new section `rz-about-us` instead of the admin body (no admin change, so no template suffix to set). Top to bottom:
1. Title ("Notre histoire" / "Our story"), the current photo kept to a modest height, and one plain line on who the
   store is: blinds and curtains cut to measure, delivered across Canada.
2. What every order comes with: five rows from the confirmed store facts (free shipping across Canada; free pickup and
   showroom in Montréal and Longueuil, by appointment; free local delivery in the store's electric vehicle; 2-year
   warranty; 30-day refunds).
3. In the news: FM 103.3's studios (the store's own article), the Courrier du Sud article, the FADOQ member discount,
   each a named link with an arrow.
4. Next step: "Mesurer une fenêtre" (opens the measuring panel) and "Voir les stores", then the existing "Shop the
   collection" band.
No invented history: a founding story goes under the title only if the owner gives one.

**Blog card (`snippets/component.blog-card.liquid`, used by the blog and the home article strip).** Same square photo
card; the title sits at the bottom over a darker gradient at a size that never crowds or clips, with the date under it.
The fake "Lire" button goes (the whole card is the link).

**Blog list.** Its title as an h1, the cards in the site's grid.

**Article page.** "← Blogue", the title, the date, then the photo at a fixed shape; the body at a reading width with the
site's heading sizes; at the end three other articles, then the existing band. Article words unchanged.

## Not doing

- Editing articles or the admin About text.
- The store's refund policy in admin, which still excludes custom products and contradicts "30-day refunds": reported
  to the owner, to fix before launch.

## Left to the builder

Exact sizes and spacing at 1440 and 375; checks in French and English at both widths.
