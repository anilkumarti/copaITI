import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

let t, student, other, guest, admin, net;

before(async () => {
  t = await createDb();
  [student, other, guest, admin] = [await t.user('student'), await t.user('other'), await t.user('guest', { guest: true }), await t.user('admin', { admin: true })];
  await t.questions('networking', 30, { topic: 'devices', negative: 0 });
  await t.questions('word-ppt', 12, { topic: 'word', negative: 0 });
  await t.link();
  [net] = await t.owner(`select t.id as topic, t.subject_id as subject from topics t join subjects s on s.id = t.subject_id where s.slug = 'networking' and t.slug = 'devices'`);
});

const day = async () => (await t.owner(`select (now() at time zone 'Asia/Kolkata')::date::text as d`))[0].d;
const plus = (d, n) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const start = async (u, n = 5, negative = false) => (await t.as(u, `select start_attempt('trade', $1, $2, 'practice', $3, $4) as id`, [net.subject, net.topic, n, negative]))[0].id;
const vids = async (a) => (await t.owner(`select aq.question_version_id as v, qv.question_id as q from attempt_questions aq join question_versions qv on qv.id = aq.question_version_id where attempt_id = $1 order by position`, [a]));
const answer = (u, a, v, key, confidence = null) => t.as(u, `
  insert into attempt_answers (attempt_id, question_version_id, user_id, selected_key, confidence) values ($1, $2, $3, $4, $5)`, [a, v, u.id, key, confidence]);
const submit = async (u, a) => (await t.as(u, `select submit_attempt($1) as r`, [a]))[0].r;
const item = async (u, q) => (await t.owner(`select reason, step, due_on::text as due, lapses from review_items where user_id = $1 and item_id = $2`, [u.id, q]))[0];
/** Moves an item's due date to today, as if the days had passed. */
const wait = (u, q) => t.owner(`update review_items set due_on = (now() at time zone 'Asia/Kolkata')::date where user_id = $1 and item_id = $2`, [u.id, q]);
/** Gives one answer to one question in a test of its own. */
async function once(u, q, key, confidence = null) {
  const [{ id }] = await t.owner(`insert into attempts (user_id, mode, track) values ($1, 'practice', 'trade') returning id`, [u.id]);
  await t.owner(`insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id) select $1, 1, current_version_id, topic_id, subject_id from questions where id = $2`, [id, q]);
  const [{ v }] = await vids(id);
  await answer(u, id, v, key, confidence);
  await submit(u, id);
  return id;
}

test('a wrong answer comes back after 1, 3, 7, 16 and 35 days, then is finished', async () => {
  const [{ q }] = await vids(await start(student));
  const today = await day();
  await once(student, q, 'A');
  assert.deepEqual(await item(student, q), { reason: 'wrong', step: 0, due: plus(today, 1), lapses: 1 });
  await once(student, q, 'B');
  assert.deepEqual(await item(student, q), { reason: 'wrong', step: 0, due: plus(today, 1), lapses: 1 }, 'right again on the same day proves little');
  for (const [step, gap] of [[1, 3], [2, 7], [3, 16], [4, 35]]) {
    await wait(student, q);
    await once(student, q, 'B');
    assert.deepEqual(await item(student, q), { reason: 'wrong', step, due: plus(today, gap), lapses: 1 });
  }
  await wait(student, q);
  await once(student, q, 'B');
  assert.deepEqual(await item(student, q), { reason: 'wrong', step: 5, due: null, lapses: 1 }, 'finished after five reviews');
  await once(student, q, 'C');
  assert.deepEqual(await item(student, q), { reason: 'wrong', step: 0, due: plus(today, 1), lapses: 2 }, 'a wrong answer restarts it');
});

test('a mistake leaves the mistakes list only after right answers on two separate days', async () => {
  const q = (await vids(await start(student, 5)))[1].q;
  const listed = async () => (await t.as(student, `select question_id from mistake_questions()`)).some((r) => r.question_id === q);
  await t.owner(`delete from review_items where user_id = $1`, [student.id]);
  await once(student, q, 'A');
  assert.equal(await listed(), true);
  await once(student, q, 'B');
  assert.equal(await listed(), true, 'one right answer is not enough');
  await wait(student, q);
  await once(student, q, 'B');
  assert.equal(await listed(), true, 'right on one later day');
  await wait(student, q);
  await once(student, q, 'B');
  assert.equal(await listed(), false, 'right on two later days');
});

