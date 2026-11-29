# Email notification changes (pasted by the owner in Shopify admin)

Shopify's Admin API can't edit notification templates, so these are pasted by hand: Settings → Notifications →
Customer notifications → (the email) → Edit code. Each email has a template per language; do the English and the
French one.

Based on the English **Order confirmation** template as it was on 2026-11-28 (customized: it listed every line
property under each item).

---

## 1. Order confirmation: the full template (needed before the redesign ships)

**Paste:** [order-confirmation.en.liquid](order-confirmation.en.liquid) replaces the whole English Order
confirmation code, and [order-confirmation.fr.liquid](order-confirmation.fr.liquid) the French one.

The French version has the same changes, plus fixes of its own: "Tip" was untranslated (now "Pourboire"); the refund
line used a verb, "Rembourser" (now "Remboursement"); "e-mail" becomes "courriel", as on the site; a space before
each property's colon ("Nom de la pièce : Salon"). It already had the "Afficher votre commande" button; the empty
spacer above it is gone, as in English.

Checked by rendering it with a sample order (a blind with its measurements, its installation, an Orbis donation).
What changed from the version in use on 2026-11-28, and why:

- **Private properties stay out.** The old loop printed every property, so customers would have seen
  "_window: w_8f3a2c" under each blind and "_orbis_tax_receipt_consent: true" on the donation. Now anything starting
  with `_` is skipped, as at checkout, and so is `donation_type`. Everything the shopper entered still shows (Room
  name, Window, Mount Type, Depth, Width measured, Width, Height…), styled like the variant line.
- **Blinds don't show their width step.** The variant title ("35") is an internal price step, confusing next to the
  real sizes; it's hidden on lines that carry measurements (or a window link). Other products still show theirs.
- **The installation says which blind it's for:** "For Living room, left", from the blind with the same window link.
- **The Orbis donation reads "1% of your order"**, not "Orbis donation × 840" (its quantity is the amount in cents).
- **"View your order" is back** as the main button, with "or Visit our store" under it. The old template left an
  empty spacer where Shopify puts it. Drop it if that was deliberate.
- **Made to measure:** orders with a blind add "We’ll call or email you to confirm the details, then make your blinds to your
  measurements. Most orders arrive within 3 weeks." under the greeting.
- **Copy:** "Thank you for your order" (no exclamation mark); "Hi Marie," only when there's a first name; pickup reads
  "Hi Marie, we'll email you when your order is ready for pickup."; free shipping or pickup reads "Free" instead of
  "$0.00"; the footer adds the phone number.
- **Fixes:** the message was a paragraph inside a paragraph (broken HTML); a quantity check that could never be true
  (`line.quantity < line.quantity`) and a count assigned twice are gone; the contact lines only show when set.

**Check:** the test order (Plan 3 Task 8): each blind's measurements, no `_window`, the installation's "For …", the
donation's type.

---

## 2. Shipping confirmation: the full template (paste when you choose; the install link was deferred)

**Paste:** [shipping-confirmation.en.liquid](shipping-confirmation.en.liquid) replaces the whole English Shipping
confirmation code, and [shipping-confirmation.fr.liquid](shipping-confirmation.fr.liquid) the French one.

The French version has the same changes, plus fixes of its own: the partial-shipment count said "1 of 2" (now
"1 sur 2"); the tracking line read "Canada Post numéro de suivi:" (now "Numéro de suivi Canada Post :"); "e-mail"
becomes "courriel"; the body said "en transit" under a title that says "en route" (now both "en route"); a double
space is gone.

This email never printed properties, so nothing private leaked; its problems were for blinds. Checked by rendering a
shipment with two blinds, an installation and another product, with and without a tracking number. Changes:

- **Each blind says which window it's for:** "Living room, left · 35 in × 60 in · inside" in place of the internal
  width step ("35"). With several blinds in one box, that's how the customer matches each to its window, and it
  gives the mount the install guide asks about. Other products keep their variant.
- **The installation says which blind it's for** ("For Living room, left"); a donation line, if one is ever
  shipped, reads its type, not "× 840".
- **"How to install your blinds →"** (the deferred item): a short section after the items, only when the shipment
  holds a blind: "Putting up your blinds. Two short jobs: put up the brackets, then clip the blind in. Each blind's
  mount, inside or outside, is listed under it above." It's a link, not a button, so "View your order" stays the
  one main action.
- **"Track your shipment to see the delivery status" only when there's a tracking number.** Local delivery has none,
  and the sentence pointed at nothing.
- **Small fixes:** the empty spacer above "View your order" is gone; the contact lines show only when set; the
  footer adds the phone number. A size keeps its decimal comma ("88,6 cm") when the reason after it is dropped.

If you'd rather not add the install section yet, delete the block between the comment "Rideau Zebra: the
installation guide" and its `{%- endif -%}`; the rest stands on its own.

## 3. Curtains (2026-11-29, with the curtain order flow)

Both confirmation drafts above now tell a curtain from a blind: a curtain's line has "Mount Type: Curtain" ("Type de
montage : Rideau"), its track ("Track: On the wall") and its drop. The order confirmation says "make your curtains"
(or "your blinds and curtains") to your measurements; the shipping confirmation's "Putting up your blinds" section
shows only when the shipment holds a blind. The curtain's lines print as they come, like a blind's. Checked by
rendering a curtain-only order, a curtain with a blind, and a blind-only one, in both languages. Nothing to paste
until the curtain can be ordered online; when you paste these drafts, the curtain wording comes with them.
