import { test } from 'node:test';
import assert from 'node:assert/strict';

const { FULL_FORM_BANK, ffKey, sameAnswer } = await import('../lib/fullForms.ts');
const { TOPIC_MARKS } = await import('../lib/examWeights.ts');

test('full form bank: every entry is complete, unique and tied to a real topic', () => {
  assert.ok(FULL_FORM_BANK.length >= 300);
  const keys = new Set();
  for (const x of FULL_FORM_BANK) {
    assert.ok(x.s && x.f && x.m, `incomplete: ${x.s}`);
    assert.ok(!keys.has(ffKey(x)), `duplicate: ${ffKey(x)}`);
    keys.add(ffKey(x));
    const [subject, topic] = x.topic.split('/');
    assert.ok(TOPIC_MARKS[subject] && topic in TOPIC_MARKS[subject], `unknown topic: ${x.topic}`);
  }
});

test('full form bank: the same short form twice always explains the catch', () => {
  const by = new Map();
  for (const x of FULL_FORM_BANK) by.set(x.s, [...(by.get(x.s) ?? []), x]);
  for (const [s, list] of by) if (list.length > 1) for (const x of list) assert.ok(x.trick, `${s} has two meanings but no note`);
});

test('full form bank: typed answers are checked leniently', () => {
  assert.ok(sameAnswer('internet society', 'Internet Society'));
  assert.ok(sameAnswer('Global System Mobile Communication', 'Global System for Mobile communication'));
  assert.ok(sameAnswer('cascading style sheets', 'Cascading Style Sheets'));
  assert.ok(sameAnswer('Cyan Magenta Yellow Key', 'Cyan Magenta Yellow Key (black)'));
  assert.ok(!sameAnswer('', 'Domain Name System'));
  assert.ok(!sameAnswer('Domain Name Server', 'Domain Name System'));
});
