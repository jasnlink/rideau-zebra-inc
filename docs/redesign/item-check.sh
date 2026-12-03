#!/bin/sh
# The item template (templates/product.item.liquid), checked on the camping chair through ?view=item, both languages.
# Needs the theme dev server (npm run dev). Exits 1 on the first failure.
BASE="${BASE:-http://127.0.0.1:9292}"
H="${HANDLE:-camping-chair-with-4-inclination-modes}"
fr=$(curl -s "$BASE/fr/products/$H?view=item")
en=$(curl -s "$BASE/products/$H?view=item")
fail() { echo "FAIL: $1"; exit 1; }
has() { printf '%s' "$1" | grep -q -- "$2"; }
# The page's own content: the footer and the cart drawer link to the measuring tools on every page, by design.
main_of() { printf '%s' "$1" | awk '/id="main-content"/,/<\/main>/'; }
for page in "$fr" "$en"; do
  has "$page" 'data-item-qty' || fail 'no quantity stepper'
  has "$page" 'data-item-option' && fail 'option pills on a single-variant product'
  for bad in aggregateRating data-measure-open how-to-order questions-scheduler professional-window-blind-installation-service 'Liquid error'; do
    has "$(main_of "$page")" "$bad" && fail "found $bad"
  done
  has "$page" 'id="reviews"' || fail 'no store reviews section'
  has "$page" 'data-buy-bar="bottom"' || fail 'no phone buy bar'
done
has "$fr" 'Quel est le délai de livraison' || fail 'no item delivery answer (FR)'
has "$fr" "Retours sous 30$(printf '\302\240')jours" || fail 'no promise line with its no-break space (FR)'
echo PASS
