-- Rankings that respect privacy and show effort:
--   * Students appear as "Student xxxx" unless they choose to show their name (Profile).
--   * Each row adds study time (minutes spent on questions, at most 5 minutes counted per question) and questions per active day.
--   * "Needs work" is only ever returned for the student asking.
--   * Rankings open at 10 registered students with a finished test in the last 7 days (was 50).
--   * Before that, my_compare() shows a student their own numbers next to everyone's average, with no names.

alter table public.profiles add column if not exists lb_show_name boolean not null default false;
grant update (lb_show_name) on public.profiles to authenticated;

create or replace function public.leaderboard_ready()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select count(distinct a.user_id) >= 10
  from attempts a join auth.users u on u.id = a.user_id
  where a.status = 'submitted' and a.submitted_at > now() - interval '7 days' and not coalesce(u.is_anonymous, false);
$$;
revoke all on function public.leaderboard_ready() from public, anon;
grant execute on function public.leaderboard_ready() to authenticated;

-- Everyone's numbers for a period. Internal: students reach it only through the functions below.
create or replace function public.lb_stats(p_period text)
returns table (uid uuid, answered int, correct int, accuracy int, study_min int, per_day int, avg_sec int, days_active int,
               last_active timestamptz, show_name boolean, label text)
language sql
stable
security definer
set search_path = public
as $$
  with base as (
    select aa.user_id as uid, aa.is_correct, aa.selected_key, aa.time_spent_ms, a.submitted_at
    from attempt_answers aa
    join attempts a on a.id = aa.attempt_id and a.status = 'submitted'
    where p_period <> 'week' or a.submitted_at >= now() - interval '7 days'
  ), s as (
    select uid,
           count(*) filter (where selected_key is not null)::int as answered,
           count(*) filter (where is_correct)::int as correct,
           (sum(least(greatest(time_spent_ms, 0), 300000)) / 60000)::int as study_min,
           round(avg(nullif(time_spent_ms, 0)) filter (where selected_key is not null) / 1000.0)::int as avg_sec,
           count(distinct (submitted_at at time zone 'Asia/Kolkata')::date)::int as days_active,
           max(submitted_at) as last_active
    from base group by uid
  )
  select s.uid, s.answered, s.correct, round(100.0 * s.correct / nullif(s.answered, 0))::int,
         s.study_min, round(s.answered::numeric / greatest(s.days_active, 1))::int, s.avg_sec, s.days_active, s.last_active,
         p.lb_show_name and coalesce(btrim(p.display_name), '') <> '',
         case when p.lb_show_name and coalesce(btrim(p.display_name), '') <> '' then btrim(p.display_name)
              else 'Student ' || substr(md5(p.id::text), 1, 4) end
  from s join profiles p on p.id = s.uid join auth.users u on u.id = s.uid
  where not coalesce(u.is_anonymous, false) and s.answered > 0;
$$;
revoke all on function public.lb_stats(text) from public, anon, authenticated;

drop function if exists public.leaderboard_public(text);
create function public.leaderboard_public(p_period text default 'week')
returns table (rank int, name text, answered int, correct int, accuracy int, tests int, best_pct int, streak int,
               strongest text, weakest text, avg_sec int, days_active int, last_active timestamptz, is_me boolean,
               study_min int, per_day int, named boolean)
language plpgsql
stable
security definer
set search_path = public
as $$
#variable_conflict use_column
declare v_since timestamptz := case when p_period = 'week' then now() - interval '7 days' else null end;
        v_min int := case when p_period = 'week' then 10 else 20 end;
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
  ), ranked as (
    select rank() over (order by st.accuracy desc, st.answered desc)::int as rk, st.*,
           coalesce(t.tests, 0) as tests, t.best_pct, coalesce(us.current_streak, 0) as streak,
           bs.name_en as strongest, case when ws.name_en is distinct from bs.name_en then ws.name_en end as weakest
    from st left join t on t.uid = st.uid left join user_streaks us on us.user_id = st.uid
    left join best bs on bs.uid = st.uid left join worst ws on ws.uid = st.uid
  )
  select r.rk, r.label, r.answered, r.correct, r.accuracy, r.tests, r.best_pct, r.streak, r.strongest,
         case when r.uid = auth.uid() then r.weakest end, r.avg_sec, r.days_active, r.last_active, r.uid = auth.uid(),
         r.study_min, r.per_day, r.show_name
  from ranked r where r.rk <= 50 or r.uid = auth.uid()
  order by r.rk, r.answered desc;
end;
$$;
revoke all on function public.leaderboard_public(text) from public, anon;
grant execute on function public.leaderboard_public(text) to authenticated;

-- The signed-in student's place this week, for the home page. Null until rankings open or the student has 10 answers.
create or replace function public.my_rank()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select case when auth.uid() is null or not public.leaderboard_ready() then null else (
    select jsonb_build_object('rank', x.rk, 'of', x.n, 'accuracy', x.accuracy)
    from (select uid, accuracy, rank() over (order by accuracy desc, answered desc)::int as rk, count(*) over ()::int as n
          from public.lb_stats('week') where answered >= 10) x
    where x.uid = auth.uid()) end;
$$;
revoke all on function public.my_rank() from public, anon;
grant execute on function public.my_rank() to authenticated;

-- My numbers next to the average of every registered student who answered in the period. No names, no other single student.
-- The average needs at least 3 students so it never is one other person's numbers.
create or replace function public.my_compare(p_period text default 'week')
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with st as (select * from public.lb_stats(case when p_period = 'week' then 'week' else 'all' end))
  select case when auth.uid() is null then null else jsonb_build_object(
    'students', (select count(*)::int from st),
    'me', (select jsonb_build_object('answered', answered, 'accuracy', accuracy, 'study_min', study_min, 'per_day', per_day,
                                     'avg_sec', avg_sec, 'days_active', days_active) from st where uid = auth.uid()),
    'avg', (select case when count(*) >= 3 then jsonb_build_object(
                     'answered', round(avg(answered))::int, 'accuracy', round(100.0 * sum(correct) / nullif(sum(answered), 0))::int,
                     'study_min', round(avg(study_min))::int, 'per_day', round(avg(per_day))::int,
                     'avg_sec', round(avg(avg_sec))::int, 'days_active', round(avg(days_active))::int) end from st),
    'top', (select case when count(*) >= 3 then jsonb_build_object(
                     'answered', percentile_disc(0.9) within group (order by answered),
                     'study_min', percentile_disc(0.9) within group (order by study_min)) end from st)
  ) end;
$$;
revoke all on function public.my_compare(text) from public, anon;
grant execute on function public.my_compare(text) to authenticated;

insert into public.schema_updates (name, ran_at) values ('0038_rankings_privacy', now()) on conflict (name) do nothing;
