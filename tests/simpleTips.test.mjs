import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';
import { TIP_KEYS, tipHeading, tipsFor } from '../lib/simpleTips.ts';

// "In simple words" cards: each one must belong to a real heading of its note, in English and Hindi,
// and the profile switch must default to on and be the student's own to change.
const root = new URL('../', import.meta.url);
const headings = (file) => readFileSync(new URL(`content/notes/${file}.md`, root), 'utf8').split('\n')
  .filter((l) => /^#{1,2}\s/.test(l)).map((l) => tipHeading(l.replace(/^#{1,2}\s+/, '')));

test('every networking and hardware note has tips, and every tip matches a heading in its note', () => {
  assert.equal(TIP_KEYS.filter((k) => k.startsWith('networking/')).length, 10);
  assert.equal(TIP_KEYS.filter((k) => k.startsWith('computer-hardware/')).length, 18);
  for (const key of TIP_KEYS) {
    const [subject, topic] = key.split('/');
    const have = new Set(headings(key.replace('/', '-')));
    const tips = tipsFor(subject, topic);
    assert.ok(Object.keys(tips).length >= 3, key);
    for (const [heading, tip] of Object.entries(tips)) {
      assert.ok(have.has(heading), `${key}: no heading "${heading}"`);
      assert.ok(tip.en.length >= 60 && tip.en.length <= 420, `${key} ${heading}: English length ${tip.en.length}`);
      assert.ok(tip.hi.replace(/[^\u0900-\u097f]/g, '').length >= 40, `${key} ${heading}: Hindi missing`);
      assert.ok(tip.hi.length <= 480, `${key} ${heading}: Hindi length ${tip.hi.length}`);
    }
  }
});

test('the heading number is ignored when matching', () => {
  assert.equal(tipHeading('5. Addresses'), 'Addresses');
  assert.equal(tipHeading('**12.** TCP and UDP'), 'TCP and UDP');
  assert.ok(tipsFor('networking', 'osi-tcpip').Addresses.en.includes('MAC'));
  assert.equal(tipsFor('networking', 'no-such-topic'), undefined);
});

let t;
before(async () => { t = await createDb(); });

test('tips are on by default and each student can switch only their own off', async () => {
  const [a, b] = [await t.user('tips-a'), await t.user('tips-b')];
  assert.deepEqual(await t.as(a, `select simple_tips from profiles where id = auth.uid()`), [{ simple_tips: true }]);
  await t.as(a, `update profiles set simple_tips = false where id = auth.uid()`);
  assert.deepEqual(await t.as(a, `select simple_tips from profiles where id = auth.uid()`), [{ simple_tips: false }]);
  await t.as(a, `update profiles set simple_tips = false where id = $1`, [b.id]);
  assert.deepEqual(await t.owner(`select simple_tips from profiles where id = $1`, [b.id]), [{ simple_tips: true }]);
});
