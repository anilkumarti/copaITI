// Wireless lab: the pictures' data must match the wireless note.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GENERATIONS, GEN_QS, PICONET_ACTIVE, RANGES, RANGE_QS, ROUTER_SCREENS, WIFI_QS, WIFI_STDS, clashes, overlaps } from '../lib/wirelessTools.ts';

const note = readFileSync(new URL('../content/notes/networking-wireless-mobile.md', import.meta.url), 'utf8');

test('range rings and Wi-Fi timeline agree with the note', () => {
  for (const q of RANGE_QS) assert.ok(RANGES.some((r) => r.name === q.answer), q.q);
  const wifi = Object.fromEntries(WIFI_STDS.map((s) => [s.std, s]));
  assert.equal(wifi['802.11n'].wifi, 'Wi-Fi 4'); assert.equal(wifi['802.11ac'].wifi, 'Wi-Fi 5');
  assert.match(wifi['802.11ax'].wifi, /Wi-Fi 6/); assert.equal(wifi['802.11be'].wifi, 'Wi-Fi 7');
  assert.deepEqual(wifi['802.11ac'].bands, ['5']); assert.deepEqual(wifi['802.11b'].bands, ['2.4']);
  for (const s of WIFI_STDS) assert.ok(note.includes(s.std), s.std);
  for (const q of WIFI_QS) assert.ok(wifi[q.answer], q.q);
  for (let i = 1; i < WIFI_STDS.length; i++) assert.ok(WIFI_STDS[i].year >= WIFI_STDS[i - 1].year);
});

test('1, 6 and 11 are the only clean trio starting at 1 up to 11', () => {
  assert.deepEqual(clashes([1, 6, 11]), []);
  assert.ok(overlaps(1, 5) && !overlaps(1, 6));
  assert.equal(clashes([1, 3, 11]).length, 1);
  assert.match(note, /1, 6 and 11/);
});

test('router screen asks point at real parts; generations and piconet follow the note', () => {
  for (const s of ROUTER_SCREENS) {
    const ids = s.rows.flat().map((p) => p.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const a of s.asks) assert.ok(ids.includes(a.answer), a.q);
  }
  assert.deepEqual(GENERATIONS.map((g) => g.gen), ['1G', '2G', '3G', '4G', '5G']);
  for (const q of GEN_QS) assert.ok(GENERATIONS.some((g) => g.gen === q.answer));
  assert.match(GENERATIONS[3].tech, /LTE/); assert.match(GENERATIONS[1].tech, /GSM/);
  assert.equal(PICONET_ACTIVE, 7); assert.match(note, /up to 7 active slaves/);
});
