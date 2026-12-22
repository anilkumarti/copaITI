import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

let t, me, named, guest;
const people = [];

before(async () => {
  t = await createDb();
  await t.questions('networking', 40, { negative: 0 });
  await t.link();
  me = await t.user('me');
  named = await t.user('named');
  guest = await t.user('guest', { guest: true });
});

// One finished test: n answers, the first `right` correct, each taking `sec` seconds, finished `daysAgo` days ago.
const study = async (u, n, right, sec, daysAgo = 0) => {
  const [{ id }] = await t.owner(`insert into attempts (user_id, mode, track, status, submitted_at, started_at)
    values ($1, 'practice', 'trade', 'submitted', now() - make_interval(days => $2), now() - make_interval(days => $2)) returning id`, [u.id, daysAgo]);
  await t.owner(`
    with v as (select qv.id as vid, q.topic_id, q.subject_id, row_number() over (order by qv.id) as rn
               from question_versions qv join questions q on q.id = qv.question_id limit $2),
    aq as (insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
           select $1, rn, vid, topic_id, subject_id from v returning 1)
    insert into attempt_answers (attempt_id, question_version_id, user_id, selected_key, time_spent_ms, is_correct)
    select $1, vid, $3, case when rn <= $4 then 'B' else 'A' end, $5, rn <= $4 from v`, [id, n, u.id, right, sec * 1000]);
};
const compare = async (u, period = 'week') => (await t.as(u, `select my_compare($1) as c`, [period]))[0].c;
const board = (u, period = 'week') => t.as(u, `select * from leaderboard_public($1)`, [period]);

test('a student sees their own numbers and the average, with no names', async () => {
  await study(me, 20, 15, 30);
  await study(guest, 30, 30, 10);
  let c = await compare(me);
  assert.deepEqual([c.students, c.me.answered, c.me.accuracy, c.me.study_min, c.me.per_day], [1, 20, 75, 10, 20]);
  assert.equal(c.avg, null, 'no average with fewer than 3 students, so no one else can be worked out');

  await study(named, 30, 20, 20);
  people.push(await t.user('third'));
  await study(people[0], 10, 10, 60);
  c = await compare(me);
  assert.equal(c.students, 3, 'guests are not counted');
  assert.deepEqual(c.avg, { answered: 20, accuracy: 75, study_min: 10, per_day: 20, avg_sec: 37, days_active: 1 });
  assert.equal(c.top, null, 'with 3 students the top 10% would be one student');
  assert.ok(!JSON.stringify(c).includes('named') && !JSON.stringify(c).includes('Student'));

  const early = await board(me);
  assert.equal(early.length, 3, 'rankings show from the first student');
  const profileNames = (await t.owner(`select btrim(display_name) as n from profiles where id = any($1)`, [[me.id, named.id, people[0].id]])).map((r) => r.n).sort();
  assert.deepEqual(early.map((r) => r.name).sort(), profileNames, 'students are shown by their profile name');
  assert.ok(early.every((r) => r.named));
  await t.owner(`update profiles set display_name = '  ' where id = $1`, [people[0].id]);
  const blank = (await board(me)).find((r) => r.answered === 10);
  assert.match(blank.name, /^Student [0-9a-f]{4}$/, 'a student with no profile name appears as Student and a code');
  assert.equal(blank.named, false);
  assert.equal((await t.as(me, `select my_rank() as r`))[0].r.of, 2, 'lifetime rank needs 20+ answers, so the 10-answer student is not ranked yet');
  await assert.rejects(t.as(me, `select * from lb_stats('week')`), /permission denied/);
});

test('study time counts at most five minutes per question, and only the chosen period', async () => {
  const slow = await t.user('slow');
  await study(slow, 10, 5, 3600);
  await study(slow, 10, 5, 60, 20);
  assert.equal((await compare(slow)).me.study_min, 50, '10 questions × 5 minutes; the old test is outside this week');
  const all = (await compare(slow, 'all')).me;
  assert.deepEqual([all.study_min, all.answered, all.days_active, all.per_day], [60, 20, 2, 10]);
});

test('names show only when chosen; today and last-7-days accuracy are shown for everyone', async () => {
  for (let i = people.length; i < 9; i++) {
    const u = await t.user(`p${i}`);
    people.push(u);
    await study(u, 12, 6, 20);
  }
  assert.equal((await t.as(me, `select leaderboard_ready() as r`))[0].r, true);

  await t.owner(`update profiles set display_name = 'Asha Verma' where id = $1`, [named.id]);
  const rows = await board(me, 'all');
  const shown = rows.find((r) => r.answered === 30);
  assert.deepEqual([shown.name, shown.named], ['Asha Verma', true]);
  assert.deepEqual([shown.today_n, shown.today_acc, shown.week_n, shown.week_acc], [30, 67, 30, 67]);
  const slow = rows.find((r) => r.answered === 20 && !r.is_me);
  assert.deepEqual([slow.today_n, slow.today_acc, slow.week_n, slow.week_acc], [10, 50, 10, 50], 'the 20-day-old test counts for lifetime only');
  const mine = rows.find((r) => r.is_me);
  assert.deepEqual([mine.answered, mine.study_min, mine.per_day], [20, 10, 20]);

  const [{ r }] = await t.as(me, `select my_rank() as r`);
  assert.deepEqual(r, { rank: mine.rank, of: rows.length, accuracy: 75 }, 'Home rank matches the lifetime leaderboard');
  assert.ok((await board(guest)).every((x) => !x.is_me), 'a guest is never ranked');
});

test('signed-out callers get nothing', async () => {
  const fns = ['my_compare(text)', 'my_rank()', 'leaderboard_public(text)', 'lb_stats(text)'];
  for (const f of fns) {
    const [{ ok }] = await t.owner(`select has_function_privilege('anon', 'public.${f}', 'execute') as ok`);
    assert.equal(ok, false, f);
  }
});
