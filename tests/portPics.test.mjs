import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DOORS, LABEL_DIAGRAMS, NOTE_TOOLS, PORT_CARDS, SCREENS, isNoteTool, labelBank } from '../lib/netTools.ts';

const card = (name) => PORT_CARDS.find((c) => c.name === name);

test('every door matches its port card and tells a story with its number', () => {
  assert.ok(isNoteTool('portpics') && NOTE_TOOLS.includes('portpics'));
  assert.equal(new Set(DOORS.map((d) => d.name)).size, DOORS.length);
  for (const d of DOORS) {
    assert.ok(card(d.name), d.name);
    const cardPorts = card(d.name).port.split(/,\s*/);
    for (const p of d.port.split(/,\s*/)) assert.ok(cardPorts.includes(p), `${d.name}: door ${p}`);
    assert.match(d.story, new RegExp(`\\b${d.port.split(',')[0]}\\b`), `${d.name} story names its door`);
    assert.ok(d.picture.length >= 8);
  }
  const mains = DOORS.map((d) => d.port.split(',')[0]);
  assert.equal(new Set(mains).size, mains.length, 'no two doors share a number');
});

test('every screen question points at a part that exists, and ports on screens are right', () => {
  let n = 0;
  for (const s of SCREENS) {
    const ids = s.rows.flat().map((p) => p.id);
    assert.equal(new Set(ids).size, ids.length, `${s.id}: part ids are unique`);
    for (const a of s.asks) { assert.ok(ids.includes(a.answer), `${s.id}: ${a.q}`); assert.ok(a.why.length >= 40); n++; }
  }
  assert.ok(n >= 12);
  const val = (sid, pid) => SCREENS.find((s) => s.id === sid).rows.flat().find((p) => p.id === pid).value;
  assert.equal(val('ftp', 'port'), '21');
  assert.equal(val('remote', 'port'), '22');
  assert.equal(val('mail', 'inport'), card('IMAPS').port);
  assert.equal(val('mail', 'outport'), card('SMTP').port);
  assert.equal(val('rdp', 'port'), `:${card('RDP').port}`);
});

test('every diagram answer is a real protocol with an icon, and the distractors fit nowhere', () => {
  const icons = readFileSync(new URL('../components/ProtoIcon.tsx', import.meta.url), 'utf8');
  for (const d of LABEL_DIAGRAMS) {
    const answers = d.steps.map((s) => s.answer);
    for (const x of [...answers, ...d.extra]) {
      assert.ok(card(x), `${d.id}: ${x} has a port card`);
      assert.match(icons, new RegExp(`\\n  ${x}: `), `${x} has an icon`);
    }
    for (const x of d.extra) assert.ok(!answers.includes(x), `${d.id}: ${x} is only a distractor`);
    assert.equal(labelBank(d).length, answers.length + d.extra.length);
  }
  for (const c of PORT_CARDS) assert.match(icons, new RegExp(`\\n  ${c.name}: `), `${c.name} has an icon`);
});
