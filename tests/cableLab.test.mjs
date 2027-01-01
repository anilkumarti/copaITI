// Cable lab: the wiring builder must give the textbook cables, and the quiz data must agree with the note.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CATS, CAT_QS, CUTAWAYS, ETH_NAMES, JOIN_TASKS, CODE_MEANING, T568A, T568B, cableKind, joinAnswer, pinMap, splitEth } from '../lib/cableTools.ts';

const note = readFileSync(new URL('../content/notes/networking-transmission-media.md', import.meta.url), 'utf8');

test('T568A and T568B match the note and differ only in the orange and green pairs', () => {
  assert.deepEqual(T568B, ['wo', 'o', 'wg', 'b', 'wb', 'g', 'wbr', 'br']);
  const diff = T568A.map((w, i) => (w === T568B[i] ? null : i + 1)).filter(Boolean);
  assert.deepEqual(diff, [1, 2, 3, 6]);
  assert.match(note, /\| 1 \| White–orange \| White–green \|/);
});

test('the builder names straight-through, crossover and rollover correctly', () => {
  assert.equal(cableKind('B', 'B').name, 'Straight-through');
  assert.equal(cableKind('A', 'A').name, 'Straight-through');
  assert.equal(cableKind('A', 'B').name, 'Crossover');
  assert.equal(cableKind('B', 'A').name, 'Crossover');
  assert.equal(cableKind('B', 'R').name, 'Rollover (console)');
  assert.deepEqual(pinMap('A', 'B'), [3, 6, 1, 4, 5, 2, 7, 8]);
  assert.deepEqual(pinMap('B', 'R'), [8, 7, 6, 5, 4, 3, 2, 1]);
  assert.match(cableKind('A', 'R').name, /^Not/);
});

test('device pairs follow unlike = straight, like = cross, console = rollover', () => {
  const ans = (a, b, c) => joinAnswer({ a, b, console: c });
  assert.equal(ans('PC', 'Switch'), 'Straight-through');
  assert.equal(ans('Router', 'Switch'), 'Straight-through');
  assert.equal(ans('PC', 'PC'), 'Crossover');
  assert.equal(ans('Switch', 'Hub'), 'Crossover');
  assert.equal(ans('PC', 'Router'), 'Crossover');
  assert.equal(ans('Laptop', 'Router', true), 'Rollover (console)');
  const kinds = new Set(JOIN_TASKS.map(joinAnswer));
  assert.equal(kinds.size, 3, 'all three cables are asked');
});

test('cutaways, Cat ladder and names are complete', () => {
  assert.deepEqual(CUTAWAYS.map((c) => c.id), ['utp', 'stp', 'coax', 'fibre']);
  for (const c of CUTAWAYS) for (const l of c.layers) assert.ok(l.job.length > 15, l.name);
  assert.equal(CATS.find((c) => c.name === 'Cat 5e').speed, '1 Gbps');
  assert.equal(CATS.find((c) => c.name === 'Cat 6a').speed, '10 Gbps');
  for (const q of CAT_QS) assert.ok(CATS.some((c) => c.name === q.answer), q.q);
  for (let i = 1; i < CATS.length; i++) assert.ok(CATS[i].mhz >= CATS[i - 1].mhz);
  for (const e of ETH_NAMES) {
    const [sp, base, code] = splitEth(e.name);
    assert.equal(base, 'BASE'); assert.ok(sp.length > 0); assert.ok(code in CODE_MEANING, e.name);
    assert.ok(note.includes(e.name.replace(/-(SX|LX|SR|LR)$/, '')), `${e.name} is in the note`);
  }
  assert.deepEqual(splitEth('10GBASE-LR'), ['10G', 'BASE', 'LR']);
  assert.deepEqual(splitEth('10BASE5'), ['10', 'BASE', '5']);
});
