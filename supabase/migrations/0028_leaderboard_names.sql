-- Leaderboard shows each signed-in student's real name (never email) with fuller stats.
-- Students can choose to hide their name: they then appear as "Student xxxx".
alter table public.profiles add column if not exists lb_hidden boolean not null default false;

create or replace function public.set_leaderboard_hidden(p_hidden boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  update profiles set lb_hidden = coalesce(p_hidden, false) where id = auth.uid();
end;
$$;

create or replace function public.my_leaderboard()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('hidden', lb_hidden) from profiles where id = auth.uid();
$$;

drop function if exists public.leaderboard_public(text);
create or replace function public.leaderboard_public(p_period text default 'week')
returns table (rank int, name text, answered int, correct int, accuracy int, tests int, best_pct int, streak int, is_me boolean, named boolean)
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
  with s as (
    select aa.user_id as uid, count(*) filter (where aa.selected_key is not null)::int as answered, count(*) filter (where aa.is_correct)::int as correct
    from attempt_answers aa join attempts a on a.id = aa.attempt_id and a.status = 'submitted'
    where v_since is null or a.submitted_at >= v_since
    group by aa.user_id
  ), t as (
    select a.user_id as uid, count(*)::int as tests,
           max(greatest(0, round(100 * a.score / nullif(a.max_score, 0))))::int as best_pct
    from attempts a
    where a.status = 'submitted' and a.max_score >= 10 and (v_since is null or a.submitted_at >= v_since)
    group by a.user_id
  ), r as (
    select case when p.lb_hidden or coalesce(btrim(p.display_name), '') = '' then 'Student ' || substr(md5(p.id::text), 1, 4) else btrim(p.display_name) end as label,
           not (p.lb_hidden or coalesce(btrim(p.display_name), '') = '') as named,
           s.uid, s.answered, s.correct, round(100.0 * s.correct / nullif(s.answered, 0))::int as acc,
           coalesce(t.tests, 0) as tests, t.best_pct, coalesce(st.current_streak, 0) as streak
    from s join profiles p on p.id = s.uid join auth.users u on u.id = s.uid
    left join t on t.uid = s.uid left join user_streaks st on st.user_id = s.uid
    where not coalesce(u.is_anonymous, false) and s.answered >= v_min
  ), ranked as (
    select rank() over (order by acc desc, answered desc)::int as rk, r.* from r
  )
  select ranked.rk, ranked.label, ranked.answered, ranked.correct, ranked.acc, ranked.tests, ranked.best_pct, ranked.streak, ranked.uid = auth.uid(), ranked.named
  from ranked where ranked.rk <= 50 or ranked.uid = auth.uid()
  order by ranked.rk, ranked.answered desc;
end;
$$;
revoke all on function public.leaderboard_public(text), public.set_leaderboard_hidden(boolean), public.my_leaderboard() from public, anon;
grant execute on function public.leaderboard_public(text), public.set_leaderboard_hidden(boolean), public.my_leaderboard() to authenticated;