test('lucky guesses return tomorrow, unsure answers in three days, sure answers not at all', async () => {
  const today = await day();
  const rows = await vids(await start(other, 4));
  await once(other, rows[0].q, 'B', 'guessed');
  await once(other, rows[1].q, 'B', 'unsure');
  await once(other, rows[2].q, 'B', 'sure');
  await once(other, rows[3].q, 'B');
  assert.deepEqual(await item(other, rows[0].q), { reason: 'guessed', step: 0, due: plus(today, 1), lapses: 0 });
  assert.deepEqual(await item(other, rows[1].q), { reason: 'unsure', step: 1, due: plus(today, 3), lapses: 0 });
  assert.equal(await item(other, rows[2].q), undefined);
  assert.equal(await item(other, rows[3].q), undefined);
  await wait(other, rows[1].q);
  await once(other, rows[1].q, 'B', 'guessed');
  assert.equal((await item(other, rows[1].q)).step, 0, 'a later guess sends it back to the start');
  await assert.rejects(once(other, rows[3].q, 'B', 'maybe'), /confidence_chk/);
});

test('negative marks switched on cost a quarter even when the question stores none', async () => {
  const a = await start(student, 4, true);
  const rows = await vids(a);
  await answer(student, a, rows[0].v, 'B');
  await answer(student, a, rows[1].v, 'A');
  assert.equal(Number((await submit(student, a)).score), 0.75);
});

test('flashcards: students read published cards only, and Again is remembered', async () => {
  const today = await day();
  const add = (u, front, status) => t.as(u, `insert into flashcards (topic_id, front_en, back_en, status) values ($1, $2, 'back', $3)`, [net.topic, front, status]);
  await add(admin, 'What is a hub?', 'published');
  await add(admin, 'What is a switch?', 'published');
  await add(admin, 'Not checked yet', 'draft');
  await assert.rejects(add(student, 'Mine', 'published'), /row-level security/);
  const cards = await t.as(student, `select id, front_en from flashcards order by front_en`);
  assert.deepEqual(cards.map((c) => c.front_en), ['What is a hub?', 'What is a switch?']);
  await assert.rejects(add(admin, 'what is a HUB? ', 'published'), /flashcards_topic_front_uq/);

  const [{ id: draft }] = await t.owner(`select id from flashcards where status = 'draft'`);
  const send = (list) => t.as(student, `select review_cards($1::jsonb) as n`, [JSON.stringify(list)]);
  assert.equal((await send([{ id: cards[0].id, ok: false }, { id: cards[0].id, ok: true }, { id: cards[1].id, ok: true }, { id: draft, ok: true }]))[0].n, 3, 'unpublished cards are ignored');
  assert.deepEqual(await item(student, cards[0].id), { reason: 'card', step: 0, due: plus(today, 1), lapses: 1 }, 'Again counts even if Got it follows in the same sitting');
  assert.deepEqual(await item(student, cards[1].id), { reason: 'card', step: 1, due: plus(today, 3), lapses: 0 });

  await wait(student, cards[0].id);
  const due = await t.as(student, `select front_en, is_new from cards_due()`);
  assert.deepEqual(due, [{ front_en: 'What is a hub?', is_new: false }]);
  assert.equal((await t.as(other, `select * from cards_due()`)).filter((c) => c.is_new).length, 2, 'new cards come from topics the student has started');
});

test('students cannot write the schedule themselves or see anyone else’s', async () => {
  await assert.rejects(t.as(student, `update review_items set due_on = null`), /permission denied/);
  await assert.rejects(t.as(student, `insert into review_items (user_id, kind, item_id, topic_id, reason) values ($1, 'question', gen_random_uuid(), $2, 'wrong')`, [student.id, net.topic]), /permission denied/);
  await assert.rejects(t.as(student, `select review_record($1, 'question', gen_random_uuid(), $2, true, null, current_date)`, [student.id, net.topic]), /permission denied/);
  const rows = await t.as(other, `select distinct user_id from review_items`);
  assert.deepEqual(rows, [{ user_id: other.id }]);
});

