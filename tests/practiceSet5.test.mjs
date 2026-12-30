import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

// Practice Set 5: five papers of 100 new questions across every subject, weighted to the thinnest topics.
const root = new URL('../', import.meta.url);
const NAMES = ['general', 'hardware', 'programming', 'office', 'it'];
const banks = NAMES.map((n) => ({
  name: n,
  sql: readFileSync(new URL(`supabase/question-banks/practice-5-${n}.sql`, root), 'utf8'),
  ...JSON.parse(readFileSync(new URL(`supabase/question-banks/practice-5-${n}.json`, root), 'utf8')),
}));
const all = banks.flatMap((b) => b.questions);

let t;
before(async () => { t = await createDb(); });

test('500 well-formed questions, with no stem repeated in any set', () => {
  assert.equal(all.length, 500);
  for (const b of banks) assert.equal(b.questions.length, 100, b.name);
  assert.equal(new Set(all.map((q) => q.stem_en.toLowerCase().trim())).size, 500, 'no repeated stems');
  for (const q of all) {
    assert.equal(q.options.length, 4);
    assert.deepEqual(q.options.map((o) => o.key), ['A', 'B', 'C', 'D']);
    assert.equal(new Set(q.options.map((o) => o.en)).size, 4, `options differ: ${q.stem_en}`);
    assert.ok(q.options.some((o) => o.key === q.correct));
    assert.ok(q.explanation_en.length >= 30, q.stem_en);
    assert.equal(q.marks, 1);
    assert.equal(q.negative_marks, 0);
    assert.ok(q.difficulty >= 1 && q.difficulty <= 4);
  }
  // The right answer is spread across the four positions in each set.
  for (const b of banks) for (const k of 'ABCD') assert.equal(b.questions.filter((q) => q.correct === k).length, 25, `${b.name} ${k}`);
});

test('every subject gets questions, with most going to the thinnest topics', () => {
  const by = (s) => all.filter((q) => q.subject === s).length;
  for (const s of ['reasoning', 'maths-science', 'general-knowledge', 'basic-computer', 'computer-hardware', 'java', 'python',
    'javascript', 'html-css', 'mysql', 'os-hardware', 'spreadsheets', 'word-ppt', 'ecommerce', 'ai-tools', 'cloud-sdlc',
    'cyber-security', 'networking']) assert.ok(by(s) >= 10, s);
  assert.equal(by('java'), 25);
  assert.equal(all.filter((q) => q.topic === 'powershell').length, 15);
  assert.equal(all.filter((q) => q.subject === 'ai-tools').length, 20);
});

test('each set loads as one published paper, once, with every topic found', async () => {
  // The Java subject comes from the bharat-notes-6 bank, as on the live database.
  const notes6 = readFileSync(new URL('supabase/question-banks/bharat-notes-6.sql', root), 'utf8');
  await t.db.exec(notes6.split('\n-- Notes Practice 6')[0]);
  for (const b of banks) {
    await t.db.exec(b.sql);
    const rows = await t.owner(`
      select v.stem_en, k.correct_key, s.slug subject, tp.slug topic, q.status, v.negative_marks::float neg, q.track, s.track s_track
      from questions q join question_versions v on v.id = q.current_version_id
      join question_keys k on k.question_version_id = v.id join topics tp on tp.id = q.topic_id
      join subjects s on s.id = q.subject_id join papers p on p.id = q.paper_id where p.title = $1`, [b.title]);
    assert.equal(rows.length, 100, b.name);
    const want = new Map(b.questions.map((q) => [q.stem_en, q]));
    for (const r of rows) {
      const q = want.get(r.stem_en);
      assert.ok(q, r.stem_en);
      assert.equal(r.correct_key, q.correct);
      assert.equal(`${r.subject}/${r.topic}`, `${q.subject}/${q.topic}`);
      assert.equal(r.status, 'published');
      assert.equal(r.neg, 0);
      assert.equal(r.track, r.s_track);
    }
    await t.db.exec(b.sql);
    const [{ n }] = await t.owner(`select count(*)::int n from questions q join papers p on p.id = q.paper_id where p.title = $1`, [b.title]);
    assert.equal(n, 100, `running ${b.name} again adds nothing`);
  }
});
