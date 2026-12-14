-- Leaderboard: optional inclusion of admin accounts (admins can practise too and want to see their own numbers).
drop function if exists public.admin_leaderboard(int, text, boolean);

create or replace function public.admin_leaderboard(p_days int default null, p_track text default null, p_include_guests boolean default false, p_include_admins boolean default false)
returns table (
  user_id uuid, name text, email text, is_guest boolean,
  answered int, correct int, accuracy int, tests int, best_pct int, avg_sec int,
  streak int, last_active timestamptz, days_active int
)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  return query
  with win as (select case when p_days is null then null else now() - make_interval(days => p_days) end as since),
  ans as (
    select aa.user_id as uid,
           count(*) filter (where aa.selected_key is not null)::int as answered,
           count(*) filter (where aa.is_correct)::int as correct,
           round(avg(nullif(aa.time_spent_ms, 0)) filter (where aa.selected_key is not null) / 1000.0)::int as avg_sec,
           count(distinct (a.submitted_at at time zone 'Asia/Kolkata')::date)::int as days_active
    from attempt_answers aa
    join attempts a on a.id = aa.attempt_id and a.status = 'submitted'
    join attempt_questions aq on aq.attempt_id = aa.attempt_id and aq.question_version_id = aa.question_version_id
    join subjects s on s.id = aq.subject_id, win
    where (win.since is null or a.submitted_at >= win.since)
      and (p_track is null or s.track = p_track)
    group by aa.user_id
  ),
  att as (
    select a.user_id as uid, count(*)::int as tests,
           max(greatest(0, round(100 * a.score / nullif(a.max_score, 0))))::int as best_pct
    from attempts a, win
    where a.status = 'submitted' and a.max_score >= 10
      and (win.since is null or a.submitted_at >= win.since)
      and (p_track is null or a.track = p_track)
    group by a.user_id
  ),
  last_seen as (select a.user_id as uid, max(coalesce(a.submitted_at, a.started_at)) as at from attempts a group by a.user_id)
  select u.id, coalesce(p.display_name, split_part(u.email, '@', 1), 'Guest')::text, coalesce(u.email, '')::text, coalesce(u.is_anonymous, false),
         coalesce(ans.answered, 0), coalesce(ans.correct, 0),
         case when coalesce(ans.answered, 0) > 0 then round(100.0 * ans.correct / ans.answered)::int end,
         coalesce(att.tests, 0), att.best_pct, ans.avg_sec,
         coalesce(st.current_streak, 0), coalesce(ls.at, u.last_sign_in_at), coalesce(ans.days_active, 0)
  from auth.users u
  left join profiles p on p.id = u.id
  left join ans on ans.uid = u.id
  left join att on att.uid = u.id
  left join user_streaks st on st.user_id = u.id
  left join last_seen ls on ls.uid = u.id
  where (p_include_admins or coalesce(p.role, 'user') <> 'admin')
    and (p_include_guests or not coalesce(u.is_anonymous, false))
  order by coalesce(ans.answered, 0) desc;
end $$;

revoke all on function public.admin_leaderboard(int, text, boolean, boolean) from public, anon;
grant execute on function public.admin_leaderboard(int, text, boolean, boolean) to authenticated;
