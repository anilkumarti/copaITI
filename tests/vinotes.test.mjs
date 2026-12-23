import { test } from 'node:test';
import assert from 'node:assert/strict';

const { CONNECTED_WORLD, CONNECTED_WORLD_QUESTIONS } = await import('../lib/vinotes/connected-world.ts');
const { CLOUD_COMPUTING, CLOUD_COMPUTING_QUESTIONS } = await import('../lib/vinotes/cloud-computing.ts');
const { MS_WORD, MS_WORD_QUESTIONS } = await import('../lib/vinotes/ms-word.ts');
const { TOPIC_MARKS } = await import('../lib/examWeights.ts');

const chapters = [
  { ...CONNECTED_WORLD, questions: CONNECTED_WORLD_QUESTIONS },
  { ...CLOUD_COMPUTING, questions: CLOUD_COMPUTING_QUESTIONS },
  { ...MS_WORD, questions: MS_WORD_QUESTIONS },
];
const headings = (notes) => notes.split('\n').filter((l) => /^##\s+/.test(l)).map((l) => l.replace(/^##\s+(\d+\.\s*)?/, '').trim());

test('vinotes: every chapter names real syllabus topics', () => {
  const slugs = new Set();
  for (const c of chapters) {
    assert.ok(/^[a-z0-9-]+$/.test(c.slug) && !slugs.has(c.slug), `bad or repeated slug ${c.slug}`);
    slugs.add(c.slug);
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(c.addedOn));
    for (const key of c.topics) {
      const [subject, topic] = key.split('/');
      assert.ok(TOPIC_MARKS[subject] && topic in TOPIC_MARKS[subject], `unknown topic ${key}`);
    }
  }
});

test('vinotes: notes have numbered sections with unique titles and no stray source tags', () => {
  for (const c of chapters) {
    const h = headings(c.notes);
    assert.ok(h.length >= 10);
    assert.equal(new Set(h).size, h.length, 'repeated heading');
    assert.ok(!/\b[a-z0-9-]+\.(com|org|net)\s*$/m.test(c.notes.split('\n').filter((l) => !l.startsWith('|')).join('\n')), 'a source-site tag was left in');
    assert.ok(!c.notes.includes('@gmail.com'), 'personal email left in the notes');
  }
});

test('vinotes: every question is well formed and points at a real section', () => {
  for (const c of chapters) {
    const h = new Set(headings(c.notes));
    const seen = new Set();
    assert.ok(c.questions.length >= 30);
    for (const q of c.questions) {
      assert.ok(q.q.trim() && q.why.trim(), `empty text: ${q.q}`);
      assert.equal(q.o.length, 4);
      assert.equal(new Set(q.o).size, 4, `repeated option: ${q.q}`);
      assert.ok([0, 1, 2, 3].includes(q.a));
      assert.ok(h.has(q.section), `no section "${q.section}" for: ${q.q}`);
      assert.ok(!seen.has(q.q), `repeated question: ${q.q}`);
      seen.add(q.q);
    }
  }
});

test('vinotes: key facts in the Connected World answers', () => {
  const find = (start) => CONNECTED_WORLD_QUESTIONS.find((q) => q.q.startsWith(start));
  const answer = (start) => { const q = find(start); return q.o[q.a]; };
  assert.equal(answer('Which protocol uses UDP port 69'), 'TFTP');
  assert.equal(answer('What is the maximum usable hop count in RIP'), '15');
  assert.equal(answer('Which DNS record maps a name to an IPv6'), 'AAAA');
  assert.equal(answer('What is the correct order of DHCP'), 'Discover, Offer, Request, Acknowledge');
});

test('vinotes: key facts in the Cloud Computing and MS Word answers', () => {
  const answer = (list, start) => { const q = list.find((x) => x.q.startsWith(start)); assert.ok(q, start); return q.o[q.a]; };
  assert.equal(answer(CLOUD_COMPUTING_QUESTIONS, 'Which OpenStack service provides object storage'), 'Swift');
  assert.equal(answer(CLOUD_COMPUTING_QUESTIONS, 'Which maintenance type'), 'Adaptive');
  assert.equal(answer(MS_WORD_QUESTIONS, 'Which key opens the Save As'), 'F12');
  assert.equal(answer(MS_WORD_QUESTIONS, 'How do you type the Indian Rupee'), 'Type 20B9 and press Alt + X');
});

const { pickVIChallenge, VI_CHALLENGE_SIZE } = await import('../lib/vinotes/challenge.ts');

test('vinotes: VI Challenge picks 15 questions from the chapters being studied', () => {
  assert.equal(VI_CHALLENGE_SIZE, 15);
  assert.ok(!chapters.some((c) => c.slug === 'challenge'), 'a chapter slug would clash with /learn/vinotes/challenge');
  const word = pickVIChallenge(chapters, ['word-ppt'], '2026-12-24');
  assert.equal(word.questions.length, 15);
  assert.ok(word.fromStudying);
  assert.ok(word.questions.every((q) => q.slug === 'ms-word'));
  assert.equal(new Set(word.questions.map((q) => q.q)).size, 15);
  // Same day, same set; a new day, a different set.
  assert.deepEqual(pickVIChallenge(chapters, ['word-ppt'], '2026-12-24').questions.map((q) => q.q), word.questions.map((q) => q.q));
  assert.notDeepEqual(pickVIChallenge(chapters, ['word-ppt'], '2026-12-25').questions.map((q) => q.q), word.questions.map((q) => q.q));
  // Two studied subjects share the set; nothing studied (or no chapter for it) uses every chapter.
  const two = pickVIChallenge(chapters, ['word-ppt', 'cloud-sdlc'], '2026-12-24');
  assert.deepEqual([...new Set(two.questions.map((q) => q.slug))].sort(), ['cloud-computing', 'ms-word']);
  const none = pickVIChallenge(chapters, ['excel'], '2026-12-24');
  assert.equal(none.fromStudying, false);
  assert.equal(new Set(none.questions.map((q) => q.slug)).size, chapters.length);
  assert.equal(none.questions.length, 15);
});
