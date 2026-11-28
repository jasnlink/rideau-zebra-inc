import { test } from 'node:test';
import assert from 'node:assert/strict';
import { screensFor, resumeAt, nextAfter } from './flow.js';

test('inside has a depth screen, outside does not', () => {
  assert.deepEqual(screensFor({ mount: 'inside' }), ['ready', 'mount', 'depth', 'width', 'height', 'name']);
  assert.deepEqual(screensFor({ mount: 'outside' }), ['ready', 'mount', 'width', 'height', 'name']);
  assert.deepEqual(screensFor({}), ['ready', 'mount', 'depth', 'width', 'height', 'name']);
});
test('resume at the first missing answer', () => {
  assert.equal(resumeAt({}), 'ready');
  assert.equal(resumeAt({ covers: 'window' }), 'mount');
  assert.equal(resumeAt({ covers: 'window', mount: 'inside' }), 'depth');
  assert.equal(resumeAt({ covers: 'window', mount: 'outside' }), 'width');
  assert.equal(resumeAt({ covers: 'window', mount: 'inside', depth: 3.25, width: 35 }), 'height');
  assert.equal(resumeAt({ covers: 'patio', mount: 'inside', depth: 5.25, handle: null, width: 70 }), 'depth');
  assert.equal(resumeAt({ covers: 'window', mount: 'inside', depth: 3.25, width: 35, height: 60 }), 'name');
  assert.equal(resumeAt({ covers: 'window', mount: 'inside', depth: 3.25, width: 35, height: 60, room: 'Office' }), null);
});
test('the next screen', () => {
  assert.equal(nextAfter({ mount: 'outside' }, 'mount'), 'width');
  assert.equal(nextAfter({ mount: 'inside' }, 'mount'), 'depth');
  assert.equal(nextAfter({ mount: 'inside' }, 'name'), null);
});
