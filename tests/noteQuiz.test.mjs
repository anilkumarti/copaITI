import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const { readNoteQuestion, questionSpeech } = await import('../lib/noteQuiz.ts');

const dir = new URL('../content/notes/', import.meta.url);
const notes = readdirSync(dir).filter((f) => f.endsWith('.md'));

test('note quiz: reads a practice question with its options, answer and reason', () => {
  const lines = [
    '**Q4 (Medium).** In ETL, what does T stand for?',
    '- A) Table  B) Transform  C) Transfer  D) Test',
    '- **Answer: B.** It is the cleaning step.',
  ];
  const r = readNoteQuestion(lines, 0);
  assert.ok(r);
  assert.equal(r.used, 3);
  assert.deepEqual(r.q, {
    n: 4, level: 'Medium', stem: 'In ETL, what does T stand for?', answer: 'B', reason: 'It is the cleaning step.',
    options: [{ letter: 'A', text: 'Table' }, { letter: 'B', text: 'Transform' }, { letter: 'C', text: 'Transfer' }, { letter: 'D', text: 'Test' }],
  });
  assert.ok(!questionSpeech(r.q).includes('Answer'), 'read aloud must not give the answer away');
});

test('note quiz: other text is left alone', () => {
  assert.equal(readNoteQuestion(['**Q1.** No options here', 'plain text'], 0), null);
  assert.equal(readNoteQuestion(['**Q1.** Answer not in the options', '- A) x  B) y', '- **Answer: D.**'], 0), null);
  assert.equal(readNoteQuestion(['**Exam focus:** text', '- A) x  B) y', '- **Answer: A.**'], 0), null);
});

test('note quiz: every practice question in every note becomes tappable', () => {
  let total = 0;
  for (const f of notes) {
    const lines = readFileSync(new URL(f, dir), 'utf8').split('\n');
    const heads = lines.flatMap((l, i) => (/^\*\*Q\d+/.test(l) ? [i] : []));
    const seen = heads.map((i) => readNoteQuestion(lines, i));
    seen.forEach((r, n) => assert.ok(r, `${f} line ${heads[n] + 1} is not in the question format`));
    seen.forEach((r) => assert.equal(r.q.options.length, 4, `${f} Q${r.q.n} should have four options`));
    assert.deepEqual(seen.map((r) => r.q.n), seen.map((_, n) => n + 1), `${f} questions are not numbered 1, 2, 3...`);
    total += seen.length;
  }
  assert.ok(total >= 500, `only ${total} practice questions found`);
});
