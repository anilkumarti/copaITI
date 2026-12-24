import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FULL_FORM_BANK } from '../lib/fullForms.ts';
import { termQuestions, termsOf } from '../lib/termTest.ts';

const keep = (list) => [...list];
const hw = termsOf(FULL_FORM_BANK, 'computer-hardware');

test('terms are picked by subject', () => {
  assert.ok(hw.length > 100);
  assert.ok(hw.every((x) => x.topic.startsWith('computer-hardware/')));
});

test('every question has 4 different options and the right one is correct', () => {
  for (const kind of ['full', 'meaning', 'mix']) {
    const qs = termQuestions(hw, FULL_FORM_BANK, kind, hw.length, keep);
    assert.equal(qs.length, hw.length);
    for (const q of qs) {
      assert.equal(q.options.length, 4, q.prompt);
      assert.equal(new Set(q.options.map((o) => o.toLowerCase())).size, 4, q.prompt);
      assert.equal(q.options[q.correct], q.ask === 'full' ? q.term.f : q.term.s);
    }
  }
});

test('mix alternates, and a definition never names its own answer', () => {
  const qs = termQuestions(hw, FULL_FORM_BANK, 'mix', 10, keep);
  assert.ok(qs.some((q) => q.ask === 'full') && qs.some((q) => q.ask === 'meaning'));
  for (const q of termQuestions(hw, FULL_FORM_BANK, 'meaning', hw.length, keep)) {
    if (q.ask === 'meaning') assert.ok(!new RegExp(`\\b${q.term.s}\\b`).test(q.prompt), q.prompt);
  }
});

test('small subjects borrow wrong options from the whole bank', () => {
  const tiny = termsOf(FULL_FORM_BANK, 'python');
  for (const q of termQuestions(tiny, FULL_FORM_BANK, 'full', tiny.length, keep)) assert.equal(q.options.length, 4);
});

test('count is capped by the subject size', () => {
  assert.equal(termQuestions(hw, FULL_FORM_BANK, 'full', 10, keep).length, 10);
  const tiny = termsOf(FULL_FORM_BANK, 'python');
  assert.equal(termQuestions(tiny, FULL_FORM_BANK, 'full', 30, keep).length, tiny.length);
});
