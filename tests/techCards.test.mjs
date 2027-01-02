import { test } from 'node:test';
import assert from 'node:assert/strict';
import { techCell, techSplit, TECH } from '../lib/techCards.ts';
import { portSplit } from '../lib/protocols.ts';

const picked = (parts) => parts.filter((x) => typeof x !== 'string').map((x) => x.text);

test('table cells for cable standards and ports match', () => {
  assert.equal(techCell('**1000BASE-T**')?.name, '1000BASE-T');
  assert.equal(techCell('1000BASE-SX / LX')?.name, '1000BASE-SX');
  assert.equal(techCell('100BASE-TX (Fast Ethernet)')?.name, '100BASE-TX');
  assert.equal(techCell('Rollover (console)')?.name, 'Rollover cable');
  assert.equal(techCell('USB4')?.name, 'USB4');
  assert.equal(techCell('Card reader slot')?.name, 'Card reader slot');
  for (const c of ['Cable', 'USB 2.0', 'Category', '']) assert.equal(techCell(c), undefined, c);
});

test('in text, each name links once', () => {
  const seen = new Set();
  assert.deepEqual(picked(techSplit('Gigabit is 1000BASE-T; 1000BASE-T needs Cat 5e. A rollover cable and eSATA.', seen)), ['1000BASE-T', 'rollover cable', 'eSATA']);
});

test('"port 443" opens the protocol that uses it', () => {
  const parts = portSplit('HTTPS uses port 443, SMTP port 25, MySQL port 3306, and port 443 again.', new Set());
  assert.deepEqual(parts.filter((x) => typeof x !== 'string').map((x) => `${x.text}=${x.p.name}`), ['port 443=HTTPS', 'port 25=SMTP']);
});

test('every fact card is filled in', () => {
  for (const t of TECH) assert.ok(t.what && t.facts.length && t.exam.length, t.name);
});
