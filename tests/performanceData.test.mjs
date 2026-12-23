import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

let t, student, other, hw, net;

before(async () => {
  t = await createDb();
  [student, other] = [await t.user('student'), await t.user('other')];
  await t.questions('computer-hardware', 4);
  await t.questions('networking', 3);
  await t.link();
  [hw] = await t.owner(`select id, track from subjects where slug = 'computer-hardware'`);
  [net] = await t.owner(`select id, track from subjects where slug = 'networking'`);
});

const keyOf = async (v) => (await t.owner(`select correct_key from question_keys where question_version_id = $1`, [v]))[0].correct_key;
// Starts a test of every question in a subject, answers them as `plan` says ('right', 'wrong', 'guess-wrong' or null to skip), submits.
async function take(u, subject, plan, negative = false) {
  const id = (await t.as(u, `select start_attempt($1, $2, null, 'practice', 20, $3) as id`, [subject.track, subject.id, negative]))[0].id;
  const qs = await t.owner(`select question_version_id as v from attempt_questions where attempt_id = $1 order by position`, [id]);
  for (const [i, { v }] of qs.entries()) {
    const p = plan[i];
    if (!p) continue;
    const key = p === 'right' || p === 'guess-right' ? await keyOf(v) : 'Z';
    const conf = p.startsWith('guess') ? 'guessed' : p === 'sure-wrong' ? 'sure' : null;
    await t.as(u, `insert into attempt_answers (attempt_id, question_version_id, user_id, selected_key, confidence) values ($1, $2, $3, $4, $5)`, [id, v, u.id, key, conf]);
  }
  await t.as(u, `select submit_attempt($1)`, [id]);
  return id;
}
const perf = async (u, slug) => (await t.as(u, `select subject_performance($1) as d`, [slug]))[0].d;

test('subject_performance returns only this student, only this subject, with real answers and mistakes', async () => {
  await take(student, hw, ['right', 'wrong', 'guess-wrong', null], true);
  await take(student, net, ['right', 'right', 'right']);
  const d = await perf(student, 'computer-hardware');
  assert.equal(d.subject.slug, 'computer-hardware');
  assert.ok(d.topics.length > 0);
  assert.equal(d.tests.length, 1, 'the networking test is not included');
  assert.equal(d.tests[0].negative, true);
  assert.equal(d.answers.length, 4);
  const states = d.answers.map((a) => a[4]).sort();
  assert.deepEqual(states, [0, 1, 1, 2]);
  assert.equal(d.answers.filter((a) => a[5] === 3).length, 1, 'the guess is kept');
  assert.ok(d.answers.every((a) => a[2] >= 0), 'every answer maps to a syllabus topic');
  assert.ok(d.answers.filter((a) => a[4] === 1).every((a) => Number(a[7]) > 0), 'wrong answers carry the negative mark of that test');
  assert.equal(d.mistakes.length, 2);
  assert.ok(d.mistakes.every((m) => m.stem && m.correct && m.chosen === 'Z'));

  const empty = await perf(other, 'computer-hardware');
  assert.deepEqual([empty.tests, empty.answers, empty.mistakes], [[], [], []], "another student sees none of it");
  assert.equal(await perf(student, 'no-such-subject'), null);
});

test('subject_performance counts sure-but-wrong answers and lucky guesses (migration 0061)', async () => {
  const u = await t.user('third');
  await take(u, hw, ['sure-wrong', 'guess-right', 'right', 'wrong']);
  const d = await perf(u, 'computer-hardware');
  assert.equal(d.mistakes.length, 3, 'two wrong answers and one lucky guess');
  assert.equal(d.mistakes.filter((m) => m.sure_wrong === 1).length, 1);
  assert.equal(d.mistakes.filter((m) => m.lucky === 1).length, 1);
  assert.equal(d.mistakes.find((m) => m.lucky === 1).chosen, null, 'a lucky guess has no wrong answer');
});

test('each topic says how many mistakes are waiting in the revision queue', async () => {
  const d = await perf(student, 'computer-hardware');
  const queued = (await t.as(student, `select count(*)::int as n from mistake_questions() m where m.subject_id = $1`, [hw.id]))[0].n;
  assert.equal(d.topics.reduce((s, x) => s + x.fix, 0), queued);
  assert.ok(queued > 0, 'the wrong answers went into the revision queue');
});
