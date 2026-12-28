import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({ resolve: (s, c, next) => next(/^\.\/[\w-]+$/.test(s) && c.parentURL?.includes('/lib/visulator/') ? `${s}.ts` : s, c) });

const { HARDWARE } = await import('../lib/visulator/hardware.ts');
const { TOPIC_PACKS, visualFor } = await import('../lib/visulator/topics.ts');
const { visibleItems, passes, listQuery } = await import('../lib/visulator/index.ts');

test('every topic pack names real concepts and sections, and is not empty', () => {
  const ids = new Set(HARDWARE.items.map((i) => i.id));
  const secs = new Set(HARDWARE.sections.map((x) => x.slug));
  for (const p of TOPIC_PACKS.filter((x) => (x.subject ?? 'hardware') === 'hardware')) {
    for (const id of p.items ?? []) assert.ok(ids.has(id), `${p.slug}: unknown concept ${id}`);
    for (const s of p.sections ?? []) assert.ok(secs.has(s), `${p.slug}: unknown section ${s}`);
    assert.ok(visibleItems(HARDWARE, {}, 'all', null, p.slug).length >= 4, `${p.slug} has too few photos for a quiz`);
  }
  assert.equal(new Set(TOPIC_PACKS.flatMap((p) => p.names)).size, TOPIC_PACKS.flatMap((p) => p.names).length, 'a topic name is in two packs');
});

test('topic names as the app shows them find their photos', () => {
  assert.equal(visualFor('Output devices')?.href, '/revise/visulator/hardware?topic=output-devices');
  assert.equal(visualFor(' Ports and connectors ')?.title, 'Ports and connectors');
  assert.equal(visualFor('Network hardware')?.href, '/revise/visulator/hardware?topic=network-hardware');
  assert.equal(visualFor('Linux'), null);
  assert.equal(visualFor(null), null);
  const out = visibleItems(HARDWARE, {}, 'all', null, 'output-devices').map((i) => i.id);
  assert.ok(out.includes('laser') && out.includes('monitor') && out.includes('oled') && !out.includes('keyboard'));
});

test('Saved covers both old marks, and the list query keeps only what is set', () => {
  const item = HARDWARE.items[0];
  assert.equal(passes('saved', item, { [item.id]: { learned: false, revise: true, starred: false } }), true);
  assert.equal(passes('saved', item, { [item.id]: { learned: false, revise: false, starred: true } }), true);
  assert.equal(passes('saved', item, {}), false);
  assert.equal(listQuery({ show: 'all', section: null, topic: 'memory' }), '?topic=memory');
  assert.equal(listQuery({}), '');
});
