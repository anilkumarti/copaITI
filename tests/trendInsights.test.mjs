import assert from 'node:assert/strict';
import { test } from 'node:test';
import { trendInsights } from '../lib/performance.ts';

const pt = (correct, answered, extra = {}) => ({ id: String(Math.random()), at: '2026-12-24', accuracy: answered ? Math.round((100 * correct) / answered) : null, scorePct: answered ? Math.round((100 * correct) / answered) : 0, n: answered, answered, correct, negative: false, ...extra });

test('weights by answers, so a lucky 5-question set does not dominate', () => {
  const t = trendInsights([pt(10, 20), pt(5, 5), pt(10, 20)]);
  assert.equal(t.average, 56); // 25 of 45
  assert.equal(t.short, 1);
  assert.equal(t.best.accuracy, 50); // the 5-question 100% is left out of best and worst while 10+ tests exist
  assert.equal(t.rolling[2], 56);
});

test('compares the last 10 with the 10 before and writes a plain headline', () => {
  const pts = [...Array.from({ length: 10 }, () => pt(10, 20)), ...Array.from({ length: 10 }, () => pt(14, 20))];
  const t = trendInsights(pts);
  assert.deepEqual(t.recent, { now: 70, before: 50, delta: 20, size: 10 });
  assert.match(t.headline, /^Improving: 70% in your last 10 tests, up 20 points/);
  assert.equal(t.scoreDiffers, false);
  assert.equal(trendInsights([pt(10, 20, { negative: true, scorePct: 40 })]).scoreDiffers, true);
  assert.match(trendInsights([pt(3, 5)]).headline, /A few more tests/);
});
