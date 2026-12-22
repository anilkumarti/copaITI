import assert from 'node:assert/strict';
import { test } from 'node:test';
import { byTopic, cellOf, decidedText, outcome, record } from '../lib/challenges.ts';

const q = (mine, theirs, extra = {}) => ({ mine, theirs, correct: 'B', marks: 1, topic: 'T', subject: 'S', ...extra });

test('each question is sorted into one of the five comparison groups', () => {
  assert.equal(cellOf(q('B', 'B')), 'both');
  assert.equal(cellOf(q('B', 'A')), 'me');
  assert.equal(cellOf(q('B', null)), 'me');
  assert.equal(cellOf(q('C', 'B')), 'them');
  assert.equal(cellOf(q(null, 'B')), 'them');
  assert.equal(cellOf(q('A', 'C')), 'neither');
  assert.equal(cellOf(q(null, 'A')), 'skipped');
  assert.equal(cellOf(q(null, null)), 'skipped');
  assert.equal(cellOf(q('B', 'B', { marks: 0 })), 'skipped', 'a cancelled question counts for nobody');
});

test('topics add up correct answers and accuracy for both students', () => {
  const rows = byTopic([q('B', 'A', { topic: 'Linux' }), q('A', 'B', { topic: 'Linux' }), q(null, 'B', { topic: 'Linux' }), q('B', 'B', { topic: 'DNS' })]);
  assert.equal(rows[0].topic, 'Linux');
  assert.deepEqual([rows[0].n, rows[0].mine, rows[0].theirs, rows[0].myAcc, rows[0].theirAcc], [3, 1, 2, 50, 67]);
});

test('the record counts wins, losses and draws, and win rate only over finished challenges', () => {
  const base = { role: 'sent', created_at: '2026-01-01', opponent: { id: 'o', name: 'Ravi', username: 'ravi' } };
  const rows = [
    { ...base, id: '1', status: 'completed', decided_by: 'score', won: true },
    { ...base, id: '2', status: 'completed', decided_by: 'walkover', won: false },
    { ...base, id: '3', status: 'completed', decided_by: 'draw', won: null },
    { ...base, id: '4', status: 'pending', role: 'received', decided_by: null, won: null },
    { ...base, id: '5', status: 'cancelled', decided_by: null, won: null },
  ];
  const r = record(rows);
  assert.deepEqual([r.total, r.won, r.lost, r.draw, r.waiting, r.winPct], [4, 1, 1, 1, 1, 33]);
  assert.deepEqual([r.opponents[0].won, r.opponents[0].lost, r.opponents[0].draw], [1, 1, 1]);
  assert.equal(outcome(rows[2]), 'Draw');
  assert.equal(outcome(rows[3]), null);
  assert.match(decidedText({ decided_by: 'time', won: true }, { time: 600 }, { time: 725 }), /10 min 0 s against 12 min 5 s/);
});
