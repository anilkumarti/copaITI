-- Leaderboard: always show each student's profile name (owner's decision, Dec 2026).
-- A student with no name in their profile still appears as "Student" and a short code.
-- profiles.lb_show_name is no longer used; it is kept so older code and data stay valid.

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
         coalesce(btrim(p.display_name), '') <> '',
         case when coalesce(btrim(p.display_name), '') <> '' then left(btrim(p.display_name), 60)
              else 'Student ' || substr(md5(p.id::text), 1, 4) end
  from s join profiles p on p.id = s.uid join auth.users u on u.id = s.uid
  where not coalesce(u.is_anonymous, false) and s.answered > 0;
$$;
revoke all on function public.lb_stats(text) from public, anon, authenticated;

insert into public.schema_updates (name, ran_at) values ('0044_leaderboard_real_names', now()) on conflict (name) do nothing;
