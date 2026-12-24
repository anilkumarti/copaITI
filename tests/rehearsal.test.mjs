import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compare, rehearsalState, slot, weekOf } from '../lib/rehearsal.ts';

const ist = (s) => Date.parse(`${s}+05:30`);

test('the window is Sunday 10:00 to 10:30 India time', () => {
  assert.equal(slot(ist('2026-12-27T09:59:00')).open, false);
  assert.equal(slot(ist('2026-12-27T10:00:00')).open, true);
  assert.equal(slot(ist('2026-12-27T10:29:59')).open, true);
  assert.equal(slot(ist('2026-12-27T10:30:00')).open, false);
  assert.equal(slot(ist('2026-12-26T10:10:00')).open, false, 'Saturday');
  // Thursday: next Sunday 10:00
  assert.equal(slot(ist('2026-12-24T18:00:00')).opensAt, ist('2026-12-27T10:00:00'));
  // Sunday after the window: the Sunday after
  assert.equal(slot(ist('2026-12-27T11:00:00')).opensAt, ist('2027-01-03T10:00:00'));
  // Sunday early morning, and late Saturday night in UTC terms
  assert.equal(slot(ist('2026-12-27T08:00:00')).opensAt, ist('2026-12-27T10:00:00'));
  assert.equal(weekOf(ist('2026-12-28T00:30:00')), '2026-12-27', 'Monday belongs to the Sunday before');
  assert.equal(weekOf(ist('2026-12-27T00:10:00')), '2026-12-27');
});

const reh = (id, week, extra = {}) => ({ id, status: 'submitted', week, started: '', at: '', deadline: null, score: 60, max: 100, sec: 6000, blank: 5, answered: 95,
  trade: 45, trade_total: 75, general: 15, general_total: 25, trade_ms: 75 * 60000, general_ms: 25 * 40000, subjects: [], ...extra });

test('what the card shows: wait, open, continue, done', () => {
  assert.equal(rehearsalState([], ist('2026-12-24T12:00:00')).kind, 'wait');
  assert.equal(rehearsalState([], ist('2026-12-27T10:05:00')).kind, 'open');
  assert.equal(rehearsalState([reh('a', '2026-12-27', { status: 'in_progress', deadline: '2099-01-01T00:00:00Z' })], ist('2026-12-27T10:05:00')).kind, 'continue');
  const done = rehearsalState([reh('a', '2026-12-27')], ist('2026-12-27T10:20:00'));
  assert.equal(done.kind, 'done');
  assert.equal(done.opensAt, ist('2027-01-03T10:00:00'), 'next one is next week, even while the window is still open');
  const later = rehearsalState([reh('a', '2026-12-27')], ist('2026-12-30T12:00:00'));
  assert.equal(later.kind, 'done');
  assert.equal(later.opensAt, ist('2027-01-03T10:00:00'));
  assert.equal(rehearsalState([reh('a', '2026-12-20')], ist('2026-12-27T10:05:00')).kind, 'open', 'last week does not block this week');
});

test('compare: this week against the week before, with subjects that moved', () => {
  const s = (slug, correct, total) => ({ slug, name: slug, track: 'trade', correct, total });
  const list = [
    reh('b', '2026-12-27', { score: 68, blank: 1, subjects: [s('hw', 7, 8), s('net', 6, 13)] }),
    reh('a', '2026-12-20', { score: 60, subjects: [s('hw', 4, 8), s('net', 7, 13)] }),
  ];
  const c = compare(list);
  assert.equal(c.now.id, 'b');
  assert.equal(c.rows[0].delta, 8);
  assert.equal(c.rows.find((r) => r.label === 'Left blank').delta, -4);
  assert.equal(c.rows.find((r) => r.label === 'Time per trade question').now, '60 s');
  assert.deepEqual(c.moved.map((m) => [m.name, m.delta]), [['hw', 38]], 'net moved under 10 points');
  assert.equal(compare(list, 'a').before, null);
  assert.equal(compare([reh('x', '2026-12-27', { status: 'in_progress' })]), null);
});
