import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

let t;
let net;
before(async () => {
  t = await createDb();
  await t.questions('networking', 12, { negative: 0 });
  await t.questions('word-ppt', 6, { negative: 0 });
  await t.link();
  net = (await t.owner(`select id from subjects where slug = 'networking'`))[0].id;
  // Four networking questions read like situations; two Word questions come from the scenario set.
  await t.owner(`update question_versions qv set stem_en = 'A technician finds the lab PC cannot open websites. What first? ' || qv.id
    from questions q where q.current_version_id = qv.id and q.subject_id = $1 and qv.id in (
      select q2.current_version_id from questions q2 where q2.subject_id = $1 order by q2.id limit 4)`, [net]);
  await t.owner(`update questions set source = 'Scenario Practice - test' where id in (
    select q.id from questions q join subjects s on s.id = q.subject_id where s.slug = 'word-ppt' order by q.id limit 2)`);
});

test('is_scenario tells situations from definitions', async () => {
  const r = await t.owner(`select public.is_scenario('A user notices the printer is offline. What first?') a,
    public.is_scenario('While editing a report, the clerk wants to…') b, public.is_scenario('What is the full form of DNS?') c`);
  assert.deepEqual(r[0], { a: true, b: true, c: false });
});

test('a scenario test uses only scenario questions, and can be limited to one subject', async () => {
  const u = await t.user('scen');
  const [{ id }] = await t.as(u, `select start_scenario_attempt(null, 20) as id`);
  const qs = await t.owner(`select qv.stem_en, q.source from attempt_questions aq join question_versions qv on qv.id = aq.question_version_id
    join questions q on q.id = qv.question_id where aq.attempt_id = $1`, [id]);
  assert.equal(qs.length, 6, 'four by wording + two from the set');
  const [{ purpose }] = await t.owner(`select purpose from attempts where id = $1`, [id]);
  assert.equal(purpose, 'scenario');

  const [{ id: one }] = await t.as(u, `select start_scenario_attempt($1, 20) as id`, [net]);
  const subs = await t.owner(`select distinct subject_id from attempt_questions where attempt_id = $1`, [one]);
  assert.deepEqual(subs.map((s) => s.subject_id), [net]);
});

test('a subject with no scenario questions gives a clear error and leaves no empty test', async () => {
  const u = await t.user('none');
  const [{ id: hw }] = await t.owner(`select id from subjects where slug = 'computer-hardware'`);
  await assert.rejects(t.as(u, `select start_scenario_attempt($1, 20)`, [hw]), /No scenario questions/);
  const left = await t.owner(`select count(*)::int n from attempts where user_id = $1`, [u.id]);
  assert.equal(left[0].n, 0);
});
