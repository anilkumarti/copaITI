import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

// 0067: networking has ten topics, and re-tagging a question moves the student's history with it.
let t, student;
const migration = readFileSync(new URL('../supabase/migrations/0067_networking_topics.sql', import.meta.url), 'utf8');
const topicId = async (slug) => (await t.owner(`select t.id from topics t join subjects s on s.id = t.subject_id where s.slug = 'networking' and t.slug = $1`, [slug]))[0].id;

before(async () => {
  t = await createDb();
  student = await t.user('student');
});

test('networking has ten topics in order, each with a Hindi name and syllabus items', async () => {
  const rows = await t.owner(`
    select t.slug, t.name_hi, (select count(*)::int from syllabus_subtopics ss where ss.topic_id = t.id) as items
    from topics t join subjects s on s.id = t.subject_id where s.slug = 'networking' order by t.sort_order`);
  assert.deepEqual(rows.map((r) => r.slug), ['network-basics', 'transmission-media', 'devices', 'osi-tcpip', 'protocols-ports',
    'ip-addressing', 'wireless-mobile', 'commands-troubleshooting', 'internet', 'email-communication']);
  for (const r of rows) {
    assert.ok(r.name_hi, `${r.slug} has a Hindi name`);
    assert.ok(r.items >= 1, `${r.slug} can be ticked off in the syllabus`);
  }
});

test('re-tagging moves questions, answers, revision items and topic totals; unmatched questions stay', async () => {
  const devices = await topicId('devices');
  const wireless = await topicId('wireless-mobile');
  const qs = await t.questions('networking', 4, { topic: 'devices', negative: 0 });
  await t.link();
  // Three are about Wi-Fi (a wireless-mobile rule matches); one says nothing a rule knows, so it keeps its topic.
  const stems = ['What is an SSID?', 'Which Wi-Fi security option is the strongest?', 'Bluetooth works in which frequency band?', 'Question with no keyword'];
  for (const [i, q] of qs.entries()) await t.owner(`update question_versions set stem_en = $2 where id = $1`, [q.vid, stems[i]]);

  // The student answers all four in a practice test: first two wrong, last two right.
  const [{ id }] = await t.as(student, `select start_attempt('trade', (select subject_id from topics where id = $1), $1, 'practice', 4, false) as id`, [devices]);
  const aq = await t.owner(`select question_version_id as vid, position from attempt_questions where attempt_id = $1 order by position`, [id]);
  const wrongVids = new Set(aq.filter((q) => [qs[0].vid, qs[1].vid].includes(q.vid)).map((q) => q.vid));
  for (const q of aq) await t.as(student, `select reveal_answer($1, $2, $3)`, [id, q.vid, wrongVids.has(q.vid) ? 'A' : 'B']);
  await t.as(student, `select submit_attempt($1)`, [id]);
  const stat = async (topic) => (await t.owner(`select attempted, correct from topic_stats where user_id = $1 and topic_id = $2`, [student.id, topic]))[0] ?? { attempted: 0, correct: 0 };
  assert.deepEqual(await stat(devices), { attempted: 4, correct: 2 });

  await t.db.exec(migration);

  const topicOf = async (qid) => (await t.owner(`select topic_id from questions where id = $1`, [qid]))[0].topic_id;
  for (const q of qs.slice(0, 3)) assert.equal(await topicOf(q.id), wireless);
  assert.equal(await topicOf(qs[3].id), devices, 'no rule matched, so it keeps its topic');

  assert.deepEqual(await stat(wireless), { attempted: 3, correct: 1 });
  assert.deepEqual(await stat(devices), { attempted: 1, correct: 1 });
  const moved = await t.owner(`select count(*)::int n from attempt_questions where attempt_id = $1 and topic_id = $2`, [id, wireless]);
  assert.equal(moved[0].n, 3);
  const reviews = await t.owner(`select topic_id from review_items where user_id = $1 and kind = 'question'`, [student.id]);
  assert.ok(reviews.length >= 2 && reviews.every((r) => r.topic_id === wireless), 'the wrong answers follow their questions to the new topic');

  // Running it again changes nothing.
  await t.db.exec(migration);
  assert.deepEqual(await stat(wireless), { attempted: 3, correct: 1 });
  assert.deepEqual(await stat(devices), { attempted: 1, correct: 1 });
});
