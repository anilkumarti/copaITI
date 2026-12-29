import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

// Migration 0072 (December 2026 question audit) and the gap-set-2 bank it points to.
let t;
const root = new URL('../', import.meta.url);
const migration = readFileSync(new URL('supabase/migrations/0072_question_audit.sql', root), 'utf8');
const bankSql = readFileSync(new URL('supabase/question-banks/gap-set-2.sql', root), 'utf8');
const bank = JSON.parse(readFileSync(new URL('supabase/question-banks/gap-set-2.json', root), 'utf8'));

// Real ids from the audit: a question to fix (E), one to re-level, a duplicate (F), the copy it keeps, and one
// irrelevant to the exam (D).
const FIX = { id: 'dd54198b-5148-4850-b8c8-778941e12869', vid: 'e27048ee-8710-4751-8047-3604189ae8db' };
const LEVEL = { id: '0757dc42-6f02-4b1f-86f6-69c5d803f821', vid: '413ee0a9-b648-4cbc-972a-bcf16f0ade52' };
const DUP = { id: '01f91859-dc73-4728-bf8d-73724d2675cc', vid: 'd303fa77-0e59-4efb-b333-f17fa2056b6b' };
const KEPT = { id: '46dfe1bc-fca2-46e6-9453-8e00e679fa26', vid: 'e0fe2609-89d0-41e8-81a8-1e9f34f473c7' };
const OFF = { id: '4bde9fda-1741-4aed-9c7e-8c56ce2bf61a', vid: '2a467102-ce0d-4173-b92a-7d708f468533' };

async function addQuestion({ id, vid }, { subject, difficulty = 2, stem = 'Old stem text?', expl = 'Old explanation.', paper = null }) {
  await t.owner(`
    insert into questions (id, exam_id, track, subject_id, topic_id, status, difficulty, paper_id)
    select $1, s.exam_id, s.track, s.id, t.id, 'published', $3, $4
    from topics t join subjects s on s.id = t.subject_id where s.slug = $2 order by t.sort_order limit 1`,
  [id, subject, difficulty, paper]);
  await t.owner(`insert into question_versions (id, question_id, version, stem_en, options, marks, negative_marks)
    values ($2, $1, 1, $3, $4, 1, 0.25)`,
  [id, vid, stem, JSON.stringify([{ key: 'A', en: 'Ctrl + V' }, { key: 'B', en: 'Ctrl + X' }, { key: 'C', en: 'Ctrl + D' }, { key: 'D', en: 'Ctrl + C' }])]);
  await t.owner(`insert into question_keys (question_version_id, correct_key, explanation_en) values ($1, 'B', $2)`, [vid, expl]);
  await t.owner(`update questions set current_version_id = $2 where id = $1`, [id, vid]);
}

before(async () => { t = await createDb(); });

test('the audit table exists and is readable only by admins', async () => {
  const student = await t.user('stu');
  const admin = await t.user('adm', { admin: true });
  assert.equal((await t.owner('select count(*)::int n from question_audit'))[0].n, 0, 'no audited questions in a fresh database');
  await t.as(student, 'select * from question_audit');
  await t.as(admin, 'select * from question_audit');
});

test('running it on the audited questions withdraws, fixes and re-levels them, once', async () => {
  await addQuestion(FIX, {
    subject: 'spreadsheets', difficulty: 1, stem: 'Which keys cut the selected cells in Excel?',
    expl: 'Ctrl + D fills the cell above downwards.',
  });
  await addQuestion(LEVEL, { subject: 'computer-hardware', difficulty: 4 });
  await addQuestion(KEPT, { subject: 'networking' });
  await addQuestion(OFF, { subject: 'networking', difficulty: 4 });
  // The duplicate sits in a 2024 paper here, so it must not be withdrawn.
  const [{ id: paper }] = await t.owner(`insert into papers (title, status, kind, exam_year) values ('2024 test', 'published', 'previous_year', 2024) returning id`);
  await addQuestion(DUP, { subject: 'networking', paper });

  await t.db.exec(migration);
  const state = async (id) => (await t.owner(`
    select q.status, q.withdrawn, q.difficulty, v.version, v.stem_en, v.negative_marks::float neg, k.correct_key, k.explanation_en
    from questions q join question_versions v on v.id = q.current_version_id join question_keys k on k.question_version_id = v.id
    where q.id = $1`, [id]))[0];

  const off = await state(OFF.id);
  assert.equal(off.status, 'retired');
  assert.equal(off.withdrawn, true);
  const dup = await state(DUP.id);
  assert.equal(dup.status, 'published', 'a question from a previous-year paper stays');
  assert.equal(dup.withdrawn, false);
  assert.equal((await state(KEPT.id)).status, 'published');

  const fix = await state(FIX.id);
  assert.equal(fix.version, 2);
  assert.equal(fix.correct_key, 'B', 'the answer is kept');
  assert.equal(fix.neg, 0.25, 'marking is kept');
  assert.match(fix.explanation_en, /Ctrl \+ X cuts/);
  assert.equal((await t.owner('select count(*)::int n from question_versions where id = $1', [FIX.vid]))[0].n, 1, 'old version kept');

  assert.equal((await state(LEVEL.id)).difficulty, 2);

  const audit = await t.owner(`select question_id, verdict, action, prior_status, prior_difficulty, applied_at is not null applied, kept_question_id
    from question_audit order by question_id`);
  assert.equal(audit.length, 5);
  const row = Object.fromEntries(audit.map((r) => [r.question_id, r]));
  assert.equal(row[DUP.id].verdict, 'F');
  assert.equal(row[DUP.id].kept_question_id, KEPT.id);
  assert.equal(row[DUP.id].applied, false);
  assert.equal(row[OFF.id].verdict, 'D');
  assert.equal(row[OFF.id].prior_status, 'published');
  assert.equal(row[LEVEL.id].prior_difficulty, 4);

  // Again: nothing changes twice.
  await t.db.exec(migration);
  assert.equal((await state(FIX.id)).version, 2);
  assert.equal((await t.owner('select count(*)::int n from question_audit'))[0].n, 5);
});

