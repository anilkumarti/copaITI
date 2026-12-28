import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';
import { createHash } from 'node:crypto';
import { dueToOpen, nextOpen, setSummary, whyPicked } from '../lib/quickSet.ts';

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

const KEY = 'quick-set-test-key';
const json = async (u, sql, args) => Object.values((await t.as(u, sql, args))[0])[0];

test('a set on one topic uses only that topic, and offers the topics being studied as chips', async () => {
  const s = await json(student, `select quick_set(true, $1)`, [word.topic]);
  assert.equal(s.topic, word.topic);
  for (const q of s.questions) assert.equal(q.topic_id, word.topic);
  const ids = s.topics.map((c) => c.id);
  assert.ok(ids.includes(net.topic) && ids.includes(word.topic), 'both studied topics are chips');
  assert.ok(s.topics.every((c) => typeof c.mistakes === 'number'));
  const back = await json(student, `select quick_set(false)`);
  assert.equal(back.attempt, s.attempt, 'the topic set continues when reopened from the header');
  const [{ topic_id }] = await t.owner(`select topic_id from attempts where id = $1`, [s.attempt]);
  assert.equal(topic_id, word.topic);
});

test('each question says why it was picked', async () => {
  const s = await json(student, `select quick_set(true)`);
  assert.ok(s.questions.some((q) => q.mistake), 'old mistakes');
  assert.ok(s.questions.every((q) => typeof q.seen === 'boolean'));
  assert.ok(s.questions.some((q) => q.topic_pct !== null), 'topic accuracy where known');
});

test('time ran out saves a question as not answered; the missed ones can be tried again', async () => {
  const s = await json(student, `select quick_set(true)`);
  const timedOut = await answer(student, s, s.questions[0], '');
  assert.equal(timedOut.picked, null);
  assert.equal(timedOut.correct_key, 'B');
  await answer(student, s, s.questions[1], 'A');
  for (const q of s.questions.slice(2)) await answer(student, s, q, 'B');
  const [{ unattempted, incorrect }] = await t.owner(`select unattempted, incorrect from attempts where id = $1`, [s.attempt]);
  assert.deepEqual([unattempted, incorrect], [1, 1]);
  const r = await json(student, `select quick_retry($1)`, [s.attempt]);
  assert.deepEqual(r.questions.map((q) => q.vid).sort(), [s.questions[0].vid, s.questions[1].vid].sort());
  assert.ok(r.questions.every((q) => q.correct_key === null));
  for (const q of r.questions) await answer(student, r, q, 'B');
  await assert.rejects(json(student, `select quick_retry($1)`, [r.attempt]), /Nothing to try again/);
  await assert.rejects(json(fresh, `select quick_retry($1)`, [s.attempt]), /Finish the set first/, 'only your own sets');
});

test('the header count is the old mistakes still open', async () => {
  const n = await json(student, `select quick_badge()`);
  const [{ c }] = await t.owner(`select count(*)::int as c from review_items where user_id = $1 and reason = 'wrong' and step < 2 and due_on is not null`, [student.id]);
  assert.equal(n, c);
  assert.ok(n > 0);
  assert.equal(await json(fresh, `select quick_badge()`), 0);
});