test('the revision test takes due questions first, then weak topics, and continues if left open', async () => {
  const fresh = await t.user('fresh');
  await assert.rejects(t.as(fresh, `select start_review_attempt(10)`), /No questions are due/);
  const a = await start(fresh, 10);
  const rows = await vids(a);
  for (const [i, r] of rows.entries()) await answer(fresh, a, r.v, i < 3 ? 'A' : 'B');
  await submit(fresh, a);
  for (const r of rows.slice(0, 3)) await wait(fresh, r.q);
  const [{ id }] = await t.as(fresh, `select start_review_attempt(8) as id`);
  const picked = (await vids(id)).map((r) => r.q);
  assert.equal(picked.length, 8);
  assert.ok(rows.slice(0, 3).every((r) => picked.includes(r.q)), 'all three due questions are in it');
  assert.ok(rows.slice(3).every((r) => !picked.includes(r.q)), 'the rest are new questions from the weak topic');
  assert.equal((await t.as(fresh, `select start_review_attempt(8) as id`))[0].id, id);
  const [{ s }] = await t.as(fresh, `select review_status() as s`);
  assert.deepEqual([s.due_questions, s.mistakes, s.due_cards], [3, 3, 0]);
});

test('topic quizzes move up after good answers and down after poor ones', async () => {
  const u = await t.user('climber');
  const [{ topic }] = await t.owner(`select t.id as topic from topics t join subjects s on s.id = t.subject_id where s.slug = 'word-ppt' and t.slug = 'word'`);
  await t.owner(`update questions q set difficulty = x.d from (select id, 1 + (row_number() over (order by id) - 1) % 4 as d from questions where topic_id = $1) x where x.id = q.id`, [topic]);
  const quiz = async () => (await t.as(u, `select start_topic_quiz($1, 5) as id`, [topic]))[0].id;
  const level = async (a) => (await t.owner(`select batch, purpose from attempts where id = $1`, [a]))[0];
  const first = await quiz();
  assert.deepEqual(await level(first), { batch: 1, purpose: 'quiz' });
  assert.equal(await quiz(), first, 'an untouched quiz is reused');
  for (const r of await vids(first)) await answer(u, first, r.v, 'B');
  await submit(u, first);
  const second = await quiz();
  const up = (await level(second)).batch;
  assert.ok(up >= 2, `level ${up} after five right`);
  const before = new Set((await vids(first)).map((r) => r.q));
  assert.ok((await vids(second)).every((r) => !before.has(r.q)), 'new questions first');
  for (const r of await vids(second)) await answer(u, second, r.v, 'A');
  await submit(u, second);
  assert.ok((await level(await quiz())).batch <= up, 'not higher after five wrong');
});

test('one AI explanation is shared by everyone who picks the same wrong option, and only the server can save it', async () => {
  const key = 'test-server-key';
  const hash = createHash('sha256').update(key).digest('hex');
  await assert.rejects(t.as(student, `select admin_sync_server_key($1)`, [hash]), /admin only/);
  const [{ q }] = await vids(await start(student));
  const mine = await once(student, q, 'A');
  const save = async (u, a, k) => (await t.as(u, `select save_shared_explanation($1, $2, 1, 'Because…') as ok`, [k, a]))[0].ok;
  const read = async (u, a) => (await t.as(u, `select shared_explanation($1, 1) as b`, [a]))[0].b;
  assert.equal(await save(student, mine, key), false, 'refused until the key is set');
  await t.as(admin, `select admin_sync_server_key($1)`, [hash]);
  assert.equal(await save(student, mine, 'guess'), false);
  assert.equal(await save(student, mine, null), false);
  assert.equal(await read(student, mine), null);
  assert.equal(await save(student, mine, key), true);
  assert.equal(await read(student, mine), 'Because…');
  assert.equal(await read(other, await once(other, q, 'A')), 'Because…', 'same question and same wrong option');
  assert.equal(await read(other, await once(other, q, 'C')), null, 'another wrong option has its own');
  assert.equal(await read(other, await once(other, q, 'B')), null, 'never for a right answer');
  assert.equal(await read(other, mine), null, 'never from someone else’s test');
  await assert.rejects(t.as(student, `select * from question_explanations`), /permission denied/);
  await assert.rejects(t.as(admin, `select * from app_config`), /permission denied/);
  assert.equal((await t.as(admin, `select * from admin_question_explanations($1)`, [q])).length, 1);
  assert.equal((await t.as(admin, `select admin_clear_explanations($1) as n`, [q]))[0].n, 1);
});

