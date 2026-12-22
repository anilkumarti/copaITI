import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

let t, u;
before(async () => { t = await createDb(); u = await t.user('driller'); });

test('speed drills save, and the best number right is kept per trainer', async () => {
  await t.as(u, `select save_drill('speed', 14, 18, null, 77.8, 60)`);
  await t.as(u, `select save_drill('speed', 21, 22, null, 95.5, 60)`);
  await t.as(u, `select save_drill('fullforms', 9, 10, null, 90, 60)`);
  const [{ d }] = await t.as(u, `select my_drills() as d`);
  assert.deepEqual([d.best.speed.top, d.best.speed.runs, d.best.speed.pct], [21, 2, 95]);
  assert.equal(d.best.fullforms.top, 9);
  await assert.rejects(t.as(u, `select save_drill('nope', 1, 1, null, 100, 60)`), /check/);
});
