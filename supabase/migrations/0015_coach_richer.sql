-- Richer coach input: syllabus coverage, subjects, difficulty ladder, consistency, stuck questions, untouched topics.
create or replace function public.my_coach_input()
returns jsonb
language sql
stable
set search_path = public
as $$
  with me as (select auth.uid() as uid, (now() at time zone 'Asia/Kolkata')::date as today),
  ans as (
    select aa.is_correct, aa.time_spent_ms, q.topic_id, q.difficulty, q.id as qid, q.subject_id, a.submitted_at as at,
           (a.submitted_at at time zone 'Asia/Kolkata')::date as day
    from attempt_answers aa
    join attempts a on a.id = aa.attempt_id and a.status = 'submitted'
    join question_versions qv on qv.id = aa.question_version_id
    join questions q on q.id = qv.question_id, me
    where aa.user_id = me.uid and aa.selected_key is not null
  ),
  overall as (
    select count(*)::int as n,
           count(*) filter (where is_correct)::int as c,
           round(avg(nullif(time_spent_ms, 0)) / 1000.0)::int as avg_sec,
           count(*) filter (where not is_correct)::int as wrong,
           count(*) filter (where not is_correct and time_spent_ms between 1 and 8000)::int as fast_wrong
    from ans
  ),
  per_topic as (
    select t.id as topic_id, t.name_en as name, s.name_en as subject,
           count(*)::int as n, count(*) filter (where a.is_correct)::int as c,
           round(avg(nullif(a.time_spent_ms, 0)) / 1000.0)::int as avg_sec,
           count(*) filter (where not a.is_correct and a.time_spent_ms between 1 and 8000)::int as fast_wrong,
           (select jsonb_agg(jsonb_build_object('level', l.d, 'n', l.n, 'c', l.c) order by l.d)
              from (select x.difficulty as d, count(*)::int as n, count(*) filter (where x.is_correct)::int as c
                    from ans x where x.topic_id = t.id group by x.difficulty) l) as levels
    from ans a join topics t on t.id = a.topic_id join subjects s on s.id = t.subject_id
    group by t.id, t.name_en, s.name_en
    having count(*) >= 5
  ),
  weak as (select * from per_topic order by c::numeric / n asc, n desc limit 6),
  strong as (select * from per_topic where c::numeric / n >= 0.8 order by c::numeric / n desc, n desc limit 3),
  per_subject as (
    select s.name_en as name, count(*)::int as n, count(*) filter (where a.is_correct)::int as c
    from ans a join subjects s on s.id = a.subject_id group by s.name_en
  ),
  per_level as (
    select difficulty as level, count(*)::int as n, count(*) filter (where is_correct)::int as c from ans group by difficulty
  ),
  cover as (
    select (select count(distinct topic_id)::int from questions where status = 'published') as topics_total,
           (select count(distinct topic_id)::int from ans) as topics_practised,
           (select count(*)::int from per_topic where c::numeric / n >= 0.8 and n >= 10) as topics_solid,
           (select count(*)::int from papers where status = 'published') as papers_total,
           (select count(distinct a.paper_id)::int from attempts a, me where a.user_id = me.uid and a.status = 'submitted' and a.paper_id is not null) as papers_done
  ),
  untouched as (
    select t.id as topic_id, t.name_en as name, s.name_en as subject, count(*)::int as questions
    from questions q join topics t on t.id = q.topic_id join subjects s on s.id = t.subject_id
    where q.status = 'published' and q.topic_id not in (select topic_id from ans)
    group by t.id, t.name_en, s.name_en order by count(*) desc, t.name_en limit 4
  ),
  recent as (
    select count(*) filter (where day > me.today - 7)::int as n7,
           count(*) filter (where day > me.today - 7 and is_correct)::int as c7,
           count(*) filter (where day <= me.today - 7 and day > me.today - 14)::int as n_prev,
           count(*) filter (where day <= me.today - 7 and day > me.today - 14 and is_correct)::int as c_prev,
           count(distinct day) filter (where day > me.today - 7)::int as active7,
           count(distinct day) filter (where day > me.today - 14)::int as active14
    from ans, me
  ),
  per_q as (
    select qid, count(*) filter (where not is_correct)::int as wrongs,
           (array_agg(is_correct order by at desc))[1] as last_ok
    from ans group by qid
  ),
  stuck as (
    select count(*) filter (where wrongs >= 2 and not last_ok)::int as still_wrong,
           count(*) filter (where wrongs >= 1 and last_ok)::int as fixed
    from per_q
  ),
  tests as (
    select count(*)::int as n, count(*) filter (where a.mode = 'exam')::int as exams,
           max(round(100 * a.score / nullif(a.max_score, 0)))::int as best
    from attempts a, me where a.user_id = me.uid and a.status = 'submitted' and a.max_score > 0
  ),
  trend as (
    select coalesce(jsonb_agg(p order by at), '[]'::jsonb) as j
    from (select round(100 * a.score / nullif(a.max_score, 0))::int as p, a.submitted_at as at
          from attempts a, me where a.user_id = me.uid and a.status = 'submitted' and a.max_score > 0
          order by a.submitted_at desc limit 6) x
  ),
  skipped as (
    select coalesce(sum(a.unattempted), 0)::int as u, coalesce(sum(a.correct + a.incorrect + a.unattempted), 0)::int as total
    from attempts a, me where a.user_id = me.uid and a.status = 'submitted' and a.mode = 'exam'
  ),
  missed as (
    select coalesce(jsonb_agg(left(x.stem, 140)), '[]'::jsonb) as j
    from (select qv.stem_en as stem
          from mistake_questions() m join question_versions qv on qv.id = m.version_id
          where m.topic_id in (select topic_id from weak) limit 6) x
  )
  select jsonb_build_object(
    'answered_total', (select n from overall),
    'accuracy', (select case when n > 0 then round(100.0 * c / n)::int end from overall),
    'avg_sec', (select avg_sec from overall),
    'wrong', (select wrong from overall),
    'fast_wrong', (select fast_wrong from overall),
    'exam_skip_pct', (select case when total > 0 then round(100.0 * u / total)::int end from skipped),
    'trend', (select j from trend),
    'days_to_exam', (select (p.target_date - (select today from me)) from profiles p where p.id = (select uid from me)),
    'streak', (select current_streak from user_streaks where user_id = (select uid from me)),
    'weak', coalesce((select jsonb_agg(to_jsonb(w) order by w.c::numeric / w.n) from weak w), '[]'::jsonb),
    'strong', coalesce((select jsonb_agg(to_jsonb(s)) from strong s), '[]'::jsonb),
    'missed', (select j from missed),
    'subjects', coalesce((select jsonb_agg(to_jsonb(x) order by x.c::numeric / x.n) from per_subject x), '[]'::jsonb),
    'levels', coalesce((select jsonb_agg(to_jsonb(x) order by x.level) from per_level x), '[]'::jsonb),
    'coverage', (select to_jsonb(c) from cover c),
    'untouched', coalesce((select jsonb_agg(to_jsonb(u)) from untouched u), '[]'::jsonb),
    'recent', (select to_jsonb(r) from recent r),
    'stuck', (select to_jsonb(s) from stuck s),
    'tests', (select to_jsonb(t) from tests t)
  );
$$;


revoke execute on function public.my_coach_input() from public, anon;
grant execute on function public.my_coach_input() to authenticated;