test('the rate limiter takes only the app’s own keys and counts them', async () => {
  const hit = async (key, max = 2, sec = 600) => {
    await t.db.exec(`reset role; set role anon`);
    try { return (await t.db.query(`select rl_hit($1, $2, $3) as ok`, [key, max, sec])).rows[0].ok; } finally { await t.db.exec('reset role'); }
  };
  const good = `login:${'a'.repeat(32)}`;
  assert.deepEqual([await hit(good), await hit(good), await hit(good)], [true, true, false]);
  for (const bad of ['x', `other:${'a'.repeat(32)}`, `login:${'z'.repeat(32)}`, `login:${'a'.repeat(33)}`, null]) assert.equal(await hit(bad), false, String(bad));
  assert.equal(await hit(`guest:${'b'.repeat(32)}`, 5, 999999), false, 'no window longer than an hour');
  assert.equal((await t.owner(`select count(*)::int as n from rate_limits`))[0].n, 1);
});

test('Hindi is shown only after approval, and editing the English sends it back for checking', async () => {
  const [q] = await t.owner(`select q.id, q.current_version_id as v, q.topic_id from questions q join subjects s on s.id = q.subject_id where s.slug = 'word-ppt' limit 1`);
  const hindi = (options, approve) => t.as(admin, `select admin_save_hindi($1, $2::jsonb, $3)`, [q.v, JSON.stringify({ stem_hi: 'प्रश्न', options, explanation_hi: 'कारण' }), approve]);
  const status = async () => (await t.owner(`select qv.hi_status, qv.stem_hi, qv.options, k.explanation_hi, qv.id from questions q join question_versions qv on qv.id = q.current_version_id join question_keys k on k.question_version_id = qv.id where q.id = $1`, [q.id]))[0];
  await assert.rejects(t.as(student, `select admin_save_hindi($1, '{}'::jsonb, false)`, [q.v]), /admin only/);
  await assert.rejects(hindi({ A: 'क' }, true), /every option/);
  await hindi({ A: 'क' }, false);
  assert.equal((await status()).hi_status, 'draft');
  await hindi({ A: 'क', B: 'ख', C: 'ग', D: 'घ' }, true);
  let s = await status();
  assert.deepEqual([s.hi_status, s.options[1]], ['approved', { key: 'B', en: 'b', hi: 'ख' }]);

  const edit = (item) => t.as(admin, `select admin_save_question($1, $2, $3::jsonb) as v`, [q.id, s.id, JSON.stringify({ topic_id: q.topic_id, difficulty: 2, correct: 'B', explanation_en: 'Because B.', ...item })]);
  const stem = (await t.owner(`select stem_en from question_versions where id = $1`, [s.id]))[0].stem_en;
  const options = [{ key: 'A', en: 'a' }, { key: 'B', en: 'b' }, { key: 'C', en: 'c' }, { key: 'D', en: 'd' }];
  await edit({ stem_en: stem, options });
  s = await status();
  assert.deepEqual([s.hi_status, s.stem_hi], ['approved', 'प्रश्न'], 'nothing changed, so it stays approved');
  await edit({ stem_en: stem, options: [{ key: 'A', en: 'changed' }, ...options.slice(1)] });
  s = await status();
  assert.deepEqual([s.hi_status, s.options[0], s.options[1].hi], ['draft', { key: 'A', en: 'changed' }, 'ख']);
  const [{ l }] = await t.as(admin, `select admin_hindi_list('draft') as l`);
  assert.deepEqual([l.draft, l.approved, l.rows.length], [1, 0, 1]);
});

test('home_data and topic_overview show only the student’s own work', async () => {
  const [{ h }] = await t.as(student, `select home_data() as h`);
  const [{ n }] = await t.owner(`select count(*)::int as n from topics`);
  assert.equal(h.topics.length, n);
  const mine = h.topics.find((x) => x.topic_id === net.topic);
  // Each question once, by its latest answer.
  const [own] = await t.owner(`select count(*)::int as attempted, count(*) filter (where is_correct)::int as correct from (
      select distinct on (qv.question_id) aa.is_correct from attempt_answers aa join attempts a on a.id = aa.attempt_id and a.status = 'submitted'
      join question_versions qv on qv.id = aa.question_version_id join questions q on q.id = qv.question_id
      where aa.user_id = $1 and q.topic_id = $2 and aa.selected_key is not null and aa.is_correct is not null
      order by qv.question_id, a.submitted_at desc, aa.attempt_id desc) x`, [student.id, net.topic]);
  assert.deepEqual([mine.attempted, mine.correct, mine.available, mine.cards], [own.attempted, own.correct, 30, 2]);
  assert.ok(mine.seen > 0 && mine.seen <= 30);
  assert.equal(h.board_ready, true, 'this student has finished tests, so rankings are open');
  const [{ e }] = await t.as(await t.user('newcomer'), `select home_data() as e`);
  assert.deepEqual([e.today_answered, e.open_attempt, e.review.scheduled, e.mocks.n, e.topics.every((x) => x.attempted === 0)], [0, null, 0, 0, true]);
});

