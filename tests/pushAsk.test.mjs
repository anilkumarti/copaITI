import assert from 'node:assert/strict';
import { test } from 'node:test';
import { afterNotNow, ASK_GAP_MS, parseAsk, quietPage, shouldAsk } from '../lib/pushAsk.ts';

test('asks at once, then a week after each Not now, and stops after 3', () => {
  let r = parseAsk(null);
  assert.ok(shouldAsk(r, 1000));
  r = afterNotNow(r, 1000);
  assert.ok(!shouldAsk(r, 1000 + ASK_GAP_MS - 1));
  assert.ok(shouldAsk(r, 1000 + ASK_GAP_MS));
  r = afterNotNow(afterNotNow(r, 0), 0);
  assert.equal(r.n, 3);
  assert.ok(!shouldAsk(r, Number.MAX_SAFE_INTEGER));
  assert.deepEqual(parseAsk('not json'), { n: 0, next: 0 });
});

test('stays quiet during tests and on sign-in pages', () => {
  assert.ok(quietPage('/rehearsal/abc') && quietPage('/login') && quietPage('/admin'));
  assert.ok(!quietPage('/dashboard') && !quietPage('/challenges') && !quietPage('/revise'));
});
