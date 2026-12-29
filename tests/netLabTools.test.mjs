import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DUPLEX_ITEMS, NET_ACCESS_ITEMS, NET_MODEL_ITEMS, NET_SIZE_ITEMS, TOPO_ITEMS, topoDown, topology, CABLE_COMPARE, CABLE_TASKS, FIX_NET_TASKS, MOBILE_ITEMS, SHORT_RANGE_ITEMS, T568B_ORDER, TERMINAL, WIFI_ITEMS, WIFI_SECURITY_ORDER, runCommand } from '../lib/netLabTools.ts';
import { NOTE_TOOLS, isNoteTool } from '../lib/netTools.ts';

const drills = { TOPO_ITEMS, NET_SIZE_ITEMS, NET_MODEL_ITEMS, NET_ACCESS_ITEMS, DUPLEX_ITEMS, CABLE_TASKS, WIFI_ITEMS, SHORT_RANGE_ITEMS, MOBILE_ITEMS, FIX_NET_TASKS };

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

test('the new network tools are registered', () => {
  for (const t of ['cable', 'wireless', 'terminal', 'topology', 'nettypes']) assert.ok(isNoteTool(t) && NOTE_TOOLS.includes(t));
});

test('the topology lab shows who loses the network', () => {
  const pcs = (t) => t.nodes.filter((x) => x.kind === 'pc').map((x) => x.id);
  for (const name of ['Bus', 'Star', 'Ring', 'Mesh', 'Tree']) {
    const t = topology(name);
    const ids = new Set(t.nodes.map((x) => x.id));
    assert.equal(ids.size, t.nodes.length, `${name}: node ids differ`);
    assert.ok(t.edges.every((e) => ids.has(e.a) && ids.has(e.b)), `${name}: edges join real nodes`);
    assert.ok(t.nodes.every((x) => x.x >= 0 && x.x <= 320 && x.y >= 0 && x.y <= 200), `${name}: drawn inside the picture`);
    assert.deepEqual(topoDown(t, []).down, [], `${name}: nothing broken, nothing down`);
  }
  const bus = topology('Bus');
  assert.deepEqual(topoDown(bus, ['bb2'], 'bb2').down, pcs(bus), 'a backbone cut stops the whole bus');
  assert.deepEqual(topoDown(bus, ['d1'], 'd1').down, ['PC2'], 'a drop cable stops one PC');
  const star = topology('Star');
  assert.deepEqual(topoDown(star, ['HUB'], 'HUB').down, pcs(star), 'the switch fails: all stop');
  assert.match(topoDown(star, ['HUB'], 'HUB').says, /every PC stops/);
  assert.deepEqual(topoDown(star, ['c0'], 'c0').down, ['PC1']);
  const ringT = topology('Ring');
  assert.deepEqual(topoDown(ringT, ['r3'], 'r3').down, pcs(ringT), 'one break stops a single ring');
  const mesh = topology('Mesh', 5);
  assert.equal(mesh.edges.length, 10, '5 PCs need 10 links');
  assert.equal(topology('Mesh', 6).edges.length, 15);
  assert.deepEqual(topoDown(mesh, ['m0-1'], 'm0-1').down, [], 'one broken link changes nothing');
  const all1 = mesh.edges.filter((e) => e.a === 'PC1' || e.b === 'PC1').map((e) => e.id);
  assert.deepEqual(topoDown(mesh, all1, all1.at(-1)).down, ['PC1'], 'cut every link of PC1 and only it is lost');
  const tree = topology('Tree');
  assert.deepEqual(topoDown(tree, ['HB'], 'HB').down, ['PC4', 'PC5', 'PC6'], 'a failed hub cuts off its branch');
  assert.deepEqual(topoDown(tree, ['bb2'], 'bb2').down, ['PC4', 'PC5', 'PC6'], 'a backbone cut loses the branch beyond it');
  assert.deepEqual(topoDown(tree, ['bb1'], 'bb1').down, pcs(tree), 'cut next to the server: both branches lose it');
  assert.deepEqual(topoDown(tree, ['SRV'], 'SRV').down, pcs(tree));
  assert.deepEqual(topoDown(tree, ['ca1'], 'ca1').down, ['PC2']);
});
