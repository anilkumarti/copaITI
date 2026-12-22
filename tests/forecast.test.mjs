import assert from 'node:assert/strict';
import { test } from 'node:test';
import { closeGap, forecast, GUESS } from '../lib/forecast.ts';
import { confusedPairs, pairKey } from '../lib/lookalikes.ts';
import { PAIRS } from '../lib/trainers.ts';

const MARKS = { net: { osi: 10, devices: 10 }, word: { word: 80 } };
const row = (subject, topic, attempted, correct) => ({
  topic_id: `${subject}/${topic}`, topic_slug: topic, name_en: topic, subject_id: subject, subject_slug: subject, subject_en: subject, attempted, correct,
});

test('topics never practised count as guesses', () => {
  const f = forecast([], MARKS, { average: null, count: 0 });
  assert.equal(f.score, Math.round(100 * GUESS));
  assert.equal(f.unpractised, 100);
  assert.equal(f.ready, false);
});

test('few answers are pulled toward overall accuracy; many answers count fully', () => {
  const few = forecast([row('word', 'word', 2, 2), row('net', 'osi', 40, 20)], MARKS, { average: null, count: 0 });
  const word = few.gains.find((g) => g.name === 'word');
  assert.ok(word, 'word is listed');
  // 2 of 2 right is not treated as 100%
  assert.ok(word.gain > 0, 'still room to gain in word');
  const many = forecast([row('word', 'word', 400, 400), row('net', 'osi', 100, 100), row('net', 'devices', 100, 100)], MARKS, { average: null, count: 0 });
  assert.ok(many.score >= 98, `near 100, got ${many.score}`);
  assert.equal(many.gains.length, 0);
});

test('full mocks are blended in, more once there are two', () => {
  const rows = [row('word', 'word', 200, 100), row('net', 'osi', 50, 25), row('net', 'devices', 50, 25)];
  const none = forecast(rows, MARKS, { average: null, count: 0 });
  const one = forecast(rows, MARKS, { average: 90, count: 1 });
  const two = forecast(rows, MARKS, { average: 90, count: 2 });
  assert.equal(none.score, 50);
  assert.equal(one.score, 66); // 0.4 * 90 + 0.6 * 50
  assert.equal(two.score, 74); // 0.6 * 90 + 0.4 * 50
  assert.ok(two.high - two.low < none.high - none.low, 'two mocks narrow the range');
  assert.ok(none.low <= none.score && none.score <= none.high);
});

test('closeGap takes the fewest top topics that cover the marks needed', () => {
  const g = (gain) => ({ topicId: String(gain), subjectId: 's', name: 'n', subject: 's', marks: 5, pct: 50, gain });
  assert.deepEqual(closeGap([g(3), g(2), g(1)], 4).topics.map((x) => x.gain), [3, 2]);
  assert.equal(closeGap([g(3), g(2), g(1)], 4).covers, true);
  assert.equal(closeGap([g(1)], 4).covers, false);
  assert.equal(closeGap([g(3)], 0).topics.length, 0);
});

test('a mix-up is found when the wrong pick names one side and another option the other', () => {
  const pairs = PAIRS.filter((p) => ['Hub|Switch', 'TCP|UDP', 'F5|Shift + F5'].includes(pairKey(p)));
  const got = confusedPairs([
    { chosen: 'Hub', others: ['Switch', 'Router', 'Modem'] },
    { chosen: 'UDP', others: ['TCP', 'FTP', 'ARP'] },
    { chosen: 'F5', others: ['Shift + F5', 'Ctrl + F5', 'Alt + F5'] },
    { chosen: 'TCP/IP model', others: ['OSI model', 'UDP only', 'None'] }, // TCP/IP is not TCP
    { chosen: 'Both a hub and a switch', others: ['Router', 'Modem', 'Repeater'] }, // names both sides
  ], pairs);
  assert.equal(got.get('Hub|Switch'), 1);
  assert.equal(got.get('TCP|UDP'), 1);
  assert.equal(got.get('F5|Shift + F5'), 1);
});

test('every pair has two different sides and clues', () => {
  const keys = new Set();
  for (const p of PAIRS) {
    assert.notEqual(p.a, p.b);
    assert.ok(p.clueA && p.clueB && p.clueA !== p.clueB, pairKey(p));
    assert.ok(!keys.has(pairKey(p)), `duplicate ${pairKey(p)}`);
    keys.add(pairKey(p));
  }
});
