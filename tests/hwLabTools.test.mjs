import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as hw from '../lib/hwLabTools.ts';
import { NOTE_TOOLS, isNoteTool } from '../lib/netTools.ts';

const drills = { STORAGE_ITEMS: hw.STORAGE_ITEMS, WIRE_ITEMS: hw.WIRE_ITEMS, POWER_ITEMS: hw.POWER_ITEMS, FIRE_ITEMS: hw.FIRE_ITEMS, SAFE_ITEMS: hw.SAFE_ITEMS,
  TOOL_ITEMS: hw.TOOL_ITEMS, MAINT_ITEMS: hw.MAINT_ITEMS, LAPTOP_ITEMS: hw.LAPTOP_ITEMS, NETHW_ITEMS: hw.NETHW_ITEMS };

test('every hardware drill item has its answer among distinct options and a real reason', () => {
  for (const [name, items] of Object.entries(drills)) {
    assert.ok(items.length >= 6, `${name} has enough items`);
    const prompts = new Set();
    for (const it of items) {
      assert.ok(it.options.includes(it.answer), `${name}: "${it.prompt}" has its answer`);
      assert.equal(new Set(it.options).size, it.options.length, `${name}: "${it.prompt}" options differ`);
      assert.ok(it.options.length >= 2 && it.options.length <= 4, `${name}: "${it.prompt}" option count`);
      assert.ok(it.why.length >= 30, `${name}: "${it.prompt}" explains why`);
      assert.ok(!prompts.has(it.prompt), `${name}: "${it.prompt}" is not repeated`);
      prompts.add(it.prompt);
    }
  }
  for (const o of [hw.CAPACITY_ORDER, hw.SHOCK_ORDER, hw.CRIMP_ORDER]) assert.equal(new Set(o.steps.map((s) => s.label)).size, o.steps.length);
});

test('the facts agree with the notes', () => {
  const ans = (items, start) => items.find((i) => i.prompt.startsWith(start)).answer;
  assert.equal(ans(hw.WIRE_ITEMS, 'Yellow'), '+12 V');
  assert.equal(ans(hw.WIRE_ITEMS, 'Orange'), '+3.3 V');
  assert.equal(ans(hw.STORAGE_ITEMS, 'NAND flash cell that stores 3'), 'TLC');
  assert.equal(ans(hw.FIRE_ITEMS, 'A burning computer'), 'CO₂');
  assert.equal(ans(hw.SAFE_ITEMS, 'CPR'), '30 : 2');
  assert.ok(hw.CRIMP_ORDER.steps[2].note.startsWith('White-orange, orange, white-green, blue, white-blue, green, white-brown, brown'));
  assert.deepEqual(hw.SHOCK_ORDER.steps.map((s) => s.label), ['Do not touch them', 'Switch off the supply', 'Check breathing', 'Start CPR if needed', 'Call 108']);
});

test('the UPS sizer uses watts = VA × 0.6 and picks the next size up', () => {
  assert.deepEqual(hw.upsSize(360), { va: 600, pick: 600, pickWatts: 360 });
  assert.deepEqual(hw.upsSize(280), { va: 467, pick: 600, pickWatts: 360 });
  assert.deepEqual(hw.upsSize(500), { va: 834, pick: 1000, pickWatts: 600 });
  assert.equal(hw.upsSize(2000).pick, null, 'beyond 3000 VA');
  assert.ok(hw.UPS_LOADS.find((l) => l.name === 'Laser printer').warn);
});

test('the multimeter rewards the right setting and stops the dangerous ones', () => {
  for (const m of hw.METER_MODES) for (const t of hw.METER_TARGETS) {
    const r = hw.meterRead(m, t);
    assert.ok(r && r.says.length > 20 && r.display, `${m} on ${t}`);
  }
  assert.equal(hw.meterRead('DC volts (V⎓)', 'SMPS yellow and black wires, PC on').ok, true);
  assert.equal(hw.meterRead('AC volts (V~)', 'Wall socket (mains)').ok, true);
  assert.equal(hw.meterRead('Continuity / Ω', 'One wire of a LAN cable, end to end').ok, true);
  assert.equal(hw.meterRead('Continuity / Ω', 'A fuse taken out of the circuit').display, 'OL');
  assert.equal(hw.meterRead('DC volts (V⎓)', 'Wall socket (mains)').ok, false);
  assert.equal(hw.meterRead('Current (A)', 'Wall socket (mains)').ok, 'danger');
  assert.equal(hw.meterRead('Continuity / Ω', 'SMPS yellow and black wires, PC on').ok, 'danger');
});

test('the backup planner restores the right sets', () => {
  const need = (t, d) => hw.backupPlan(t, d).filter((n) => n.needed).map((n) => `${n.day}:${n.kind}`);
  assert.deepEqual(need('Full', 4), ['Wed:Full'], 'full: only the last one');
  assert.deepEqual(need('Incremental', 4), ['Sun:Full', 'Mon:Incremental', 'Tue:Incremental', 'Wed:Incremental'], 'incremental: full plus every one since');
  assert.deepEqual(need('Differential', 4), ['Sun:Full', 'Wed:Differential'], 'differential: full plus the last');
  assert.deepEqual(need('Differential', 1), ['Sun:Full'], 'fails Monday: only Sunday\u2019s full exists');
  assert.equal(hw.backupPlan('Incremental', 6).length, 6);
});

test('the MAC reader splits maker and card, and spots broadcast, multicast and local addresses', () => {
  const a = hw.readMac('3c:52:82:1a:7f:09');
  assert.deepEqual([a.mac, a.oui, a.nic, a.kind, a.admin], ['3C-52-82-1A-7F-09', '3C-52-82', '1A-7F-09', 'Unicast', 'Burned in (globally unique)']);
  assert.equal(hw.readMac('3C52.821A.7F09').mac, '3C-52-82-1A-7F-09');
  assert.equal(hw.readMac('FF-FF-FF-FF-FF-FF').kind, 'Broadcast');
  assert.equal(hw.readMac('01-00-5E-00-00-16').kind, 'Multicast');
  assert.match(hw.readMac('01-00-5E-00-00-16').admin, /group address/);
  assert.equal(hw.readMac('02-42-AC-11-00-02').admin, 'Locally set (by software)');
  assert.match(hw.readMac('3C-52-82-1A-7F').error, /12 hex digits/);
  assert.match(hw.readMac('3C-52-82-1A-7F-GG').error, /hexadecimal/);
});

test('the seven hardware tools are registered', () => {
  for (const t of ['storage', 'power', 'safety', 'tools', 'maint', 'laptop', 'nic']) assert.ok(isNoteTool(t) && NOTE_TOOLS.includes(t));
});
