import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

// lib files import siblings without an extension; point those at the .ts file.
registerHooks({ resolve: (s, c, next) => next(/^\.\/[\w-]+$/.test(s) && c.parentURL?.includes('/lib/visulator/') ? `${s}.ts` : s, c) });

const { VISUAL_SUBJECTS, visualItem, visualSubject } = await import('../lib/visulator/index.ts');
const { PEEK_REFS, peekSplit } = await import('../lib/visulator/peek.ts');
const taps = (text, seen = new Set()) => peekSplit(text, seen).filter((p) => typeof p !== 'string').map((p) => `${p.text}=${p.ref.id}`);

test('every tappable term opens a real Visulator card', () => {
  assert.ok(VISUAL_SUBJECTS.length >= 2);
  for (const r of PEEK_REFS) assert.ok(visualItem(visualSubject(r.subject), r.id), `${r.subject}/${r.id}`);
  assert.equal(new Set(PEEK_REFS.map((r) => `${r.subject}/${r.id}`)).size, PEEK_REFS.length, 'a card is listed twice');
});

test('terms match whole words, the right card, and only once', () => {
  assert.deepEqual(taps('Twisted-pair cables use RJ-45; shielded twisted pair is STP.'),
    ['Twisted-pair=utp', 'RJ-45=rj45', 'shielded twisted pair=stp']);
  assert.deepEqual(taps('Cat 3 then Cat 5e then Cat6'), ['Cat 3=cable-cats'], 'one card, first mention only');
  assert.deepEqual(taps('The default gateway is your router.'), ['default gateway=router']);
  assert.deepEqual(taps('GitHub, technician, nic, Hubli'), [], 'no partial words, and NIC keeps its case');
  assert.deepEqual(taps('A NIC and a hub.'), ['NIC=nic', 'hub=hub']);
  const seen = new Set();
  assert.equal(taps('a switch', seen).length, 1);
  assert.equal(taps('another switch', seen).length, 0, 'the same section remembers');
  const parts = peekSplit('Use a crimping tool on Cat 6.', new Set());
  assert.equal(parts.map((p) => (typeof p === 'string' ? p : p.text)).join(''), 'Use a crimping tool on Cat 6.', 'no text is lost');
});

test('Cat 3 is on the cable categories card and its chart', () => {
  const card = visualItem(visualSubject('networking'), 'cable-cats');
  assert.match(card.title, /Cat3 to Cat8/);
  assert.ok(card.facts.some((f) => f.startsWith('Cat3: 10 Mbps')));
  const drawings = readFileSync(new URL('../app/revise/visulator/NetDrawings.tsx', import.meta.url), 'utf8');
  assert.match(drawings, /\['Cat3', '10 Mbps', '16 MHz'/);
});

test('the networking notes have something to tap in their cable and device sections', () => {
  for (const f of ['networking-transmission-media', 'networking-devices']) {
    const body = readFileSync(new URL(`../content/notes/${f}.md`, import.meta.url), 'utf8');
    assert.ok(taps(body).length >= 15, `${f}: ${taps(body).length}`);
  }
});
