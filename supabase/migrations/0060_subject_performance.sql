-- Subject performance page (/performance/[subject], lib/performance.ts). Read-only: no new tables.
-- Returns the signed-in student's own history in one subject, from the answers already stored:
--   topics    the subject's syllabus topics, in syllabus order (answers refer to them by position)
--   tests     every submitted test that had at least one question from this subject (practice, quizzes, mocks, daily, revision...)
--   answers   one compact row per question shown in those tests:
--             [test, question, topic, difficulty, state, confidence, marks, negative, ms]
--             state: 0 skipped, 1 wrong, 2 right. confidence: 0 not asked, 1 sure, 2 unsure, 3 guessed.
--             negative is the deduction a wrong answer cost in that test (0 when the test had no negative marking).
--   mistakes  questions answered wrong or guessed at least once, with their topic, text and answer key (the student has
--             already seen these keys on their submitted results), most-missed first, at most 80.
create or replace function public.subject_performance(p_subject text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_sid uuid;
  v_out jsonb;
begin
  if v_uid is null then return null; end if;
  select id into v_sid from subjects where slug = p_subject;
  if v_sid is null then return null; end if;

  with t as (
    select tp.id, tp.slug, tp.name_en, tp.name_hi, (row_number() over (order by tp.sort_order, tp.name_en) - 1)::int as ti
    from topics tp where tp.subject_id = v_sid
  ), r as (
    select a.id as aid, a.submitted_at as at, qv.question_id as qid, aq.question_version_id as vid, aq.topic_id as tid, q.difficulty as diff,
           aa.selected_key as sel, aa.is_correct as ok, aa.confidence as conf, qv.marks,
           case when a.negative_marks then qv.negative_marks else 0 end as neg, coalesce(aa.time_spent_ms, 0) as ms
    from attempts a
    join attempt_questions aq on aq.attempt_id = a.id and aq.subject_id = v_sid
    join question_versions qv on qv.id = aq.question_version_id
    join questions q on q.id = qv.question_id
    left join attempt_answers aa on aa.attempt_id = a.id and aa.question_version_id = aq.question_version_id
    where a.user_id = v_uid and a.status = 'submitted'
  ), tests as (
    select a.id, a.submitted_at, a.track, a.mode, a.purpose, a.daily_day, a.batch, a.negative_marks, a.time_taken_sec,
           p.title as paper, tp.name_en as topic, s.name_en as subject,
           (select count(*) from attempt_questions x where x.attempt_id = a.id)::int as all_q,
           (row_number() over (order by a.submitted_at, a.id) - 1)::int as idx
    from attempts a
    left join papers p on p.id = a.paper_id
    left join topics tp on tp.id = a.topic_id
    left join subjects s on s.id = a.subject_id
    where a.id in (select distinct aid from r)
  ), qs as (
    select qid, (row_number() over (order by qid) - 1)::int as qi from (select distinct qid from r) z
  ), mis as (
    select r.qid,
           count(*) filter (where r.sel is not null and r.ok is not true)::int as wrong,
           count(*) filter (where r.sel is not null)::int as seen,
           count(*) filter (where r.conf = 'guessed')::int as guessed,
           max(r.at) filter (where r.sel is not null and r.ok is not true) as last_wrong
    from r group by r.qid
    having count(*) filter (where r.sel is not null and r.ok is not true) > 0 or count(*) filter (where r.conf = 'guessed') > 0
    order by 2 desc, 5 desc nulls last
    limit 80
  )
  select jsonb_build_object(
    'subject', (select jsonb_build_object('id', s.id, 'slug', s.slug, 'name_en', s.name_en, 'name_hi', s.name_hi, 'track', s.track) from subjects s where s.id = v_sid),
    'topics', (select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'slug', t.slug, 'name_en', t.name_en, 'name_hi', t.name_hi) order by t.ti), '[]'::jsonb) from t),
    'tests', (select coalesce(jsonb_agg(jsonb_build_object(
                'id', x.id, 'at', x.submitted_at, 'track', x.track, 'mode', x.mode, 'purpose', x.purpose, 'daily_day', x.daily_day, 'batch', x.batch,
                'negative', x.negative_marks, 'sec', x.time_taken_sec, 'paper', x.paper, 'topic', x.topic, 'subject', x.subject, 'all_q', x.all_q) order by x.idx), '[]'::jsonb)
              from tests x),
    'answers', (select coalesce(jsonb_agg(jsonb_build_array(
                  x.idx, qs.qi, coalesce(t.ti, -1), r.diff,
                  case when r.sel is null then 0 when r.ok then 2 else 1 end,
                  case r.conf when 'sure' then 1 when 'unsure' then 2 when 'guessed' then 3 else 0 end,
                  r.marks, r.neg, r.ms) order by x.idx, qs.qi), '[]'::jsonb)
                from r join tests x on x.id = r.aid join qs on qs.qid = r.qid left join t on t.id = r.tid),
    'mistakes', (select coalesce(jsonb_agg(jsonb_build_object(
                   'q', qs.qi, 't', coalesce(tt.ti, -1), 'wrong', m.wrong, 'seen', m.seen, 'guessed', m.guessed, 'last_wrong', m.last_wrong,
                   'stem', qv.stem_en, 'options', qv.options, 'correct', qk.correct_key, 'explanation', qk.explanation_en,
                   'chosen', lw.sel, 'latest_ok', la.ok is true) order by m.wrong desc, m.last_wrong desc nulls last), '[]'::jsonb)
                 from mis m
                 join qs on qs.qid = m.qid
                 cross join lateral (select r.vid, r.ok, r.tid from r where r.qid = m.qid and r.sel is not null order by r.at desc limit 1) la
                 left join lateral (select r.sel from r where r.qid = m.qid and r.sel is not null and r.ok is not true order by r.at desc limit 1) lw on true
                 left join t tt on tt.id = la.tid
                 join question_versions qv on qv.id = la.vid
                 join question_keys qk on qk.question_version_id = la.vid)
  ) into v_out;
  return v_out;
end;
$$;
revoke all on function public.subject_performance(text) from public, anon;
grant execute on function public.subject_performance(text) to authenticated;
