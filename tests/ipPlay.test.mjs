// Subnet workshop: every task's answer must follow from the subnetting rules in the note.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FIX_TASKS, LADDER, NAT_DEVICES, PAIR_TASKS, SIZE_TASKS, broadcastOf, isIp, isMask, keyOctet, maskOf, natIn, natOut, netOf, prefixOfMask, sameNet, smallestPrefix, sprintQ } from '../lib/ipPlayTools.ts';

test('address maths matches the note examples', () => {
  assert.equal(netOf('192.168.5.70', 26), '192.168.5.64'); assert.equal(broadcastOf('192.168.5.70', 26), '192.168.5.127');
  assert.equal(netOf('172.16.45.200', 27), '172.16.45.192'); assert.equal(broadcastOf('192.168.10.100', 28), '192.168.10.111');
  assert.equal(maskOf(26), '255.255.255.192'); assert.equal(maskOf(8), '255.0.0.0');
  assert.ok(isMask('255.255.255.0')); assert.ok(!isMask('255.255.0.255')); assert.ok(!isIp('192.168.1.300'));
  assert.equal(prefixOfMask('255.255.255.128'), 25);
  assert.deepEqual([8, 16, 24, 26, 30].map(keyOctet), [0, 1, 2, 3, 3]);
});

test('same-network pairs: a mix of both answers, all valid', () => {
  const ans = PAIR_TASKS.map(sameNet);
  assert.ok(ans.includes(true) && ans.includes(false));
  assert.deepEqual(ans, [true, false, true, false, true, false, true, true, false]);
  for (const t of PAIR_TASKS) assert.ok(isIp(t.a) && isIp(t.b));
});

test('fix the PC: exactly the named field is broken', () => {
  for (const t of FIX_TASKS) {
    const p = isMask(t.mask) ? prefixOfMask(t.mask) : null;
    const ipOk = isIp(t.ip) && p !== null && t.ip !== netOf(t.ip, p) && t.ip !== broadcastOf(t.ip, p) && !t.ip.startsWith('169.254.');
    const gwOk = t.gateway === '(none)' || (p !== null && isIp(t.ip) && isIp(t.gateway) && netOf(t.gateway, p) === netOf(t.ip, p));
    if (t.bad === 'mask') assert.ok(!isMask(t.mask) || t.symptom.includes('192.168.1.130'), t.why);
    if (t.bad === 'gateway') { assert.ok(ipOk && !gwOk, t.why); }
    if (t.bad === 'dns') assert.ok(ipOk && gwOk && t.dns === '(none)', t.why);
    if (t.bad === 'ip' && !t.symptom.includes('already using')) assert.ok(!ipOk, t.why);
    if (t.bad !== 'mask') assert.ok(isMask(t.mask), t.why);
  }
  const lan = FIX_TASKS.find((t) => t.symptom.includes('192.168.1.130'));
  assert.notEqual(netOf('192.168.1.130', prefixOfMask(lan.mask)), netOf(lan.ip, prefixOfMask(lan.mask)));
});

test('size it: smallest prefix for each need', () => {
  assert.deepEqual(LADDER.map((r) => r.usable), [2, 6, 14, 30, 62, 126, 254]);
  const want = { 50: 26, 25: 27, 10: 28, 2: 30, 100: 25, 200: 24, 5: 29, 14: 28, 31: 26, 63: 25 };
  for (const t of SIZE_TASKS) assert.equal(smallestPrefix(t.need), want[t.need], t.what);
});

test('NAT: every device gets its own outside port, and replies go back to the right one', () => {
  let table = [];
  for (const d of [...NAT_DEVICES, NAT_DEVICES[0]]) table = natOut(table, d);
  assert.equal(new Set(table.map((r) => r.outsidePort)).size, table.length);
  assert.equal(new Set(table.map((r) => `${r.inside}:${r.insidePort}`)).size, table.length);
  for (const r of table) assert.equal(natIn(table, r.outsidePort).inside, r.inside);
  assert.equal(natIn(table, 1), null);
});

test('sprint: 2000 random questions each have 4 distinct options including the answer', () => {
  let s = 7; const rng = () => ((s = (s * 48271) % 2147483647) / 2147483647);
  for (let i = 0; i < 2000; i++) {
    const q = sprintQ(rng);
    assert.equal(new Set(q.options).size, 4, q.q); assert.ok(q.options.includes(q.answer), q.q);
    const m = q.q.match(/^(Network|Broadcast) address of ([\d.]+)\/(\d+)/);
    if (m) assert.equal(q.answer, (m[1] === 'Network' ? netOf : broadcastOf)(m[2], Number(m[3])), q.q);
    const h = q.q.match(/^Usable hosts in a \/(\d+)/);
    if (h) assert.equal(Number(q.answer), 2 ** (32 - Number(h[1])) - 2);
  }
});
