import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

let t, student, other, subject;

before(async () => {
  t = await createDb();
  [student, other] = [await t.user('student'), await t.user('other')];
  await t.questions('networking', 10);
  await t.link();
  [subject] = await t.owner(`select id, track from subjects where slug = 'networking'`);
});

const start = async (u, count, unattempted) =>
  (await t.as(u, `select start_attempt($1, $2, null, 'practice', $3, false, $4) as id`, [subject.track, subject.id, count, unattempted]))[0].id;
const questionsOf = async (a) => (await t.owner(`
  select qv.question_id as q, aq.question_version_id as v from attempt_questions aq
  join question_versions qv on qv.id = aq.question_version_id where aq.attempt_id = $1 order by aq.position`, [a]));
const answer = (u, a, v, key) => t.as(u, `insert into attempt_answers (attempt_id, question_version_id, user_id, selected_key) values ($1, $2, $3, $4)`, [a, v, u.id, key]);

test('custom test: "only questions I have not attempted" skips answered questions, keeps skipped ones', async () => {
  const first = await start(student, 4, false);
  const qs = await questionsOf(first);
  for (const { v } of qs.slice(0, 3)) await answer(student, first, v, 'A');   // three answered, one left blank
  await t.as(student, `select submit_attempt($1)`, [first]);
  const answered = new Set(qs.slice(0, 3).map((r) => r.q));

  const fresh = await questionsOf(await start(student, 100, true));
  assert.equal(fresh.length, 7, 'every question not yet answered comes, and only those');
  assert.ok(fresh.every((r) => !answered.has(r.q)));
  assert.ok(fresh.some((r) => r.q === qs[3].q), 'a question seen but left blank still counts as not attempted');

  const all = await questionsOf(await start(student, 100, false));
  assert.equal(all.length, 10, 'unticked, the test picks as before, answered questions included');

  const someoneElse = await questionsOf(await start(other, 100, true));
  assert.equal(someoneElse.length, 10, "another student's answers do not count");
});

test('custom test: with every question answered, the unattempted option explains what to do', async () => {
  const a = await start(student, 100, false);
  for (const { v } of await questionsOf(a)) await answer(student, a, v, 'B');
  await assert.rejects(start(student, 10, true), /already attempted every question here/);
  assert.ok(await start(student, 10, false), 'unticked still works');
});
