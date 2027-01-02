// Device lab: the pictures' data must match the devices note.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DOMAIN_NETS, GAP_TASKS, MAP_LINKS, MAP_NODES, MAP_QS, TOWER, deliver } from '../lib/deviceTools.ts';

const note = readFileSync(new URL('../content/notes/networking-devices.md', import.meta.url), 'utf8');

test('office map: nodes fit, links and questions point at real nodes', () => {
  const ids = new Set(MAP_NODES.map((n) => n.id));
  assert.equal(ids.size, MAP_NODES.length);
  for (const n of MAP_NODES) assert.ok(n.x >= 24 && n.x <= 296 && n.y >= 17 && n.y <= 283, n.id);
  for (const [a, b] of MAP_LINKS) assert.ok(ids.has(a) && ids.has(b));
  for (const q of MAP_QS) assert.ok(ids.has(q.answer), q.q);
  for (let i = 0; i < MAP_NODES.length; i++) for (let j = i + 1; j < MAP_NODES.length; j++) {
    const a = MAP_NODES[i], b = MAP_NODES[j];
    assert.ok(Math.abs(a.x - b.x) >= 50 || Math.abs(a.y - b.y) >= 44, `${a.id} and ${b.id} overlap`);
  }
});

test('a hub floods every time; a switch floods once, learns, then sends direct', () => {
  assert.deepEqual(deliver('hub', 'A', 'C', {}).reached, ['B', 'C', 'D']);
  const first = deliver('switch', 'A', 'C', {});
  assert.ok(first.flooded); assert.deepEqual(first.table, { A: 1 });
  const reply = deliver('switch', 'C', 'A', first.table);
  assert.ok(!reply.flooded); assert.deepEqual(reply.reached, ['A']); assert.deepEqual(reply.table, { A: 1, C: 3 });
});

test('layer tower and domain counts follow the note', () => {
  const layer = Object.fromEntries(TOWER.map((d) => [d.name, d.layers]));
  assert.deepEqual(layer.Hub, [1]); assert.deepEqual(layer.Repeater, [1]); assert.deepEqual(layer.Switch, [2]);
  assert.deepEqual(layer.Bridge, [2]); assert.deepEqual(layer.Router, [3]);
  assert.match(note, /\*\*Router\*\* \| \*\*3 Network\*\*/);
  const d = Object.fromEntries(DOMAIN_NETS.map((n) => [n.id, n]));
  assert.deepEqual([d.hub4.collision, d.hub4.broadcast], [1, 1]);
  assert.deepEqual([d.switch4.collision, d.switch4.broadcast], [4, 1]);
  assert.deepEqual([d.router2.collision, d.router2.broadcast], [8, 2]);
  for (const n of DOMAIN_NETS) assert.ok(n.collision <= 8 && n.broadcast <= 8);
});

test('every gap task offers its answer once among four different devices', () => {
  for (const t of GAP_TASKS) {
    assert.equal(t.options.length, 4); assert.equal(new Set(t.options).size, 4);
    assert.ok(t.options.includes(t.answer), t.note);
  }
  assert.equal(new Set(GAP_TASKS.map((t) => t.answer)).size, GAP_TASKS.length);
});
