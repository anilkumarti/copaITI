import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hubRows, hubSummary } from '../lib/subjectsHub.ts';

const t = (subject, track, o, extra) => ({ topic_id: `${subject}-${o}`, subject_id: subject, subject_slug: subject, subject_en: subject, subject_hi: null, track, subject_order: o, available: 20, attempted: 0, correct: 0, seen: 0, ...extra });

test('one row per subject, trade first, most marks to win first; optional subjects left out', () => {
  const topics = [
    t('hw', 'trade', 1, { attempted: 30, correct: 15, seen: 18 }), t('hw', 'trade', 1, { attempted: 0 }),
    t('net', 'trade', 2, { attempted: 40, correct: 36, seen: 20 }),
    t('gk', 'non_trade', 3, { attempted: 10, correct: 9, seen: 10 }),
    t('ai', 'trade', 9, { attempted: 5, correct: 5, seen: 5 }),
  ];
  const exp = { hw: { got: 4, max: 8 }, net: { got: 11, max: 13 }, gk: { got: 5, max: 6 } };
  const rows = hubRows(topics, (s) => exp[s] ?? null, (s) => s === 'ai');
  assert.deepEqual(rows.map((r) => r.slug), ['hw', 'net', 'gk']);
  const hw = rows[0];
  assert.equal(hw.accuracy, 50);
  assert.equal(hw.seen, 18);
  assert.equal(hw.available, 40);
  assert.equal(hw.untouched, 1);
  assert.equal(hw.weak, 1, '50% over 30 answers is weak');
  assert.equal(hw.status, 'weak');
  assert.equal(rows[2].status, 'new', 'too few answers');
  const sum = hubSummary(rows);
  assert.equal(sum.available, 80);
  assert.equal(sum.seen, 48);
  assert.equal(sum.gain.slug, 'hw');
  assert.equal(sum.weakest.slug, 'hw');
});
