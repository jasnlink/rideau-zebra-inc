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
