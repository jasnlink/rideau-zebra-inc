# Email notification changes (pasted by the owner in Shopify admin)

Shopify's Admin API can't edit notification templates, so these are pasted by hand: Settings → Notifications →
Customer notifications → (the email) → Edit code. Each email has a template per language; do the English and the
French one.

Based on the English **Order confirmation** template as it is on 2026-11-28 (customized: it lists every line
property under each item).

---

## 1. Hide the private properties (needed before the redesign ships)

**Why:** the new blinds carry a hidden `_window` property (the link between a cart line and the shopper's saved
window), and the Orbis line carries `_orbis_tax_receipt_consent` and `donation_type`. The current template prints
every property, so the email would show "_window: w_8f3a2c" under each blind. The spec says only data that means
nothing to the shopper is hidden, and checkout already hides properties that start with `_`; the emails should
match. Everything the shopper entered (Room name, Window, Mount Type, Width…) still shows.

**Where:** Order confirmation (English and French), and any other template you customized the same way (check the
Shipping confirmation and Order edited emails for a `line.properties` loop).

Find:

```liquid
            {% for property in line.properties %}
                <div>{{ property.first }}: {{ property.last }}</div>
            {% endfor %}
```

Replace with:

```liquid
            {% for property in line.properties %}
              {%- comment -%} Private properties (the window link, Orbis consent) and the donation's internal type stay out of the email, as at checkout. {%- endcomment -%}
              {%- assign rz_first_char = property.first | slice: 0 -%}
              {%- if property.last != blank and rz_first_char != '_' and property.first != 'donation_type' -%}
                <div>{{ property.first }}: {{ property.last }}</div>
              {%- endif -%}
            {% endfor %}
```

**Check:** the test order (Plan 3 Task 8) shows each blind's measurements, no `_window`, and the Orbis line without
its internal fields.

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
