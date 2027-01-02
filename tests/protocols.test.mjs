import { test } from 'node:test';
import assert from 'node:assert/strict';
import { protocolFor, protocolSplit, PROTOCOLS } from '../lib/protocols.ts';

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

test('in text, only the first mention of each protocol is picked, and look-alikes are skipped', () => {
  const seen = new Set();
  const names = (t) => protocolSplit(t, seen).filter((x) => typeof x !== 'string').map((x) => x.text);
  assert.deepEqual(names('HTTPS uses port 443; HTTP uses 80 and HTTPS is secure.'), ['HTTPS', 'HTTP']);
  assert.deepEqual(names('HTTP again, and DNS and SMTP.'), ['DNS', 'SMTP']);
  assert.deepEqual(names('The TCP/IP model, ARPANET, DNSSEC, an IP address, https://x, SSH-2'), []);
  assert.deepEqual(protocolSplit('SMTP sends; POP3/IMAP receive.', new Set()).filter((x) => typeof x !== 'string').map((x) => x.text), ['SMTP', 'POP3', 'IMAP']);
  assert.deepEqual(protocolSplit('Plain text only.', new Set()), ['Plain text only.']);
});
