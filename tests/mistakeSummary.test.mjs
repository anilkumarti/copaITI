import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

let t, student, other, net, word;

before(async () => {
  t = await createDb();
  [student, other] = [await t.user('student'), await t.user('other')];
  await t.questions('networking', 20, { topic: 'devices', negative: 0 });
  await t.questions('word-ppt', 20, { topic: 'word', negative: 0 });
  await t.link();
  [net] = await t.owner(`select t.id as topic, t.subject_id as subject from topics t join subjects s on s.id = t.subject_id where s.slug = 'networking' and t.slug = 'devices'`);
  [word] = await t.owner(`select t.id as topic, t.subject_id as subject from topics t join subjects s on s.id = t.subject_id where s.slug = 'word-ppt' and t.slug = 'word'`);
});

const json = async (u, sql, args) => Object.values((await t.as(u, sql, args))[0])[0];

// A finished practice test with `wrong` answers wrong (they become open mistakes) and the rest right.
async function practise(u, topic, n, wrong) {
  const [{ id }] = await t.as(u, `select start_attempt('trade', $1, $2, 'practice', $3, false) as id`, [topic.subject, topic.topic, n]);
  const qs = await t.owner(`select question_version_id as vid, position from attempt_questions where attempt_id = $1 order by position`, [id]);
  for (const q of qs) await t.as(u, `select reveal_answer($1, $2, $3)`, [id, q.vid, q.position <= wrong ? 'A' : 'B']);
  await t.as(u, `select submit_attempt($1)`, [id]);
}

test('open mistakes by topic, worst first, and this week\'s change', async () => {
  await practise(student, net, 10, 6);
  await practise(student, word, 10, 2);
  const s = await json(student, `select mistake_summary()`);
  assert.equal(s.total, 8);
  assert.equal(s.topic_count, 2);
  assert.deepEqual(s.topics.map((x) => [x.id, x.n]), [[net.topic, 6], [word.topic, 2]]);
  assert.equal(s.wrong_week, 8);
  assert.equal(s.fixed_week, 0);
  // One mistake reaches its second right day this week: it is fixed and leaves the list.
  await t.owner(`update review_items set step = 2, reviewed_at = now(), due_on = current_date + 7
    where user_id = $1 and topic_id = $2 and reason = 'wrong' and item_id = (select item_id from review_items where user_id = $1 and topic_id = $2 and reason = 'wrong' limit 1)`, [student.id, word.topic]);
  // One older mistake, wrong two weeks ago, still open: counted in the total, not in this week.
  await t.owner(`update review_items set reviewed_at = now() - interval '14 days'
    where user_id = $1 and item_id = (select item_id from review_items where user_id = $1 and topic_id = $2 and step = 0 limit 1)`, [student.id, net.topic]);
  const s2 = await json(student, `select mistake_summary()`);
  assert.deepEqual([s2.total, s2.fixed_week, s2.wrong_week], [7, 1, 6]);
  assert.deepEqual(await json(other, `select mistake_summary()`), { total: 0, fixed_week: 0, wrong_week: 0, topics: [], topic_count: 0 });
});

test('the weak-points sheet lists each open mistake with its answer and why, only for the student', async () => {
  const sheet = await json(student, `select weak_points()`);
  assert.deepEqual(sheet.map((x) => [x.id, x.items.length]), [[net.topic, 6], [word.topic, 1]]);
  const q = sheet[0].items[0];
  assert.equal(q.key, 'B');
  assert.ok(q.answer_en && q.stem_en);
  assert.ok('explanation_en' in q);
  assert.deepEqual(await json(other, `select weak_points()`), []);
  await t.owner(`select set_config('request.jwt.claims', '', false)`);
  await t.db.exec('set role anon');
  try { await assert.rejects(t.db.query(`select weak_points()`), /permission denied/); } finally { await t.db.exec('reset role'); }
});

test('a question in a timed test still open is left off the sheet', async () => {
  const [{ id }] = await t.as(student, `select start_attempt('trade', $1, $2, 'exam', 20, false) as id`, [net.subject, net.topic]);
  const sheet = await json(student, `select weak_points()`);
  const netItems = sheet.find((x) => x.id === net.topic)?.items ?? [];
  assert.equal(netItems.length, 0, 'all networking questions are in the open exam');
  await t.as(student, `select submit_attempt($1)`, [id]);
});
