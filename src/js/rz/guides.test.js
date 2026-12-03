import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guideFor, installGuides, fillValues, stepRows } from './guides.js';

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
test('captions fill in the example values in the chosen unit', () => {
  const values = { top: { in: '34 ⅞ in', cm: '88.6 cm' } };
  assert.equal(fillValues('Here it reads {top}.', values, 'cm'), 'Here it reads 88.6 cm.');
  assert.equal(fillValues('Here it reads {top}.', values, 'in'), 'Here it reads 34 ⅞ in.');
  assert.equal(fillValues('Unknown {nope} stays.', values, 'in'), 'Unknown {nope} stays.');
});

import { curtainGuides } from './guides.js';

test('curtainGuides lists the three curtain guides in order', () => {
  assert.deepEqual(curtainGuides(), ['measure-curtain-width', 'measure-curtain-drop', 'measure-curtain-drop-ceiling']);
});

test('guideFor a curtain: the width, and the drop for its track', () => {
  const c = (screen, track) => guideFor({ covers: 'window', mount: 'curtain', track, screen });
  assert.equal(c('width', 'wall'), 'measure-curtain-width');
  assert.equal(c('width', 'ceiling'), 'measure-curtain-width');
  assert.equal(c('height', 'wall'), 'measure-curtain-drop');
  assert.equal(c('height', 'ceiling'), 'measure-curtain-drop-ceiling');
  assert.equal(c('depth', 'wall'), null);
  assert.equal(c('track', 'wall'), null);
  assert.equal(guideFor({ covers: 'patio', mount: 'curtain', track: 'wall', screen: 'width' }), 'measure-curtain-width');
});

const STEPS = [{ label: 'Measure across the trim', text: 'From one outer edge to the other.' },
  { label: 'Add {extra} each side', text: 'So the blind covers the trim.' },
  { label: 'Order the total width', text: 'The trim plus {extra} on each side.' }];
const VALUES = { extra: { in: '2 in', cm: '5 cm' } };
test('step rows: done, now with its line, next', () => {
  assert.deepEqual(stepRows(STEPS, VALUES, 'in', 1), [
    { n: 1, name: 'Measure across the trim', line: null, state: 'done' },
    { n: 2, name: 'Add 2 in each side', line: 'So the blind covers the trim.', state: 'now' },
    { n: 3, name: 'Order the total width', line: null, state: 'next' }]);
});
test('step rows follow the unit', () => {
  assert.equal(stepRows(STEPS, VALUES, 'cm', 2)[2].line, 'The trim plus 5 cm on each side.');
  assert.equal(stepRows(STEPS, VALUES, 'cm', 2)[1].name, 'Add 5 cm each side');
});
test('step rows at the end (reduced motion): the last is now, the rest done', () => {
  assert.deepEqual(stepRows(STEPS, VALUES, 'in', 2).map((r) => r.state), ['done', 'done', 'now']);
});
