import test from 'node:test';
import assert from 'node:assert/strict';
import { expanderDuration } from './expander.js';

test('a short answer opens in the theme\'s usual 220ms', () => {
  assert.equal(expanderDuration(0), 220);
  assert.equal(expanderDuration(80), 220);
});

test('a long answer takes a little longer, never more than 400ms', () => {
  const mid = expanderDuration(400);
  assert.ok(mid > 220 && mid < 400, `got ${mid}`);
  assert.equal(expanderDuration(5000), 400);
});

test('a missing or negative height counts as none', () => {
  assert.equal(expanderDuration(NaN), 220);
  assert.equal(expanderDuration(-50), 220);
});
