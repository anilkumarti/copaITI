import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

// Networking Practice Set 4: OSI layers, TCP and UDP, address sizes, subnets and classes, topologies,
// transmission modes, and ARP, DHCP and PPP.
const root = new URL('../', import.meta.url);
const sql = readFileSync(new URL('supabase/question-banks/networking-4.sql', root), 'utf8');
const bank = JSON.parse(readFileSync(new URL('supabase/question-banks/networking-4.json', root), 'utf8'));

let t;
before(async () => { t = await createDb(); });

test('the set has 60 well-formed questions with no repeated stem', () => {
  const qs = bank.questions;
  assert.equal(qs.length, 60);
  assert.equal(new Set(qs.map((q) => q.stem_en.toLowerCase().trim())).size, 60);
  for (const q of qs) {
    assert.equal(q.subject, 'networking');
    assert.ok(['osi-tcpip', 'protocols-ports', 'ip-addressing', 'network-basics'].includes(q.topic), q.topic);
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options.map((o) => o.en)).size, 4, q.stem_en);
    assert.ok(q.options.some((o) => o.key === q.correct));
    assert.equal(q.negative_marks, 0);
  }
});

test('loading it publishes 60 networking questions in one paper, once', async () => {
  await t.db.exec(sql);
  const rows = await t.owner(`
    select v.stem_en, k.correct_key, t.slug topic, q.status, v.negative_marks::float neg
    from questions q join question_versions v on v.id = q.current_version_id
    join question_keys k on k.question_version_id = v.id join topics t on t.id = q.topic_id
    join papers p on p.id = q.paper_id where p.title = $1`, [bank.title]);
  assert.equal(rows.length, 60);
  const want = new Map(bank.questions.map((q) => [q.stem_en, q]));
  for (const r of rows) {
    const q = want.get(r.stem_en);
    assert.ok(q, r.stem_en);
    assert.equal(r.correct_key, q.correct);
    assert.equal(r.topic, q.topic);
    assert.equal(r.status, 'published');
    assert.equal(r.neg, 0);
  }
  await t.db.exec(sql);
  const [{ n }] = await t.owner(`select count(*)::int n from questions q join papers p on p.id = q.paper_id where p.title = $1`, [bank.title]);
  assert.equal(n, 60, 'running it again adds nothing');
});
