import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { drawerWords } from './drawer-words.js';

const M = (f) => JSON.parse(readFileSync(new URL(`../../../locales/${f}.json`, import.meta.url), 'utf8')).measure;

test('a curtain\'s drawer says curtain where a blind\'s says blind', () => {
  const W = drawerWords(M('en.default'), 'curtain');
  for (const k of ['add_failed', 'forget_confirm', 'forget_yes']) assert.match(W.name[k], /curtain/, 'name.' + k);
  for (const k of ['updating', 'updated_same', 'updated_new', 'refused_narrow', 'refused_wide', 'update_failed']) assert.match(W.done[k], /curtain/, 'done.' + k);
  assert.equal(W.name.title, M('en.default').name.title);
  assert.match(drawerWords(M('fr'), 'curtain').done.updated_new, /rideau/);
});
test('a blind\'s drawer keeps its words', () => {
  const S = M('en.default');
  assert.equal(drawerWords(S, 'blind'), S);
  assert.match(drawerWords(S, 'blind').done.updating, /blind/);
});
