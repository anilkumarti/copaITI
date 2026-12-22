import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHEATSHEET } from '../lib/cheatsheet.ts';
import { SPEED_SETS, speedQuiz } from '../lib/speedDrill.ts';

const shuffle = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};

test('every speed-drill set has enough well-formed questions for 60 seconds', () => {
  for (const s of SPEED_SETS) {
    const qs = speedQuiz(CHEATSHEET, s.id, shuffle);
    assert.ok(qs.length >= 20, `${s.id}: ${qs.length} questions`);
    for (const q of qs) {
      assert.equal(q.options.length, 4, q.prompt);
      assert.equal(new Set(q.options.map((o) => o.toLowerCase())).size, 4, `duplicate options: ${q.prompt}`);
      assert.ok(q.correct >= 0 && q.correct < 4, q.prompt);
    }
  }
});

test('answers come from the cheat sheet, and ports are asked by number', () => {
  const qs = speedQuiz(CHEATSHEET, 'ports', shuffle);
  const https = qs.find((q) => q.prompt === 'Which port does HTTPS use?');
  assert.equal(https.options[https.correct], '443');
  assert.ok(qs.every((q) => q.options.every((o) => !/^[A-Za-z0-9]+: \d+$/.test(o))), 'no option gives the answer away');
  const dos = speedQuiz(CHEATSHEET, 'dos', shuffle).find((q) => q.prompt === '“cls” means…');
  assert.equal(dos.options[dos.correct], 'Clear the screen');
  assert.deepEqual(speedQuiz(CHEATSHEET, 'nope', shuffle).length, speedQuiz(CHEATSHEET, 'mixed', shuffle).length, 'unknown set falls back to mixed');
});
