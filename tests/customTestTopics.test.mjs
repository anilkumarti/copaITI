import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

let t, student, subject, topic;

before(async () => {
  t = await createDb();
  student = await t.user('student');
  for (const slug of ['devices', 'protocols-ports', 'wireless-mobile']) await t.questions('networking', 6, { topic: slug });
  await t.link();
  [subject] = await t.owner(`select id, track from subjects where slug = 'networking'`);
  topic = Object.fromEntries((await t.owner(`select slug, id from topics where subject_id = $1`, [subject.id])).map((r) => [r.slug, r.id]));
});

const start = async (topicId, topicIds, count = 100) =>
  (await t.as(student, `select start_attempt($1, $2, $3, 'practice', $4, false, false, $5) as id`, [subject.track, subject.id, topicId, count, topicIds]))[0].id;
const topicsOf = async (a) => new Set((await t.owner(`select q.topic_id from attempt_questions aq
  join question_versions qv on qv.id = aq.question_version_id join questions q on q.id = qv.question_id where aq.attempt_id = $1`, [a])).map((r) => r.topic_id));
const countOf = async (a) => (await t.owner(`select count(*)::int as n from attempt_questions where attempt_id = $1`, [a]))[0].n;
const attemptTopic = async (a) => (await t.owner(`select topic_id from attempts where id = $1`, [a]))[0].topic_id;

test('custom test on several topics picks only from those topics', async () => {
  const a = await start(null, [topic.devices, topic['protocols-ports']]);
  assert.deepEqual(await topicsOf(a), new Set([topic.devices, topic['protocols-ports']]));
  assert.equal(await countOf(a), 12);
  assert.equal(await attemptTopic(a), null, 'a test on several topics is not filed under one topic');
});

test('one topic in the list is the same as that topic alone', async () => {
  const a = await start(null, [topic['wireless-mobile']], 4);
  assert.deepEqual(await topicsOf(a), new Set([topic['wireless-mobile']]));
  assert.equal(await attemptTopic(a), topic['wireless-mobile']);
});

test('without a list, the old single-topic and whole-subject tests are unchanged', async () => {
  const one = (await t.as(student, `select start_attempt($1, $2, $3, 'practice', 100, false) as id`, [subject.track, subject.id, topic.devices]))[0].id;
  assert.deepEqual(await topicsOf(one), new Set([topic.devices]));
  const all = await start(null, null);
  assert.equal(await countOf(all), 18);
  const empty = await start(null, []);
  assert.equal(await countOf(empty), 18, 'an empty list means the whole subject');
});
