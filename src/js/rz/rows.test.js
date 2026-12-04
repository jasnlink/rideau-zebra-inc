import test from 'node:test';
import assert from 'node:assert/strict';
import { rowState, pageStep } from './rows.js';

test('a row that fits has no controls', () => {
  assert.equal(rowState({ scrollLeft: 0, clientWidth: 1200, scrollWidth: 1200 }).fits, true);
  assert.equal(rowState({ scrollLeft: 0, clientWidth: 1200, scrollWidth: 1201 }).fits, true); // rounding
  assert.equal(rowState({ scrollLeft: 0, clientWidth: 1200, scrollWidth: 2400 }).fits, false);
});

test('the ends grey out the arrow that cannot move', () => {
  const start = rowState({ scrollLeft: 0, clientWidth: 1000, scrollWidth: 3000 });
  assert.deepEqual([start.atStart, start.atEnd], [true, false]);
  const end = rowState({ scrollLeft: 2000, clientWidth: 1000, scrollWidth: 3000 });
  assert.deepEqual([end.atStart, end.atEnd], [false, true]);
  const nearEnd = rowState({ scrollLeft: 1999.4, clientWidth: 1000, scrollWidth: 3000 }); // subpixel scroll
  assert.equal(nearEnd.atEnd, true);
});

test('the progress bar shows the part in view, as fractions of the whole row', () => {
  const s = rowState({ scrollLeft: 500, clientWidth: 1000, scrollWidth: 4000 });
  assert.equal(s.fill, 0.25);
  assert.equal(s.offset, 0.125);
  assert.equal(rowState({ scrollLeft: 3000, clientWidth: 1000, scrollWidth: 4000 }).offset, 0.75);
});

test('an arrow moves by the whole slides in view, at least one', () => {
  assert.equal(pageStep({ clientWidth: 1280, slideWidth: 376, gap: 16 }), 3 * 392);
  assert.equal(pageStep({ clientWidth: 300, slideWidth: 376, gap: 16 }), 392);
  assert.equal(pageStep({ clientWidth: 0, slideWidth: 0, gap: 16 }), 0);
});
