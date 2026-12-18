// Syllabus tracker: every topic can be ticked, and completion is weighted by the exam weightage.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';
import { syllabusProgress, topicShares, weightOf, subjectImportance } from '../lib/examWeights.ts';

let t, student, other;
before(async () => {
  t = await createDb();
  [student, other] = [await t.user('student'), await t.user('other')];
});

const allTopics = () => t.owner(`select s.slug as subject, t.slug as topic, t.id, (select count(*)::int from syllabus_subtopics x where x.topic_id = t.id) as subs
  from topics t join subjects s on s.id = t.subject_id order by s.sort_order, t.sort_order`);

test('every topic has a checklist, so every topic can be ticked off and unticked', async () => {
  const rows = await allTopics();
  assert.ok(rows.length >= 50);
  assert.deepEqual(rows.filter((r) => r.subs === 0).map((r) => `${r.subject}/${r.topic}`), []);
  const cpu = rows.find((r) => r.subject === 'computer-hardware' && r.topic === 'cpu');
  await t.as(student, `select syllabus_set_topic_status($1, 'done')`, [cpu.id]);
  const done = await t.owner(`select count(*)::int as n from syllabus_progress p join syllabus_subtopics x on x.id = p.subtopic_id where p.user_id = $1 and x.topic_id = $2 and p.status = 'done'`, [student.id, cpu.id]);
  assert.equal(done[0].n, cpu.subs);
  const others = await t.owner(`select count(*)::int as n from syllabus_progress where user_id = $1`, [other.id]);
  assert.equal(others[0].n, 0, 'ticks belong to one student only');
  await t.as(student, `select syllabus_set_topic_status($1, 'not_started')`, [cpu.id]);
  assert.equal((await t.owner(`select count(*)::int as n from syllabus_progress where user_id = $1`, [student.id]))[0].n, 0);
});

test('topic shares add up to 100, never invent a topic figure, and count only topics', async () => {
  const rows = await allTopics();
  const shares = topicShares(rows);
  const sum = [...shares.values()].reduce((a, s) => a + s.share, 0);
  assert.ok(Math.abs(sum - 100) < 1e-9, `sum ${sum}`);
  assert.equal(shares.get('ai-tools/basics').share, 0);
  assert.equal(shares.get('word-ppt/word').basis, 'figure');
  // MySQL has no reliable topic split: equal shares of its 4, labelled as the fallback, and shown as not available.
  assert.equal(shares.get('mysql/queries').basis, 'equal-share');
  assert.equal(shares.get('mysql/queries').share, shares.get('mysql/ddl-dml').share);
  assert.equal(weightOf('mysql', 'queries').label, 'Weightage not officially available');
  // The general part comes from the board's labels in the 2024 papers.
  assert.equal(weightOf('maths-science', 'arithmetic').kind, 'paper');
  assert.equal(weightOf('maths-science', 'arithmetic').label, '4% · 4 Qs');
  assert.equal(weightOf('networking').label, '≈13% · about 13 Qs');
  assert.equal(subjectImportance('word-ppt').importance, 'high');
  assert.equal(shares.get('os-hardware/powershell').importance, 'low');

  const none = syllabusProgress(rows.map((r) => ({ ...r, done: false })));
  assert.equal(none.pct, 0);
  const all = syllabusProgress(rows.map((r) => ({ ...r, done: true })));
  assert.equal(all.pct, 100);
  const some = syllabusProgress(rows.map((r) => ({ ...r, done: r.subject === 'word-ppt' || r.subject === 'networking' })));
  assert.equal(some.pct, 26, 'word processing 13 + networking 13');
  assert.equal(some.bySubject.get('word-ppt').pct, 100);
  const notAll = syllabusProgress(rows.map((r, i) => ({ ...r, done: i > 0 })));
  assert.ok(notAll.pct < 100, '100% only when every topic is ticked');
});
