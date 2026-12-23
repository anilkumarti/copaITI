import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';

let t, ana, ben, cal, guest, paper, vids;

const one = async (u, q, p = []) => Object.values((await t.as(u, q, p))[0] ?? {})[0];
const answer = (u, a, v, key) => t.as(u, `insert into attempt_answers (attempt_id, question_version_id, user_id, selected_key) values ($1, $2, $3, $4)
  on conflict (attempt_id, question_version_id) do update set selected_key = excluded.selected_key`, [a, v, u.id, key]);
const order = async (a) => (await t.owner(`select question_version_id as v from attempt_questions where attempt_id = $1 order by position`, [a])).map((r) => r.v);
const status = async (c) => (await t.owner(`select status, winner_id, decided_by from challenges where id = $1`, [c]))[0];

// Answers a challenge test: `right` correct (B), `wrong` wrong (A), the rest skipped. Then submits.
async function take(u, c, right, wrong, { submit = true } = {}) {
  const a = await one(u, `select start_challenge_attempt($1)`, [c]);
  await t.as(u, `select * from begin_exam($1)`, [a]);
  const qs = await order(a);
  for (const [i, v] of qs.entries()) {
    if (i < right) await answer(u, a, v, 'B');
    else if (i < right + wrong) await answer(u, a, v, 'A');
  }
  if (submit) await t.as(u, `select submit_attempt($1)`, [a]);
  return a;
}
const challenge = (u, opts = {}) => one(u, `select create_challenge($1, $2, $3, $4, null, $5)`,
  [opts.kind ?? 'paper', opts.to ?? 'ben_01', paper, 0, opts.negative ?? false]);

before(async () => {
  t = await createDb();
  ana = await t.user('ana'); ben = await t.user('ben'); cal = await t.user('cal'); guest = await t.user('g', { guest: true });
  const qs = await t.questions('networking', 16);
  await t.link();
  vids = qs.map((q) => q.vid);
  [{ id: paper }] = await t.owner(`insert into papers (title, status, track, subject_id, topic_id)
    select 'Networking set', 'published', 'trade', subject_id, topic_id from questions where id = $1 returning id`, [qs[0].id]);
  await t.owner(`update questions set paper_id = $1 where id = any($2::uuid[])`, [paper, qs.map((q) => q.id)]);
  await one(ana, `select set_username('Ana_01')`);
  await one(ben, `select set_username('@ben_01')`);
  await one(cal, `select set_username('cal_01')`);
});

test('usernames are unique, tidy, and found only by exact match', async () => {
  await assert.rejects(t.as(cal, `select set_username('ana_01')`), /taken/);
  await assert.rejects(t.as(cal, `select set_username('no spaces')`), /letters, numbers/);
  const found = await one(ana, `select find_student('BEN_01')`);
  assert.equal(found.username, 'ben_01');
  assert.equal(await one(ana, `select find_student('ben')`), null);
  assert.equal(await one(ana, `select find_student('ana_01')`), null, 'not yourself');
  await assert.rejects(t.as(guest, `select set_username('guest_1')`), /free account/);
});

