// The measuring guides' words match the approved copy (docs/superpowers/specs/2026-12-03-sections-and-full-drawer/).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ROOT = new URL('../../../', import.meta.url).pathname;
const read = (p) => JSON.parse(readFileSync(ROOT + p, 'utf8'));
const COPY = 'docs/superpowers/specs/2026-12-03-sections-and-full-drawer/guide-copy.';
const guideFile = (key, lang) => `docs/redesign/animations/${key.replace(/_/g, '-')}${lang === 'fr' ? '.fr' : ''}.json`;
const LANGS = ['en', 'fr'];

test('every measuring guide has the approved words', () => {
  for (const lang of LANGS) {
    for (const [key, steps] of Object.entries(read(COPY + lang + '.json'))) {
      const g = read(guideFile(key, lang));
      assert.equal(g.steps.length, steps.length, `${key} ${lang}: step count`);
      steps.forEach(([name, line], i) => {
        assert.equal(g.steps[i].label, name, `${key} ${lang} step ${i + 1} name`);
        assert.equal(g.steps[i].text, line, `${key} ${lang} step ${i + 1} line`);
      });
    }
  }
});

test('the words use only fixed amounts', () => {
  const FIXED = ['extra', 'above', 'gap', 'min', 'premium'];
  for (const lang of LANGS) {
    for (const key of Object.keys(read(COPY + lang + '.json'))) {
      for (const s of read(guideFile(key, lang)).steps) {
        for (const m of `${s.label} ${s.text}`.matchAll(/\{(\w+)\}/g)) assert.ok(FIXED.includes(m[1]), `${key} ${lang}: {${m[1]}}`);
        assert.doesNotMatch(s.text, /Here it reads|Ici, |here the /i, `${key} ${lang}: an example reading`);
      }
    }
  }
});
