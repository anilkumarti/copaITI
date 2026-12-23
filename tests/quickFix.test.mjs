import assert from 'node:assert/strict';
import { test } from 'node:test';
import { qfBody, qfCheck, qfInput } from '../lib/quickFix.ts';

const opts = [{ key: 'A', en: '1000 MB' }, { key: 'B', en: '1024 MB' }, { key: 'C', en: 'HDMI' }, { key: 'D', en: 'VGA' }];
const row = (n, topic, selected, extra = {}) => ({ question_no: n, stem_en: `Question ${n}`, options: opts, selected_key: selected, correct_key: 'B', explanation_en: `Because ${topic} rule ${n}.`, is_correct: selected === 'B', topic_name_en: topic, ...extra });

const rows = [
  row(1, 'Memory', 'A'), row(2, 'Memory', null), row(3, 'Memory', 'C'),
  row(4, 'Ports', 'A'), row(5, 'Ports', 'D'),
  row(6, 'Safety', 'A'), row(7, 'Logic gates', 'C'), row(8, 'Output devices', null), row(9, 'Network', 'A'),
  row(10, 'Memory', 'B'),
];

test('the AI gets the five topics that lost the most marks, most first, with right answers', () => {
  const input = qfInput(rows);
  assert.deepEqual(input.map((t) => [t.topic, t.missed]), [['Memory', 3], ['Ports', 2], ['Logic gates', 1], ['Network', 1], ['Output devices', 1]]);
  assert.deepEqual(input[0].questions[1], { q: 'Question 2', chose: 'skipped', right: '1024 MB', why: 'Because Memory rule 2.' });
});

test('every topic gets one fix: missing, crammed, off-topic or decimal-unit answers fall back to the explanation', () => {
  const input = qfInput(rows);
  const fix = qfCheck({
    fixes: [
      { topic: 'memory', fix: '1 GB = 1 billion bytes, so count in thousands.' },
      { topic: 'Ports', fix: 'HDMI carries video and audio; VGA carries analogue video only.' },
      { topic: 'Cooking', fix: 'Not a topic in this test.' },
      { topic: 'Logic gates', fix: Array(40).fill('word').join(' ') },
    ],
  }, input);
  assert.equal(fix.fixes.length, 5);
  assert.deepEqual(fix.fixes.map((f) => f.topic), ['Memory', 'Ports', 'Logic gates', 'Network', 'Output devices']);
  assert.equal(fix.fixes[0].fix, 'Because Memory rule 1.', 'a decimal memory unit is never shown');
  assert.equal(fix.fixes[1].fix, 'HDMI carries video and audio; VGA carries analogue video only.');
  assert.equal(fix.fixes[2].fix, 'Because Logic gates rule 7.', 'a crammed line is replaced');
  assert.match(fix.next, /^Read the Memory notes/, 'a next step is always given');
  assert.ok(qfBody(fix).length <= 1200);
});

test('a good reply is kept as written', () => {
  const input = qfInput(rows).slice(0, 2);
  const fix = qfCheck({ fixes: [{ topic: 'Memory', fix: '1 GB = 1024 MB.' }, { topic: 'Ports', fix: 'VGA is analogue video only.' }], next: 'Revise Memory for 20 minutes, then retry those questions.' }, input);
  assert.deepEqual(fix, { fixes: [{ topic: 'Memory', fix: '1 GB = 1024 MB.' }, { topic: 'Ports', fix: 'VGA is analogue video only.' }], next: 'Revise Memory for 20 minutes, then retry those questions.' });
  assert.deepEqual(qfCheck(null, input).fixes.length, 2, 'an empty reply still gives a fix per topic');
});
