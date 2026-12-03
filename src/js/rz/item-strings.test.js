import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (f) => JSON.parse(readFileSync(new URL('../../../locales/' + f, import.meta.url), 'utf8'));
const en = read('en.default.json'), fr = read('fr.json');
const holes = (s) => (String(s).match(/\{[a-z_]+\}/g) || []).sort().join();

test('the item words exist in both languages with the same keys and placeholders', () => {
  assert.ok(en.item && fr.item);
  assert.deepEqual(Object.keys(en.item), Object.keys(fr.item));
  for (const k of Object.keys(en.item)) assert.equal(holes(fr.item[k]), holes(en.item[k]), k);
});

test('the French item words follow the store’s typography', () => {
  const all = [...Object.values(fr.item), fr.components.faq.item.delivery.question, fr.components.faq.item.delivery.answer];
  for (const s of all) {
    assert.doesNotMatch(s, /!/, s);
    assert.doesNotMatch(s, / :/, s);
    assert.doesNotMatch(s, /\d (\$|%|jours|kg|cm)/, s);
  }
  assert.equal(fr.item.add, 'Ajouter au panier');
  assert.ok(fr.item.promise.includes('30 jours'));
});

test('the add button has a short word for a combination that isn’t sold (one line at 375 px)', () => {
  for (const L of [en, fr]) {
    assert.ok(L.item.unavailable_btn, 'item.unavailable_btn');
    assert.ok(L.item.unavailable_btn.length <= L.item.add.length, L.item.unavailable_btn);
  }
  assert.match(readFileSync(new URL('../../../snippets/rz-item-strings.liquid', import.meta.url), 'utf8'), /"unavailable_btn":\{\{ 'item\.unavailable_btn' \| t \| json \}\}/);
});
