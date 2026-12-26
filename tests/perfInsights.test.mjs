import { test } from 'node:test';
import assert from 'node:assert/strict';

const { lossReasons, retention, freeMarks, targetPlan } = await import('../lib/performance.ts');

const DAY = 86_400_000;
const T0 = Date.parse('2026-11-01T06:00:00Z');
const topic = (i) => ({ id: `t${i}`, slug: `t${i}`, name_en: `Topic ${i}`, name_hi: null });
const testAt = (d) => ({ id: `x${d}`, at: new Date(T0 + d * DAY).toISOString(), track: 'trade', mode: 'practice', purpose: null, daily_day: null, batch: null, negative: false, sec: null, paper: null, topic: null, subject: null, all_q: 10 });
// [test, question, topic, difficulty, state, confidence, marks, negative, ms]
const A = (t, q, tp, state, conf = 0, ms = 40_000) => [t, q, tp, 2, state, conf, state === 2 ? 1 : 0, 0, ms];

test('each wrong answer gets one reason from confidence and time', () => {
  const data = { topics: [topic(0), topic(1)], tests: [testAt(0)], answers: [], mistakes: [] };
  const answers = [
    A(0, 1, 0, 1, 1),             // sure and wrong: careless
    A(0, 2, 0, 1, 0, 8_000),      // 8 s, not rated: careless (rushed)
    A(0, 3, 1, 1, 3),             // guessed: didn't know
    A(0, 4, 1, 1, 2, 150_000),    // unsure beats slow: didn't know
    A(0, 5, 1, 1, 0, 150_000),    // slow
    A(0, 6, 1, 1, 0, 0),          // no signal at all
    A(0, 7, 0, 2, 0, 130_000),    // right but slow: counts in slowAll only
    A(0, 8, 0, 0, 0, 0),          // skipped
  ];
  const l = lossReasons(data, answers);
  assert.equal(l.wrong, 6);
  assert.deepEqual(Object.fromEntries(Object.entries(l.kinds).map(([k, v]) => [k, v.n])), { careless: 2, unknown: 2, slow: 1, unrated: 1 });
  assert.equal(l.kinds.careless.topics[0].topic.id, 't0');
  assert.equal(l.slowAll, 3);
  assert.equal(l.timed, 6);
});

test('still remember it: kept, forgotten and waiting questions', () => {
  const tests = [testAt(0), testAt(3), testAt(10), testAt(20)];
  const data = { topics: [topic(0)], tests, mistakes: [], answers: [
    A(0, 1, 0, 2), A(2, 1, 0, 2),   // right, right 10 days later: kept
    A(0, 2, 0, 2), A(1, 2, 0, 1), A(2, 2, 0, 1), // right, wrong 3 days later (too soon), wrong 10 days later: forgotten
    A(0, 3, 0, 1), A(1, 3, 0, 2),   // first right on day 3, never checked again: waiting
    A(3, 4, 0, 2),                  // right on day 20, too recent to wait
  ] };
  const r = retention(data, { now: T0 + 22 * DAY });
  assert.equal(r.checked, 2);
  assert.equal(r.kept, 1);
  assert.equal(r.pct, 50);
  assert.equal(r.waiting, 1);
});

test('blank answers and how guesses went', () => {
  const answers = [A(0, 1, 0, 0), A(0, 2, 0, 0), A(1, 3, 0, 0), A(1, 4, 0, 0), A(1, 5, 0, 2, 3), A(1, 6, 0, 1, 3), A(1, 7, 0, 2)];
  const f = freeMarks(answers);
  assert.equal(f.skipped, 4);
  assert.equal(f.worth, 1);
  assert.equal(f.perTest, 2);
  assert.deepEqual(f.guesses, { n: 2, right: 1, pct: 50 });
});

test('target plan picks the topics that add most marks', () => {
  const row = (i, weight, correct, wrong) => ({ topic: topic(i), weight, correct, wrong, accuracy: correct + wrong ? Math.round((100 * correct) / (correct + wrong)) : null });
  const rows = [row(0, 10, 5, 5), row(1, 2, 1, 1), row(2, 5, 9, 1), row(3, 0, 0, 10)];
  const p = targetPlan(rows, 10, 20, 70); // target 14 of 20, now 10: gap 4
  assert.equal(p.target, 14);
  assert.equal(p.gap, 4);
  assert.equal(p.steps[0].topic.id, 't0'); // 10 × (90 − 50)% = 4 marks
  assert.equal(p.steps.length, 1);
  assert.ok(p.reachable);
  assert.equal(targetPlan(rows, 15, 20, 70).steps.length, 0); // already above target
});
