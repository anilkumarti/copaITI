// Original previous-year papers. The questions here are made up: no exam text is kept in the repository.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

registerHooks({ resolve: (s, c, next) => next(/^\.\/\w+$/.test(s) && c.parentURL?.includes('/lib/') ? `${s}.ts` : s, c) });
const { readPyq, splitId, starterRows, PYQ_COLUMNS } = await import('../lib/pyqImport.ts');

const REF = 'copa-2016-11-06-s3'; // 53, 57, 86 and 93 were cancelled
let t, student, other, admin, net, word, key;
before(async () => {
  t = await createDb();
  [student, other, admin] = [await t.user('student'), await t.user('other'), await t.user('admin', { admin: true })];
  const topic = async (s, n) => (await t.owner(`select t.id from topics t join subjects s on s.id = t.subject_id where s.slug = $1 and t.slug = $2`, [s, n]))[0].id;
  [net, word] = [await topic('networking', 'devices'), await topic('word-ppt', 'word')];
  [{ answers: key }] = await t.owner(`select answers from exam_paper_keys where ref = $1`, [REF]);
});
const q = (no, extra = {}) => ({ no, topic_id: no % 2 ? net : word, stem_en: `Placeholder ${no}`, options: ['A', 'B', 'C', 'D'].map((k) => ({ key: k, en: `${k} of ${no}` })), correct: '', original_language: 'both', ...extra });
const load = async (u, paper, items, publish = true) => (await t.as(u, `select admin_import_official($1::jsonb, $2, $3::jsonb) as r`, [JSON.stringify(paper), publish, JSON.stringify(items)]))[0].r;
const rows = (a) => t.owner(`select aq.position, q.pyq_no as no, aq.question_version_id as v, k.correct_key as k, q.exam_ref as ref from attempt_questions aq join question_versions v on v.id = aq.question_version_id
  join questions q on q.id = v.question_id join question_keys k on k.question_version_id = v.id where attempt_id = $1 order by position`, [a]);
const answer = (u, a, v, k) => t.as(u, `insert into attempt_answers (attempt_id, question_version_id, user_id, selected_key) values ($1, $2, $3, $4)`, [a, v, u.id, k]);
const submit = async (u, a) => (await t.as(u, `select submit_attempt($1) as r`, [a]))[0].r;
const wrong = (k) => (k === 'A' ? 'B' : 'A');

test('twelve official COPA papers are on record, each with a full key', async () => {
  const all = await t.owner(`select ref, exam_year, question_count, length(answers) as n, cardinality(cancelled) as c, cardinality(official_ids) as ids, source_type, key_status from exam_papers join exam_paper_keys using (ref)`);
  assert.equal(all.length, 12);
  assert.ok(all.every((p) => p.n === p.question_count && p.source_type === 'official' && p.key_status === 'official' && (p.ids ?? 100) === 100));
  assert.equal(all.reduce((n, p) => n + p.c, 0), 12);
  assert.deepEqual([2016, 2022, 2024].map((y) => all.filter((p) => p.exam_year === y).length), [3, 4, 5]);
  assert.equal((await t.as(student, `select * from exam_papers`)).length, 12);
  assert.equal((await t.as(student, `select * from exam_paper_keys`)).length, 0, 'students never see a key');
});