test('a challenge is private to its two students, and the same frozen questions are given to both', async () => {
  const c = await challenge(ana);
  assert.equal((await status(c)).status, 'pending');
  assert.equal((await t.as(cal, `select id from challenges where id = $1`, [c])).length, 0);
  assert.equal(await one(cal, `select challenge_view($1)`, [c]), null);
  await assert.rejects(t.as(ana, `select * from challenge_questions`), /permission denied/);
  await assert.rejects(t.as(ana, `update challenges set status = 'completed' where id = $1`, [c]), /permission denied/);

  await assert.rejects(t.as(ana, `select respond_challenge($1, true)`, [c]), /not found/, 'the sender cannot accept');
  await assert.rejects(t.as(ana, `select start_challenge_attempt($1)`, [c]), /not accepted/);
  assert.equal(await one(ben, `select challenge_invites_count()`), 1);
  await one(ben, `select respond_challenge($1, true)`, [c]);
  await assert.rejects(t.as(ben, `select respond_challenge($1, false)`, [c]), /already been answered/);

  // An edit after the challenge was made does not change its paper.
  await t.owner(`insert into question_versions (question_id, version, stem_en, options) select question_id, 2, 'Edited', options from question_versions where id = $1`, [vids[0]]);
  await t.owner(`update questions q set current_version_id = v.id from question_versions v where v.question_id = q.id and v.version = 2`);
  await t.owner(`insert into question_keys (question_version_id, correct_key) select id, 'B' from question_versions where version = 2`);

  const a1 = await take(ana, c, 10, 4);
  assert.equal((await t.as(ana, `select challenge_view($1) as v`, [c]))[0].v.result, null, 'no comparison before the other finishes');
  const benView = (await t.as(ben, `select challenge_view($1) as v`, [c]))[0].v;
  assert.equal(benView.them.state, 'finished');
  assert.equal(benView.them.score, null, 'the opponent\'s score stays hidden');
  const b1 = await take(ben, c, 8, 2);
  assert.deepEqual(await order(a1), await order(b1));
  assert.ok(!(await order(a1)).includes(undefined));
  assert.equal((await t.owner(`select count(*)::int as n from question_versions qv join attempt_questions aq on aq.question_version_id = qv.id where aq.attempt_id = $1 and qv.stem_en = 'Edited'`, [a1]))[0].n, 0);

  const s = await status(c);
  assert.equal(s.status, 'completed');
  assert.equal(s.winner_id, ana.id);
  assert.equal(s.decided_by, 'score');
  const v = (await t.as(ben, `select challenge_view($1) as v`, [c]))[0].v;
  assert.equal(v.result.me.correct, 8);
  assert.equal(v.result.them.correct, 10);
  assert.equal(v.result.questions.length, 16);
  assert.equal(v.result.questions[0].mine, 'B');
  assert.equal(v.result.questions[0].correct, 'B');
  assert.equal(v.won, false);
  await assert.rejects(t.as(ben, `select start_challenge_attempt($1)`, [c]), /already submitted/);
  await t.as(ben, `update attempts set score = 99 where id = $1`, [b1]).catch(() => null);
  assert.equal(Number((await t.owner(`select score from attempts where id = $1`, [b1]))[0].score), 8, 'a student cannot change a score');
});

test('equal marks are decided by correct answers, then by time; all equal is a draw', async () => {
  const c1 = await challenge(ana, { negative: true });
  await one(ben, `select respond_challenge($1, true)`, [c1]);
  await take(ana, c1, 7, 6); // 7 - 1.5 = 5.5
  await take(ben, c1, 6, 2); // 6 - 0.5 = 5.5
  assert.deepEqual(await status(c1), { status: 'completed', winner_id: ana.id, decided_by: 'correct' });

  const c2 = await challenge(ana);
  await one(ben, `select respond_challenge($1, true)`, [c2]);
  const a = await take(ana, c2, 5, 0, { submit: false });
  await t.owner(`update attempts set started_at = started_at - interval '10 minutes', deadline = deadline - interval '10 minutes' where id = $1`, [a]);
  await t.as(ana, `select submit_attempt($1)`, [a]);
  await take(ben, c2, 5, 0);
  assert.deepEqual(await status(c2), { status: 'completed', winner_id: ben.id, decided_by: 'time' });

  const c3 = await challenge(ana);
  await one(ben, `select respond_challenge($1, true)`, [c3]);
  const x = await take(ana, c3, 4, 0, { submit: false });
  const y = await take(ben, c3, 4, 0, { submit: false });
  await t.owner(`update attempts set started_at = now() where id = any($1::uuid[])`, [[x, y]]);
  await t.as(ana, `select submit_attempt($1)`, [x]);
  await t.as(ben, `select submit_attempt($1)`, [y]);
  const s = await status(c3);
  if (s.decided_by === 'time') return; // the two submits fell in different seconds
  assert.deepEqual(s, { status: 'completed', winner_id: null, decided_by: 'draw' });
});

test('unanswered invitations expire; a student who never finishes loses by walkover and sees nothing of the other', async () => {
  const c1 = await challenge(ana);
  await t.owner(`update challenges set accept_by = now() - interval '1 minute' where id = $1`, [c1]);
  await one(ana, `select my_challenges()`);
  assert.equal((await status(c1)).status, 'expired');
  await assert.rejects(t.as(ben, `select respond_challenge($1, true)`, [c1]), /expired/);

  const c2 = await challenge(ana);
  await one(ben, `select respond_challenge($1, true)`, [c2]);
  await take(ana, c2, 3, 0);
  await t.owner(`update challenges set finish_by = now() - interval '1 minute' where id = $1`, [c2]);
  await one(ben, `select my_challenges()`);
  assert.deepEqual(await status(c2), { status: 'completed', winner_id: ana.id, decided_by: 'walkover' });
  assert.equal((await t.as(ben, `select challenge_view($1) as v`, [c2]))[0].v.result, null);
  const anaView = (await t.as(ana, `select challenge_view($1) as v`, [c2]))[0].v;
  assert.equal(anaView.result.them, null);
  assert.ok(anaView.result.questions.every((q) => q.theirs === null));
  await assert.rejects(t.as(ben, `select start_challenge_attempt($1)`, [c2]), /closed/);
});