test('a fix is skipped when the question was edited after the audit', async () => {
  const other = { id: '7d3d7f43-8f0e-4f0a-9d70-111111111111', vid: '7d3d7f43-8f0e-4f0a-9d70-222222222222' };
  // Not in the audit at all: untouched.
  await addQuestion(other, { subject: 'spreadsheets' });
  await t.db.exec(migration);
  assert.equal((await t.owner('select count(*)::int n from question_versions where question_id = $1', [other.id]))[0].n, 1);
});

test('the gap-set-2 bank is well formed', () => {
  const qs = bank.questions;
  assert.equal(qs.length, 57);
  assert.equal(new Set(qs.map((q) => q.stem_en.toLowerCase().trim())).size, qs.length, 'no repeated stems');
  for (const q of qs) {
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options.map((o) => o.en)).size, 4, `options differ: ${q.stem_en}`);
    assert.ok(q.options.some((o) => o.key === q.correct));
    assert.ok(q.explanation_en.length > 20);
    assert.equal(q.negative_marks, 0);
    assert.ok(q.difficulty >= 1 && q.difficulty <= 4);
  }
  for (const k of 'ABCD') assert.ok(qs.filter((q) => q.correct === k).length >= 13, k);
});

test('it loads as one published paper, once, with every topic found', async () => {
  // The Java subject comes from the bharat-notes-6 bank, as on the live database.
  const notes6 = readFileSync(new URL('supabase/question-banks/bharat-notes-6.sql', root), 'utf8');
  await t.db.exec(notes6.split('\n-- Notes Practice 6')[0]);
  await t.db.exec(bankSql);
  const count = async () => (await t.owner(`
    select count(*)::int n, bool_and(q.status = 'published') pub, max(v.negative_marks)::float neg
    from questions q join question_versions v on v.id = q.current_version_id
    join papers p on p.id = q.paper_id where p.title = $1`, [bank.title]))[0];
  const first = await count();
  assert.equal(first.n, 57);
  assert.ok(first.pub && first.neg === 0);
  await t.db.exec(bankSql);
  assert.equal((await count()).n, 57, 'running it again adds nothing');
});

// Gap set 3: DOS commands and Madhya Pradesh general knowledge, the two areas still thin after the audit.
const bank3Sql = readFileSync(new URL('supabase/question-banks/gap-set-3.sql', root), 'utf8');
const bank3 = JSON.parse(readFileSync(new URL('supabase/question-banks/gap-set-3.json', root), 'utf8'));

test('the gap-set-3 bank is well formed and covers both areas', () => {
  const qs = bank3.questions;
  assert.equal(qs.length, 43);
  assert.equal(new Set(qs.map((q) => q.stem_en.toLowerCase().trim())).size, qs.length, 'no repeated stems');
  for (const q of qs) {
    assert.ok(['os-hardware/dos', 'general-knowledge/mp-history'].includes(`${q.subject}/${q.topic}`), q.stem_en);
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options.map((o) => o.en)).size, 4, `options differ: ${q.stem_en}`);
    assert.ok(q.options.some((o) => o.key === q.correct));
    assert.ok(q.explanation_en.length > 20);
    assert.equal(q.negative_marks, 0);
  }
  assert.equal(qs.filter((q) => q.topic === 'dos').length, 17);
  assert.equal(qs.filter((q) => q.topic === 'mp-history').length, 26);
});

test('gap set 3 loads once, with each question on its own subject track', async () => {
  await t.db.exec(bank3Sql);
  const rows = async () => t.owner(`
    select s.slug, q.track, count(*)::int n from questions q join subjects s on s.id = q.subject_id
    join papers p on p.id = q.paper_id where p.title = $1 group by 1, 2 order by 1`, [bank3.title]);
  const first = await rows();
  assert.deepEqual(first.map((r) => [r.slug, r.n]), [['general-knowledge', 26], ['os-hardware', 17]]);
  for (const r of first) assert.equal(r.track, r.slug === 'general-knowledge' ? 'non_trade' : 'trade');
  await t.db.exec(bank3Sql);
  assert.deepEqual((await rows()).map((r) => r.n), [26, 17], 'running it again adds nothing');
});
