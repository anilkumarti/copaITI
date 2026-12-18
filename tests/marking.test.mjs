import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

let t, student, other, guest, admin, subject;
const BLUEPRINT = {
  'os-hardware': 9, 'computer-hardware': 8, networking: 13, 'word-ppt': 13, spreadsheets: 9, 'cyber-security': 7, 'html-css': 3,
  mysql: 4, javascript: 2, python: 2, 'cloud-sdlc': 2, ecommerce: 1, 'general-knowledge': 6, 'basic-computer': 6, reasoning: 6,
};

before(async () => {
  t = await createDb();
  [student, other, guest, admin] = [await t.user('student'), await t.user('other'), await t.user('guest', { guest: true }), await t.user('admin', { admin: true })];
  for (const [slug, n] of Object.entries(BLUEPRINT)) await t.questions(slug, n + 5);
  await t.questions('maths-science', 6, { topic: 'arithmetic' });
  await t.questions('maths-science', 6, { topic: 'science' });
  await t.questions('ai-tools', 5);
  await t.link();
  [subject] = await t.owner(`select id, track from subjects where slug = 'networking'`);
});

const start = async (u, mode, count = 4, negative = false) =>
  (await t.as(u, `select start_attempt($1, $2, null, $3, $4, $5) as id`, [subject.track, subject.id, mode, count, negative]))[0].id;
const vids = async (a) => (await t.owner(`select question_version_id as v from attempt_questions where attempt_id = $1 order by position`, [a])).map((r) => r.v);
const answer = (u, a, v, key, ms = 0) => t.as(u, `
  insert into attempt_answers (attempt_id, question_version_id, user_id, selected_key, time_spent_ms) values ($1, $2, $3, $4, $5)
  on conflict (attempt_id, question_version_id) do update set selected_key = excluded.selected_key, time_spent_ms = excluded.time_spent_ms`, [a, v, u.id, key, ms]);
const reveal = async (u, a, v, key = null) => (await t.as(u, `select * from reveal_answer($1, $2, $3)`, [a, v, key]))[0];
const submit = async (u, a) => (await t.as(u, `select submit_attempt($1) as r`, [a]))[0].r;

test('correct, wrong and blank answers are marked, with no negative marks by default', async () => {
  const a = await start(student, 'practice');
  const v = await vids(a);
  await answer(student, a, v[0], 'B');
  await answer(student, a, v[1], 'A');
  await answer(student, a, v[2], null);
  const r = await submit(student, a);
  assert.deepEqual([Number(r.score), Number(r.max_score), r.correct, r.incorrect, r.unattempted, Number(r.accuracy)], [1, 4, 1, 1, 2, 50]);
  assert.deepEqual(await submit(student, a), r, 'submitting twice changes nothing');
});

test('negative marks apply only when the student turns them on', async () => {
  const a = await start(student, 'practice', 4, true);
  const v = await vids(a);
  await answer(student, a, v[0], 'B');
  await answer(student, a, v[1], 'A');
  assert.equal(Number((await submit(student, a)).score), 0.75);
});

test('answer time is saved, and impossible times are refused', async () => {
  const a = await start(student, 'practice');
  const [v] = await vids(a);
  await answer(student, a, v, 'B', 31000);
  const [row] = await t.owner(`select time_spent_ms from attempt_answers where attempt_id = $1`, [a]);
  assert.equal(row.time_spent_ms, 31000);
  await assert.rejects(answer(student, a, v, 'B', -5), /attempt_answers_time_chk/);
});

test('changing an answer after seeing the key does not earn the mark', async () => {
  const a = await start(student, 'practice');
  const v = await vids(a);
  const seen = await reveal(student, a, v[0], 'A');
  assert.equal(seen.correct_key, 'B');
  assert.equal(seen.locked_key, 'A');
  await answer(student, a, v[0], 'B');
  assert.equal((await reveal(student, a, v[0], 'B')).locked_key, 'A', 'asking again keeps the first answer');
  await reveal(student, a, v[1], 'B');                       // right before looking
  await t.as(student, `delete from attempt_answers where attempt_id = $1 and question_version_id = $2`, [a, v[1]]);
  await reveal(student, a, v[2]);                            // looked without answering
  await answer(student, a, v[2], 'B');
  const r = await submit(student, a);
  assert.deepEqual([r.correct, r.incorrect, r.unattempted], [1, 1, 2]);
});

