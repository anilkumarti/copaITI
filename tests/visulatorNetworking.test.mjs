import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { registerHooks } from 'node:module';

// lib files import siblings without an extension; point those at the .ts file.
registerHooks({ resolve: (s, c, next) => next(/^\.\/[\w-]+$/.test(s) && c.parentURL?.includes('/lib/visulator/') ? `${s}.ts` : s, c) });

const { NETWORKING } = await import('../lib/visulator/networking.ts');
const { NET_CREDITS } = await import('../lib/visulator/networking-credits.ts');
const { VISUAL_SUBJECTS, visibleItems } = await import('../lib/visulator/index.ts');
const { TOPIC_PACKS, visualFor } = await import('../lib/visulator/topics.ts');
const { seeIt, NET_SEE_IT_IDS } = await import('../lib/visulator/seeit.ts');
const root = new URL('..', import.meta.url).pathname;
const drawingIds = ['Drawing.tsx', 'NetDrawings.tsx'].flatMap((f) => [...readFileSync(`${root}app/revise/visulator/${f}`, 'utf8').matchAll(/^  '?([a-z0-9-]+)'?: \{\n    label:/gm)].map((m) => m[1]));
const s = NETWORKING;
const ids = new Set(s.items.map((i) => i.id));

test('Networking is a Visulator subject with full, unique concepts', () => {
  assert.ok(VISUAL_SUBJECTS.some((x) => x.slug === 'networking'));
  assert.equal(new Set(drawingIds).size, drawingIds.length, 'a drawing id is used twice');
  assert.equal(ids.size, s.items.length, 'duplicate ids');
  const sections = new Set(s.sections.map((x) => x.slug));
  for (const i of s.items) {
    assert.match(i.id, /^[a-z0-9-]{1,60}$/, i.id);
    assert.notEqual(i.id, 'compare');
    assert.ok(sections.has(i.section), `${i.id}: section ${i.section}`);
    for (const k of ['what', 'identify', 'use']) assert.ok(i[k]?.length > 10, `${i.id}: ${k}`);
    assert.ok(i.facts.length >= 1 && i.images.length >= 1, i.id);
  }
  for (const x of s.sections) assert.ok(s.items.filter((i) => i.section === x.slug).length >= 3, `section ${x.slug} is too small`);
  assert.ok(ids.has(s.cover));
});

test('the ten sections match the ten Networking syllabus topics', () => {
  const migration = readFileSync(`${root}supabase/migrations/0067_networking_topics.sql`, 'utf8');
  const topics = [...migration.slice(0, migration.indexOf(') as v(slug, name, ord)')).matchAll(/\('([a-z-]+)', '[^']+', \d+\)/g)].map((m) => m[1]);
  assert.equal(topics.length, 10);
  assert.deepEqual(s.sections.map((x) => x.slug), topics);
});

test('every photo has its files and a free licence, and every drawing exists', () => {
  for (const i of s.items) for (const im of i.images) {
    assert.ok(im.alt?.length > 3, `${i.id}: alt`);
    if (im.kind === 'drawing') { assert.ok(drawingIds.includes(im.drawing), `${i.id}: drawing ${im.drawing}`); continue; }
    const c = NET_CREDITS[im.file];
    assert.ok(c, `${i.id}: no credit for ${im.file}`);
    assert.match(c.source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    assert.doesNotMatch(c.licence, /non-?commercial|\bNC\b|fair use/i, `${im.file}: ${c.licence}`);
    for (const f of [`${im.file}.webp`, `${im.file}-s.webp`]) {
      const p = `${root}public/visulator/networking/${f}`;
      assert.ok(existsSync(p), `missing ${f}`);
      assert.ok(statSync(p).size < 260_000, `${f} is too big`);
    }
  }
});

test('look-alikes point at real concepts, and the quiz has enough to ask', () => {
  for (const i of s.items) for (const x of i.similar ?? []) { assert.ok(ids.has(x), `${i.id}: similar ${x}`); assert.notEqual(x, i.id); }
  for (const c of s.compare) for (const x of c.items) assert.ok(ids.has(x), `${c.slug}: ${x}`);
  assert.ok(s.items.filter((i) => i.quiz !== false).length >= 40);
  // Two concepts must not open on the same picture, or the quiz could not tell them apart.
  const first = s.items.filter((i) => i.quiz !== false).map((i) => (i.images[0].kind === 'photo' ? i.images[0].file : i.images[0].drawing));
  assert.equal(new Set(first).size, first.length, 'two quiz concepts share a main picture');
});

test('Networking topic names open their own section', () => {
  for (const p of TOPIC_PACKS.filter((x) => x.subject === 'networking')) {
    for (const id of p.items ?? []) assert.ok(ids.has(id), `${p.slug}: ${id}`);
    assert.ok(visibleItems(s, {}, 'all', null, p.slug).length >= 4, `${p.slug} is too small`);
  }
  assert.equal(visualFor('Network devices')?.href, '/revise/visulator/networking?topic=net-devices');
  assert.equal(visualFor('IP addressing and subnetting')?.href, '/revise/visulator/networking?topic=net-ip');
  assert.equal(visualFor('OSI and TCP/IP')?.href, '/revise/visulator/networking?topic=net-osi');
  assert.equal(visualFor('Network devices')?.photos, false);
  assert.equal(visualFor('Output devices')?.photos, true);
  const ipPack = visibleItems(s, {}, 'all', null, 'net-ip').map((i) => i.id);
  assert.ok(ipPack.includes('subnet') && ipPack.includes('ipv6') && !ipPack.includes('star'));
});

test('"See it" finds networking ideas and leaves everyday words alone', () => {
  for (const id of NET_SEE_IT_IDS) assert.ok(ids.has(id), `see-it id ${id}`);
  const found = (t) => seeIt(t, 9);
  assert.deepEqual(found('Which layer of the OSI model uses IP addresses?').map((h) => h.id), ['osi', 'ipv4']);
  assert.equal(found('DHCP gives the address')[0].href, '/revise/visulator/networking/dhcp');
  assert.equal(found('HDMI cable')[0].href, '/revise/visulator/hardware/hdmi');
  assert.deepEqual(found('HTTPS uses port 443, HTTP port 80').map((h) => h.id), ['https']);
  for (const t of ['a star rating', 'the bus stop', 'a ring and a tree', 'PAN card', 'a bridge over the river', 'mapping and shopping'])
    assert.deepEqual(found(t), [], t);
});
