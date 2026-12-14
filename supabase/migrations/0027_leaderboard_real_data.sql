-- The leaderboard now shows real results for every signed-in student (guests excluded).
-- A student who has not joined appears under an anonymous label ("Student 3f9a"), never a name or email;
-- joining with a nickname replaces the label. Minimums: 10 answers this week, 20 all time.
drop function if exists public.leaderboard_public(text);
create or replace function public.leaderboard_public(p_period text default 'week')
returns table (rank int, nick text, answered int, correct int, accuracy int, is_me boolean, named boolean)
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
  ), r as (
    select case when p.lb_opt_in and p.lb_nick is not null then p.lb_nick else 'Student ' || substr(md5(p.id::text), 1, 4) end as label,
           (p.lb_opt_in and p.lb_nick is not null) as named, s.uid, s.answered, s.correct,
           round(100.0 * s.correct / nullif(s.answered, 0))::int as acc
    from s join profiles p on p.id = s.uid join auth.users u on u.id = s.uid
    where not coalesce(u.is_anonymous, false) and s.answered >= v_min
  ), ranked as (
    select rank() over (order by acc desc, answered desc)::int as rk, r.* from r
  )
  select ranked.rk, ranked.label, ranked.answered, ranked.correct, ranked.acc, ranked.uid = auth.uid(), ranked.named
  from ranked where ranked.rk <= 50 or ranked.uid = auth.uid()
  order by ranked.rk, ranked.answered desc;
end;
$$;
revoke all on function public.leaderboard_public(text) from public, anon;
grant execute on function public.leaderboard_public(text) to authenticated;
