import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildImprovePrompt, chatGptUrl, MAX_AI_URL } from '../lib/aiImprove.ts';

const opts = [{ key: 'A', text: 'One thousand' }, { key: 'B', text: 'One million' }, { key: 'C', text: 'One billion' }, { key: 'D', text: 'One trillion' }];
const q = (topic, picked, extra = {}) => ({ topic, stem: `How many bytes in a gigabyte? (${topic})`, options: opts, picked, correct: 'C', explanation: 'Giga means 10^9.', ...extra });

test('the prompt holds the real numbers, mistakes first, and only sections that have data', () => {
  const p = buildImprovePrompt({ title: 'Quick set', fixedOldMistakes: 1, questions: [
    q('Memory', 'A', { wrongBefore: true }), q('Memory', null), q('CPU', 'C'), q('CPU', 'C', { confidence: 'guessed' }),
  ] });
  assert.match(p, /Marks: 2 out of 4 \(1 mark each, no negative marking\)/);
  assert.match(p, /Incorrect: 1\n- Not answered: 1/);
  assert.match(p, /Score by topic: Memory 0\/2, CPU 2\/2/);
  assert.match(p, /Topics where I struggled: Memory/);
  assert.match(p, /My answer: A\. One thousand\n   Correct answer: C\. One billion/);
  assert.match(p, /I had also got this wrong before/);
  assert.match(p, /My Skipped Questions/);
  assert.match(p, /My Guessed \/ Low-Confidence Answers[\s\S]*I guessed/);
  assert.match(p, /Old mistakes answered right this time: 1/);
  assert.ok(p.indexOf('My Incorrect Answers') < p.indexOf('My Skipped Questions'));
  assert.ok(!/Time taken/.test(p), 'no made-up time');
  const clean = buildImprovePrompt({ title: 'Quick set', questions: [q('CPU', 'C')] });
  assert.ok(!/Incorrect Answers|Skipped|Low-Confidence/.test(clean));
});

test('Hindi is kept and encoded; a prompt too long for a link gets no link', () => {
  const p = buildImprovePrompt({ title: 'Quick set', questions: [q('Memory', 'A', { stemHi: 'एक गीगाबाइट में कितने बाइट होते हैं?' })] });
  const url = chatGptUrl(p);
  assert.ok(url && url.startsWith('https://chatgpt.com/?q='));
  assert.equal(decodeURIComponent(url.slice('https://chatgpt.com/?q='.length)), p);
  const long = buildImprovePrompt({ title: 'Quick set', questions: Array.from({ length: 30 }, (_, i) => q(`Topic ${i}`, 'A', { explanation: 'x'.repeat(700) })) });
  assert.equal(chatGptUrl(long), null);
  assert.ok(long.length > MAX_AI_URL);
});
