import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

let t, me, other, small, guest;

before(async () => {
  t = await createDb();
  await t.questions('networking', 40, { negative: 0 });
  await t.link();
  me = await t.user('me');
  other = await t.user('other');
  small = await t.user('small');
  guest = await t.user('guest', { guest: true });
});

// One finished test: n answers, the first `right` correct, finished `daysAgo` days ago.
const study = async (u, n, right, daysAgo = 0) => {
  const [{ id }] = await t.owner(`insert into attempts (user_id, mode, track, status, submitted_at, started_at)
    values ($1, 'practice', 'trade', 'submitted', now() - make_interval(days => $2), now() - make_interval(days => $2)) returning id`, [u.id, daysAgo]);
  await t.owner(`
    with v as (select qv.id as vid, q.topic_id, q.subject_id, row_number() over (order by qv.id) as rn
               from question_versions qv join questions q on q.id = qv.question_id limit $2),
    aq as (insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
           select $1, rn, vid, topic_id, subject_id from v returning 1)
    insert into attempt_answers (attempt_id, question_version_id, user_id, selected_key, time_spent_ms, is_correct)
    select $1, vid, $3, case when rn <= $4 then 'B' else 'A' end, 20000, rn <= $4 from v`, [id, n, u.id, right]);
};
const daily = (u, days = 30) => t.as(u, `select * from leaderboard_daily($1)`, [days]);

test('each ranked student gets answers per day, plus one row for everything before the window', async () => {
  await study(me, 20, 10, 40);
  await study(me, 10, 9, 3);
  await study(me, 10, 7, 0);
  await study(other, 30, 24, 1);
  await study(small, 10, 10, 0);
  await study(guest, 30, 30, 0);

  const rows = await daily(me, 30);
  const mine = rows.filter((r) => r.is_me);
  assert.deepEqual(mine.map((r) => [r.day === null, r.answered, r.correct]), [[true, 20, 10], [false, 10, 9], [false, 10, 7]],
    'the 40-days-ago test is folded into the before-window row; the two recent days come one row each, oldest first');
  assert.ok(mine.every((r) => r.rank === mine[0].rank && r.name === mine[0].name));
  const names = [...new Set(rows.map((r) => r.name))];
  assert.equal(names.length, 2, 'students with under 20 answers and guests are left out, as on the leaderboard');
  const board = await t.as(me, `select rank, name from leaderboard_public('all')`);
  for (const r of rows) assert.ok(board.some((b) => b.rank === r.rank && b.name === r.name), 'same rank and name as the leaderboard');

  const wide = (await daily(me, 90)).filter((r) => r.is_me);
  assert.equal(wide.filter((r) => r.day === null).length, 0, 'with 90 days the old test is inside the window');
  assert.equal((await daily(me, 1)).filter((r) => r.is_me && r.day === null).length, 1, 'at least 7 days are always kept');
});

test('signed-out visitors cannot call it', async () => {
  assert.equal((await t.owner(`select has_function_privilege('anon', 'leaderboard_daily(int)', 'execute') as x`))[0].x, false);
});
