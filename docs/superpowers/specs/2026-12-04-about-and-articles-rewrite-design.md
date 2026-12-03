# About page and article rewrite — design

Approved by the owner 2026-12-04 ("Rewrite all 17", "go ahead implement"). Follows 61fa0db, which restyled the About
page and blog. Voice: `.claude/brand-voice-guidelines.md` (built from the site's own copy; brand stays anonymous).

## Why

The owner wants the About page and the blog to be a proper, search-ready part of the store, not a restyle: articles
that rank for the keywords their titles already target and that lead readers to the right blinds; an About page with
real depth that still names no one.

## Goals

- Rewrite the 17 articles from 2022–2023 in English and Québec French, each answering its own title's question so they
  stop overlapping, with headings, a search description, links to collections, products, the guides, related articles
  and outside sources.
- Rebuild the About page around the work: how we do it, what we make, what every order comes with, Orbis Canada, the
  press, the showroom, the next step.
- Article pages show reading time and cards for the products an article links to.

## Non-goals and anti-goals

- **Titles do not change.** They carry the owner's Google Keyword Planner keywords. French titles that break the voice
  guide are flagged in each draft's notes for the owner, not changed.
- **Web addresses do not change.** No handle edits, no redirects.
- **No names, faces, founding year or personal backstory** anywhere.
- **No invented facts.** Only the confirmed proof points in the voice guide §5, or outside facts cited and linked.
- The four 2025 articles are not rewritten.
- Nothing is written to the store until the owner has read the drafts and said yes.

## Approaches

1. **Merge the overlapping posts into ~8 guides with redirects.** Strongest for search; loses addresses. Not chosen.
2. **Rewrite all 17 in place, each with its own angle.** Chosen by the owner: keeps every address and ranking signal.

For product cards on articles: a product-list metafield picked per article (needs a store definition and admin upkeep)
or **cards read from the product links the article already contains** (no admin work, always matches the text). The
second is my call.

## The design

**Article drafts** live in `content/articles/<handle>/` as `en.html`, `fr.html` and `meta.json` (titles as they are,
search descriptions, keyword, links used, notes for the owner). Pushed later with `articleUpdate` (English) and
`translationsRegister` (French), after the owner's yes.

Each article: 800–1,200 words; first paragraph answers the title with its keyword; h2/h3 headings; a practical section;
one next step at the end; 3–6 links to collections/products; the measuring or install guide when relevant; 1–3
related articles; 1–3 outside sources only where a claim needs one, each URL checked. FM 103.3 is news: polished, not
expanded for search.

**Article page** (`templates/article.liquid`): reading time beside the date; after the text, "Blinds from this
article" / « Les stores de cet article » with up to 3 product cards for the `/products/` links in the article
(deduplicated, unpublished or missing products skipped); the section is absent when there are none.

**About page** (`sections/rz-about-us.liquid`, `about_page` locale block), top to bottom: title and lede with photo;
« Notre façon de faire » (made to your window, cordless, every measurement shown, delivered cleanly); « Ce qu'on
fabrique » (collections, each linked); « Avec chaque commande » (five promises, kept); Orbis Canada; « On parle de
nous » (kept); « Venez nous voir » (Montréal and Longueuil by appointment, call or text, send a photo of the room);
next step. Business structured data (name, places, phone, no people).

## Left to the builder

Exact copy within the voice guide; which collections and products each article links; icons.

## Open (owner)

- The admin refund policy excludes custom products while the site promises 30-day refunds. Until settled, articles link
  the policy instead of restating the promise.
