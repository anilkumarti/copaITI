// Hardware picture tools: the data must agree with itself and with the other hardware drills.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BENCH_LATER, BOARD_PARTS, BOARD_QS, HW_SCREENS, PLUG_TASKS, PYRAMID, SOCKETS, fasterPairs } from '../lib/hwPicTools.ts';
import { ASSEMBLY_ORDER, MEMORY_ORDER } from '../lib/hwTools.ts';

const iconSrc = readFileSync(new URL('../components/HwIcon.tsx', import.meta.url), 'utf8');
const hasIcon = (name) => iconSrc.includes(`'${name}':`) || new RegExp(`[\\s{]${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}: '`).test(iconSrc);

test('motherboard map: parts fit the drawing, do not overlap, have icons, and every question has a part', () => {
  const ids = new Set(BOARD_PARTS.map((p) => p.id));
  assert.equal(ids.size, BOARD_PARTS.length);
  for (const p of BOARD_PARTS) {
    assert.ok(p.x >= 0 && p.y >= 0 && p.x + p.w <= 300 && p.y + p.h <= 360, `${p.id} is inside the board`);
    assert.ok(p.job.length > 20 && p.fact.length > 20, p.id);
    assert.ok(hasIcon(p.icon), `${p.icon} has an icon`);
  }
  for (let i = 0; i < BOARD_PARTS.length; i++) for (let j = i + 1; j < BOARD_PARTS.length; j++) {
    const a = BOARD_PARTS[i], b = BOARD_PARTS[j];
    const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
    assert.ok(apart, `${a.id} and ${b.id} overlap`);
  }
  for (const q of BOARD_QS) assert.ok(ids.has(q.answer), q.q);
  assert.equal(new Set(BOARD_QS.map((q) => q.q)).size, BOARD_QS.length);
});

test('back panel: every task has a socket, and the colour facts are right', () => {
  const types = new Set(SOCKETS.map((s) => s.type));
  for (const t of PLUG_TASKS) { assert.ok(t.answer.length > 0 && t.answer.every((a) => types.has(a)), t.device); assert.ok(t.why.length > 20); }
  const name = (type) => SOCKETS.find((s) => s.type === type).name;
  assert.match(name('ps2k'), /purple/); assert.match(name('ps2m'), /green/);
  assert.match(name('mic'), /pink/); assert.match(name('lineout'), /green/); assert.match(name('linein'), /blue/);
  assert.match(name('usb3'), /blue/); assert.match(name('vga'), /15 pins/);
});

test('hardware screens: every ask points at a part on its own screen', () => {
  assert.equal(new Set(HW_SCREENS.map((s) => s.id)).size, HW_SCREENS.length);
  for (const s of HW_SCREENS) {
    const ids = s.rows.flat().map((p) => p.id);
    assert.equal(new Set(ids).size, ids.length, s.id);
    for (const a of s.asks) { assert.ok(ids.includes(a.answer), `${s.id}: ${a.q}`); assert.ok(a.why.length > 30, a.q); }
  }
  assert.ok(HW_SCREENS.flatMap((s) => s.asks).length >= 12);
});

test('bench and pyramid follow the existing drills', () => {
  assert.equal(BENCH_LATER.length, ASSEMBLY_ORDER.steps.length);
  assert.deepEqual(PYRAMID.map((l) => l.label), MEMORY_ORDER.steps.map((s) => s.label));
  assert.deepEqual(PYRAMID.map((l) => l.volatile), [true, true, true, false, false, false]);
  for (const l of PYRAMID) assert.ok(hasIcon(l.label), `${l.label} has an icon`);
  const rank = (x) => PYRAMID.findIndex((l) => l.label === x);
  for (const p of fasterPairs()) { assert.ok(rank(p.answer) < rank(p.a === p.answer ? p.b : p.a)); assert.ok([p.a, p.b].includes(p.answer)); }
});
