import { test } from 'node:test';
import assert from 'node:assert/strict';
import { columnFor, COLUMN_CLASS } from './drawer-layout.js';

test('a screen with a guide gets the wide column', () => {
  assert.equal(columnFor({ guide: 'measure-inside-width' }), 'guide');
  assert.equal(columnFor({ guide: 'x', width: 'form' }), 'guide');
});
test('expert entry asks for the form column; the rest are narrow', () => {
  assert.equal(columnFor({ guide: null, width: 'form' }), 'form');
  assert.equal(columnFor({}), 'narrow');
});
test('the column widths', () => {
  assert.equal(COLUMN_CLASS.form, 'max-w-3xl');
  assert.equal(COLUMN_CLASS.guide, 'max-w-6xl');
  assert.equal(COLUMN_CLASS.narrow, 'max-w-2xl');
});
