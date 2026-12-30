import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GATEWAY, PACKET_APPS, PACKET_QUIZ, PC, buildHint, buildSteps, packetFor, unwrapSteps } from '../lib/packetTools.ts';
import { NOTE_TOOLS, isNoteTool, PORT_CARDS } from '../lib/netTools.ts';

test('every app builds a five-part frame with the right layers, PDUs and addresses', () => {
  assert.ok(isNoteTool('packet') && NOTE_TOOLS.includes('packet'));
  assert.equal(new Set(PACKET_APPS.map((a) => a.id)).size, PACKET_APPS.length);
  for (const app of PACKET_APPS) {
    const { bands } = packetFor(app.id);
    assert.deepEqual(bands.map((b) => b.id), ['eth', 'ip', 'l4', 'data', 'fcs'], app.id);
    const by = Object.fromEntries(bands.map((b) => [b.id, b]));
    assert.deepEqual([by.eth.layer, by.ip.layer, by.l4.layer, by.data.layer, by.fcs.layer], [2, 3, 4, 7, 2]);
    assert.equal(by.ip.pdu, 'Packet');
    assert.equal(by.eth.pdu, 'Frame');
    assert.equal(by.l4.pdu, app.transport === 'TCP' ? 'Segment' : 'Datagram');
    assert.match(by.eth.fields.find((f) => f[0] === 'Destination MAC')[1], new RegExp(GATEWAY.mac), 'frame goes to the router');
    assert.match(by.ip.fields.find((f) => f[0] === 'Destination IP')[1], new RegExp(app.serverIp.replace(/\./g, '\\.')), 'packet goes to the server');
    assert.equal(by.ip.fields.find((f) => f[0] === 'Source IP')[1], PC.ip);
    assert.match(by.l4.fields.find((f) => f[0] === 'Destination port')[1], new RegExp(`^${app.port} `));
    assert.equal(by.ip.readBy, 'Router');
    assert.match(by.eth.readBy, /^Switch/);
    for (const b of bands) assert.ok(b.why.length >= 40, `${app.id}/${b.id} explains`);
  }
});

test('the ports agree with the port cards', () => {
  for (const app of PACKET_APPS) {
    const card = PORT_CARDS.find((c) => c.name === app.proto);
    assert.ok(card, `${app.proto} has a port card`);
    assert.ok(card.port.split(/[ ,/]+/).includes(String(app.port)), app.proto);
    assert.equal(card.transport.split('/')[0].trim() === app.transport || card.transport.includes(app.transport), true, app.proto);
  }
  const ports = Object.fromEntries(PACKET_APPS.map((a) => [a.proto, [a.port, a.transport]]));
  assert.deepEqual(ports, { HTTPS: [443, 'TCP'], HTTP: [80, 'TCP'], SMTP: [25, 'TCP'], FTP: [21, 'TCP'], SSH: [22, 'TCP'], DNS: [53, 'UDP'] });
});

test('building goes Transport, Network, Data Link, Physical, and unwrapping goes back up', () => {
  for (const app of PACKET_APPS) {
    const steps = buildSteps(app);
    assert.deepEqual(steps.map((s) => s.id), ['l4', 'ip', 'eth', 'bits']);
    assert.deepEqual(steps.map((s) => s.pdu), [app.transport === 'TCP' ? 'Segment' : 'Datagram', 'Packet', 'Frame', 'Bits']);
    const up = unwrapSteps(app);
    assert.deepEqual(up.map((s) => s.layer), ['Physical (1)', 'Data Link (2)', 'Network (3)', 'Transport (4)', 'Application (7)']);
    assert.match(up[3].check, new RegExp(`Port ${app.port}`));
  }
  for (const next of ['l4', 'ip', 'eth', 'bits']) for (const tapped of ['l4', 'ip', 'eth', 'bits']) {
    if (next !== tapped) assert.ok(buildHint(next, tapped).length > 30);
  }
});

test('the quiz items are well formed', () => {
  assert.ok(PACKET_QUIZ.length >= 12);
  assert.equal(new Set(PACKET_QUIZ.map((q) => q.prompt)).size, PACKET_QUIZ.length);
  for (const q of PACKET_QUIZ) {
    assert.equal(q.options.length, 4, q.prompt);
    assert.equal(new Set(q.options).size, 4, q.prompt);
    assert.ok(q.options.includes(q.answer), q.prompt);
    assert.ok(q.why.length >= 40, q.prompt);
  }
});