test('how often and the reminder are the student\'s own settings; one evening reminder at most', async () => {
  await assert.rejects(t.as(student, `update profiles set quick_set_every = 'hourly' where id = $1`, [student.id]), /quick_set_every/);
  await t.as(student, `update profiles set quick_set_every = 'day', quick_set_remind = true where id = $1`, [student.id]);
  await t.owner(`insert into app_config (key, value) values ('server_key', $1) on conflict (key) do update set value = excluded.value`,
    [createHash('sha256').update(KEY).digest('hex')]);
  await t.as(student, `select push_save($1, $2, $3, false, false)`, ['https://push.example.test/student', 'B'.repeat(87), 'a'.repeat(22)]);
  await assert.rejects(t.as(student, `select push_queue_quicksets('nope')`), /not allowed/);
  // A set was already started today, so nothing is sent.
  assert.equal(await json(student, `select push_queue_quicksets($1)`, [KEY]), 0);
  await t.owner(`update attempts set started_at = started_at - interval '2 days' where user_id = $1 and purpose = 'quickset'`, [student.id]);
  assert.equal(await json(student, `select push_queue_quicksets($1)`, [KEY]), 1);
  assert.equal(await json(student, `select push_queue_quicksets($1)`, [KEY]), 0, 'not twice a day');
  const sent = await json(student, `select push_take($1)`, [KEY]);
  assert.equal(sent.length, 1, 'sent even with streak and challenge messages switched off');
  assert.match(sent[0].body, /questions/);
  assert.equal(sent[0].url, '/dashboard?quickset=1');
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

test('when the set opens by itself', () => {
  const now = new Date(2026, 11, 25, 20, 0).getTime();
  assert.equal(dueToOpen('visit', null, now), true);
  assert.equal(dueToOpen('visit', '1', now), false, 'once per visit (older value from the first version)');
  assert.equal(dueToOpen('3h', String(now - 2 * 3600e3), now), false);
  assert.equal(dueToOpen('3h', String(now - 3 * 3600e3), now), true);
  assert.equal(dueToOpen('day', String(new Date(2026, 11, 25, 7, 0).getTime()), now), false);
  assert.equal(dueToOpen('day', String(new Date(2026, 11, 24, 23, 0).getTime()), now), true);
});

test('why a question was picked, and the end-of-set summary', () => {
  assert.equal(whyPicked({ mistake: true, seen: true, topic_pct: 40 }).label, 'Old mistake');
  assert.equal(whyPicked({ mistake: false, seen: false, topic_pct: 54 }).label, 'New · 54%');
  assert.equal(whyPicked({ mistake: false, seen: true, topic_pct: null }).kind, 'seen');
  const q = (topic, picked, mistake = false) => ({ topic_id: topic, topic_en: topic, topic_hi: null, picked, correct_key: 'B', mistake });
  const s = setSummary([q('ram', 'B', true), q('ram', 'A', true), q('rom', 'B'), q('rom', null), q('rom', 'A'), q('cpu', 'B')]);
  assert.deepEqual([s.total, s.right, s.fixed], [6, 3, 1]);
  assert.deepEqual(s.topics.map((x) => [x.id, x.right, x.total]), [['rom', 1, 3], ['ram', 1, 2], ['cpu', 1, 1]], 'weakest first');
});

test('a set mixes the topic studied now with a topic learnt earlier, about 60:40, in mixed order', async () => {
  const mixer = await t.user('mixer');
  await t.owner(`update profiles set quick_set_size = 10 where id = $1`, [mixer.id]);
  const [old] = await t.owner(`select distinct q.topic_id as topic, q.subject_id as subject, s.track from questions q join subjects s on s.id = q.subject_id where s.slug = 'reasoning' and q.status = 'published' and q.current_version_id is not null limit 1`);
  // Reasoning was practised a month ago (all right), networking today.
  const [{ id }] = await t.as(mixer, `select start_attempt($3, $1, $2, 'practice', 10, false) as id`, [old.subject, old.topic, old.track]);
  const qs = await t.owner(`select question_version_id as vid from attempt_questions where attempt_id = $1`, [id]);
  for (const q of qs) await t.as(mixer, `select reveal_answer($1, $2, 'B')`, [id, q.vid]);
  await t.as(mixer, `select submit_attempt($1)`, [id]);
  await t.owner(`update attempt_answers set updated_at = now() - interval '30 days' where attempt_id = $1`, [id]);
  await studyNetworking(mixer);

  const topics = [];
  for (let i = 0; i < 4; i++) {
    const s = await set(mixer, true);
    assert.equal(s.questions.length, 10);
    const tags = [];
    for (const q of s.questions) tags.push((await topicOf(q.vid)) === old.topic ? 'E' : 'C');
    assert.equal(tags.filter((x) => x === 'E').length, 4, 'four of ten from the earlier topic');
    assert.ok(s.questions.filter((q) => tags[s.questions.indexOf(q)] === 'E').every((q) => q.seen), 'earlier questions answered before come first');
    topics.push(tags.join(''));
  }
  // Positions are shuffled: the earlier questions are not always at the same end of the set.
  assert.ok(new Set(topics).size > 1, `orders: ${topics.join(' ')}`);
});

test('with nothing learnt earlier, the whole set comes from the current topic', async () => {
  const solo = await t.user('solo');
  await t.owner(`update profiles set quick_set_size = 10 where id = $1`, [solo.id]);
  await studyNetworking(solo);
  const s = await set(solo, true);
  assert.equal(s.questions.length, 10);
  for (const q of s.questions) assert.equal(await topicOf(q.vid), net.topic);
});

test('a topic practised a few days ago, still within two weeks, counts as learnt earlier', async () => {
  const recent = await t.user('recent');
  await t.owner(`update profiles set quick_set_size = 10 where id = $1`, [recent.id]);
  const [old] = await t.owner(`select distinct q.topic_id as topic, q.subject_id as subject, s.track from questions q join subjects s on s.id = q.subject_id where s.slug = 'reasoning' and q.status = 'published' and q.current_version_id is not null limit 1`);
  const [{ id }] = await t.as(recent, `select start_attempt($3, $1, $2, 'practice', 10, false) as id`, [old.subject, old.topic, old.track]);
  const qs = await t.owner(`select question_version_id as vid from attempt_questions where attempt_id = $1`, [id]);
  for (const q of qs) await t.as(recent, `select reveal_answer($1, $2, 'B')`, [id, q.vid]);
  await t.as(recent, `select submit_attempt($1)`, [id]);
  await t.owner(`update attempt_answers set updated_at = now() - interval '5 days' where attempt_id = $1`, [id]);
  await studyNetworking(recent);
  const s = await set(recent, true);
  let earlier = 0;
  for (const q of s.questions) if ((await topicOf(q.vid)) === old.topic) earlier++;
  assert.equal(earlier, 4, 'four of ten from the topic practised five days ago');
  assert.ok(s.topics.some((c) => c.id === old.topic), 'it is still offered as a chip');
});
