-- Dashboard insights.
--  * my_dashboard(): the signed-in user's totals, per-topic figures, score trend and paper progress.
--    Runs with the caller's rights, so it only ever sees their own rows and published content.
--  * site_totals(): site-wide counts only (no individual data), for the community strip.

create or replace function public.my_dashboard()
returns jsonb
language sql
stable
set search_path = public
as $$
  with me as (select auth.uid() as uid),
  tests as (
    select count(*)::int as n, coalesce(sum(a.time_taken_sec), 0)::int as time_sec
    from attempts a, me where a.user_id = me.uid and a.status = 'submitted'
  ),
  totals as (
    select coalesce(sum(s.attempted), 0)::int as answered, coalesce(sum(s.correct), 0)::int as correct
    from topic_stats s, me where s.user_id = me.uid
  ),
  seen as (
    select aq.topic_id, count(distinct aa.question_version_id)::int as n
    from attempt_answers aa
    join attempt_questions aq on aq.attempt_id = aa.attempt_id and aq.question_version_id = aa.question_version_id
    join attempts a on a.id = aa.attempt_id, me
    where aa.user_id = me.uid and aa.selected_key is not null and a.status = 'submitted'
    group by aq.topic_id
  ),
  avail as (
    select q.topic_id, count(*)::int as n
    from questions q where q.status = 'published' and q.current_version_id is not null
    group by q.topic_id
  ),
  topic_rows as (
    select jsonb_build_object(
             'topic_id', tp.id, 'subject_id', tp.subject_id, 'name', tp.name_en,
             'attempted', coalesce(s.attempted, 0), 'correct', coalesce(s.correct, 0),
             'seen', coalesce(sn.n, 0), 'available', coalesce(av.n, 0)
           ) as j
    from topics tp
    left join topic_stats s on s.topic_id = tp.id and s.user_id = (select uid from me)
    left join seen sn on sn.topic_id = tp.id
    left join avail av on av.topic_id = tp.id
    where coalesce(av.n, 0) > 0 or coalesce(s.attempted, 0) > 0
  ),
  trend as (
    select coalesce(jsonb_agg(x.p order by x.at), '[]'::jsonb) as j
    from (
      select greatest(0, round(100 * a.score / nullif(a.max_score, 0)))::int as p, a.submitted_at as at
      from attempts a, me
      where a.user_id = me.uid and a.status = 'submitted' and a.max_score > 0
      order by a.submitted_at desc limit 10
    ) x
  ),
  papers_prog as (
    select (select count(*) from papers where status = 'published')::int as total,
           (select count(distinct a.paper_id) from attempts a, me
             where a.user_id = me.uid and a.status = 'submitted' and a.paper_id is not null)::int as done
  )
  select jsonb_build_object(
    'tests', (select n from tests),
    'time_sec', (select time_sec from tests),
    'answered', (select answered from totals),
    'correct', (select correct from totals),
    'topics', coalesce((select jsonb_agg(j) from topic_rows), '[]'::jsonb),
    'trend', (select j from trend),
    'papers_total', (select total from papers_prog),
    'papers_done', (select done from papers_prog)
  );
$$;

create or replace function public.site_totals()
returns table (questions_answered int, learners int, tests_taken int)
language sql
stable
security definer
set search_path = public
as $$
  select
    (select count(*) from attempt_answers aa join attempts a on a.id = aa.attempt_id
      where aa.selected_key is not null and a.status = 'submitted')::int,
    (select count(distinct user_id) from attempts where status = 'submitted')::int,
    (select count(*) from attempts where status = 'submitted')::int;
$$;

revoke execute on function public.my_dashboard() from public, anon;
revoke execute on function public.site_totals() from public, anon;
grant execute on function public.my_dashboard() to authenticated;
grant execute on function public.site_totals() to authenticated;
