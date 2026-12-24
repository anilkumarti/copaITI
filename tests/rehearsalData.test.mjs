import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

let t, student, other;
const BLUEPRINT = {
  'os-hardware': 9, 'computer-hardware': 8, networking: 13, 'word-ppt': 13, spreadsheets: 9, 'cyber-security': 7, 'html-css': 3,
  mysql: 4, javascript: 2, python: 2, 'cloud-sdlc': 2, ecommerce: 1, 'general-knowledge': 6, 'basic-computer': 6, reasoning: 6,
};
const realWindow = `create or replace function public.rehearsal_window(p_at timestamptz) returns table (week date, is_open boolean)
  language sql stable set search_path = public as $$
  with l as (select (p_at at time zone 'Asia/Kolkata') as t)
  select (l.t::date - extract(dow from l.t)::int), (extract(dow from l.t) = 0 and l.t::time >= time '10:00' and l.t::time < time '10:30') from l; $$`;
// For the tests, pretend starts are open right now (the week stays the real one).
const openNow = realWindow.replace("(extract(dow from l.t) = 0 and l.t::time >= time '10:00' and l.t::time < time '10:30')", 'true');

before(async () => {
  t = await createDb();
  [student, other] = [await t.user('student'), await t.user('other')];
  for (const [slug, n] of Object.entries(BLUEPRINT)) await t.questions(slug, n + 5);
  await t.questions('maths-science', 6, { topic: 'arithmetic' });
  await t.questions('maths-science', 6, { topic: 'science' });
  await t.link();
});

const startR = async (u) => (await t.as(u, `select start_rehearsal() as id`))[0].id;

test('the window: Sunday 10:00 to 10:30 India time, week starting Sunday', async () => {
  const w = async (at) => (await t.owner(`select week::text, is_open from rehearsal_window($1::timestamptz)`, [at]))[0];
  assert.deepEqual(await w('2026-12-27T10:05:00+05:30'), { week: '2026-12-27', is_open: true });
  assert.deepEqual(await w('2026-12-27T10:30:00+05:30'), { week: '2026-12-27', is_open: false });
  assert.deepEqual(await w('2026-12-26T10:05:00+05:30'), { week: '2026-12-20', is_open: false });
  assert.deepEqual(await w('2026-12-28T00:10:00+05:30'), { week: '2026-12-27', is_open: false });
});

test('outside the window it refuses; inside it starts a full mock marked as a rehearsal, once a week', async () => {
  await t.owner(realWindow.replace("l.t::time >= time '10:00'", 'false and l.t::time >= time \'10:00\''));
  await assert.rejects(startR(student), /opens on Sunday at 10:00 AM/);
  await t.owner(openNow);
  const a = await startR(student);
  const [row] = await t.owner(`select track, purpose, mode, duration_sec from attempts where id = $1`, [a]);
  assert.deepEqual(row, { track: 'full', purpose: 'rehearsal', mode: 'exam', duration_sec: 7200 });
  assert.equal((await t.owner(`select count(*)::int as n from attempt_questions where attempt_id = $1`, [a]))[0].n, 100);
  assert.equal(await startR(student), a, 'an unfinished one is continued');

  await t.as(student, `select * from begin_exam($1)`, [a]);
  const vids = (await t.owner(`select aq.question_version_id as v, s.track from attempt_questions aq join subjects s on s.id = aq.subject_id where attempt_id = $1 order by position`, [a]));
  const keyOf = async (v) => (await t.owner(`select correct_key from question_keys where question_version_id = $1`, [v]))[0].correct_key;
  for (const [i, q] of vids.slice(0, 60).entries()) {
    const key = i % 3 === 0 ? 'Z' : await keyOf(q.v);
    await t.as(student, `insert into attempt_answers (attempt_id, question_version_id, user_id, selected_key, time_spent_ms) values ($1, $2, $3, $4, 30000)`, [a, q.v, student.id, key]);
  }
  await t.as(student, `select submit_attempt($1)`, [a]);
  await assert.rejects(startR(student), /already taken this week/);

  const [{ r }] = await t.as(student, `select my_rehearsals() as r`);
  assert.equal(r.length, 1);
  assert.equal(r[0].status, 'submitted');
  assert.equal(r[0].answered, 60);
  assert.equal(r[0].trade + r[0].general, 40);
  assert.equal(r[0].trade_total, 75);
  assert.equal(r[0].trade_ms, 60 * 30000);
  assert.ok(r[0].subjects.length > 5);
  assert.equal((await t.as(other, `select my_rehearsals() as r`))[0].r.length, 0, 'only your own');
});

test('an open ordinary full mock must be submitted first', async () => {
  await t.owner(openNow);
  await t.as(other, `select start_full_mock()`);
  await assert.rejects(startR(other), /Submit your open full mock first/);
});
