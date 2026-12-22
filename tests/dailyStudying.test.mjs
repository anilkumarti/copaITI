import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

let t;
const sub = {};
before(async () => {
  t = await createDb();
  await t.questions('networking', 30, { negative: 0 });
  await t.questions('word-ppt', 12, { negative: 0 });
  await t.questions('reasoning', 12, { negative: 0 });
  await t.questions('cyber-security', 4, { negative: 0 });
  await t.link();
  for (const s of ['networking', 'word-ppt', 'reasoning', 'cyber-security']) sub[s] = (await t.owner(`select id from subjects where slug = $1`, [s]))[0].id;
});

const daily = async (u) => {
  await t.as(u, `select start_daily_attempt()`);
  return (await t.owner(`select aq.subject_id as s, aq.topic_id as tp from attempt_questions aq join attempts a on a.id = aq.attempt_id
    where a.user_id = $1 and a.daily_day is not null order by aq.position`, [u.id])).map((r) => r.s);
};

test('with a studying subject set, all ten daily questions come from it', async () => {
  const u = await t.user('focus-word');
  await t.owner(`update profiles set focus_subjects = array[$2::uuid] where id = $1`, [u.id, sub['word-ppt']]);
  const got = await daily(u);
  assert.equal(got.length, 10);
  assert.ok(got.every((s) => s === sub['word-ppt']), 'all from Word/PPT');
});

test('two studying subjects share the ten, and a small subject is topped up from others', async () => {
  const two = await t.user('focus-two');
  await t.owner(`update profiles set focus_subjects = array[$2::uuid, $3::uuid] where id = $1`, [two.id, sub['word-ppt'], sub.reasoning]);
  const got = await daily(two);
  assert.equal(got.length, 10);
  assert.ok(got.every((s) => s === sub['word-ppt'] || s === sub.reasoning));

  const small = await t.user('focus-small');
  await t.owner(`update profiles set focus_subjects = array[$2::uuid] where id = $1`, [small.id, sub['cyber-security']]);
  const g2 = await daily(small);
  assert.equal(g2.length, 10, 'still ten questions');
  assert.equal(g2.filter((s) => s === sub['cyber-security']).length, 4, 'every question of the small subject is used');
});

test('with nothing chosen, the subjects practised in the last week are used, and today does not count', async () => {
  const u = await t.user('recent');
  const [{ id }] = await t.owner(`insert into attempts (user_id, mode, track, status, started_at, submitted_at)
    values ($1, 'practice', 'non_trade', 'submitted', now() - interval '2 days', now() - interval '2 days') returning id`, [u.id]);
  await t.owner(`with v as (select q.current_version_id as vid, q.topic_id, q.subject_id, row_number() over () as rn from questions q where q.subject_id = $2 limit 5),
    aq as (insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id) select $1, rn, vid, topic_id, subject_id from v returning 1)
    insert into attempt_answers (attempt_id, question_version_id, user_id, selected_key, is_correct) select $1, vid, $3, 'B', true from v`, [id, sub.reasoning, u.id]);
  const got = await daily(u);
  assert.ok(got.length === 10 && got.every((s) => s === sub.reasoning), 'all from reasoning, practised two days ago');

  const fresh = await t.user('fresh');
  const g2 = await daily(fresh);
  assert.equal(g2.length, 10);
  assert.ok(new Set(g2).size > 1, 'a new student still gets the usual mix');
});
