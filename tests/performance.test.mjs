import assert from 'node:assert/strict';
import { test } from 'node:test';
import { analyse, improvementPrompt, questionLists } from '../lib/performance.ts';

const NOW = Date.parse('2026-12-24T12:00:00Z');
const ago = (d) => new Date(NOW - d * 86_400_000).toISOString();
const topic = (slug) => ({ id: `t-${slug}`, slug, name_en: slug, name_hi: null });
const testAt = (d, extra = {}) => ({ id: `a${d}`, at: ago(d), track: 'trade', mode: 'practice', purpose: 'quiz', daily_day: null, batch: null, negative: false, sec: 300, paper: null, topic: 'Ports', subject: null, all_q: 10, ...extra });
// [test, question, topic, difficulty, state, confidence, marks, negative, ms]
const ans = (t, q, tp, state, { diff = 2, conf = 0, neg = 0 } = {}) => [t, q, tp, diff, state, conf, 1, neg, 30000];
const base = (answers, tests) => ({
  subject: { id: 's', slug: 'computer-hardware', name_en: 'Computer hardware', name_hi: null, track: 'trade' },
  topics: [topic('ports'), topic('memory'), topic('printers')], tests, answers, mistakes: [],
});

test('overall counts each question once by its latest answer; score keeps every test with its marking', () => {
  const tests = [testAt(20), testAt(10, { negative: true }), testAt(2)];
  const answers = [
    ans(0, 1, 0, 1), ans(0, 2, 0, 2), ans(0, 3, 0, 0),           // test 1: wrong, right, skipped
    ans(1, 1, 0, 1, { neg: 0.25 }), ans(1, 4, 1, 2),             // test 2: q1 wrong again (negative), q4 right
    ans(2, 1, 0, 2), ans(2, 3, 0, 0),                             // test 3: q1 finally right, q3 skipped again
  ];
  const r = analyse(base(answers, tests), { range: 'all', now: NOW });
  assert.equal(r.tests, 3);
  assert.deepEqual(r.unique, { questions: 4, correct: 3, wrong: 0, skipped: 1 });
  assert.equal(r.accuracy, 100);
  assert.equal(r.answers.shown, 7);
  assert.equal(r.marks, 2.75); // 1 + (1 - 0.25) + 1
  assert.equal(r.maxMarks, 7);
  assert.equal(r.completion, Math.round(500 / 7));
  assert.equal(r.history[0].test.id, 'a2', 'newest first');
  assert.equal(r.history[1].marks, 0.75);
  const ports = r.topics[0];
  assert.equal(ports.repeated, 1, 'q1 was wrong twice');
  assert.equal(ports.tests, 3);
});

test('date filters apply to every figure', () => {
  const r = analyse(base([ans(0, 1, 0, 2), ans(1, 2, 0, 1)], [testAt(60), testAt(3)]), { range: '7d', now: NOW });
  assert.equal(r.tests, 1);
  assert.equal(r.unique.questions, 1);
  assert.equal(r.accuracy, 0);
  const none = analyse(base([ans(0, 1, 0, 2)], [testAt(60)]), { range: '30d', now: NOW });
  assert.equal(none.tests, 0);
  assert.equal(none.accuracy, null);
});

test('weak areas rank low accuracy, repeats, guessing and untouched exam topics; strengths need real evidence', () => {
  const tests = Array.from({ length: 12 }, (_, i) => testAt(40 - i * 3));
  const answers = [];
  let q = 0;
  for (let t = 0; t < 12; t++) {
    for (let k = 0; k < 3; k++) answers.push(ans(t, q++, 0, k === 0 ? 2 : 1, { conf: k === 1 ? 3 : 1 })); // ports: 33%, many guesses
    for (let k = 0; k < 3; k++) answers.push(ans(t, q++, 1, k < 3 ? 2 : 1, { diff: 3 }));                // memory: 100%, tough
  }
  const r = analyse(base(answers, tests), { range: 'all', now: NOW, weights: [3, 2, 4] });
  assert.equal(r.weak[0].topic.slug, 'ports');
  assert.equal(r.weak[0].priority, 'high');
  assert.ok(r.weak[0].reasons.some((x) => x.includes('guesses')));
  assert.ok(r.weak.some((w) => w.topic.slug === 'printers' && w.reasons[0].startsWith('not practised')), 'an exam topic never practised is flagged');
  assert.equal(r.strong[0].topic.slug, 'memory');
  assert.ok(r.strong[0].reasons.some((x) => x.includes('tough')));
  assert.equal(r.topics[0].status, 'weak');
  assert.equal(r.topics[1].status, 'strong');
  assert.equal(r.topics[2].status, 'new');
  assert.ok(r.improvement, 'improvement needs 10 tests');
  assert.equal(r.levels[2].accuracy, 100);
});

