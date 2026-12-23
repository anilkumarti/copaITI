import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { registerHooks } from 'node:module';

// lib files import siblings without an extension; point those at the .ts file.
registerHooks({ resolve: (s, c, next) => next(/^\.\/[\w-]+$/.test(s) && c.parentURL?.includes('/lib/visulator/') ? `${s}.ts` : s, c) });

const { HARDWARE } = await import('../lib/visulator/hardware.ts');
const { CREDITS } = await import('../lib/visulator/hardware-credits.ts');
const root = new URL('..', import.meta.url).pathname;
const drawingIds = [...readFileSync(`${root}app/revise/visulator/Drawing.tsx`, 'utf8').matchAll(/^  '?([a-z0-9-]+)'?: \{\n    label:/gm)].map((m) => m[1]);
const s = HARDWARE;
const ids = new Set(s.items.map((i) => i.id));

test('every concept has a unique id, a known section and full text', () => {
  assert.equal(ids.size, s.items.length, 'duplicate ids');
  const sections = new Set(s.sections.map((x) => x.slug));
  for (const i of s.items) {
    assert.match(i.id, /^[a-z0-9-]{1,60}$/, i.id);
    assert.notEqual(i.id, 'compare', 'an item called "compare" would clash with the compare pages');
    assert.ok(sections.has(i.section), `${i.id}: section ${i.section}`);
    assert.ok(['high', 'medium', 'low'].includes(i.importance), i.id);
    for (const k of ['title', 'what', 'identify', 'use']) assert.ok(i[k]?.length > 10 || (k === 'title' && i[k]?.length > 2), `${i.id}: ${k}`);
    assert.ok(i.facts.length >= 1, `${i.id}: facts`);
    assert.ok(i.images.length >= 1, `${i.id}: images`);
  }
  for (const x of s.sections) assert.ok(s.items.some((i) => i.section === x.slug), `empty section ${x.slug}`);
});

test('every photo is in public/ with a credit, and every drawing exists', () => {
  for (const i of s.items) {
    for (const im of i.images) {
      assert.ok(im.alt?.length > 3, `${i.id}: alt text`);
      if (im.kind === 'drawing') { assert.ok(drawingIds.includes(im.drawing), `${i.id}: drawing ${im.drawing}`); continue; }
      const c = CREDITS[im.file];
      assert.ok(c, `${i.id}: no credit for ${im.file}`);
      assert.match(c.source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, `${im.file}: source`);
      assert.ok(c.licence && c.author, `${im.file}: licence and author`);
      assert.doesNotMatch(c.licence, /non-?commercial|\bNC\b|fair use/i, `${im.file}: licence ${c.licence}`);
      for (const f of [`${im.file}.webp`, `${im.file}-s.webp`]) {
        const p = `${root}public/visulator/hardware/${f}`;
        assert.ok(existsSync(p), `missing ${f}`);
        assert.ok(statSync(p).size < 260_000, `${f} is too big`);
      }
    }
  }
});

test('look-alikes and compare sets point at real concepts', () => {
  for (const i of s.items) for (const x of i.similar ?? []) { assert.ok(ids.has(x), `${i.id}: similar ${x}`); assert.notEqual(x, i.id); }
  const slugs = new Set();
  for (const c of s.compare) {
    assert.ok(!slugs.has(c.slug), `duplicate compare ${c.slug}`); slugs.add(c.slug);
    assert.ok(c.items.length >= 2 && c.items.length <= 5, c.slug);
    for (const x of c.items) assert.ok(ids.has(x), `${c.slug}: ${x}`);
  }
  assert.ok(ids.has(s.cover));
});

test('the hardware syllabus areas are all covered', () => {
  for (const id of ['cpu', 'motherboard', 'ram', 'rom-chip', 'hdd', 'ssd-sata', 'ssd-nvme', 'smps', 'heat-sink', 'graphics-card', 'sound-card', 'cmos-battery', 'bios-chip', 'expansion-card', 'cabinet',
    'usb-a', 'usb-b', 'usb-c', 'micro-usb', 'mini-usb', 'hdmi', 'vga', 'dvi', 'displayport', 'rj45', 'rj11', 'ps2', 'audio-jack', 'toslink', 'serial', 'parallel', 'sata-ports', 'm2-slot', 'thunderbolt', 'firewire', 'power-inlet',
    'sata-cable', 'sata-power', 'ide-cable', 'ethernet-cable', 'hdmi-cable', 'vga-cable', 'usb-cables', 'dp-cable', 'power-cord', 'audio-cables', 'fibre', 'atx24',
    'sym-ground', 'sym-ac', 'sym-dc', 'sym-resistor', 'sym-capacitor', 'sym-diode', 'sym-led', 'sym-transistor', 'sym-fuse', 'sym-switch', 'sym-battery', 'sym-power', 'wire-mains',
    'inkjet', 'laser', 'dot-matrix', 'thermal-printer', 'ink-cartridge', 'toner', 'paper-feed', 'cmyk', 'rgb-cmyk', 'plotter',
    'keyboard', 'mouse', 'scanner', 'barcode', 'ocr', 'omr', 'micr', 'webcam', 'microphone', 'monitor', 'projector', 'speakers', 'touchscreen',
    'tape', 'floppy', 'cd', 'dvd', 'bluray', 'pen-drive', 'sd-card', 'external-hdd',
    'crt', 'lcd', 'led-display', 'oled', 'panel-types',
    'form-factors', 'ram-slots', 'pcie-slots', 'liquid-cooling', 'ups', 'gen-vacuum', 'gen-transistor', 'gen-ic', 'gen-micro', 'hub', 'switch', 'router']) {
    assert.ok(ids.has(id), `missing concept ${id}`);
  }
});

// Width and height of a WebP file (lossy VP8, lossless VP8L or extended VP8X).
function webpSize(file) {
  const b = readFileSync(file);
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
  if (kind === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  throw new Error(`${file}: unknown WebP kind ${kind}`);
}

test('photo labels fit their picture and every label set is used', async () => {
  const { LABELS } = await import('../lib/visulator/hardware-labels.ts');
  const used = new Set(s.items.flatMap((i) => i.images.filter((im) => im.kind === 'photo' && im.labels).map((im) => im.file)));
  for (const [file, l] of Object.entries(LABELS)) {
    assert.ok(used.has(file), `labels for ${file} are not shown on any concept`);
    const [w, h] = webpSize(`${root}public/visulator/hardware/${file}.webp`);
    assert.ok(Math.abs(l.ratio - w / h) < 0.01, `${file}: ratio ${l.ratio.toFixed(3)} but the file is ${w}×${h}`);
    assert.ok(l.marks.length >= 2, `${file}: marks`);
    const keys = new Set();
    for (const [x, y, text, key] of l.marks) {
      assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100, `${file}: mark ${text} is off the picture`);
      assert.ok(text.length > 3, `${file}: mark text`);
      const k = key ?? 'n';
      assert.ok(key === undefined || !keys.has(k), `${file}: key ${key} used twice`);
      keys.add(k);
    }
  }
});

test('"See it" links point at real concepts and skip software words', async () => {
  const { seeIt, SEE_IT_IDS } = await import('../lib/visulator/seeit.ts');
  for (const id of SEE_IT_IDS) assert.ok(ids.has(id), `see-it id ${id} is not a concept`);
  assert.equal(new Set(SEE_IT_IDS).size, SEE_IT_IDS.length, 'duplicate see-it id');
  const found = (t) => seeIt(t, 9).map((h) => h.id);
  assert.deepEqual(found('Which port connects a monitor? HDMI, not VGA.'), ['monitor', 'hdmi', 'vga']);
  assert.deepEqual(found('A CR2032 cell keeps the CMOS settings.'), ['cmos-battery']);
  assert.deepEqual(found('DDR4 RAM; laptops use SO-DIMM.'), ['ram', 'ram-sodimm']);
  for (const t of ['MS Word is a word processor.', 'Python IDE', 'the HTML form POST method', 'a switch statement in C', 'IPS and IDS', 'program memory'])
    assert.deepEqual(found(t), [], t);
  assert.equal(seeIt('HDMI VGA DVI DisplayPort USB-C').length, 3, 'at most 3 by default');
});

test('marks are private, switch on and off, and a row with no mark is removed', async () => {
  const { createDb } = await import('./db.mjs');
  const t = await createDb();
  const ana = await t.user('ana'); const ben = await t.user('ben');
  const set = (u, item, mark, on) => t.as(u, 'select set_visual_mark($1, $2, $3)', [item, mark, on]);
  await set(ana, 'hardware/usb-a', 'learned', true);
  await set(ana, 'hardware/usb-a', 'starred', true);
  await set(ana, 'hardware/hdmi', 'revise', true);
  let rows = await t.as(ana, 'select item, learned, revise, starred from visual_marks order by item');
  assert.deepEqual(rows, [{ item: 'hardware/hdmi', learned: false, revise: true, starred: false }, { item: 'hardware/usb-a', learned: true, revise: false, starred: true }]);
  assert.equal((await t.as(ben, 'select * from visual_marks')).length, 0, 'another student cannot see them');
  await set(ana, 'hardware/hdmi', 'revise', false);
  rows = await t.as(ana, 'select item from visual_marks');
  assert.deepEqual(rows.map((r) => r.item), ['hardware/usb-a']);
  await assert.rejects(set(ana, 'hardware/usb-a', 'delete', true), /bad mark/);
  await assert.rejects(set(ana, '../x', 'learned', true), /bad item/);
  await assert.rejects(t.as(ana, `insert into visual_marks (user_id, item, learned) values ($1, 'hardware/x', true)`, [ben.id]), /row-level security|permission/);
});
