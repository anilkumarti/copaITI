// "Copy AI Review Prompt": the prompt must carry the real attempt, list every wrong, guessed and skipped
// question in full, rank weak topics, and never drop a question when it has to be split into parts.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildReviewPrompts, buildShortPrompt, buildWeakTopicsPrompt, needsRevision, weakTopics } from '../lib/reviewPrompt.ts';

const opts = (a, b, c, d) => [{ key: 'A', text: a }, { key: 'B', text: b }, { key: 'C', text: c }, { key: 'D', text: d }];
const q = (no, topic, selected, correct, extra = {}) => ({
  no, topic, subject: 'Computer hardware', stem: `Sample question ${no} about ${topic}?`, options: opts('one', 'two', 'three', 'four'),
  selected, correct, isCorrect: selected === correct, explanation: `Because of rule ${no}.`, difficulty: 'Easy', id: `q-${no}`, ...extra,
});

const base = {
  title: 'Computer hardware', total: 6, correct: 3, incorrect: 2, unattempted: 1, score: 3, maxScore: 6, accuracy: 60, timeSec: 660,
  tracksConfidence: true,
  questions: [
    q(1, 'Motherboard and buses', 'A', 'B', { confidence: 'guessed', pastWrong: 2 }),
    q(2, 'Motherboard and buses', 'C', 'D'),
    q(3, 'Motherboard and buses', null, 'A'),
    q(4, 'Memory', 'B', 'B', { confidence: 'guessed' }),
    q(5, 'Memory', 'C', 'C', { confidence: 'sure' }),
    q(6, 'Memory', 'A', 'A', { source: 'MPESB 2024 · 3 Oct Shift 1 · Q12' }),
  ],
  history: [{ topic: 'Motherboard and buses', attempted: 40, correct: 22 }],
};

test('picks wrong, guessed and skipped questions, never sure correct ones', () => {
  const need = needsRevision(base.questions);
  assert.deepEqual(need.map((n) => [n.no, n.kind]), [[1, 'incorrect'], [2, 'incorrect'], [3, 'skipped'], [4, 'guessed']]);
  const unscored = needsRevision([q(9, 'X', null, 'A', { unscored: true })]);
  assert.equal(unscored.length, 0);
});

test('ranks weak topics by questions to revise', () => {
  const t = weakTopics(base);
  assert.deepEqual(t.map((l) => [l.topic, l.total, l.incorrect, l.guessed, l.skipped]), [['Motherboard and buses', 3, 2, 0, 1], ['Memory', 1, 0, 1, 0]]);
});

test('the review prompt holds the real numbers and every question in full', () => {
  const [p, ...rest] = buildReviewPrompts(base);
  assert.equal(rest.length, 0);
  const t = p.text;
  for (const s of ['MP ITI Training Officer (COPA) 2027', '- Total questions: 6', '- Correct: 3', '- Incorrect: 2', '- Not attempted (skipped): 1',
    '- Marks: 3 / 6', '- Accuracy: 60%', '- Time taken: 11 min', 'Marked as guessed or unsure: 2 (1 of them were correct)',
    'Sample question 1 about Motherboard and buses?', 'My final answer: A. one', 'Correct answer: B. two', '(I marked it as guessed)',
    'Explanation given in the app: Because of rule 2.', 'My final answer: Not answered', 'GUESSED / UNSURE (answer was correct)',
    'Question ID: q-1', 'Difficulty: Easy', 'answered wrongly 2 times before', 'all-time accuracy in this topic 55% over 40 questions',
    'Required output:', 'H. 15–20 new practice MCQs']) assert.ok(t.includes(s), `missing: ${s}`);
  // The sure, correct question is not in the list; the verified PYQ label is used only where a source exists.
  assert.ok(!t.includes('Sample question 5'));
  assert.ok(!t.includes('Sample question 6'));
  assert.equal((t.match(/verified previous-year question\)/g) ?? []).length, 0);
  assert.ok(t.indexOf('### Question 1') < t.indexOf('### Question 4'), 'weakest topic first');
});

test('without confidence tracking it says so instead of inventing guesses', () => {
  const t = buildReviewPrompts({ ...base, tracksConfidence: false, questions: base.questions.map((x) => ({ ...x, confidence: null })) })[0].text;
  assert.ok(t.includes('Confidence: not recorded for this test'));
  assert.ok(!t.includes('Sample question 4'));
});

test('a long test is split by topic into parts, and no question is lost', () => {
  const many = [];
  for (let i = 1; i <= 120; i++) many.push(q(i, `Topic ${i % 7}`, i % 3 ? 'A' : null, 'B', { stem: `Long question ${i} `.repeat(40) }));
  const input = { ...base, total: 120, questions: many, history: [] };
  const parts = buildReviewPrompts(input, 20_000);
  assert.ok(parts.length > 1);
  for (const p of parts) {
    assert.ok(p.text.length <= 20_000, `part too long: ${p.text.length}`);
    assert.ok(p.text.includes('## My exam details') && p.text.includes('Instructions:'));
  }
  const seen = parts.flatMap((p) => [...p.text.matchAll(/### Question (\d+):/g)].map((m) => Number(m[1])));
  assert.deepEqual([...new Set(seen)].sort((a, b) => a - b), many.map((x) => x.no));
  assert.equal(seen.length, 120, 'each question appears once');
});

test('the weak-topics prompt is short and has no question text', () => {
  const t = buildWeakTopicsPrompt({ ...base, language: 'hi' });
  assert.ok(t.includes('Motherboard and buses — Computer hardware: 3 questions requiring revision out of 3 in this test'));
  assert.ok(t.includes('simple Hindi'));
  assert.ok(!t.includes('Sample question'));
});

test('the short prompt asks for medium-length answers and lists each question to revise on one line', () => {
  const t = buildShortPrompt(base);
  assert.ok(t.includes('MEDIUM LENGTH') && t.includes('4 to 6 short lines'));
  assert.deepEqual([...t.matchAll(/^- Q(\d+) /gm)].map((m) => Number(m[1])), [1, 2, 3, 4]);
  assert.ok(t.includes('Mine: not answered | Correct: A. one'));
  assert.ok(!t.includes('Because of rule'), 'no long explanations');
  const many = { ...base, questions: Array.from({ length: 400 }, (_, i) => q(i + 1, 'Memory', 'A', 'B')) };
  const long = buildShortPrompt(many, 5000);
  assert.ok(long.length <= 5000);
  assert.match(long, /more questions left out/);
});
