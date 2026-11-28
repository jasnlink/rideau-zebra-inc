import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseLength, toInches, fromInches, formatLength } from './units.js';

test('parses what people type', () => {
  for (const [t, v] of [['35', 35], ['35.125', 35.125], ['35,5', 35.5], ['35 1/8', 35.125], ['35⅛', 35.125], ['35 ⅛', 35.125], ['7/8', 0.875], [' 88.6 ', 88.6]])
    assert.equal(parseLength(t), v, t);
});
test('rejects what is not a size', () => {
  for (const t of ['', 'abc', '0', '-3', '35/0', '1/2/3']) assert.equal(parseLength(t), null, t);
});
test('formats inches to the eighth and cm to one decimal', () => {
  assert.equal(formatLength(35, 'in'), '35 in');
  assert.equal(formatLength(35.125, 'in'), '35 ⅛ in');
  assert.equal(formatLength(34.9, 'in'), '34 ⅞ in');
  assert.equal(formatLength(88.6, 'cm'), '88.6 cm');
  assert.equal(formatLength(52, 'cm'), '52 cm');
});
test('converts', () => {
  assert.equal(toInches(254, 'cm'), 100);
  assert.equal(fromInches(10, 'cm'), 25.4);
});

test('sizes typed with their unit or an inch mark still read', () => {
  assert.equal(parseLength('35"'), 35);
  assert.equal(parseLength('35 ″'), 35);
  assert.equal(parseLength('35 in'), 35);
  assert.equal(parseLength('35 1/8 in'), 35.125);
  assert.equal(parseLength('88,6 cm'), 88.6);
  assert.equal(parseLength('35 po'), 35);
  assert.equal(parseLength('in'), null);
});
