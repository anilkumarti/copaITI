import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

// lib files import siblings without an extension; point those at the .ts file.
registerHooks({ resolve: (s, c, next) => next(/^\.\/[\w-]+$/.test(s) && c.parentURL?.includes('/lib/visulator/') ? `${s}.ts` : s, c) });

const { VISUAL_SUBJECTS, visualItem, visualSubject } = await import('../lib/visulator/index.ts');
const { PEEK_REFS, peekSplit, peekSetFor } = await import('../lib/visulator/peek.ts');
const taps = (text, seen = new Set(), set = 'networking') => peekSplit(text, seen, set).filter((p) => typeof p !== 'string').map((p) => `${p.text}=${p.ref.id}`);

test('every tappable term opens a real Visulator card', () => {
  assert.ok(VISUAL_SUBJECTS.length >= 2);
  for (const refs of Object.values(PEEK_REFS)) {
    for (const r of refs) assert.ok(visualItem(visualSubject(r.subject), r.id), `${r.subject}/${r.id}`);
    assert.equal(new Set(refs.map((r) => `${r.subject}/${r.id}`)).size, refs.length, 'a card is listed twice');
  }
  assert.ok(PEEK_REFS.hardware.length >= 100);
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

test('hardware notes use the hardware word list, and look-alike phrases stay plain', () => {
  assert.equal(peekSetFor('networking', 'transmission-media'), 'networking');
  assert.equal(peekSetFor('computer-hardware', 'cpu'), 'hardware');
  assert.equal(peekSetFor('os-hardware', 'hardware'), 'hardware');
  assert.equal(peekSetFor('os-hardware', 'windows'), undefined);
  assert.equal(peekSetFor('mp-gk', null), undefined);
  assert.deepEqual(taps('The SMPS powers the motherboard and a SO-DIMM.', new Set(), 'hardware'), ['SMPS=smps', 'motherboard=motherboard', 'SO-DIMM=ram-sodimm']);
  assert.deepEqual(taps('one PCH (Platform Controller Hub); sensor (CCD or CMOS)', new Set(), 'hardware'), []);
  assert.deepEqual(taps('The CMOS battery and a hub.', new Set(), 'hardware'), ['CMOS battery=cmos-battery', 'hub=hub']);
  for (const f of ['computer-hardware-motherboard', 'computer-hardware-ports-connectors', 'computer-hardware-input-devices']) {
    const body = readFileSync(new URL(`../content/notes/${f}.md`, import.meta.url), 'utf8');
    assert.ok(taps(body, new Set(), 'hardware').length >= 15, f);
  }
});
