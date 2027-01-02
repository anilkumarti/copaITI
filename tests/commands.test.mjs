import { test } from 'node:test';
import assert from 'node:assert/strict';
import { commandCell, commandFor, commandSplit, COMMANDS } from '../lib/commands.ts';

test('code spans and table cells that start with a command match', () => {
  assert.equal(commandFor('`ipconfig /all`')?.name, 'ipconfig');
  assert.equal(commandFor('ping -t')?.name, 'ping');
  assert.equal(commandFor('`net use Z: \\\\PC\\Share`')?.name, 'net use');
  assert.equal(commandFor('devmgmt.msc')?.name, 'devmgmt.msc');
  assert.equal(commandFor('**chkdsk /f**')?.name, 'chkdsk');
});

test('look-alikes stay plain', () => {
  for (const c of ['Format Painter', 'format(x)', 'Route', 'net', 'Command', 'pinging', '']) assert.equal(commandFor(c), undefined, c);
});

test('in text, unambiguous command names match once each', () => {
  const seen = new Set();
  const names = (t) => commandSplit(t, seen).filter((x) => typeof x !== 'string').map((x) => x.text);
  assert.deepEqual(names('Run ipconfig, then ping the gateway and ping again.'), ['ipconfig', 'ping']);
  assert.deepEqual(names('ARP maps IP to MAC; use arp -a. The route and format words stay plain.'), ['arp']);
});

test('every command card is filled in and unique', () => {
  const names = new Set();
  for (const c of COMMANDS) {
    assert.ok(c.what && c.where && c.exam.length, c.name);
    assert.ok(!names.has(c.name), c.name);
    names.add(c.name);
  }
});

test('only short command cells open as a whole', () => {
  assert.equal(commandCell('`ipconfig /release` then `/renew`')?.name, 'ipconfig');
  for (const c of ['chkdsk vs sfc', 'diskmgmt.msc or right-click Start', 'ping 127.0.0.1 (own network stack) → ping the gateway']) assert.equal(commandCell(c), undefined, c);
});
