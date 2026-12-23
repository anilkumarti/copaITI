import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

let t, student, other, topic, versions;

before(async () => {
  t = await createDb();
  [student, other] = [await t.user('student'), await t.user('other')];
  await t.questions('networking', 3);
  await t.link();
  versions = (await t.owner(`select qv.id, q.topic_id from question_versions qv join questions q on q.id = qv.question_id join subjects s on s.id = q.subject_id where s.slug = 'networking' order by qv.id`));
  topic = versions[0].topic_id;
});

// One submitted attempt, `days` ago, answering every networking question; `right` says which are correct.
const attempt = async (u, days, right) => {
  const [{ id }] = await t.owner(`insert into attempts (user_id, mode, track, status, submitted_at) values ($1, 'practice', 'trade', 'submitted', now() - ($2 || ' days')::interval) returning id`, [u.id, String(days)]);
  for (const [i, v] of versions.entries()) {
    await t.owner(`insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id) select $1, $2, $3, q.topic_id, q.subject_id from question_versions qv join questions q on q.id = qv.question_id where qv.id = $3`, [id, i + 1, v.id]);
    await t.owner(`insert into attempt_answers (attempt_id, question_version_id, user_id, selected_key, is_correct) values ($1, $2, $3, 'A', $4)`, [id, v.id, u.id, right[i]]);
  }
};
const data = async (u) => (await t.as(u, `select forecast_data() as d`))[0].d;

test('forecast_data counts only first answers, weights them by age, and keeps the week-old figures', async () => {
  await attempt(student, 30, [true, false, false]); // first tries, a month ago
  await attempt(student, 1, [true, true, true]);    // the same questions again: must not count
  const [r] = (await data(student)).filter((x) => x.topic_id === topic);
  assert.equal(r.n, 3);
  assert.equal(r.c, 1);
  assert.ok(Math.abs(Number(r.w) - 1.5) < 0.02, `three answers at half weight: ${r.w}`);
  assert.ok(Math.abs(Number(r.wc) - 0.5) < 0.01);
  assert.equal(r.n_wk, 3);
  assert.ok(Number(r.w_wk) > Number(r.w), 'a week ago those answers were newer');
  assert.deepEqual(await data(other), [], "another student sees nothing of this student's answers");
});
