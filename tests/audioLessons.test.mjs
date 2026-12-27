// Audio lessons: the config file stays consistent, and every lesson points at a subject and topic that exist.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createDb } from './db.mjs';
import { AUDIO_LESSONS, driveUrl, lessonsAt, lessonsForTopic, lessonsInSubject, partsIn, previewUrl } from '../lib/audioLessons.ts';

test('every lesson has a Drive id, a unique part number and a valid place', () => {
  assert.ok(AUDIO_LESSONS.length > 0);
  assert.equal(new Set(AUDIO_LESSONS.map((l) => l.id)).size, AUDIO_LESSONS.length, 'no file twice');
  for (const l of AUDIO_LESSONS) {
    assert.match(l.id, /^[\w-]{25,}$/, `Drive id of part ${l.part}`);
    assert.ok(l.title.trim() && l.covers.trim(), `text of part ${l.part}`);
    assert.ok(['start', 'topic', 'end'].includes(l.place));
    assert.equal(l.place === 'topic', !!l.topic, `part ${l.part}: a topic only when placed under one`);
  }
  for (const s of new Set(AUDIO_LESSONS.map((l) => l.subject))) {
    const parts = lessonsInSubject(s).map((l) => l.part);
    assert.deepEqual(parts, parts.map((_, i) => i + 1), `${s}: parts 1..n with no gaps`);
  }
});

test('Networking: each part in the agreed place, in order', () => {
  assert.equal(partsIn('networking'), 7);
  assert.deepEqual(lessonsAt('networking', 'start').map((l) => l.part), [1]);
  assert.deepEqual(lessonsForTopic('networking', 'devices').map((l) => l.part), [2]);
  assert.deepEqual(lessonsForTopic('networking', 'osi-tcpip').map((l) => l.part), [3, 4]);
  assert.deepEqual(lessonsForTopic('networking', 'internet').map((l) => l.part), [5]);
  assert.deepEqual(lessonsAt('networking', 'end').map((l) => l.part), [6, 7], 'Part 7 last');
  assert.deepEqual(lessonsForTopic('python', 'anything'), []);
});

test('links use Drive\'s preview player and file page, never a direct download', () => {
  for (const l of AUDIO_LESSONS) {
    assert.equal(previewUrl(l.id), `https://drive.google.com/file/d/${l.id}/preview`);
    assert.equal(driveUrl(l.id), `https://drive.google.com/file/d/${l.id}/view`);
  }
});

test('every subject and topic named in the config exists', async () => {
  const t = await createDb();
  const rows = await t.owner(`select s.slug subject, t.slug topic from topics t join subjects s on s.id = t.subject_id`);
  const subjects = new Set(rows.map((r) => r.subject));
  const topics = new Set(rows.map((r) => `${r.subject}/${r.topic}`));
  for (const l of AUDIO_LESSONS) {
    assert.ok(subjects.has(l.subject), `subject ${l.subject}`);
    if (l.topic) assert.ok(topics.has(`${l.subject}/${l.topic}`), `topic ${l.subject}/${l.topic}`);
  }
});
