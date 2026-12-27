import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';
import { readNoteQuestion } from '../lib/noteQuiz.ts';

// 0068: official exam notes for the seven networking topics that had none.
let t, admin;
const migration = readFileSync(new URL('../supabase/migrations/0068_networking_notes.sql', import.meta.url), 'utf8');
const NEW = ['network-basics', 'transmission-media', 'protocols-ports', 'ip-addressing', 'wireless-mobile', 'commands-troubleshooting', 'email-communication'];

before(async () => {
  t = await createDb();
  admin = await t.user('admin', { admin: true });
});

const notes = () => t.owner(`
  select t.slug, n.title, n.body, n.official, n.author_id, n.status from notes n
  join topics t on t.id = n.topic_id join subjects s on s.id = t.subject_id where s.slug = 'networking' order by t.sort_order`);

test('adds one official note to each new networking topic, once', async () => {
  // The test database has no admin when migrations first run, so nothing was added then.
  assert.equal((await notes()).length, 0);
  await t.db.exec(migration);
  const rows = await notes();
  assert.deepEqual(rows.map((r) => r.slug), NEW);
  for (const r of rows) {
    assert.equal(r.official, true, `${r.slug} is official`);
    assert.equal(r.author_id, admin.id);
    assert.equal(r.status, 'published');
    assert.match(r.title, /: exam notes$/);
  }
  await t.db.exec(migration);
  assert.equal((await notes()).length, 7, 'running it again adds nothing');
});

test('each note has the usual sections and its practice questions work as tap-to-answer', async () => {
  for (const r of await notes()) {
    assert.match(r.body, /^> \*\*Exam focus:\*\*/, `${r.slug} opens with the exam focus box`);
    for (const h of ['Asked in past papers', 'Easily confused', 'Memory aids', 'One-minute revision', 'Practice questions', 'Sources']) {
      assert.ok(r.body.includes(`${h}`), `${r.slug} has "${h}"`);
    }
    const lines = r.body.split('\n');
    const heads = lines.map((l, i) => (/^\*\*Q\d/.test(l) ? i : -1)).filter((i) => i >= 0);
    assert.ok(heads.length >= 8, `${r.slug} has at least 8 questions`);
    for (const i of heads) assert.ok(readNoteQuestion(lines, i), `${r.slug}: question at line ${i + 1} parses`);
  }
});
