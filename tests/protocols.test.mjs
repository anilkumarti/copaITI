import { test } from 'node:test';
import assert from 'node:assert/strict';
import { protocolFor, PROTOCOLS } from '../lib/protocols.ts';

test('protocol names in table cells match, with or without a full form under them', () => {
  assert.equal(protocolFor('**HTTPS**<small>HyperText Transfer Protocol Secure</small>')?.name, 'HTTPS');
  assert.equal(protocolFor('Telnet<small>Teletype Network</small>')?.name, 'Telnet');
  assert.equal(protocolFor('VoIP (Voice over Internet Protocol)')?.name, 'VoIP');
  assert.equal(protocolFor('pop3')?.name, 'POP3');
});

test('rows that only mention a protocol stay plain', () => {
  for (const c of ['HTTP vs HTTPS', 'SMTP vs POP3 vs IMAP', 'SFTP / FTPS', 'Protocol', 'Web', '']) assert.equal(protocolFor(c), undefined, c);
});

test('every card is filled in and names are unique', () => {
  const names = new Set();
  for (const p of PROTOCOLS) {
    assert.ok(p.full && p.what && p.layer && p.how.length && p.exam.length, p.name);
    assert.ok(!names.has(p.name.toLowerCase()), p.name);
    names.add(p.name.toLowerCase());
  }
});
