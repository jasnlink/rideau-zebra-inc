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
- **Made to measure:** orders with a blind add "Your blinds are made to your measurements, which takes 1 to 2
  weeks." under the greeting.
- **Copy:** "Thank you for your order" (no exclamation mark); "Hi Marie," only when there's a first name; pickup reads
  "Hi Marie, we'll email you when your order is ready for pickup."; free shipping or pickup reads "Free" instead of
  "$0.00"; the footer adds the phone number.
- **Fixes:** the message was a paragraph inside a paragraph (broken HTML); a quantity check that could never be true
  (`line.quantity < line.quantity`) and a count assigned twice are gone; the contact lines only show when set.

**Check:** the test order (Plan 3 Task 8): each blind's measurements, no `_window`, the installation's "For …", the
donation's type.

---

## 2. "How to install your blinds →" in the shipping email (deferred, owner's call 2026-11-28)

**Why:** the box arrives right after the shipping email; a link there puts the guide in front of the shopper when
they need it. Optional: the guide is also reached from the site's footer, FAQ, product pages and blog.

**Where:** Shipping confirmation (English and French), right after the section that lists the items in the shipment
(the `</table>` that closes the "Items in this shipment" section). It only shows when the order has a blind
(a line with a window link or a mount), so other orders are unchanged. It's a link, not a button, so the email
keeps one main action.

English:

```liquid
          {%- comment -%} Rideau Zebra: the installation guide, for orders with a blind. {%- endcomment -%}
          {%- assign rz_has_blind = false -%}
          {%- for rz_line in line_items -%}
            {%- for rz_property in rz_line.properties -%}
              {%- if rz_property.first == '_window' or rz_property.first == 'Mount Type' or rz_property.first == 'Type de montage' -%}
                {%- assign rz_has_blind = true -%}
              {%- endif -%}
            {%- endfor -%}
          {%- endfor -%}
          {%- if rz_has_blind -%}
          <table class="row section">
            <tr>
              <td class="section__cell">
                <center>
                  <table class="container">
                    <tr>
                      <td>
                        <h3>Putting up your blinds</h3>
                        <p>Two short jobs: put up the brackets, then clip the blind in. Your mount is listed under each blind in your order confirmation.</p>
                        <p><a href="{{ shop.url }}/pages/how-to-install">How to install your blinds →</a></p>
                      </td>
                    </tr>
                  </table>
                </center>
              </td>
            </tr>
          </table>
          {%- endif -%}
```

French (same block; only the words and the link change):

```liquid
                        <h3>Installer vos stores</h3>
                        <p>Deux courtes tâches : poser les supports, puis clipser le store. Votre type de montage figure sous chaque store dans votre confirmation de commande.</p>
                        <p><a href="{{ shop.url }}/fr/pages/how-to-install">Comment installer vos stores →</a></p>
```

**Before pasting:** look at the Shipping confirmation's own code first (this was written against the Order
confirmation's markup and class names, which Shopify's default emails share). If its item loop is different, put
the block after whatever closes the items section.
