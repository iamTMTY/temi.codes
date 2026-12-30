import assert from 'node:assert/strict';
import { test } from 'node:test';
import { items } from '../data/items.ts';
import {
  DESK,
  LAST,
  PHI,
  STEPS,
  STOPS,
  TALL,
  TALL_W,
  type Drawing,
} from './golden.ts';

const closest = ({ pts }: Drawing) => {
  const stops = pts.filter((_, i) => i % STEPS === 0);
  return Math.min(
    ...stops.flatMap((a, i) =>
      stops.slice(i + 1).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])),
    ),
  );
};

test('every item has a stop', () => {
  assert.equal(items.length, STOPS);
  assert.equal(DESK.pts.length, LAST + 1);
  assert.equal(TALL.pts.length, LAST + 1);
});

test('stops are at least 44px apart at the smallest sizes', () => {
  assert.ok(closest(TALL) * (272 / TALL_W) >= 44, `tall: ${closest(TALL)}`);
  assert.ok(closest(DESK) * (900 / 1440) >= 44, `desk: ${closest(DESK)}`);
});

test('the line stays inside its rectangle', () => {
  for (const [x, y] of TALL.pts) {
    assert.ok(Math.abs(x) <= TALL_W / 2 + 0.01);
    assert.ok(Math.abs(y) <= (TALL_W * PHI) / 2 + 0.01);
  }
});
