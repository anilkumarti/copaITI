import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

let t, u, qs;
const taken = async (a) => (await t.owner(`select time_taken_sec as s from attempts where id = $1`, [a]))[0].s;

// An attempt opened `ago` minutes ago with the given per-question visible seconds.
async function attempt({ ago, seconds = [], exam = null }) {
  const [{ id }] = await t.owner(`insert into attempts (user_id, mode, track, status, started_at, duration_sec, deadline)
    values ($1, $2, 'trade', 'in_progress', now() - make_interval(mins => $3), $4, $5) returning id`,
    [u.id, exam ? 'exam' : 'practice', ago, exam?.duration ?? null, exam?.deadline ?? null]);
  for (const [i, q] of qs.slice(0, 10).entries()) {
    await t.owner(`insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
      select $1, $2, $3, topic_id, subject_id from questions where id = $4`, [id, i + 1, q.vid, q.id]);
    if (seconds[i] !== undefined) await t.owner(`insert into attempt_answers (attempt_id, question_version_id, user_id, selected_key, time_spent_ms)
      values ($1, $2, $3, 'B', $4)`, [id, q.vid, u.id, seconds[i] * 1000]);
  }
  return id;
}

before(async () => {
  t = await createDb();
  u = await t.user('timer');
  qs = await t.questions('computer-hardware', 10);
  await t.link();
});

test('a practice quiz left open in another tab counts only the time spent on its questions', async () => {
  const a = await attempt({ ago: 95, seconds: [30, 45, 20, 60, 15, 40, 35, 25, 50, 30] });
  await t.as(u, `select submit_attempt($1)`, [a]);
  assert.equal(await taken(a), 350, 'about 6 minutes, not 95');
});

test('with no recorded time, the clock is limited to 2 minutes a question', async () => {
  const a = await attempt({ ago: 95 });
  await t.as(u, `select submit_attempt($1)`, [a]);
  assert.equal(await taken(a), 1200);
});

test('a timed test counts from the timer start and never past the deadline', async () => {
  const a = await attempt({ ago: 300, exam: { duration: 600, deadline: new Date(Date.now() - 60_000).toISOString() } });
  await t.as(u, `select submit_attempt($1)`, [a]);
  assert.equal(await taken(a), 600, 'whole 10 minutes used, not 5 hours');
  const b = await attempt({ ago: 300, exam: { duration: 600, deadline: new Date(Date.now() + 240_000).toISOString() } });
  await t.as(u, `select submit_attempt($1)`, [b]);
  const s = await taken(b);
  assert.ok(s >= 358 && s <= 362, `about 6 minutes in, got ${s}`);
});
