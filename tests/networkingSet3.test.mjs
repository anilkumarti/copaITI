import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

// networking-3: 100 published networking questions spread over the ten topics from migration 0067.
let t;
const root = new URL('../', import.meta.url);
const sql = readFileSync(new URL('supabase/question-banks/networking-3.sql', root), 'utf8');
const bank = JSON.parse(readFileSync(new URL('supabase/question-banks/networking-3.json', root), 'utf8'));
const TITLE = 'Networking and Internet – Practice Set 3 (100 Questions)';
const TOPICS = ['network-basics', 'transmission-media', 'devices', 'osi-tcpip', 'protocols-ports', 'ip-addressing',
  'wireless-mobile', 'commands-troubleshooting', 'internet', 'email-communication'];

before(async () => { t = await createDb(); });

test('the bank file is well formed and balanced', () => {
  const qs = bank.questions;
  assert.equal(bank.title, TITLE);
  assert.equal(qs.length, 100);
  assert.equal(new Set(qs.map((q) => q.stem_en.toLowerCase().trim())).size, 100, 'no repeated stems');
  for (const q of qs) {
    assert.equal(q.subject, 'networking');
    assert.ok(TOPICS.includes(q.topic), q.stem_en);
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options.map((o) => o.en)).size, 4, `options differ: ${q.stem_en}`);
    assert.ok(q.options.some((o) => o.key === q.correct));
    assert.ok(q.explanation_en.length > 20);
    assert.equal(q.negative_marks, 0);
  }
  // Every topic gets at least 8, and each answer key is used 25 times.
  for (const topic of TOPICS) assert.ok(qs.filter((q) => q.topic === topic).length >= 8, topic);
  for (const k of 'ABCD') assert.equal(qs.filter((q) => q.correct === k).length, 25, k);
});

test('it loads as one published paper of 100 across all ten topics, once', async () => {
  await t.db.exec(sql);
  const count = async () => (await t.owner(`
    select t.slug, count(*)::int n, bool_and(q.status = 'published') pub, max(v.negative_marks)::float neg
    from questions q join question_versions v on v.id = q.current_version_id join topics t on t.id = q.topic_id
    join papers p on p.id = q.paper_id where p.title = $1 group by t.slug`, [TITLE]));
  const rows = await count();
  assert.equal(rows.reduce((a, r) => a + r.n, 0), 100);
  assert.deepEqual(rows.map((r) => r.slug).sort(), [...TOPICS].sort());
  assert.ok(rows.every((r) => r.pub && r.neg === 0));
  await t.db.exec(sql);
  assert.equal((await count()).reduce((a, r) => a + r.n, 0), 100, 'running it again adds nothing');
});