test('reveal uses the saved answer when the app sends none, and rejects unknown options', async () => {
  const a = await start(student, 'practice');
  const v = await vids(a);
  await answer(student, a, v[0], 'C');
  assert.equal((await t.as(student, `select * from reveal_answer(p_attempt => $1, p_question_version => $2)`, [a, v[0]]))[0].locked_key, 'C');
  await assert.rejects(reveal(student, a, v[1], 'Z'), /unknown option/);
});

test('a browser cannot mark its own answer correct', async () => {
  const a = await start(student, 'practice');
  const v = await vids(a);
  await t.as(student, `insert into attempt_answers (attempt_id, question_version_id, user_id, selected_key, is_correct) values ($1, $2, $3, null, true), ($1, $4, $3, 'A', true)`, [a, v[0], student.id, v[1]]);
  await submit(student, a);
  const rows = await t.owner(`select is_correct from attempt_answers where attempt_id = $1 and is_correct`, [a]);
  assert.equal(rows.length, 0);
});

test('keys stay hidden during exams and from other students', async () => {
  const a = await start(student, 'exam');
  const [v] = await vids(a);
  await assert.rejects(reveal(student, a, v, 'A'), /practice attempts/);
  await assert.rejects(answer(student, a, v, 'A'), /row-level security/, 'the clock has not started');
  await t.as(student, `select * from begin_exam($1)`, [a]);
  await answer(student, a, v, 'B');
  assert.equal((await t.as(student, `select * from question_keys`)).length, 0);
  await assert.rejects(t.as(student, `select * from get_result($1)`, [a]), /not available/);
  await assert.rejects(submit(other, a), /not found/);
  const p = await start(student, 'practice');
  await assert.rejects(reveal(other, p, (await vids(p))[0]), /practice attempts/);
  await submit(student, a);
  await assert.rejects(answer(student, a, v, 'C'), /row-level security/, 'submitted answers are final');
});

test('full mock: 75 trade then 25 general in 2 hours, split as planned', async () => {
  // Java has no questions here, so its two places are filled by another trade subject.
  const mock = async () => (await t.as(student, `select start_full_mock() as id`))[0].id;
  const a = await mock();
  const [row] = await t.owner(`select mode, track, negative_marks, duration_sec, deadline from attempts where id = $1`, [a]);
  assert.deepEqual(row, { mode: 'exam', track: 'full', negative_marks: false, duration_sec: 7200, deadline: null });
  const qs = await t.owner(`select aq.position, s.slug, s.track, tp.slug as topic from attempt_questions aq join subjects s on s.id = aq.subject_id join topics tp on tp.id = aq.topic_id where attempt_id = $1 order by position`, [a]);
  assert.equal(qs.length, 100);
  assert.ok(qs.slice(0, 75).every((q) => q.track === 'trade') && qs.slice(75).every((q) => q.track === 'non_trade'));
  const count = (f) => qs.filter(f).length;
  for (const [slug, n] of Object.entries(BLUEPRINT)) assert.ok(count((q) => q.slug === slug) >= n, slug);
  assert.equal(count((q) => q.topic === 'arithmetic'), 4);
  assert.equal(count((q) => q.topic === 'science'), 3);
  assert.equal(count((q) => q.slug === 'ai-tools'), 0);

  assert.equal(await mock(), a, 'an unfinished mock is continued');
  await t.as(student, `select * from begin_exam($1)`, [a]);
  const v = await vids(a);
  await answer(student, a, v[0], 'B');
  await answer(student, a, v[99], 'A');
  const r = await submit(student, a);
  assert.deepEqual([Number(r.score), Number(r.max_score), r.incorrect, r.unattempted], [1, 100, 1, 98]);

  const b = await mock();
  assert.notEqual(b, a);
  const [{ n }] = await t.owner(`select count(*)::int as n from attempt_questions x join attempt_questions y using (question_version_id) where x.attempt_id = $1 and y.attempt_id = $2`, [a, b]);
  const [{ total }] = await t.owner(`select count(*)::int as total from questions q join subjects s on s.id = q.subject_id where q.status = 'published' and s.slug <> 'ai-tools'`);
  assert.ok(n < 100 && total > 100, 'a second mock brings new questions first');
});

