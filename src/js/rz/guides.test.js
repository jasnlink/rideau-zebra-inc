import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guideFor, installGuides } from './guides.js';

const g = (covers, mount, screen, sill = true) => guideFor({ covers, mount, sill, screen });

test('window, inside', () => {
  assert.equal(g('window', 'inside', 'depth'), 'measure-inside-depth');
  assert.equal(g('window', 'inside', 'width'), 'measure-inside-width');
  assert.equal(g('window', 'inside', 'height'), 'measure-inside-height');
  assert.equal(g('window', 'inside', 'height', false), 'measure-inside-height-no-sill');
});
test('window, outside', () => {
  assert.equal(g('window', 'outside', 'depth'), null);
  assert.equal(g('window', 'outside', 'width'), 'measure-outside-width');
  assert.equal(g('window', 'outside', 'height'), 'measure-outside-height');
  assert.equal(g('window', 'outside', 'height', false), 'measure-outside-height-no-sill');
});
test('patio door, inside', () => {
  assert.equal(g('patio', 'inside', 'depth'), 'measure-patio-inside-depth');
  assert.equal(g('patio', 'inside', 'width'), 'measure-patio-inside-width');
  assert.equal(g('patio', 'inside', 'height', null), 'measure-patio-inside-height');
  assert.equal(g('patio', 'inside', 'height', false), 'measure-patio-inside-height');
});
test('patio door, outside', () => {
  assert.equal(g('patio', 'outside', 'depth'), null);
  assert.equal(g('patio', 'outside', 'width'), 'measure-patio-outside-width');
  assert.equal(g('patio', 'outside', 'height', null), 'measure-patio-outside-height');
  assert.equal(g('patio', 'outside', 'height', false), 'measure-patio-outside-height');
});
test('install guides per mount', () => {
  assert.deepEqual(installGuides('inside'), ['install-brackets', 'install-clip-in']);
  assert.deepEqual(installGuides('outside'), ['install-outside', 'install-clip-in-outside']);
});
