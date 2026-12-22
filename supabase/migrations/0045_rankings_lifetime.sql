-- Rankings are lifetime (owner's decision, Dec 2026): Home's rank and the leaderboard use all answers ever,
-- with at least 20 answered questions, and rankings open once any registered student has finished a test.
create or replace function public.leaderboard_ready()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from attempts a join auth.users u on u.id = a.user_id
    where a.status = 'submitted' and not coalesce(u.is_anonymous, false));
$$;
revoke all on function public.leaderboard_ready() from public, anon;
grant execute on function public.leaderboard_ready() to authenticated;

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
          from public.lb_stats('all') where answered >= 20) x
    where x.uid = auth.uid()) end;
$$;
revoke all on function public.my_rank() from public, anon;
grant execute on function public.my_rank() to authenticated;

insert into public.schema_updates (name, ran_at) values ('0045_rankings_lifetime', now()) on conflict (name) do nothing;