test('full mock refuses a short question bank', async () => {
  await t.owner(`update questions set status = 'draft' where track = 'non_trade'`);
  await assert.rejects(t.as(other, `select start_full_mock()`), /not enough published questions/);
  await t.owner(`update questions set status = 'published' where track = 'non_trade'`);
  assert.equal((await t.owner(`select 1 from attempts where user_id = $1 and track = 'full'`, [other.id])).length, 0);
});

test('report, edit, withdraw and restore a question', async () => {
  const a = await start(student, 'practice', 2);
  const [v] = await vids(a);
  const report = (u, att, reason = 'wrong_answer', note = null) => t.as(u, `select report_question($1, 1, $2, $3)`, [att, reason, note]);
  await assert.rejects(report(student, a), /not found/, 'only after submitting');
  await answer(student, a, v, 'A');
  await submit(student, a);
  await report(student, a);
  await report(student, a, 'typo', 'spelling');
  await assert.rejects(report(other, a), /not found/);
  await assert.rejects(report(guest, a), /Sign up/);
  await assert.rejects(t.as(student, `insert into question_reports (question_id, user_id, reason) select id, $1, 'spam' from questions limit 1`, [student.id]), /row-level security/);

  const search = async (u, q, show = 'all') => (await t.as(u, `select admin_search_questions($1, null, $2) as r`, [q, show]))[0].r;
  await assert.rejects(search(student, ''), /admin only/);
  const reported = await search(admin, null, 'reported');
  assert.equal(reported.total, 1, 'the second report replaced the first');
  const q = reported.rows[0];
  assert.equal(q.reports, 1);

  const [{ topic }] = await t.owner(`select topic_id as topic from questions where id = $1`, [q.id]);
  const item = { stem_en: 'A corrected question?', topic_id: topic, difficulty: 3, correct: 'A', explanation_en: 'Fixed.', source_year: 2024, options: [{ key: 'A', en: 'one' }, { key: 'B', en: 'two' }] };
  const save = (u, version, patch = {}) => t.as(u, `select admin_save_question($1, $2, $3, true) as id`, [q.id, version, { ...item, ...patch }]);
  await assert.rejects(save(student, v), /admin only/);
  await assert.rejects(save(admin, v, { correct: 'D' }), /correct option/);
  await assert.rejects(save(admin, v, { correct: undefined }), /correct option/);
  await assert.rejects(save(admin, v, { options: [{ key: 'A', en: 'x' }, { key: 'B', en: 'X ' }] }), /same text/);
  const [{ id: v2 }] = await save(admin, v);
  await assert.rejects(save(admin, v), /Someone else changed/);
  assert.equal((await search(admin, 'corrected')).rows[0].reports, 0, 'saving closed the report');
  const [old] = await t.as(student, `select stem_en, correct_key from get_result($1) where question_no = 1`, [a]);
  assert.equal(old.correct_key, 'B', 'the finished test is unchanged');
  assert.match(old.stem_en, /^Question /);

  // Withdrawing keeps the question readable in tests that already have it.
  const open = (await t.as(student, `select start_attempt('trade', $1, null, 'practice', 100) as id`, [subject.id]))[0].id;
  assert.ok((await vids(open)).includes(v2));
  await t.as(admin, `select admin_withdraw_question($1, true)`, [q.id]);
  assert.equal((await t.as(student, `select id from question_versions where id = $1`, [v2])).length, 1);
  assert.equal((await t.as(other, `select id from question_versions where id = $1`, [v2])).length, 0);
  const next = (await t.as(other, `select start_attempt('trade', $1, null, 'practice', 100) as id`, [subject.id]))[0].id;
  assert.ok(!(await vids(next)).includes(v2));

  const [{ id: paper }] = await t.owner(`insert into papers (title, status) values ('P', 'retired') returning id`);
  await t.owner(`update questions set paper_id = $1 where id = $2`, [paper, q.id]);
  await t.as(admin, `select admin_set_paper_status($1, 'published')`, [paper]);
  const status = async () => (await t.owner(`select status from questions where id = $1`, [q.id]))[0].status;
  assert.equal(await status(), 'retired', 'republishing the paper does not bring it back');
  await t.as(admin, `select admin_withdraw_question($1, false)`, [q.id]);
  assert.equal(await status(), 'published');
});