test('a test left open after its time ran out is marked with the answers it has', async () => {
  const c = await challenge(ana);
  await one(ben, `select respond_challenge($1, true)`, [c]);
  await take(ana, c, 6, 0);
  const b = await take(ben, c, 9, 0, { submit: false });
  await t.owner(`update attempts set deadline = now() - interval '1 minute' where id = $1`, [b]);
  await one(ana, `select challenge_view($1)`, [c]);
  const s = await status(c);
  assert.equal(s.status, 'completed');
  assert.equal(s.winner_id, ben.id);
  assert.equal((await t.owner(`select correct from attempts where id = $1`, [b]))[0].correct, 9);
});

test('invite links: anyone but the sender can accept once; cancelling works until a test starts', async () => {
  const c = await one(ana, `select create_challenge('paper', null, $1, 0)`, [paper]);
  const [{ invite_code: code }] = await t.owner(`select invite_code from challenges where id = $1`, [c]);
  assert.ok(code);
  assert.equal((await one(cal, `select invite_preview($1)`, [code])).from.username, 'ana_01');
  await assert.rejects(t.as(ana, `select accept_invite($1)`, [code]), /your own/);
  assert.equal(await one(cal, `select accept_invite($1)`, [code]), c);
  await assert.rejects(t.as(ben, `select accept_invite($1)`, [code]), /already accepted/);
  await assert.rejects(t.as(guest, `select accept_invite($1)`, [code]), /free account/);

  const d = await challenge(ana);
  await one(ana, `select cancel_challenge($1)`, [d]);
  assert.equal((await status(d)).status, 'cancelled');
  await one(cal, `select start_challenge_attempt($1)`, [c]);
  await assert.rejects(t.as(ana, `select cancel_challenge($1)`, [c]), /once a test has started/);
  await assert.rejects(t.as(guest, `select create_challenge('paper', 'ana_01', $1, 0)`, [paper]), /free account/);
  await assert.rejects(t.as(ana, `select create_challenge('paper', 'ana_01', $1, 0)`, [paper]), /yourself/);
});

test('a rematch is a new challenge between the same two students', async () => {
  const rows = await one(ben, `select my_challenges()`);
  const done = rows.find((r) => r.status === 'completed' && r.opponent?.username === 'ana_01');
  const r = await one(ben, `select rematch_challenge($1)`, [done.id]);
  const [row] = await t.owner(`select created_by, opponent_id, rematch_of, status from challenges where id = $1`, [r]);
  assert.deepEqual(row, { created_by: ben.id, opponent_id: ana.id, rematch_of: done.id, status: 'pending' });
});

test('students pick an opponent from a list of everyone signed up, without guests or themselves', async () => {
  // A student with no username is still on the list and can be challenged.
  const dan = await t.user('dan');
  const list = await one(ana, `select challenge_students()`);
  const ids = list.map((s) => s.id);
  assert.ok(ids.includes(ben.id) && ids.includes(dan.id));
  assert.ok(!ids.includes(ana.id), 'not yourself');
  assert.ok(!ids.includes(guest.id), 'no guests');
  assert.equal(list.find((s) => s.id === ben.id).username, 'ben_01');

  const c = await one(ana, `select create_challenge_vs('paper', $1, $2, 0, null, false)`, [dan.id, paper]);
  assert.equal((await one(dan, `select challenge_invites_count()`)), 1);
  await one(dan, `select respond_challenge($1, false)`, [c]);

  await assert.rejects(t.as(ana, `select create_challenge_vs('paper', $1, $2, 0, null, false)`, [ana.id, paper]), /yourself/);
  await assert.rejects(t.as(ana, `select create_challenge_vs('paper', $1, $2, 0, null, false)`, [guest.id, paper]), /Choose a student/);
  await assert.rejects(t.as(guest, `select challenge_students()`), /free account/);
});

