import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';
import { nextOpen } from '../lib/quickSet.ts';

let t, student, fresh, net, word;

before(async () => {
  t = await createDb();
  [student, fresh] = [await t.user('student'), await t.user('fresh')];
  await t.questions('networking', 30, { topic: 'devices', negative: 0 });
  await t.questions('word-ppt', 30, { topic: 'word', negative: 0 });
  await t.questions('reasoning', 30, { negative: 0 });
  await t.link();
  [net] = await t.owner(`select t.id as topic, t.subject_id as subject from topics t join subjects s on s.id = t.subject_id where s.slug = 'networking' and t.slug = 'devices'`);
  [word] = await t.owner(`select t.id as topic, t.subject_id as subject from topics t join subjects s on s.id = t.subject_id where s.slug = 'word-ppt' and t.slug = 'word'`);
});

const set = async (u, fresh = false) => (await t.as(u, `select quick_set($1) as s`, [fresh]))[0].s;
const answer = async (u, s, q, key) => (await t.as(u, `select quick_answer($1, $2, $3) as r`, [s.attempt, q.vid, key]))[0].r;
const topicOf = async (vid) => (await t.owner(`select q.topic_id from question_versions v join questions q on q.id = v.question_id where v.id = $1`, [vid]))[0].topic_id;

// A finished practice test on networking: 4 wrong (they become mistakes), 6 right.
async function studyNetworking(u) {
  const [{ id }] = await t.as(u, `select start_attempt('trade', $1, $2, 'practice', 10, false) as id`, [net.subject, net.topic]);
  const qs = await t.owner(`select question_version_id as vid, position from attempt_questions where attempt_id = $1 order by position`, [id]);
  for (const q of qs) await t.as(u, `select reveal_answer($1, $2, $3)`, [id, q.vid, q.position <= 4 ? 'A' : 'B']);
  await t.as(u, `select submit_attempt($1)`, [id]);
  return qs.slice(0, 4).map((q) => q.vid);
}

test('quick sets are off until switched on, and the student can change only their own settings', async () => {
  const [p] = await t.owner(`select quick_sets, quick_set_size from profiles where id = $1`, [student.id]);
  assert.deepEqual(p, { quick_sets: false, quick_set_size: 15 });
  await t.as(student, `update profiles set quick_sets = true, quick_set_size = 10 where id = $1`, [student.id]);
  await assert.rejects(t.as(student, `update profiles set quick_set_size = 50 where id = $1`, [student.id]), /quick_set_size/);
  await t.as(student, `update profiles set quick_sets = true where id = $1`, [fresh.id]);
  assert.equal((await t.owner(`select quick_sets from profiles where id = $1`, [fresh.id]))[0].quick_sets, false);
});

test('a set comes from the topic being studied, mistakes first, and never shows answers before they are picked', async () => {
  const wrong = await studyNetworking(student);
  const s = await set(student);
  assert.equal(s.size, 10);
  assert.equal(s.questions.length, 10);
  assert.ok(s.questions.every((q) => q.correct_key === null && q.picked === null && q.explanation_en === null));
  assert.ok(!JSON.stringify(s).includes('Because'));
  const vids = s.questions.map((q) => q.vid);
  assert.ok(wrong.every((v) => vids.includes(v)), 'every open mistake is in the set');
  assert.equal(s.questions.filter((q) => q.mistake).length, 4);
  for (const q of s.questions) assert.equal(await topicOf(q.vid), net.topic, 'the rest are new questions from the same topic');
  const [{ purpose, status, mode }] = await t.owner(`select purpose, status, mode from attempts where id = $1`, [s.attempt]);
  assert.deepEqual([purpose, status, mode], ['quickset', 'in_progress', 'practice']);
});

test('answers show at once, a closed set continues, and the last answer marks it', async () => {
  const s = await set(student);
  const r1 = await answer(student, s, s.questions[0], 'B');
  assert.deepEqual([r1.correct_key, r1.picked, r1.left, r1.result], ['B', 'B', 9, null]);
  const again = await set(student);
  assert.equal(again.attempt, s.attempt, 'reopening continues the same set');
  assert.equal(again.questions[0].correct_key, 'B');
  assert.equal(again.questions[1].correct_key, null);
  let last;
  for (const q of s.questions.slice(1)) last = await answer(student, s, q, 'B');
  assert.equal(last.result.correct, 10);
  await assert.rejects(answer(student, s, s.questions[0], 'A'), /already finished/);
  const next = await set(student);
  assert.notEqual(next.attempt, s.attempt, 'a finished set is followed by a new one');
});

test('asking for a new set closes a half-done one so its answers still count', async () => {
  const s = await set(student);
  await answer(student, s, s.questions[0], 'A');
  const n = await set(student, true);
  assert.notEqual(n.attempt, s.attempt);
  const [{ status, incorrect }] = await t.owner(`select status, incorrect from attempts where id = $1`, [s.attempt]);
  assert.deepEqual([status, incorrect], ['submitted', 1]);
});

test('mistakes fill at most two thirds of a set', async () => {
  const [{ id }] = await t.as(student, `select start_attempt('trade', $1, $2, 'practice', 20, false) as id`, [word.subject, word.topic]);
  const qs = await t.owner(`select question_version_id as vid from attempt_questions where attempt_id = $1`, [id]);
  for (const q of qs) await t.as(student, `select reveal_answer($1, $2, 'A')`, [id, q.vid]);
  await t.as(student, `select submit_attempt($1)`, [id]);
  const s = await set(student, true);
  const mistakes = s.questions.filter((q) => q.mistake).length;
  assert.ok(mistakes <= 7 && mistakes >= 6, `${mistakes} mistakes in a set of 10`);
});

test('someone who has not studied yet gets a clear message, and only signed-in students can use it', async () => {
  await assert.rejects(set(fresh), /Practise a topic first/);
  await t.owner(`select set_config('request.jwt.claims', '', false)`);
  await t.db.exec('set role anon');
  try { await assert.rejects(t.db.query(`select quick_set()`), /permission denied/); } finally { await t.db.exec('reset role'); }
});

test('the next question to answer', () => {
  const k = (x) => ({ correct_key: x });
  assert.equal(nextOpen([k('B'), k(null), k(null)], 1), 2);
  assert.equal(nextOpen([k(null), k('B'), k('B')], 2), 0, 'goes round to the start');
  assert.equal(nextOpen([k('B'), k('B')], 0), -1);
});
