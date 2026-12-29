import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

// December 2026 notes review: the official .md notes stay free of text the renderer would show literally,
// and 0074 fixes the three notes that live only in the database, once.
const root = new URL('../', import.meta.url);
const notesDir = new URL('content/notes/', root);
const migration = readFileSync(new URL('supabase/migrations/0074_notes_review.sql', root), 'utf8');
const mdNotes = readdirSync(notesDir).filter((f) => f.endsWith('.md'))
  .map((f) => ({ f, body: readFileSync(new URL(f, notesDir), 'utf8') }));

test('official notes have no HTML entities or escaped list numbers (the renderer shows them as typed)', () => {
  assert.ok(mdNotes.length >= 50);
  for (const { f, body } of mdNotes) {
    const prose = body.replace(/`[^`\n]*`/g, ''); // code examples such as `&nbsp;` are meant literally
    assert.doesNotMatch(prose, /&#x?[0-9a-f]+;|&nbsp;/i, `${f} has an HTML entity`);
    assert.doesNotMatch(body, /^\s*\d+\\\./m, `${f} has an escaped list number`);
  }
});

test('official notes carry the review corrections', () => {
  const all = Object.fromEntries(mdNotes.map(({ f, body }) => [f, body]));
  assert.doesNotMatch(all['networking-devices.md'], /RJ-11\*\* \(smaller, 4 or 6 positions\)/);
  assert.match(all['networking-devices.md'], /6P2C \/ 6P4C/);
  assert.doesNotMatch(all['spreadsheets-power-query.md'], /eXchange/, '.pbix is not an acronym');
  assert.match(all['cloud-sdlc-cloud.md'], /\*\*OpenStack\*\*/);
  assert.match(all['cyber-security-it-act.md'], /DPDP Act 2023 removes 43A/);
  assert.match(all['javascript-basics.md'], /getMonth\(\)` counts from 0/);
  assert.match(all['general-knowledge-mp-history.md'], /55 \/ 10\*\* \(2024\)/);
});

let t;
before(async () => { t = await createDb(); });

async function addNote(user, topic, title, body) {
  await t.db.query(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: user.id })]);
  await t.db.query(`insert into notes (topic_id, title, body, difficulty)
    select t.id, $2, $3, 2 from topics t join subjects s on s.id = t.subject_id where s.slug || '/' || t.slug = $1`, [topic, title, body]);
  await t.db.exec(`select set_config('request.jwt.claims', '', false)`);
}

test('0074 fixes the database-only notes and running it again changes nothing', async () => {
  const admin = await t.user('admin', { admin: true });
  const anil = await t.user('anil', { admin: true }); // the live notes were written by an admin, so they are official
  await addNote(admin, 'networking/transmission-media', 'Transmission media and cables: exam notes',
    '- **RJ-45 vs RJ-11**: RJ-45 = 8 pins, LAN; RJ-11 = 4 or 6 positions, telephone.');
  await addNote(anil, 'javascript/basics', 'Javascript', [
    '- **Primitive types (7):** S N B U N S O – String, Number, BigInt, Undefined, Null, Symbol, Boolean (remember all seven).',
    '1\\. **typeof null**', '5\\. **Hoisting**', '**Q4. What is the output of&#x20;**`typeof null`**?**'].join('\n'));
  await addNote(anil, 'general-knowledge/india', 'Polity notes by Anil', [
    '- **Fundamental Duties** – Article 51A; added by the 42nd Constitutional Amendment, 1976.',
    '**Q8. Which Constitutional Amendment reduced the voting age from 21 to 18 years?**', '', '- A. 42nd Amendment',
    '- B. 44th Amendment', '- C. 61st Amendment'].join('\n'));

  await t.db.exec(migration);
  const first = Object.fromEntries((await t.owner('select title, body from notes')).map((r) => [r.title, r.body]));
  await t.db.exec(migration);
  const second = Object.fromEntries((await t.owner('select title, body from notes')).map((r) => [r.title, r.body]));
  assert.deepEqual(second, first, 'second run is a no-op');

  assert.match(first['Transmission media and cables: exam notes'], /RJ-11 = 6 positions \(usually 2 or 4 contacts/);
  const js = first.Javascript;
  assert.doesNotMatch(js, /&#x20;|\d\\\.|S N B U N S O/);
  assert.match(js, /^1\. \*\*typeof null\*\*$/m);
  assert.match(js, /output of\*\* `typeof null`/);
  const polity = first['Polity notes by Anil'];
  assert.match(polity, /86th Amendment \(2002\)/);
  assert.equal(polity.match(/\*\*Q9\./g).length, 1);
  assert.match(polity, /\*\*Answer: C\*\* – The 61st Amendment/);
  assert.match(polity.trimEnd(), /MSF is the ceiling\.$/);
});
