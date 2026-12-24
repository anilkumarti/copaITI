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

// lib/home.ts uses the app's "@/" imports and, through overview.ts, the Supabase server client: map the first, stub the second.
import { register } from 'node:module';
const root = new URL('../', import.meta.url).href;
register(`data:text/javascript,${encodeURIComponent(`
export async function resolve(s, c, next) {
  if (s === '@/lib/supabase/server') return { url: 'data:text/javascript,export const createClient=()=>null', shortCircuit: true };
  if (s.startsWith('@/')) { for (const ext of ['.ts', '.tsx', '/index.ts']) { try { return await next(${JSON.stringify(root)} + s.slice(2) + ext, c); } catch {} } }
  return next(s, c);
}`)}`);
const { doNow } = await import('../lib/home.ts');

const topic = (id, attempted, correct, o = {}) => ({ topic_id: id, topic_slug: id, name_en: id, name_hi: null, subject_id: 's', subject_slug: 'computer-hardware', subject_en: 'S', subject_hi: null, track: 'trade', subject_order: 1, topic_order: 1, available: 50, attempted, correct, seen: attempted, subtopics: 0, subtopics_done: 0, cards: 0, note_id: null, ...o });
const home = (o = {}) => ({
  today: '2026-12-24', open_attempt: null, today_topics: [],
  daily: { day: '2026-12-24', attempt_id: null, status: null, score: null, max: null, correct: null, total: 10, streak: 0, done_today: 0 },
  review: { due_questions: 5, due_cards: 0, mistakes: 0, guesses: 0, scheduled: 0, learned: 0, tomorrow: 0, next_due: null, done_today: 0 },
  mocks: { n: 0, week: 0, last_on: null, today: 0 },
  topics: [topic('weak-old', 20, 8), topic('weak-new', 20, 12), topic('strong', 20, 19), topic('untried', 0, 0)],
  ...o,
});
const submitted = { day: '2026-12-24', attempt_id: 'd', status: 'submitted', score: 8, max: 10, correct: 8, total: 10, streak: 1, done_today: 10 };

test('Do this now: unfinished test, daily challenge, weak topic, revision, then the plan', () => {
  const open = { id: 'a', mode: 'practice', track: 'practice', purpose: null, title: null, daily: false, total: 5, answered: 2 };
  assert.equal(doNow(home({ open_attempt: open }), null, []).kind, 'resume');
  assert.deepEqual(doNow(home(), null, []), { kind: 'daily', started: false });
  assert.equal(doNow(home({ daily: { ...submitted, status: 'in_progress' } }), null, []).started, true);

  // Daily done: the weakest studied topic by marks, or the one studied this week first.
  const w = doNow(home({ daily: submitted }), null, []);
  assert.equal(w.kind, 'weak');
  assert.ok(['weak-old', 'weak-new'].includes(w.topic.topic_id));
  const recent = doNow(home({ daily: submitted }), null, [], new Set(['weak-new']));
  assert.equal(recent.topic.topic_id, 'weak-new');
  assert.equal(recent.recent, true);
  // Never an untried or strong topic.
  assert.ok(!['untried', 'strong'].includes(w.topic.topic_id));

  // A weak topic practised today: on to revision; revision done: on to the plan or the next topic.
  const today = [{ topic_id: 'weak-old', n: 10, correct: 6 }];
  assert.deepEqual(doNow(home({ daily: submitted, today_topics: today }), null, []), { kind: 'revise', due: 5 });
  const after = doNow(home({ daily: submitted, today_topics: today, review: { ...home().review, done_today: 10 } }), null, []);
  assert.ok(['topic', 'mock'].includes(after.kind));
  // No daily challenge available and nothing weak: straight to revision.
  assert.equal(doNow(home({ daily: null, topics: [topic('strong', 20, 19)] }), null, []).kind, 'revise');
});
