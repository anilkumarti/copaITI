import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DEVICES, DEVICE_TASKS, NOTE_TOOLS, OSI_LAYERS, PORT_CARDS, isNoteTool, parseSubnet } from '../lib/netTools.ts';
import { readNoteQuestion } from '../lib/noteQuiz.ts';

const pick = (r, keys) => Object.fromEntries(keys.map((k) => [k, r[k]]));

test('subnet calculator matches the worked examples in the IP addressing note', () => {
  assert.deepEqual(pick(parseSubnet('192.168.5.70/26'), ['network', 'broadcast', 'first', 'last', 'usable', 'block', 'blockOctet', 'mask', 'cls', 'scope']), {
    network: '192.168.5.64', broadcast: '192.168.5.127', first: '192.168.5.65', last: '192.168.5.126', usable: 62, block: 64, blockOctet: 4,
    mask: '255.255.255.192', cls: 'C', scope: 'Private (RFC 1918)',
  });
  assert.deepEqual(pick(parseSubnet('172.16.45.200/27'), ['network', 'broadcast', 'usable']), { network: '172.16.45.192', broadcast: '172.16.45.223', usable: 30 });
  assert.deepEqual(pick(parseSubnet('10.1.1.130/25'), ['network', 'broadcast']), { network: '10.1.1.128', broadcast: '10.1.1.255' });
  assert.equal(parseSubnet('192.168.10.100/28').broadcast, '192.168.10.111');
});

test('subnet calculator: masks, default prefixes, edge prefixes and bad input', () => {
  assert.equal(parseSubnet('10.0.0.5 255.255.0.0').prefix, 16);
  assert.equal(parseSubnet('192.168.1.10').prefix, 24, 'Class C default');
  assert.equal(parseSubnet('150.1.2.3').cls, 'B');
  assert.equal(parseSubnet('172.32.1.1').scope, 'Public', '172.32 is outside the private range');
  assert.equal(parseSubnet('169.254.3.4/16').scope, 'APIPA / link-local: DHCP did not answer');
  const s24 = parseSubnet('192.168.1.10/24');
  assert.equal(s24.block, 0, 'no block-size shortcut when the mask ends on an octet');
  assert.equal(s24.binaryMask, '11111111.11111111.11111111.00000000');
  assert.deepEqual(pick(parseSubnet('10.0.0.1/30'), ['usable', 'first', 'last']), { usable: 2, first: '10.0.0.1', last: '10.0.0.2' });
  assert.deepEqual(pick(parseSubnet('10.0.0.1/32'), ['usable', 'network', 'first']), { usable: 1, network: '10.0.0.1', first: '10.0.0.1' });
  assert.equal(parseSubnet('0.0.0.0/0').usable, 2 ** 32 - 2);
  assert.equal(parseSubnet('1.2.3.4/16').wildcard, '0.0.255.255');
  for (const bad of ['300.1.1.1/24', '10.0.0.1/33', 'hello', '10.0.0.1 255.0.255.0', '230.1.1.1']) assert.ok('error' in parseSubnet(bad), bad);
});

test('tool data is complete and consistent', () => {
  assert.deepEqual(OSI_LAYERS.map((l) => l.n), [7, 6, 5, 4, 3, 2, 1]);
  assert.equal(OSI_LAYERS.find((l) => l.n === 3).devices.startsWith('Router'), true);
  const ports = Object.fromEntries(PORT_CARDS.map((c) => [c.name, c.port]));
  assert.deepEqual(pick(ports, ['FTP', 'SSH', 'Telnet', 'SMTP', 'DNS', 'HTTP', 'POP3', 'IMAP', 'HTTPS', 'RDP']),
    { FTP: '20, 21', SSH: '22', Telnet: '23', SMTP: '25', DNS: '53', HTTP: '80', POP3: '110', IMAP: '143', HTTPS: '443', RDP: '3389' });
  assert.equal(new Set(PORT_CARDS.map((c) => c.name)).size, PORT_CARDS.length);
  for (const t of DEVICE_TASKS) assert.ok(DEVICES.includes(t.answer), t.job);
  for (const d of DEVICES) assert.ok(DEVICE_TASKS.some((t) => t.answer === d), `${d} has a task`);
  assert.ok(isNoteTool('subnet') && !isNoteTool('nope'));
});

test('the networking notes place each tool once, and every practice question still parses', () => {
  const want = { 'networking-ip-addressing': 'subnet', 'networking-osi-tcpip': 'osi', 'networking-protocols-ports': 'ports', 'networking-devices': 'devices' };
  const used = new Set();
  for (const name of ['commands-troubleshooting', 'devices', 'email-communication', 'internet', 'ip-addressing', 'network-basics', 'osi-tcpip', 'protocols-ports', 'transmission-media', 'wireless-mobile']) {
    const f = `networking-${name}`;
    const body = readFileSync(new URL(`../content/notes/${f}.md`, import.meta.url), 'utf8');
    const tools = [...body.matchAll(/^\{\{tool:([a-z-]+)\}\}$/gm)].map((m) => m[1]);
    assert.deepEqual(tools, want[f] ? [want[f]] : [], f);
    tools.forEach((x) => { assert.ok(NOTE_TOOLS.includes(x)); used.add(x); });
    assert.match(body, /^## \d+\. Exam insights$/m, `${f} has exam insights`);
    const heads = [...body.matchAll(/^## (\d+)\. /gm)].map((m) => Number(m[1]));
    assert.deepEqual(heads, heads.map((_, i) => i + 1), `${f} sections are numbered in order`);
    const lines = body.split('\n');
    const qs = lines.map((l, i) => (/^\*\*Q\d/.test(l) ? i : -1)).filter((i) => i >= 0);
    assert.ok(qs.length >= 10, `${f} has at least 10 questions`);
    qs.forEach((i, n) => {
      const q = readNoteQuestion(lines, i);
      assert.ok(q, `${f}: question at line ${i + 1} parses`);
      assert.equal(q.q.n, n + 1, `${f}: questions are numbered in order`);
    });
  }
  assert.equal(used.size, NOTE_TOOLS.length);
});