test('the AI prompt carries the real figures and the questions got wrong', () => {
  const tests = [testAt(5), testAt(1)];
  const answers = [ans(0, 1, 0, 1), ans(0, 2, 1, 2), ans(1, 1, 0, 1), ans(1, 3, 0, 2)];
  const data = base(answers, tests);
  data.mistakes = [{ q: 1, t: 0, wrong: 2, seen: 2, guessed: 0, last_wrong: ago(1), stem: 'Which port carries HDMI video?', options: [{ key: 'A', en: 'RJ45' }, { key: 'B', en: 'HDMI' }], correct: 'B', explanation: 'HDMI carries video and audio.', chosen: 'A', latest_ok: false }];
  const r = analyse(data, { range: 'all', now: NOW, weights: [3, 2, 1] });
  const full = improvementPrompt(data, r, 'full');
  assert.match(full, /MP ITI Training Officer \(COPA\) 2027/);
  assert.match(full, /Different questions attempted: 3/);
  assert.match(full, /Which port carries HDMI video\?/);
  assert.match(full, /My wrong answer: A\) RJ45 · Correct: B\) HDMI · wrong 2 of 2 times/);
  assert.match(full, /QUESTIONS I KEEP GETTING WRONG: 1/);
  assert.match(full, /no negative marking/);
  assert.match(full, /WHAT I WANT FROM YOU/);
  assert.match(full, /STRONGEST TOPICS/);
  const weak = improvementPrompt(data, r, 'weak');
  assert.match(weak, /focus ONLY on my weakest/);
  assert.doesNotMatch(weak, /STRONGEST TOPICS/);
  assert.ok(weak.length < full.length);
});

test('question lists put each question in one list, misconceptions first', () => {
  const m = (q, extra) => ({ q, t: 0, wrong: 0, seen: 2, guessed: 0, last_wrong: null, stem: `Q${q}`, options: [], correct: 'A', explanation: null, chosen: 'B', latest_ok: false, sure_wrong: 0, lucky: 0, ...extra });
  const data = { subject: { id: 's', slug: 'x', name_en: 'X', name_hi: null, track: 'trade' }, topics: [], tests: [], answers: [],
    mistakes: [m(1, { wrong: 3, sure_wrong: 1 }), m(2, { wrong: 2 }), m(3, { lucky: 1, guessed: 1 }), m(4, { wrong: 1 })] };
  const l = questionLists(data);
  assert.deepEqual([l.sureWrong, l.keepMissing, l.lucky, l.otherWrong].map((x) => x.map((y) => y.q)), [[1], [2], [3], [4]]);
});

test('sure-but-wrong answers are counted and raise a topic as a weak area', () => {
  const tests = [testAt(3), testAt(1)];
  const answers = [];
  for (let q = 0; q < 6; q++) answers.push(ans(0, q, 0, q < 4 ? 2 : 1, { conf: 1 }));
  for (let q = 6; q < 10; q++) answers.push(ans(1, q, 1, 2, { conf: 3 }));
  const r = analyse(base(answers, tests), { range: 'all', now: NOW, weights: [3, 2, 1] });
  assert.equal(r.answers.sureWrong, 2);
  assert.equal(r.answers.lucky, 4);
  assert.equal(r.topics[0].sureWrong, 2);
  assert.ok(r.weak.find((w) => w.topic.slug === 'ports').reasons.some((x) => x.includes('you were sure of')));
});

test('the in-app AI plan keeps only weak topics it was given and drops empty parts', async () => {
  const { planCheck } = await import('../lib/perfPlan.ts');
  const input = { subject: 'X', accuracy: 50, expected: null, weak_topics: [{ topic: 'Ports and connectors', priority: 'high', reasons: [] }], strong_topics: [], sure_but_wrong: [], keep_missing: [], lucky_guesses: [] };
  const plan = planCheck({
    summary: 'You mix up ports.',
    focus: [{ topic: 'ports and connectors', why: 'low accuracy', steps: ['Learn HDMI vs DisplayPort', ''] }, { topic: 'Invented topic', why: 'x', steps: ['y'] }],
    misconceptions: [{ wrong: 'RJ11 is for LAN', right: 'RJ45 is for LAN' }, { wrong: '', right: 'x' }],
    today: 'Quiz on ports.',
  }, input);
  assert.deepEqual(plan.focus.map((f) => f.topic), ['Ports and connectors']);
  assert.deepEqual(plan.focus[0].steps, ['Learn HDMI vs DisplayPort']);
  assert.equal(plan.misconceptions.length, 1);
  assert.throws(() => planCheck({ focus: [{ topic: 'Nope', steps: ['a'] }] }, input));
});