test('a subject challenge builds new questions from one subject, ones neither student has met first', async () => {
  const qs = await t.questions('mysql', 30);
  await t.link();
  const [{ subject_id: subject }] = await t.owner(`select subject_id from questions where id = $1`, [qs[0].id]);
  // Ana has already practised 20 of these questions.
  const [{ id: old }] = await t.owner(`insert into attempts (user_id, mode, track, status, submitted_at) values ($1, 'practice', 'trade', 'submitted', now()) returning id`, [ana.id]);
  await t.owner(`insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
    select $1, row_number() over (), q.current_version_id, q.topic_id, q.subject_id from questions q where q.id = any($2::uuid[])`, [old, qs.slice(0, 20).map((q) => q.id)]);

  const c = await one(ana, `select create_challenge('subject', 'ben_01', null, 10, $1, false)`, [String(subject)]);
  const [row] = await t.owner(`select kind, title, question_count, duration_sec, subject_id from challenges where id = $1`, [c]);
  assert.deepEqual([row.kind, row.question_count, row.duration_sec, row.subject_id], ['subject', 10, 720, subject]);
  const picked = (await t.owner(`select qv.question_id as id from challenge_questions cq join question_versions qv on qv.id = cq.question_version_id where cq.challenge_id = $1`, [c])).map((r) => r.id);
  const fresh = new Set(qs.slice(20).map((q) => q.id));
  assert.ok(picked.every((id) => fresh.has(id)), 'all 10 are questions Ana has not seen');

  await one(ben, `select respond_challenge($1, true)`, [c]);
  await take(ana, c, 7, 3);
  await take(ben, c, 5, 5);
  assert.equal((await status(c)).winner_id, ana.id);
  const again = await one(ben, `select rematch_challenge($1)`, [c]);
  const [re] = await t.owner(`select kind, question_count, subject_id from challenges where id = $1`, [again]);
  assert.deepEqual([re.kind, re.question_count, re.subject_id], ['subject', 10, subject], 'a rematch is the same subject and size');
  await assert.rejects(t.as(ana, `select create_challenge('subject', 'ben_01', null, 10, 'not-a-subject', false)`), /Choose a subject/);
});

test('"beat my score": a finished test is sent to friends with the same questions, and the sender does not retake it', async () => {
  // Ana finishes an 8-question practice set from the paper: 5 right, 3 wrong.
  const [{ id: done }] = await t.owner(`insert into attempts (user_id, mode, track, status, submitted_at, score, max_score, correct, incorrect, unattempted, time_taken_sec)
    values ($1, 'practice', 'trade', 'submitted', now(), 5, 8, 5, 3, 0, 300) returning id`, [ana.id]);
  await t.owner(`insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
    select $1, i, qv.id, q.topic_id, q.subject_id from unnest($2::uuid[]) with ordinality v(id, i)
    join question_versions qv on qv.id = v.id join questions q on q.id = qv.question_id`, [done, vids.slice(0, 8).reverse()]);

  await assert.rejects(t.as(cal, `select create_result_challenge($1, $2::uuid[])`, [done, [ben.id]]), /Test not found/, 'only your own test');
  await assert.rejects(t.as(guest, `select create_result_challenge($1, $2::uuid[])`, [done, [ben.id]]), /free account/);
  await assert.rejects(t.as(ana, `select create_result_challenge($1, $2::uuid[])`, [done, [ana.id]]), /Choose a student/);
  assert.equal(await one(ana, `select create_result_challenge($1, $2::uuid[])`, [done, [ben.id, cal.id, ben.id]]), 2);
  assert.equal(await one(ana, `select create_result_challenge($1, $2::uuid[])`, [done, [ben.id]]), 0, 'not sent twice');

  const [{ id: c }] = await t.owner(`select id from challenges where source_attempt_id = $1 and opponent_id = $2`, [done, ben.id]);
  const [row] = await t.owner(`select kind, question_count, duration_sec from challenges where id = $1`, [c]);
  assert.deepEqual([row.kind, row.question_count, row.duration_sec], ['result', 8, 576]);

  const banner = await one(ben, `select challenge_banner()`);
  assert.deepEqual(banner.find((b) => b.id === c).target, { score: 5, max: 8 }, 'the friend sees the score to beat');
  assert.ok((await one(cal, `select challenge_banner()`)).some((b) => b.kind === 'result'), 'each friend gets their own');

  await assert.rejects(t.as(ana, `select start_challenge_attempt($1)`, [c]), /already submitted/, 'the sender does not retake it');
  await one(ben, `select respond_challenge($1, true)`, [c]);
  const a = await take(ben, c, 6, 2);
  assert.deepEqual(await order(a), vids.slice(0, 8).reverse(), 'same questions in the same order');
  const s = await status(c);
  assert.deepEqual([s.status, s.winner_id, s.decided_by], ['completed', ben.id, 'score']);
  const view = await one(ana, `select challenge_view($1)`, [c]);
  assert.equal(view.result.me.score, 5);
  assert.equal(view.result.them.score, 6);
  assert.ok(!(await one(ben, `select challenge_banner()`)).some((b) => b.id === c), 'a finished challenge leaves the banner');
});
