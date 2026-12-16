import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

// Loads the real content files, so a wrong topic name or a broken build is caught before it reaches the live database.
let t, admin, student;
const file = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const SETS = ['2024-09-30-shift-2', '2024-10-01-shift-1', '2024-10-01-shift-2', 'gap-set-1'];

before(async () => {
  t = await createDb();
  [admin, student] = [await t.user('admin', { admin: true }), await t.user('student')];
  await t.owner('select 1');
  // bharat-notes-6 also adds the Java, cloud and e-commerce subjects.
  for (const f of ['supabase/question-banks/bharat-notes-6.sql', 'content/notes/publish.sql', 'content/flashcards/publish.sql', ...SETS.map((s) => `supabase/question-banks/${s}.sql`)]) await t.db.exec(file(f));
});

test('the new question sets load as drafts, once', async () => {
  const count = async () => (await t.owner(`select count(*)::int as n, count(*) filter (where status = 'draft')::int as d from questions where source_year = 2024 or source like 'Most asked%'`))[0];
  assert.deepEqual(await count(), { n: 300, d: 300 });
  for (const s of SETS) await t.db.exec(file(`supabase/question-banks/${s}.sql`));
  assert.deepEqual(await count(), { n: 300, d: 300 }, 'running the files again adds nothing');
  assert.deepEqual(await t.owner(`select kind, exam_year from papers where title like 'Based on%' group by 1, 2`), [{ kind: 'previous_year', exam_year: 2024 }]);
  assert.equal((await t.as(student, `select id from questions where source_year = 2024 or source like 'Most asked%'`)).length, 0, 'students cannot see drafts');
});

test('publishing a past paper opens it, and Hindi drafts wait for approval', async () => {
  const [{ id: paper }] = await t.owner(`select id from papers where exam_shift = '30 Sep, shift 2'`);
  await t.as(admin, `select admin_set_paper_status($1, 'published')`, [paper]);
  assert.equal((await t.as(student, `select id from questions where source_year = 2024`)).length, 73);
  const list = (await t.as(admin, `select admin_hindi_list('draft', null, 10, 0) as r`))[0].r;
  assert.equal(list.draft, 73);
  const row = list.rows[0];
  const options = Object.fromEntries(row.options.map((o) => [o.key, o.hi]));
  await t.as(admin, `select admin_save_hindi($1, $2::jsonb, true)`, [row.version_id, JSON.stringify({ stem_hi: row.stem_hi, options, explanation_hi: row.explanation_hi })]);
  assert.equal((await t.as(admin, `select admin_hindi_list('draft', null, 10, 0) as r`))[0].r.draft, 72);
});

test('notes and flashcards load for every topic', async () => {
  const [r] = await t.owner(`select (select count(*)::int from notes where official) as notes, (select count(distinct topic_id)::int from flashcards where status = 'published') as decks`);
  assert.deepEqual(r, { notes: 55, decks: 55 });
});
