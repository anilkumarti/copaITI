import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CABLE_COMPARE, CABLE_TASKS, FIX_NET_TASKS, MOBILE_ITEMS, SHORT_RANGE_ITEMS, T568B_ORDER, TERMINAL, WIFI_ITEMS, WIFI_SECURITY_ORDER, runCommand } from '../lib/netLabTools.ts';
import { NOTE_TOOLS, isNoteTool } from '../lib/netTools.ts';

const drills = { CABLE_TASKS, WIFI_ITEMS, SHORT_RANGE_ITEMS, MOBILE_ITEMS, FIX_NET_TASKS };

test('every drill item has its answer among distinct options and a real reason', () => {
  for (const [name, items] of Object.entries(drills)) {
    assert.ok(items.length >= 6, `${name} has enough items`);
    const prompts = new Set();
    for (const it of items) {
      assert.ok(it.options.includes(it.answer), `${name}: "${it.prompt}" has its answer`);
      assert.equal(new Set(it.options).size, it.options.length, `${name}: "${it.prompt}" options differ`);
      assert.ok(it.options.length >= 2 && it.options.length <= 5, `${name}: "${it.prompt}" option count`);
      assert.ok(it.why.length >= 30, `${name}: "${it.prompt}" explains why`);
      assert.ok(!prompts.has(it.prompt), `${name}: "${it.prompt}" is not repeated`);
      prompts.add(it.prompt);
    }
  }
});

test('the facts agree with the notes', () => {
  assert.deepEqual(T568B_ORDER.steps.map((s) => s.label), ['White–orange', 'Orange', 'White–green', 'Blue', 'White–blue', 'Green', 'White–brown', 'Brown']);
  assert.deepEqual(WIFI_SECURITY_ORDER.steps.map((s) => s.label), ['Open network', 'WEP', 'WPA', 'WPA2', 'WPA3']);
  assert.equal(CABLE_TASKS.find((t) => t.prompt.startsWith('Which category gives 10 Gbps')).answer, 'Cat 6a');
  assert.equal(WIFI_ITEMS.find((t) => t.prompt.startsWith('Wi-Fi 6 is')).answer, '802.11ax');
  assert.equal(MOBILE_ITEMS.find((t) => t.prompt.startsWith('LTE')).answer, '4G');
  assert.deepEqual(CABLE_COMPARE.map((c) => c.name), ['UTP', 'STP', 'Coaxial', 'Multimode fibre', 'Single-mode fibre']);
  assert.ok(CABLE_COMPARE.slice(0, 2).every((c) => c.distance.startsWith('100 m')), 'twisted pair stops at 100 m');
});

test('the practice prompt runs known commands, Linux names and gives a Windows-like error otherwise', () => {
  assert.equal(new Set(TERMINAL.map((c) => c.cmd)).size, TERMINAL.length);
  for (const c of TERMINAL) {
    assert.ok(c.lines.some((l) => l.why), `${c.cmd} explains at least one line`);
    assert.deepEqual(runCommand(c.cmd), { command: c });
    assert.deepEqual(runCommand(`  C:\\> ${c.cmd.toUpperCase()} `), { command: c }, 'case, spaces and a pasted prompt are ignored');
  }
  const ping = runCommand('ping google.com').command;
  assert.ok(ping.lines.some((l) => l.text.includes('Sent = 4, Received = 4, Lost = 0 (0% loss)')));
  assert.ok(ping.lines.some((l) => /^Reply from 142\.250\.183\.110: bytes=32 time=\d+ms TTL=117$/.test(l.text)));
  assert.ok(runCommand('ping 192.168.1.1').command.lines.some((l) => l.text.includes('time<1ms TTL=64')));
  assert.ok(runCommand('ping 192.168.1.99').command.lines.some((l) => l.text === 'Request timed out.'));
  const linux = runCommand('ifconfig');
  assert.equal(linux.command.cmd, 'ipconfig');
  assert.match(linux.note, /Linux/);
  assert.equal(runCommand('traceroute google.com').command.cmd, 'tracert google.com');
  assert.match(runCommand('ping yahoo.com').error, /ping google\.com/);
  assert.match(runCommand('ipconfig /release').error, /not run here/);
  assert.match(runCommand('format c:').error, /^'format' is not recognized/);
  assert.match(runCommand('  ').error, /Type a command/);
});

test('the three tools are registered', () => {
  for (const t of ['cable', 'wireless', 'terminal']) assert.ok(isNoteTool(t) && NOTE_TOOLS.includes(t));
});
