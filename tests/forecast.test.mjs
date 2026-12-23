import assert from 'node:assert/strict';
import { test } from 'node:test';
import { closeGap, forecast, GUESS, mockPercent } from '../lib/forecast.ts';
import { confusedPairs, pairKey } from '../lib/lookalikes.ts';
import { PAIRS } from '../lib/trainers.ts';

const MARKS = { net: { osi: 10, devices: 10 }, word: { word: 80 } };
const NOW = Date.parse('2026-12-24T12:00:00Z');
const daysAgo = (d) => new Date(NOW - d * 86_400_000).toISOString();
// n first answers, c right; all recent unless w is given
const row = (subject, topic, n, c, extra = {}) => ({
  topic_id: `${subject}/${topic}`, topic_slug: topic, name_en: topic, subject_id: subject, subject_slug: subject, subject_en: subject,
  n, c, w: n, wc: c, ...extra,
});

test('nothing practised: every topic is a guess, and the forecast is not ready', () => {
  const f = forecast([], MARKS, [], NOW);
  assert.equal(f.ready, false);
  assert.equal(f.unpractised, 100);
  assert.equal(f.unseen, Math.round(100 * (GUESS + 0.5 * (0.5 - GUESS)))); // overall falls back to a middling 50%
  assert.equal(f.confidence, 'low');
});

test('few answers are pulled toward overall accuracy; many answers count fully', () => {
  const few = forecast([row('word', 'word', 2, 2), row('net', 'osi', 40, 20)], MARKS, [], NOW);
  const word = few.gains.find((g) => g.name === 'word');
  assert.ok(word && word.gain > 0, '2 of 2 right is not treated as mastery');
  const many = forecast([row('word', 'word', 400, 400), row('net', 'osi', 100, 100), row('net', 'devices', 100, 100)], MARKS, [], NOW);
  assert.ok(many.score >= 97, `near 100, got ${many.score}`);
  assert.equal(many.gains.length, 0);
});

test('a never-practised topic counts between a guess and the usual accuracy', () => {
  const f = forecast([row('word', 'word', 300, 270), row('net', 'osi', 100, 90)], MARKS, [], NOW);
  assert.ok(f.unseen > 25 && f.unseen < 90, `unseen ${f.unseen}`);
  assert.equal(f.unpractised, 10);
});

test('old answers count less: a recent slump shows, old strength fades', () => {
  const strongThenWeak = [row('word', 'word', 200, 120, { w: 50 + 150 * 0.1, wc: 10 + 110 * 0.1 })]; // 50 recent at 20%, 150 old at 73%
  const f = forecast(strongThenWeak, { word: { word: 100 } }, [], NOW);
  const plain = forecast([row('word', 'word', 200, 120)], { word: { word: 100 } }, [], NOW);
  assert.ok(f.score < plain.score - 15, `${f.score} vs ${plain.score}`);
});

test('full mocks are combined by how much each can be trusted', () => {
  const rows = [row('word', 'word', 200, 100), row('net', 'osi', 50, 25), row('net', 'devices', 50, 25)];
  const none = forecast(rows, MARKS, [], NOW);
  const one = forecast(rows, MARKS, [{ at: daysAgo(1), pct: 80 }], NOW);
  const three = forecast(rows, MARKS, [{ at: daysAgo(1), pct: 80 }, { at: daysAgo(5), pct: 80 }, { at: daysAgo(9), pct: 80 }], NOW);
  assert.equal(none.score, 50);
  assert.ok(one.score > 50 && one.score < 80, `one mock pulls part way: ${one.score}`);
  assert.ok(three.score > one.score && three.score < 80, `three pull further: ${three.score}`);
  assert.ok(three.high - three.low < none.high - none.low, 'mocks narrow the range');
  assert.ok(none.low <= none.score && none.score <= none.high);
  assert.equal(three.mock, 80);
  assert.equal(three.trade.expected + three.general.expected <= 100, true);
});

test('an old mock counts less than a recent one', () => {
  const rows = [row('word', 'word', 200, 100), row('net', 'osi', 50, 25), row('net', 'devices', 50, 25)];
  const f = forecast(rows, MARKS, [{ at: daysAgo(1), pct: 60 }, { at: daysAgo(90), pct: 90 }], NOW);
  assert.ok(f.mock < 66, `recent mock dominates: ${f.mock}`);
});

test('the 80% range is honest: even a perfectly known student swings a few marks', () => {
  const f = forecast([row('word', 'word', 5000, 3500), row('net', 'osi', 1000, 700), row('net', 'devices', 1000, 700)], MARKS,
    [1, 3, 6, 9, 12].map((d) => ({ at: daysAgo(d), pct: 70 })), NOW);
  assert.equal(f.score, 70);
  assert.ok(f.high - f.low >= 10 && f.high - f.low <= 20, `${f.low}..${f.high}`);
  assert.equal(f.confidence, 'high');
  assert.equal(f.tip, null);
});

test('change since last week uses the figures as they stood then', () => {
  const rows = [row('word', 'word', 300, 240, { n_wk: 200, w_wk: 200, wc_wk: 100 }), row('net', 'osi', 50, 40, { n_wk: 50, w_wk: 50, wc_wk: 40 }), row('net', 'devices', 50, 40, { n_wk: 50, w_wk: 50, wc_wk: 40 })];
  const f = forecast(rows, MARKS, [], NOW);
  assert.ok(f.change > 10, `up since last week: ${f.change}`);
  const unknown = forecast([row('word', 'word', 300, 240)], MARKS, [], NOW);
  assert.equal(unknown.change, null);
});

test('trade and general split follows the exam subjects', () => {
  const marks = { 'word-ppt': { word: 75 }, reasoning: { series: 25 } };
  const f = forecast([row('word-ppt', 'word', 400, 300), row('reasoning', 'series', 400, 200)], marks, [], NOW);
  assert.equal(f.trade.max, 75);
  assert.equal(f.general.max, 25);
  assert.ok(Math.abs(f.trade.expected - 56) <= 1 && Math.abs(f.general.expected - 12.5) <= 1, `${f.trade.expected} ${f.general.expected}`);
  assert.equal(f.subjects[0].slug, 'word-ppt');
  assert.equal(f.subjects[0].pct, 75);
});

test('a mock counts blanks as guesses and ignores negative marking', () => {
  assert.equal(mockPercent({ trade: 50, general: 18, trade_total: 75, general_total: 25, blank: 8 }), 70);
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
