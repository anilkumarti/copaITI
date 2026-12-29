import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

let t, ana, ben, cal;
const one = async (u, q, p = []) => Object.values((await t.as(u, q, p))[0] ?? {})[0];
const answer = (u, a, v, key) => t.as(u, `insert into attempt_answers (attempt_id, question_version_id, user_id, selected_key) values ($1, $2, $3, $4)
  on conflict (attempt_id, question_version_id) do update set selected_key = excluded.selected_key`, [a, v, u.id, key]);
async function take(u, c, right, wrong) {
  const a = await one(u, `select start_challenge_attempt($1)`, [c]);
  await t.as(u, `select * from begin_exam($1)`, [a]);
  const qs = (await t.owner(`select question_version_id as v from attempt_questions where attempt_id = $1 order by position`, [a])).map((r) => r.v);
  for (const [i, v] of qs.entries()) {
    if (i < right) await answer(u, a, v, 'B');
    else if (i < right + wrong) await answer(u, a, v, 'A');
  }
  await t.as(u, `select submit_attempt($1)`, [a]);
}

let topicA, topicB, otherSubjectTopic;
before(async () => {
  t = await createDb();
  ana = await t.user('ana'); ben = await t.user('ben'); cal = await t.user('cal');
  const [a, b] = await t.owner(`select t.id, t.slug from topics t join subjects s on s.id = t.subject_id where s.slug = 'networking' order by t.sort_order limit 2`);
  topicA = a.id; topicB = b.id;
  await t.questions('networking', 12, { topic: a.slug });
  await t.questions('networking', 12, { topic: b.slug });
  [{ id: otherSubjectTopic }] = await t.owner(`select t.id from topics t join subjects s on s.id = t.subject_id where s.slug = 'mysql' limit 1`);
  await t.link();
  await one(ana, `select set_username('ana_01')`);
  await one(ben, `select set_username('ben_01')`);
});

test('a topic challenge takes questions only from the chosen topics, spread across them', async () => {
  const c = await one(ana, `select create_challenge('topic', 'ben_01', null, 10, $1, false)`, [`${topicA},${topicB}`]);
  const [row] = await t.owner(`select kind, title, question_count, duration_sec, topic_ids, subject_id from challenges where id = $1`, [c]);
  assert.equal(row.kind, 'topic');
  assert.deepEqual([row.question_count, row.duration_sec], [10, 720]);
  assert.match(row.title, / & /, 'two topics are named together');
  assert.deepEqual([...row.topic_ids].sort(), [topicA, topicB].sort());
  const per = await t.owner(`select topic_id, count(*)::int as n from challenge_questions where challenge_id = $1 group by topic_id`, [c]);
  assert.deepEqual(per.map((r) => r.n).sort(), [5, 5], 'five from each topic');

  const single = await one(ana, `select create_challenge('topic', null, null, 5, $1, false)`, [topicA]);
  const [s] = await t.owner(`select title, question_count from challenges where id = $1`, [single]);
  assert.equal(s.question_count, 5);
  assert.doesNotMatch(s.title, / & |more topics/, 'one topic is named by itself');
  const three = (await t.owner(`select t.id from topics t join subjects s on s.id = t.subject_id where s.slug = 'networking' order by t.sort_order limit 3`)).map((r) => r.id);
  await t.questions('networking', 4, { topic: (await t.owner(`select slug from topics where id = $1`, [three[2]]))[0].slug }); await t.link();
  const c3 = await one(ana, `select create_challenge('topic', null, null, 10, $1, false)`, [three.join(',')]);
  assert.match((await t.owner(`select title from challenges where id = $1`, [c3]))[0].title, / \+ 2 more topics$/);
});

test('topic challenges refuse topics from two subjects, too many topics and bad ids', async () => {
  await assert.rejects(t.as(ana, `select create_challenge('topic', 'ben_01', null, 10, $1, false)`, [`${topicA},${otherSubjectTopic}`]), /one subject/);
  await assert.rejects(t.as(ana, `select create_challenge('topic', 'ben_01', null, 10, 'nope', false)`), /Choose a topic/);
  await assert.rejects(t.as(ana, `select create_challenge('topic', 'ben_01', null, 10, '', false)`), /Choose a topic/);
  const seven = Array.from({ length: 7 }, () => crypto.randomUUID()).join(',');
  await assert.rejects(t.as(ana, `select create_challenge('topic', 'ben_01', null, 10, $1, false)`, [seven]), /up to 6/);
});

test('a rematch keeps the topics and size; insights count both sides only once both have finished', async () => {
  const c = await one(ana, `select create_challenge('topic', 'ben_01', null, 10, $1, false)`, [topicA]);
  await one(ben, `select respond_challenge($1, true)`, [c]);
  await take(ana, c, 8, 2);
  let ins = await one(ana, `select challenge_insights()`);
  assert.equal(ins.length, 0, 'nothing until the opponent has finished');
  await take(ben, c, 4, 6);

  ins = await one(ana, `select challenge_insights()`);
  const line = ins.find((l) => l.topic_id === topicA);
  assert.deepEqual([line.n, line.mine, line.theirs], [10, 8, 4]);
  const fromBen = (await one(ben, `select challenge_insights()`)).find((l) => l.topic_id === topicA);
  assert.deepEqual([fromBen.mine, fromBen.theirs], [4, 8], 'each student sees their own side as "mine"');
  assert.equal((await one(cal, `select challenge_insights()`)).length, 0, 'others see nothing');

  const again = await one(ben, `select rematch_challenge($1)`, [c]);
  const [re] = await t.owner(`select kind, question_count, topic_ids from challenges where id = $1`, [again]);
  assert.deepEqual([re.kind, re.question_count, [...re.topic_ids]], ['topic', 10, [topicA]]);
});