test('import checks every answer against the official key and never adds a question twice', async () => {
  await assert.rejects(load(student, { ref: REF }, [q(1)]), /admin only/);
  await assert.rejects(load(admin, { ref: REF }, [q(1, { correct: wrong(key[0]) })]), new RegExp(`official key says ${key[0]}`));
  await assert.rejects(load(admin, { ref: REF }, [q(101)]), /not in this paper/);
  await assert.rejects(load(admin, { ref: REF }, [q(1, { options: q(1).options.toReversed() })]), /in the order of the paper/);
  await assert.rejects(load(admin, { ref: 'copa-2024-09-30-s1' }, [q(1, { official_id: '1' })]), /board's id/);
  assert.equal((await t.owner(`select * from papers where kind = 'official'`)).length, 0, 'a rejected import leaves nothing behind');

  const first = await load(admin, { ref: REF }, [4, 2, 1, 3, 53, 57].map((n) => q(n)), false);
  assert.equal(first.added, 6);
  await assert.rejects(t.as(student, `select start_official_paper($1, true)`, [REF]), /not been added/, 'a draft is not open to students');
  const again = await load(admin, { ref: REF }, [q(1), q(2, { stem_en: 'Changed' }), q(5)]);
  assert.deepEqual([again.added, again.same, again.different], [1, 1, [2]]);
  const saved = await t.owner(`select pyq_no, status, answer_status, cancelled from questions where exam_ref = $1 order by 1`, [REF]);
  assert.deepEqual(saved.map((s) => s.pyq_no), [1, 2, 3, 4, 5, 53, 57]);
  assert.ok(saved.every((s) => s.answer_status === 'official'));
  assert.deepEqual(saved.filter((s) => s.status !== 'published').map((s) => s.pyq_no), [53, 57], 'cancelled questions stay out of every other test');
  const [{ v }] = await t.owner(`select current_version_id as v from questions where exam_ref = $1 and pyq_no = 1`, [REF]);
  await assert.rejects(t.owner(`update question_keys set correct_key = $2 where question_version_id = $1`, [v, wrong(key[0])]), /official key says/);
});

test('a whole paper keeps its order, and cancelled questions do not count', async () => {
  const [{ id }] = await t.as(student, `select start_official_paper($1, true) as id`, [REF]);
  const list = await rows(id);
  assert.deepEqual(list.map((r) => r.no), [1, 2, 3, 4, 5, 53, 57]);
  assert.deepEqual((await t.owner(`select mode, duration_sec, negative_marks from attempts where id = $1`, [id]))[0], { mode: 'exam', duration_sec: 504, negative_marks: false });
  await t.as(student, `select * from begin_exam($1)`, [id]);
  await answer(student, id, list[0].v, list[0].k);
  await answer(student, id, list[1].v, wrong(list[1].k));
  await answer(student, id, list[5].v, wrong(list[5].k));
  await answer(student, id, list[6].v, list[6].k);
  assert.deepEqual(await submit(student, id), { score: 1, max_score: 5, correct: 1, incorrect: 1, unattempted: 3, accuracy: 50 });
  const info = await t.as(student, `select question_no, pyq_no, cancelled from attempt_official_info($1)`, [id]);
  assert.deepEqual(info.filter((i) => i.cancelled).map((i) => i.pyq_no), [53, 57]);
  assert.equal((await t.as(other, `select * from attempt_official_info($1)`, [id])).length, 0);

  const [{ id: retry }] = await t.as(student, `select start_retry_wrong($1) as id`, [id]);
  assert.deepEqual((await rows(retry)).map((r) => r.no), [2]);
  await assert.rejects(t.as(other, `select start_retry_wrong($1)`, [id]), /test not found/);
});

test('a question asked in two shifts is kept for both, and a mix can span years', async () => {
  await load(admin, { ref: 'copa-2022-12-23-s1' }, [q(1), q(2)]);
  assert.equal((await t.owner(`select count(*)::int as n from questions q join question_versions v on v.id = q.current_version_id where v.stem_en = 'Placeholder 1'`))[0].n, 2);
  const mix = async (...a) => rows((await t.as(other, `select start_official_mix($1, $2, $3, $4, 100) as id`, a))[0].id);
  assert.deepEqual((await mix(null, null, null, null)).map((r) => r.no).sort(), [1, 1, 2, 2, 3, 4, 5]);
  assert.deepEqual(new Set((await mix([2022], null, null, null)).map((r) => r.ref)), new Set(['copa-2022-12-23-s1']));
  assert.deepEqual((await mix([2016, 2022], null, null, net)).map((r) => r.no).sort(), [1, 1, 3, 5]);
  assert.deepEqual((await mix(null, [REF], null, word)).map((r) => r.no).sort(), [2, 4]);
  await assert.rejects(mix([2024], null, null, null), /match these choices/);
});

test('a paper from another site is never called official, and unverified answers are not scored', async () => {
  const paper = { ref: 'copa-2019-x', name: 'Training Officer (COPA) 2019', exam_year: 2019, source_url: 'https://example.com/esb.mp.gov.in/a.pdf' };
  await assert.rejects(load(admin, paper, [q(1)]), /answer A to D is needed/);
  await load(admin, paper, [q(1, { correct: 'C', answer_status: 'official' }), q(2, { correct: 'A' })]);
  assert.deepEqual((await t.owner(`select source_type, key_status from exam_papers where ref = 'copa-2019-x'`))[0], { source_type: 'reproduction', key_status: 'unverified' });
  assert.deepEqual(await t.owner(`select pyq_no, answer_status, status from questions where exam_ref = 'copa-2019-x' order by 1`),
    [{ pyq_no: 1, answer_status: 'unofficial', status: 'published' }, { pyq_no: 2, answer_status: 'unverified', status: 'draft' }]);
  const [{ id }] = await t.as(other, `select start_official_paper('copa-2019-x', false) as id`);
  for (const r of await rows(id)) await answer(other, id, r.v, r.k);
  assert.deepEqual(await submit(other, id), { score: 1, max_score: 1, correct: 1, incorrect: 0, unattempted: 0, accuracy: 100 });
});

test('practice lists do not mix in the original papers', async () => {
  const ids = (await t.owner(`select id from papers where kind = 'official'`)).map((p) => p.id);
  assert.equal(ids.length, 3);
  assert.ok((await t.as(student, `select paper_id from paper_batch_counts()`)).every((c) => !ids.includes(c.paper_id)));
  assert.equal((await t.as(student, `select * from past_question_counts()`)).length, 0, 'papers based on real ones are counted apart');
  assert.equal((await t.as(student, `select sum(n)::int as n from official_counts()`))[0].n, 11);
});

test('Hindi printed in the paper shows at once, a translation waits for approval', async () => {
  await load(admin, { ref: 'copa-2022-12-24-s1' }, [q(1, { stem_hi: 'प्रश्न' }), q(2, { stem_hi: 'प्रश्न', original_language: 'en', translated: 'hi' })]);
  assert.deepEqual((await t.owner(`select hi_status from questions q join question_versions v on v.id = q.current_version_id where exam_ref = 'copa-2022-12-24-s1' order by pyq_no`)).map((r) => r.hi_status), ['approved', 'draft']);
});

test('the PYQ sheet and JSON are read into the same rows', () => {
  assert.deepEqual(splitId('COPA-2024-09-30-S1-Q012'), { ref: 'copa-2024-09-30-s1', no: 12 });
  assert.equal(splitId('copa-2024-09-30-s1'), null);
  const line = (o) => PYQ_COLUMNS.map((c) => o[c] ?? '').join('\t');
  const base = { question_id: 'copa-2024-09-30-s1-q012', track: 'trade', subject: 'networking', topic: 'devices', stem_en: 'Made up?', option_a: '1', option_b: '2', option_c: '3', option_d: '4', answer: 'b', exam_year: '2024', exam_date: '2024-09-30', shift: 'Shift 1', language: 'en', answer_verified: 'official', status: 'published' };
  const sheet = (...r) => readPyq([PYQ_COLUMNS.join('\t'), ...r.map(line)].join('\n'));
  const ok = sheet(base);
  assert.deepEqual(ok.rejected, []);
  assert.deepEqual(ok.rows[0].item, { no: 12, stem_en: 'Made up?', options: [{ key: 'A', en: '1' }, { key: 'B', en: '2' }, { key: 'C', en: '3' }, { key: 'D', en: '4' }], correct: 'B', original_language: 'en', answer_status: 'official' });
  assert.equal(ok.rows[0].publish, true);

  const { option_a, option_b, option_c, option_d, exam_year, exam_date, shift, ...rest } = base;
  const json = readPyq(JSON.stringify({ format: 'copa-iti-questions/v1', paper: { exam_year, exam_date, shift }, questions: [{ ...rest, options: [option_a, option_b, option_c, option_d].map((en, i) => ({ key: 'ABCD'[i], en })) }] }));
  assert.deepEqual(json.rows[0].item, ok.rows[0].item);
  assert.deepEqual(json.rows[0].paper, ok.rows[0].paper);

  const why = (o) => sheet({ ...base, ...o }).rejected[0]?.why ?? '';
  assert.match(why({ question_id: '12' }), /question_id must be/);
  assert.match(why({ option_c: '' }), /Option C is blank/);
  assert.match(why({ exam_year: '2023' }), /do not agree/);
  assert.match(why({ answer_verified: 'maybe' }), /answer_verified/);
  assert.match(why({ language: 'fr' }), /language must be/);
  assert.match(sheet(base, base).rejected[0].why, /already used in row 2/);
  assert.match(readPyq('question\tA\nx\ty').error, /open the PYQ tab/);

  const blank = starterRows({ ref: 'copa-2024-09-30-s1', name: 'P', exam_year: 2024, exam_date: '2024-09-30', shift: 'Shift 1', source_url: 'https://x.in/a.pdf', question_count: 100, key_status: 'official' }, new Set([1, 2]));
  assert.equal(blank.split('\n').length, 99);
  assert.match(readPyq(blank).error, /No row has a question/);
});
