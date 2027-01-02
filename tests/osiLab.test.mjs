// OSI picture lab: every answer must follow the layer facts in the OSI note.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLUES, FAULTS, HANDSHAKE, HOP_NODES, LAYERS, PDU, TCPIP, TCPIP_OF, TCP_DATA, UDP_DATA, changed, fromTop, hopFrames, sprintQ } from '../lib/osiTools.ts';

test('layers, data units and the TCP/IP fit match the note', () => {
  assert.deepEqual(LAYERS, ['Physical', 'Data Link', 'Network', 'Transport', 'Session', 'Presentation', 'Application']);
  assert.deepEqual(PDU.slice(0, 4), ['Bits', 'Frame', 'Packet', 'Segment']);
  assert.deepEqual(TCPIP_OF.map((t) => TCPIP[t]), ['Network Access', 'Network Access', 'Internet', 'Transport', 'Application', 'Application', 'Application']);
  assert.equal(LAYERS[fromTop(3) - 1], 'Session');
  assert.equal(LAYERS[fromTop(4) - 1], 'Transport');
});

test('the handshake is SYN, SYN-ACK, ACK; only TCP resends and acknowledges', () => {
  assert.deepEqual(HANDSHAKE.map((m) => `${m.label}:${m.from}`), ['SYN:c', 'SYN-ACK:s', 'ACK:c']);
  const lostAt = TCP_DATA.findIndex((m) => m.lost);
  assert.ok(TCP_DATA[lostAt + 1].label.startsWith(TCP_DATA[lostAt].label), 'TCP resends the lost piece next');
  assert.ok(UDP_DATA.some((m) => m.lost) && UDP_DATA.every((m) => m.from === 'c' && !/ACK/.test(m.label)));
});

test('hop by hop: MACs and TTL change at each router, IPs never', () => {
  const f = hopFrames();
  assert.equal(f.length, HOP_NODES.length - 1);
  assert.equal(f[0].dstMac, HOP_NODES[1].macIn, 'first frame goes to the gateway');
  assert.equal(f[f.length - 1].dstMac, HOP_NODES[HOP_NODES.length - 1].macIn);
  for (let i = 1; i < f.length; i++) assert.deepEqual(changed(f[i - 1], f[i]).sort(), ['dstMac', 'srcMac', 'ttl']);
  assert.ok(f.every((x) => x.srcIp === HOP_NODES[0].ip && x.dstIp === HOP_NODES[3].ip));
  assert.deepEqual(f.map((x) => x.ttl), [64, 63, 62]);
});

test('faults cover every layer, and each reason names its layer', () => {
  assert.deepEqual([...new Set(FAULTS.map((x) => x.layer))].sort(), [1, 2, 3, 4, 5, 6, 7]);
  for (const x of FAULTS) assert.ok(x.why.includes(LAYERS[x.layer - 1]), x.text);
});

test('clues agree with the "if the question mentions" table', () => {
  const at = (c) => CLUES.find((x) => x.clue === c).layer;
  assert.equal(at('Port number'), 4); assert.equal(at('MAC address'), 2); assert.equal(at('IP address'), 3);
  assert.equal(at('Encryption'), 6); assert.equal(at('Dialogue control'), 5); assert.equal(at('Hub'), 1); assert.equal(at('Router'), 3);
  assert.equal(new Set(CLUES.map((x) => x.clue)).size, CLUES.length);
});

test('2000 random sprint questions each have 4 different options including the answer', () => {
  let seed = 7;
  const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 2000; i++) {
    const q = sprintQ(rng);
    assert.equal(q.options.length, 4, q.q);
    assert.equal(new Set(q.options).size, 4, q.q);
    assert.ok(q.options.includes(q.answer), q.q);
  }
});
