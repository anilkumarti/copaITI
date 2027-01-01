import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { NOTE_TOOLS } from '../lib/netTools.ts';
import {
  ASSEMBLY_ORDER, BOOT, CPU_CYCLE, FIX_TASKS, IO_ITEMS, MEMORY_ORDER, PART_TASKS, PORT_TASKS, VOLATILE_ITEMS,
  binaryGroups, divisionSteps, parseBase, placeValues,
} from '../lib/hwTools.ts';

const notesDir = new URL('../content/notes/', import.meta.url);

test('number converter matches the worked examples in the notes', () => {
  assert.equal(parseBase('73', 10), 73);
  assert.equal(parseBase('111', 8), 73);
  assert.equal(parseBase('2f', 16), 47);
  assert.equal(parseBase('1011', 2), 11);
  assert.match(parseBase('102', 2).error, /not a binary digit/);
  assert.match(parseBase('G', 16).error, /0–9 and A–F/);
  assert.match(parseBase('70000', 10).error, /65535/);
  assert.ok(parseBase(' ', 10).error);
  assert.deepEqual(divisionSteps(25, 2).map((r) => r[2]).reverse().join(''), '11001');
  assert.deepEqual(divisionSteps(73, 8), [[73, 9, '1'], [9, 1, '1'], [1, 0, '1']]);
  assert.equal(divisionSteps(0, 2).length, 1);
  assert.deepEqual(placeValues('2F', 16), [{ digit: '2', value: 2, place: 16 }, { digit: 'F', value: 15, place: 1 }]);
  assert.deepEqual(binaryGroups(73, 3).map((g) => g.bits), ['001', '001', '001']);
  assert.equal(binaryGroups(175, 4).map((g) => g.digit).join(''), 'AF');
});

test('boot and machine-cycle walkthroughs are complete', () => {
  for (const w of [BOOT, CPU_CYCLE]) {
    assert.equal(w.places.length, 4);
    for (const m of w.modes) for (const s of m.steps) {
      assert.ok(w.places[s.from] && w.places[s.to], s.title);
      assert.ok(s.tags.length >= 1 && s.says.length >= 1 && s.why.length > 40, s.title);
      if (s.from === s.to) assert.ok(!s.says.some((x) => x.startsWith('< ')), `${s.title}: no reply inside one part`);
    }
  }
  assert.deepEqual(BOOT.modes.map((m) => m.label), ['UEFI', 'Legacy BIOS']);
  assert.ok(BOOT.modes[0].steps.some((s) => s.tags.includes('Secure Boot')));
  assert.ok(!BOOT.modes[1].steps.some((s) => s.tags.includes('Secure Boot')), 'legacy BIOS has no Secure Boot');
  assert.deepEqual(CPU_CYCLE.modes[0].steps.map((s) => s.title), ['Input', 'Fetch', 'Decode', 'Execute', 'Store', 'Output']);
});

test('drills have one right answer among distinct options', () => {
  for (const [name, list, n] of [['parts', PART_TASKS, 4], ['ports', PORT_TASKS, 4], ['fix', FIX_TASKS, 4], ['io', IO_ITEMS, 3], ['volatile', VOLATILE_ITEMS, 2]]) {
    assert.ok(list.length >= 10, name);
    assert.equal(new Set(list.map((t) => t.prompt)).size, list.length, `${name}: repeated question`);
    for (const t of list) {
      assert.equal(t.options.length, n, t.prompt);
      assert.equal(new Set(t.options).size, n, t.prompt);
      assert.ok(t.options.includes(t.answer), t.prompt);
      assert.ok(t.why.length > 5, t.prompt);
    }
  }
  for (const k of ['Input', 'Output', 'Both']) assert.ok(IO_ITEMS.filter((t) => t.answer === k).length >= 3, k);
  for (const o of [MEMORY_ORDER, ASSEMBLY_ORDER]) assert.equal(new Set(o.steps.map((s) => s.label)).size, o.steps.length);
  assert.equal(MEMORY_ORDER.steps[0].label, 'Registers');
});

test('hardware notes place the hardware tools, and every tool is used somewhere', () => {
  const want = {
    'computer-hardware-bios-uefi-cmos-post': ['boot', 'hwscreens'], 'computer-hardware-cpu': ['cycle', 'parts'], 'computer-hardware-fundamentals': ['cycle'],
    'computer-hardware-data-representation-logic-gates': ['numconv'], 'computer-hardware-memory': ['memory', 'pyramid'], 'computer-hardware-input-devices': ['io'],
    'computer-hardware-output-devices': ['io'], 'computer-hardware-ports-connectors': ['portid', 'backpanel'], 'computer-hardware-troubleshooting': ['fix', 'hwscreens'],
    'computer-hardware-pc-assembly': ['assembly', 'bench'], 'computer-hardware-motherboard': ['parts', 'board'], 'os-hardware-hardware': ['boot'],
    'computer-hardware-storage-devices': ['storage'], 'computer-hardware-power-smps-ups': ['power'], 'computer-hardware-safety-first-aid-ewaste': ['safety'],
    'computer-hardware-tools-lab-equipment': ['tools'], 'computer-hardware-preventive-maintenance': ['maint'], 'computer-hardware-laptops-mobile': ['laptop'], 'computer-hardware-network-hardware': ['nic'],
  };
  const used = new Set();
  for (const f of readdirSync(notesDir).filter((x) => x.endsWith('.md'))) {
    const name = f.replace(/\.md$/, '');
    const tools = [...readFileSync(new URL(f, notesDir), 'utf8').matchAll(/^\{\{tool:([a-z-]+)\}\}$/gm)].map((m) => m[1]);
    tools.forEach((t) => { assert.ok(NOTE_TOOLS.includes(t), `${f}: ${t}`); used.add(t); });
    if (name.startsWith('computer-hardware-') || name === 'os-hardware-hardware') assert.deepEqual(tools, want[name] ?? [], name);
  }
  assert.deepEqual([...used].sort(), [...NOTE_TOOLS].sort());
});
