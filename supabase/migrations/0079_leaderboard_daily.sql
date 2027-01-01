-- Leaderboard chart (owner's request, Jan 2027): each ranked student's answers and correct answers per day
-- (India time) over the last p_days days, so the leaderboard can draw daily accuracy, overall accuracy over time
-- and questions attempted for the students a viewer picks. One extra row per student with day = null holds
-- everything answered before the window, so the overall line starts from the student's real lifetime accuracy.
-- Same students and rank as leaderboard_public('all'): lifetime accuracy, 20+ answers, top 50 plus yourself.

create or replace function public.leaderboard_daily(p_days int default 30)
returns table (rank int, name text, is_me boolean, day date, answered int, correct int)
language plpgsql
stable
security definer
set search_path = public
as $$
#variable_conflict use_column
declare v_from date := (now() at time zone 'Asia/Kolkata')::date - (least(greatest(coalesce(p_days, 30), 7), 90) - 1);
begin
  if auth.uid() is null or not public.leaderboard_ready() then return; end if;
  return query
  with st as (
    select s.*, rank() over (order by s.accuracy desc, s.answered desc)::int as rk
    from public.lb_stats('all') s where s.answered >= 20
  ), picked as (
    select * from st where rk <= 50 or uid = auth.uid()
  ), ans as (
    select aa.user_id as uid, (a.submitted_at at time zone 'Asia/Kolkata')::date as d, aa.is_correct
    from attempt_answers aa
    join attempts a on a.id = aa.attempt_id and a.status = 'submitted'
    where aa.selected_key is not null and aa.user_id in (select uid from picked)
  ), per as (
    select uid, case when d >= v_from then d end as d, count(*)::int as n, count(*) filter (where is_correct)::int as c
    from ans group by uid, case when d >= v_from then d end
  )
  select p.rk, p.label, p.uid = auth.uid(), per.d, per.n, per.c
  from per join picked p on p.uid = per.uid
  order by p.rk, p.answered desc, per.d nulls first;
end;
$$;
revoke all on function public.leaderboard_daily(int) from public, anon;
grant execute on function public.leaderboard_daily(int) to authenticated;

insert into public.schema_updates (name, ran_at) values ('0079_leaderboard_daily', now()) on conflict (name) do nothing;