test('rankings are lifetime: they open once a registered student has finished any test, and old tests count', async () => {
  await t.owner(`update attempts set submitted_at = submitted_at - interval '400 days' where submitted_at is not null`);
  assert.equal((await t.as(student, `select leaderboard_ready() as r`))[0].r, true, 'a test from long ago still counts');
  const [{ n }] = await t.owner(`select count(*)::int as n from attempts a join auth.users u on u.id = a.user_id where a.status = 'submitted' and not coalesce(u.is_anonymous, false)`);
  assert.ok(n > 0);
  await t.owner(`update attempts set submitted_at = submitted_at + interval '400 days' where submitted_at is not null`);
});

test('previous-year practice uses only those papers', async () => {
  await assert.rejects(t.as(student, `select start_past_attempt()`), /no previous-year questions/);
  const items = [1, 2, 3].map((i) => ({ topic_id: net.topic, stem_en: `Past question ${i}?`, options: [{ key: 'A', en: 'x' }, { key: 'B', en: 'y' }], correct: 'A', source_year: 2024 }));
  const [{ id: paper }] = await t.as(admin, `select admin_import_paper('Based on 2024', true, $1::jsonb) as id`, [JSON.stringify(items)]);
  await t.as(admin, `update papers set kind = 'previous_year', exam_year = 2024, exam_shift = '30 Sep, shift 2' where id = $1`, [paper]);
  await t.as(student, `update papers set kind = 'practice' where id = $1`, [paper]);
  assert.deepEqual((await t.as(student, `select paper_id, n from past_question_counts()`)), [{ paper_id: paper, n: 3 }], 'a student’s update changes nothing');
  const [{ id }] = await t.as(student, `select start_past_attempt($1) as id`, [net.topic]);
  assert.equal((await vids(id)).length, 3);

  const rows = await t.as(admin, `select item_no, correct_key from admin_match_questions($1::jsonb)`, [JSON.stringify([{ stem_en: 'PAST question 2' }, { stem_en: 'Never seen' }])]);
  assert.deepEqual(rows, [{ item_no: 1, correct_key: 'A' }]);
  await assert.rejects(t.as(student, `select * from admin_match_questions('[]'::jsonb)`), /admin only/);
});

test('guests can revise too, and deleting an account removes its schedule', async () => {
  const [{ q, v }] = await vids(await start(guest));
  const [{ k }] = await t.owner(`select correct_key as k from question_keys where question_version_id = $1`, [v]);
  await once(guest, q, k === 'A' ? 'B' : 'A'); // a wrong answer, whichever question came up
  assert.equal((await item(guest, q)).step, 0);
  await t.owner(`delete from auth.users where id = $1`, [guest.id]);
  assert.equal(await item(guest, q), undefined);
});

test('accuracy counts each question once, by its latest answer: a fixed mistake counts as right', async () => {
  const u = await t.user('fixer');
  const qs = (await t.owner(`select id, (select correct_key from question_keys where question_version_id = current_version_id) as k from questions where topic_id = $1 and status = 'published' order by id limit 2`, [net.topic]));
  const wrong = (k) => (k === 'A' ? 'B' : 'A');
  const mine = async () => {
    const [{ h }] = await t.as(u, `select home_data() as h`);
    const r = h.topics.find((x) => x.topic_id === net.topic);
    return [r.attempted, r.correct, r.seen];
  };
  await once(u, qs[0].id, wrong(qs[0].k));
  await once(u, qs[1].id, qs[1].k);
  assert.deepEqual(await mine(), [2, 1, 2], 'one wrong, one right');
  await once(u, qs[0].id, qs[0].k);
  assert.deepEqual(await mine(), [2, 2, 2], 'the mistake answered right now counts as right; still 2 questions');
  await once(u, qs[1].id, wrong(qs[1].k));
  assert.deepEqual(await mine(), [2, 1, 2], 'a later wrong answer counts as wrong');
  const [st] = await t.owner(`select attempted, correct from topic_stats where user_id = $1 and topic_id = $2`, [u.id, net.topic]);
  assert.deepEqual([st.attempted, st.correct], [4, 2], 'the running totals are kept as before');
});
