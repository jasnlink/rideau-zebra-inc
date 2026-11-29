import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ORDER_LABELS } from './order-keys.js';

const locale = (f) => JSON.parse(readFileSync(new URL(`../../../locales/${f}.json`, import.meta.url), 'utf8')).products.product.cordless_zebra_blinds.order;

test('the order keys and words in both languages match the locale files', () => {
  for (const [lang, file] of [['en', 'en.default'], ['fr', 'fr']]) {
    const L = locale(file);
    assert.deepEqual(ORDER_LABELS[lang].keys, L.keys, lang + ' keys');
    assert.deepEqual(ORDER_LABELS[lang].words, L.words, lang + ' words');
  }
});

test('the order labels snippet carries every key, word and reason the locale has', () => {
  const snippet = readFileSync(new URL('../../../snippets/rz-order-labels.liquid', import.meta.url), 'utf8');
  const L = locale('en.default');
  for (const group of ['keys', 'words', 'reasons']) {
    for (const k of Object.keys(L[group])) {
      assert.ok(snippet.includes(`"${k}":{{ 'products.product.cordless_zebra_blinds.order.${group}.${k}' | t | json }}`), `${group}.${k} missing from rz-order-labels.liquid`);
    }
  }
});
