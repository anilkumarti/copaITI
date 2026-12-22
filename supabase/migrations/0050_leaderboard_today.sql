-- Leaderboard insights (owner's request, Dec 2026): today's answers and accuracy, and accuracy over the last 7 days,
-- so a trend can be shown. "Needs work" (the weakest subject) is now shown for every ranked student, not only yourself.
-- Same ranking rule as before: lifetime accuracy, 20+ answers.

drop function if exists public.leaderboard_public(text);
create function public.leaderboard_public(p_period text default 'week')
returns table (rank int, name text, answered int, correct int, accuracy int, tests int, best_pct int, streak int,
               strongest text, weakest text, avg_sec int, days_active int, last_active timestamptz, is_me boolean,
               study_min int, per_day int, named boolean, today_n int, today_acc int, week_n int, week_acc int)
language plpgsql
stable
security definer
set search_path = public
as $$
#variable_conflict use_column
declare v_since timestamptz := case when p_period = 'week' then now() - interval '7 days' else null end;
        v_min int := case when p_period = 'week' then 10 else 20 end;
        v_today date := (now() at time zone 'Asia/Kolkata')::date;
begin
  if auth.uid() is null or not public.leaderboard_ready() then return; end if;
  return query
  with st as (
    select * from public.lb_stats(case when p_period = 'week' then 'week' else 'all' end) where answered >= v_min
  ), sub as (
    select aa.user_id as uid, sj.name_en, count(*) as n, 100.0 * count(*) filter (where aa.is_correct) / count(*) as acc
    from attempt_answers aa
    join attempts a on a.id = aa.attempt_id and a.status = 'submitted'
    join attempt_questions aq on aq.attempt_id = aa.attempt_id and aq.question_version_id = aa.question_version_id
    join subjects sj on sj.id = aq.subject_id
    where aa.selected_key is not null and (v_since is null or a.submitted_at >= v_since) and aa.user_id in (select uid from st)
    group by aa.user_id, sj.name_en
    having count(*) >= 5
  ), best as (
    select distinct on (uid) uid, name_en from sub order by uid, acc desc, n desc
  ), worst as (
    select distinct on (uid) uid, name_en from sub order by uid, acc asc, n desc
  ), t as (
    select a.user_id as uid, count(*)::int as tests, max(greatest(0, round(100 * a.score / nullif(a.max_score, 0))))::int as best_pct
    from attempts a
    where a.status = 'submitted' and a.max_score >= 10 and (v_since is null or a.submitted_at >= v_since) and a.user_id in (select uid from st)
    group by a.user_id
  ), recent as (
    -- Answers in tests submitted today (India time) and in the last 7 days.
    select aa.user_id as uid,
           count(*) filter (where (a.submitted_at at time zone 'Asia/Kolkata')::date = v_today)::int as today_n,
           count(*) filter (where (a.submitted_at at time zone 'Asia/Kolkata')::date = v_today and aa.is_correct)::int as today_c,
           count(*)::int as week_n,
           count(*) filter (where aa.is_correct)::int as week_c
    from attempt_answers aa
    join attempts a on a.id = aa.attempt_id and a.status = 'submitted'
    where aa.selected_key is not null and a.submitted_at >= now() - interval '7 days' and aa.user_id in (select uid from st)
    group by aa.user_id
  ), ranked as (
    select rank() over (order by st.accuracy desc, st.answered desc)::int as rk, st.*,
           coalesce(t.tests, 0) as tests, t.best_pct, coalesce(us.current_streak, 0) as streak,
           bs.name_en as strongest, case when ws.name_en is distinct from bs.name_en then ws.name_en end as weakest,
           coalesce(rc.today_n, 0) as today_n, round(100.0 * rc.today_c / nullif(rc.today_n, 0))::int as today_acc,
           coalesce(rc.week_n, 0) as week_n, round(100.0 * rc.week_c / nullif(rc.week_n, 0))::int as week_acc
    from st left join t on t.uid = st.uid left join user_streaks us on us.user_id = st.uid
    left join best bs on bs.uid = st.uid left join worst ws on ws.uid = st.uid
    left join recent rc on rc.uid = st.uid
  )
  select r.rk, r.label, r.answered, r.correct, r.accuracy, r.tests, r.best_pct, r.streak, r.strongest,
         r.weakest, r.avg_sec, r.days_active, r.last_active, r.uid = auth.uid(),
         r.study_min, r.per_day, r.show_name, r.today_n, r.today_acc, r.week_n, r.week_acc
  from ranked r where r.rk <= 50 or r.uid = auth.uid()
  order by r.rk, r.answered desc;
end;
$$;
revoke all on function public.leaderboard_public(text) from public, anon;
grant execute on function public.leaderboard_public(text) to authenticated;

insert into public.schema_updates (name, ran_at) values ('0050_leaderboard_today', now()) on conflict (name) do nothing;
