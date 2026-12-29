import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bySubjectLines, scoreTrend, streak, topicGaps } from '../lib/challengeInsights.ts';

const row = (id, day, me, them, extra = {}) => ({
  id, title: `T${id}`, status: 'completed', created_at: `2026-12-${day}T10:00:00Z`, completed_at: `2026-12-${day}T12:00:00Z`,
  decided_by: me === them ? 'draw' : 'score', won: me > them, me: { state: 'finished', score: me, max: 20 }, them: { state: 'finished', score: them }, ...extra,
});

test('the score chart uses finished challenges with both scores, oldest first, as a % of the marks', () => {
  const pts = scoreTrend([
    row('b', '12', 10, 15),
    row('a', '10', 18, 9),
    row('open', '13', 5, 5, { status: 'in_progress' }),
    row('hidden', '14', 12, null, { them: { state: 'finished', score: null } }),
  ]);
  assert.deepEqual(pts.map((p) => [p.id, p.me, p.them, p.out]), [['a', 90, 45, 'Won'], ['b', 50, 75, 'Lost']]);
  assert.equal(scoreTrend(Array.from({ length: 20 }, (_, i) => row(String(i), String(10 + i).padStart(2, '0'), 10, 5))).length, 15);
});

test('subject accuracy sums every topic of the subject for both sides', () => {
  const lines = [
    { subject_id: 's1', subject: 'Networking', track: 'trade', topic_id: 't1', topic: 'OSI', n: 10, mine: 8, theirs: 5 },
    { subject_id: 's1', subject: 'Networking', track: 'trade', topic_id: 't2', topic: 'IP', n: 10, mine: 4, theirs: 7 },
    { subject_id: 's2', subject: 'Excel', track: 'trade', topic_id: 't3', topic: 'Charts', n: 4, mine: 1, theirs: 3 },
  ];
  assert.deepEqual(bySubjectLines(lines).map((s) => [s.name, s.n, s.me, s.them]), [['Networking', 20, 60, 60], ['Excel', 4, 25, 75]]);
  const g = topicGaps(lines);
  assert.deepEqual(g.ahead.map((t) => [t.name, t.gap]), [['OSI', 30]]);
  assert.deepEqual(g.behind.map((t) => [t.name, t.gap]), [['Charts', -50], ['IP', -30]]);
  assert.equal(topicGaps(lines, 5).behind.length, 1, 'topics with too few questions are left out');
});

test('the run counts the latest wins or losses and stops at a draw or a change', () => {
  const p = (out) => ({ out });
  assert.equal(streak([p('Lost'), p('Won'), p('Won'), p('Won')]), 3);
  assert.equal(streak([p('Won'), p('Lost'), p('Lost')]), -2);
  assert.equal(streak([p('Won'), p('Draw')]), 0);
  assert.equal(streak([]), 0);
});
