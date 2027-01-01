import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FIREWALL_ROUNDS, PORT_HOOKS, PORT_OF, SCANS, TWINS, blankHook, cardFor, firewallVerdict, hookItems, scanLines, sprintQuestion, NOTE_TOOLS, PORT_CARDS, isNoteTool } from '../lib/netTools.ts';

const portsOf = (name) => PORT_CARDS.find((c) => c.name === name).port.split(/,\s*/).map(Number);

test('the port lab is a known tool and every port it uses has a card', () => {
  assert.ok(isNoteTool('portlab') && NOTE_TOOLS.includes('portlab'));
  for (const r of FIREWALL_ROUNDS) for (const p of [...r.allow, ...r.packets]) assert.ok(PORT_OF.has(p), `${r.id}: ${p}`);
  for (const s of SCANS) for (const o of s.open) assert.ok(PORT_OF.has(o.port));
  assert.equal(cardFor(21).name, 'FTP');
  assert.equal(cardFor(20).name, 'FTP');
  assert.equal(cardFor(162).name, 'SNMP');
});

test('firewall rounds mix needed and unneeded ports, and plain-text ones are always blocked', () => {
  for (const r of FIREWALL_ROUNDS) {
    const verdicts = r.packets.map((p) => firewallVerdict(r, p));
    assert.ok(verdicts.some((v) => v.allow) && verdicts.some((v) => !v.allow), r.id);
    for (const p of [21, 23, 69]) if (r.packets.includes(p)) assert.equal(firewallVerdict(r, p).allow, false, `${r.id}: ${p}`);
    for (const v of verdicts) assert.ok(v.why.length >= 60 && v.why.includes(v.card.name), v.why);
  }
  const web = FIREWALL_ROUNDS.find((r) => r.id === 'web');
  assert.equal(firewallVerdict(web, 443).allow, true);
  assert.match(firewallVerdict(web, 23).why, /plain text/);
});

test('twins match the port cards and each question has one of the pair as the answer', () => {
  for (const t of TWINS) {
    assert.ok(PORT_CARDS.some((c) => c.name === t.a) && PORT_CARDS.some((c) => c.name === t.b), `${t.a}/${t.b}`);
    for (const it of t.items) {
      assert.deepEqual(it.options, [t.a, t.b]);
      assert.ok(it.options.includes(it.answer));
      assert.ok(it.why.length >= 30);
      const m = it.prompt.match(/port (\d+)/);
      if (m) assert.ok(portsOf(it.answer).includes(Number(m[1])), it.prompt);
    }
  }
  const all = TWINS.flatMap((t) => t.items.map((i) => i.prompt));
  assert.equal(new Set(all).size, all.length);
});

test('hooks state the right port, and the test mode hides every one of its numbers', () => {
  assert.equal(new Set(PORT_HOOKS.map((h) => h.name)).size, PORT_HOOKS.length);
  for (const h of PORT_HOOKS) {
    assert.ok(portsOf(h.name).includes(h.port), h.name);
    assert.match(h.hook, new RegExp(`\\b${h.port}\\b`), `${h.name} hook says its port`);
    const blank = blankHook(h);
    for (const p of portsOf(h.name)) assert.doesNotMatch(blank, new RegExp(`\\b${p}\\b`), `${h.name}: ${blank}`);
  }
  for (const it of hookItems()) {
    assert.equal(it.options.length, 4);
    assert.equal(new Set(it.options).size, 4, it.prompt);
    assert.ok(it.options.includes(it.answer));
  }
});

test('scans hide the service names until answered', () => {
  for (const s of SCANS) {
    assert.ok(s.options.includes(s.answer) && new Set(s.options).size === s.options.length);
    const hidden = scanLines(s, false).join('\n');
    const shown = scanLines(s, true).join('\n');
    for (const o of s.open) {
      assert.ok(!hidden.includes(cardFor(o.port).name) || cardFor(o.port).name === 'SERVICE');
      assert.ok(shown.includes(cardFor(o.port).name));
    }
    assert.ok(s.why.length >= 60);
  }
});

test('the sprint asks both ways, never repeats the last protocol, and favours missed ones', () => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 300; i++) {
    const q = sprintQuestion({}, rnd, 'HTTP');
    assert.notEqual(q.name, 'HTTP');
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options.includes(q.answer));
    const n = q.prompt.match(/^Port (\d+)/);
    if (n) assert.ok(portsOf(q.answer).includes(Number(n[1])), q.prompt);
  }
  const count = (missed) => { let k = 0; for (let i = 0; i < 2000; i++) if (sprintQuestion(missed, rnd).name === 'IMAP') k++; return k; };
  assert.ok(count({ IMAP: 5 }) > count({}) * 3, 'a missed protocol comes up much more often');
});
