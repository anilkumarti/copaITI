import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

let t, student, other, picky;

before(async () => {
  t = await createDb();
  [student, other, picky] = [await t.user('student'), await t.user('other'), await t.user('picky')];
  await t.questions('networking', 30, { negative: 0 });
  await t.questions('word-ppt', 12, { negative: 0 });
  await t.questions('reasoning', 12, { negative: 0 });
  await t.link();
});

const show = async (u) => (await t.as(u, `select popup_question() as q`))[0].q;
const pick = async (u, q, key = 'B') => (await t.as(u, `select popup_answer($1, $2, $3) as r`, [q.kind, q.vid, key]))[0].r;
const attempts = (u) => t.owner(`select id, status, purpose, daily_day, score, correct from attempts where user_id = $1 order by started_at`, [u.id]);
const subject = async (slug) => (await t.owner(`select id from subjects where slug = $1`, [slug]))[0].id;

test('opening and closing the popup saves nothing and never gives the answer away', async () => {
  const q = await show(student);
  assert.equal(q.kind, 'daily');
  assert.deepEqual([q.position, q.total], [1, 10]);
  assert.ok(!JSON.stringify(q).includes('Because') && !('correct_key' in q));
  assert.equal((await show(student)).vid, q.vid, 'the same first question until it is answered');
  assert.deepEqual(await attempts(student), []);
});

test('the daily challenge is done one question at a time and scored once', async () => {
  for (let i = 1; i <= 10; i++) {
    const q = await show(student);
    assert.deepEqual([q.kind, q.position], ['daily', i]);
    const r = await pick(student, q, i <= 7 ? 'B' : 'A');
    assert.deepEqual([r.correct_key, r.left], ['B', 10 - i]);
    assert.equal(r.result?.correct ?? null, i === 10 ? 7 : null);
  }
  const all = await attempts(student);
  assert.equal(all.length, 1);
  assert.deepEqual([all[0].status, all[0].correct], ['submitted', 7]);
});

test('after the daily challenge a new bonus question comes each time and the daily score stays', async () => {
  const seen = new Set((await t.owner(`select question_version_id as v from attempt_questions aq join attempts a on a.id = aq.attempt_id where a.user_id = $1`, [student.id])).map((r) => r.v));
  for (let i = 0; i < 5; i++) {
    const q = await show(student);
    assert.equal(q.kind, 'bonus');
    assert.ok(!seen.has(q.vid), 'not answered before');
    seen.add(q.vid);
    const r = await pick(student, q);
    assert.deepEqual([r.left, r.result.correct], [0, 1]);
  }
  const all = await attempts(student);
  assert.equal(all.filter((a) => a.purpose === 'bonus' && a.status === 'submitted' && !a.daily_day).length, 5);
  assert.deepEqual(all.filter((a) => a.daily_day).map((a) => a.correct), [7]);
});

test('bonus questions follow weak topics, then focus subjects', async () => {
  const [net, word] = [await subject('networking'), await subject('word-ppt')];
  await t.owner(`update profiles set focus_subjects = array[$2::uuid] where id = $1`, [picky.id, word]);
  await t.as(picky, `select start_daily_attempt()`);
  const [a] = await attempts(picky);
  await t.as(picky, `select submit_attempt($1)`, [a.id]);
  const subjectOf = async (q) => (await t.owner(`select q.subject_id as s from questions q where q.current_version_id = $1`, [q.vid]))[0].s;
  for (let i = 0; i < 6; i++) assert.equal(await subjectOf(await show(picky)), word);
  await t.owner(`insert into topic_stats (user_id, topic_id, attempted, correct) select $1, topic_id, 20, 4 from questions where subject_id = $2 limit 1`, [picky.id, net]);
  for (let i = 0; i < 6; i++) assert.equal(await subjectOf(await show(picky)), net);
});

test('a question in an open timed test cannot be looked up through the popup', async () => {
  const [{ id }] = await t.owner(`insert into attempts (user_id, mode, track, deadline) values ($1, 'exam', 'trade', now() + interval '1 hour') returning id`, [other.id]);
  const [{ v }] = await t.owner(`insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
    select $1, 1, current_version_id, topic_id, subject_id from questions limit 1 returning question_version_id as v`, [id]);
  await assert.rejects(pick(other, { kind: 'bonus', vid: v }), /timed test/);
  await t.owner(`delete from attempts where id = $1`, [id]);
});

test('an unfinished challenge from an earlier day is closed on that day, and today starts fresh', async () => {
  await pick(other, await show(other), 'A');
  await t.owner(`update attempts set daily_day = daily_day - 1, started_at = started_at - interval '1 day' where user_id = $1`, [other.id]);
  await t.owner(`update attempt_answers set updated_at = updated_at - interval '1 day' where user_id = $1`, [other.id]);
  const before = await t.owner(`select updated_at from attempt_answers where user_id = $1`, [other.id]);
  const q = await show(other);
  assert.deepEqual([q.kind, q.position], ['daily', 1]);
  const [old] = await t.owner(`select status, submitted_at, unattempted from attempts where user_id = $1`, [other.id]);
  assert.deepEqual([old.status, old.unattempted], ['submitted', 9]);
  assert.equal(+old.submitted_at, +before[0].updated_at);
});

test('the popup needs a signed-in student and a real option', async () => {
  const q = await show(student);
  await assert.rejects(pick(student, q, ''), /pick an option/);
  await assert.rejects(pick(student, q, 'Z'), /unknown option/);
  assert.equal((await t.owner(`select has_function_privilege('anon', 'popup_answer(text, uuid, text)', 'execute') as x, has_function_privilege('authenticated', 'daily_questions(date, uuid[])', 'execute') as y`))[0].x, false);
});
