// IP lab: the pictures' maths must match the IP addressing note.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ADDR_TASKS, BANDS, BIT_TARGETS, BLOCK_TASKS, CLASS_QS, V6_ADDRS, bitsOf, blocksFor, classOf, shortV6, solveBlock, split, valueOf, zeroRun } from '../lib/ipTools.ts';

const note = readFileSync(new URL('../content/notes/networking-ip-addressing.md', import.meta.url), 'utf8');

test('bit switches: each target round-trips and its sum is right', () => {
  for (const t of BIT_TARGETS) {
    assert.equal(valueOf(bitsOf(t.n)), t.n);
    const sum = t.why.match(/^([\d +]+?)[.:]/);
    if (sum) assert.equal(sum[1].split('+').reduce((s, x) => s + Number(x), 0), t.n, t.why);
  }
  assert.equal(valueOf(bitsOf(0b11000000)), 192);
});

test('class bands match the note table, leave 0 and 127 out, and every question has a class', () => {
  for (const b of BANDS) assert.ok(note.includes(`| **${b.cls}** | ${b.cls <= 'C' ? `**${b.from}–${b.to}**` : `${b.from}–${b.to}`}`), b.cls);
  assert.equal(classOf('127.0.0.1'), null); assert.equal(classOf('0.0.0.0'), null);
  assert.equal(classOf('172.32.1.1'), 'B'); assert.equal(classOf('192.0.0.1'), 'C'); assert.equal(classOf('191.255.0.1'), 'B');
  for (const ip of CLASS_QS) assert.ok(classOf(ip), ip);
});

test('network/host split gives the note subnetting table', () => {
  const rows = [[24, '255.255.255.0', 254, 256], [25, '255.255.255.128', 126, 128], [26, '255.255.255.192', 62, 64], [27, '255.255.255.224', 30, 32], [28, '255.255.255.240', 14, 16], [29, '255.255.255.248', 6, 8], [30, '255.255.255.252', 2, 4]];
  for (const [p, mask, usable] of rows) {
    const s = split(p);
    assert.equal(s.mask.join('.'), mask); assert.equal(s.usable, usable);
    assert.ok(note.includes(`| /${p} | ${mask} |`), `/${p} in note`);
  }
  assert.equal(split(26).block, 64); assert.equal(split(16).mask.join('.'), '255.255.0.0'); assert.equal(split(16).block, null);
  assert.equal(split(8).usable, 2 ** 24 - 2);
});

test('subnet blocks: note examples and every task solve correctly', () => {
  assert.deepEqual([solveBlock({ ip: '192.168.5.70', prefix: 26 }).network, solveBlock({ ip: '192.168.5.70', prefix: 26 }).broadcast], ['192.168.5.64', '192.168.5.127']);
  const e = solveBlock({ ip: '172.16.45.200', prefix: 27 });
  assert.deepEqual([e.network, e.broadcast, e.first, e.lastHost, e.usable], ['172.16.45.192', '172.16.45.223', '172.16.45.193', '172.16.45.222', 30]);
  assert.equal(solveBlock({ ip: '10.1.1.130', prefix: 25 }).network, '10.1.1.128');
  assert.equal(solveBlock({ ip: '192.168.10.100', prefix: 28 }).broadcast, '192.168.10.111');
  for (const t of BLOCK_TASKS) {
    assert.ok(t.prefix >= 25 && t.prefix <= 30);
    const s = solveBlock(t), last = Number(t.ip.split('.')[3]);
    assert.ok(s.start < last && last < s.end, `${t.ip} is a host, not the network or broadcast`);
    assert.equal(blocksFor(t.prefix).length, 2 ** (t.prefix - 24));
  }
});

test('address reader: answers are among 4 distinct options and agree with the ranges', () => {
  for (const t of ADDR_TASKS) {
    assert.equal(new Set(t.options).size, 4, t.ip); assert.ok(t.options.includes(t.answer), t.ip);
    const [a, b] = t.ip.split('.').map(Number);
    const priv = a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
    if (t.answer === 'Private') assert.ok(priv, t.ip);
    if (t.answer === 'Public') assert.ok(!priv && a < 224 && a !== 127 && !(a === 169 && b === 254), t.ip);
  }
});

test('IPv6 squeeze: short forms follow the note, :: used once', () => {
  assert.equal(shortV6('2001:0db8:0000:0000:0000:0000:0000:0001'), '2001:db8::1');
  assert.equal(shortV6('2001:0db8:0000:0000:0000:0000:0000:0005'), '2001:db8::5');
  assert.equal(shortV6('0000:0000:0000:0000:0000:0000:0000:0001'), '::1');
  assert.equal(shortV6('2001:0db8:0000:0042:0000:0000:0000:00ff'), '2001:db8:0:42::ff');
  assert.equal(zeroRun(['1', '0', '2', '3', '4', '5', '6', '7']), null);
  for (const a of V6_ADDRS) {
    assert.equal(a.split(':').length, 8); assert.ok(a.split(':').every((g) => /^[0-9a-f]{4}$/.test(g)));
    assert.ok((shortV6(a).match(/::/g) || []).length <= 1);
  }
});
