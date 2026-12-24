import { test } from 'node:test';
import assert from 'node:assert/strict';
import { attemptTone, nowTone, TONE_LABEL } from '../lib/doNowTone.ts';

const a = (o) => ({ track: 'practice', purpose: null, daily: false, ...o });

test('the same kind of test always gets the same colour', () => {
  assert.equal(attemptTone(a({ track: 'full' })), 'mock');
  assert.equal(attemptTone(a({ purpose: 'rehearsal' })), 'mock');
  assert.equal(attemptTone(a({ daily: true })), 'daily');
  assert.equal(attemptTone(a({ purpose: 'challenge' })), 'challenge');
  assert.equal(attemptTone(a({ purpose: 'official' })), 'pyq');
  assert.equal(attemptTone(a({ purpose: 'past' })), 'pyq');
  assert.equal(attemptTone(a({ purpose: 'review' })), 'revise');
  assert.equal(attemptTone(a({ purpose: 'mistakes' })), 'mistakes');
  assert.equal(attemptTone(a({ purpose: 'scenario' })), 'scenario');
  assert.equal(attemptTone(a({ purpose: 'quiz' })), 'topic');
  assert.equal(attemptTone(a({})), 'practice');
  assert.equal(nowTone({ kind: 'mock' }), attemptTone(a({ track: 'full' })));
  assert.equal(nowTone({ kind: 'revise', due: 3 }), 'revise');
  for (const t of ['mock', 'daily', 'challenge', 'pyq', 'revise', 'mistakes', 'scenario', 'topic', 'practice']) assert.ok(TONE_LABEL[t]);
});
