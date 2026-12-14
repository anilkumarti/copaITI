-- Leaderboard is read-only: every signed-in student is listed by real name (never email), with no opt-in or hide controls.
-- More insight per student: strongest and weakest subject, average time per question, active days, last active.
drop function if exists public.set_leaderboard_hidden(boolean);
drop function if exists public.set_leaderboard(boolean, text);
drop function if exists public.my_leaderboard();
drop function if exists public.leaderboard_public(text);

create or replace function public.leaderboard_public(p_period text default 'week')
returns table (rank int, name text, answered int, correct int, accuracy int, tests int, best_pct int, streak int,
               strongest text, weakest text, avg_sec int, days_active int, last_active timestamptz, is_me boolean)
language plpgsql
stable
security definer
set search_path = public
as $$
#variable_conflict use_column
declare v_since timestamptz := case when p_period = 'week' then now() - interval '7 days' else null end;
        v_min int := case when p_period = 'week' then 10 else 20 end;
begin
  if auth.uid() is null then return; end if;
  return query
  with base as (
    select aa.user_id as uid, aa.is_correct, aa.selected_key, aa.time_spent_ms, aq.subject_id as sid, a.submitted_at
    from attempt_answers aa
    join attempts a on a.id = aa.attempt_id and a.status = 'submitted'
    left join attempt_questions aq on aq.attempt_id = aa.attempt_id and aq.question_version_id = aa.question_version_id
    where v_since is null or a.submitted_at >= v_since
  ), s as (
    select uid, count(*) filter (where selected_key is not null)::int as answered, count(*) filter (where is_correct)::int as correct,
           round(avg(nullif(time_spent_ms, 0)) filter (where selected_key is not null) / 1000.0)::int as avg_sec,
           count(distinct (submitted_at at time zone 'Asia/Kolkata')::date)::int as days_active,
           max(submitted_at) as last_active
    from base group by uid
  ), sub as (
    select b.uid, sj.name_en, count(*) filter (where b.selected_key is not null) as n,
           100.0 * count(*) filter (where b.is_correct) / nullif(count(*) filter (where b.selected_key is not null), 0) as acc
    from base b join subjects sj on sj.id = b.sid
    group by b.uid, sj.name_en
    having count(*) filter (where b.selected_key is not null) >= 5
  ), best as (
    select distinct on (uid) uid, name_en from sub order by uid, acc desc, n desc
  ), worst as (
    select distinct on (uid) uid, name_en from sub order by uid, acc asc, n desc
  ), t as (
    select a.user_id as uid, count(*)::int as tests,
           max(greatest(0, round(100 * a.score / nullif(a.max_score, 0))))::int as best_pct
    from attempts a
    where a.status = 'submitted' and a.max_score >= 10 and (v_since is null or a.submitted_at >= v_since)
    group by a.user_id
  ), r as (
    select case when coalesce(btrim(p.display_name), '') = '' then 'Student ' || substr(md5(p.id::text), 1, 4) else btrim(p.display_name) end as label,
           s.uid, s.answered, s.correct, round(100.0 * s.correct / nullif(s.answered, 0))::int as acc,
           coalesce(t.tests, 0) as tests, t.best_pct, coalesce(st.current_streak, 0) as streak,
           bs.name_en as strongest, case when ws.name_en is distinct from bs.name_en then ws.name_en end as weakest,
           s.avg_sec, s.days_active, s.last_active
    from s join profiles p on p.id = s.uid join auth.users u on u.id = s.uid
    left join t on t.uid = s.uid left join user_streaks st on st.user_id = s.uid
    left join best bs on bs.uid = s.uid left join worst ws on ws.uid = s.uid
    where not coalesce(u.is_anonymous, false) and s.answered >= v_min
  ), ranked as (
    select rank() over (order by acc desc, answered desc)::int as rk, r.* from r
  )
  select ranked.rk, ranked.label, ranked.answered, ranked.correct, ranked.acc, ranked.tests, ranked.best_pct, ranked.streak,
         ranked.strongest, ranked.weakest, ranked.avg_sec, ranked.days_active, ranked.last_active, ranked.uid = auth.uid()
  from ranked where ranked.rk <= 50 or ranked.uid = auth.uid()
  order by ranked.rk, ranked.answered desc;
end;
$$;
revoke all on function public.leaderboard_public(text) from public, anon;
grant execute on function public.leaderboard_public(text) to authenticated;
