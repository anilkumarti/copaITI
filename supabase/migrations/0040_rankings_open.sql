-- Rankings open as soon as one registered student has finished a test in the last 7 days.
create or replace function public.leaderboard_ready()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from attempts a join auth.users u on u.id = a.user_id
    where a.status = 'submitted' and a.submitted_at > now() - interval '7 days' and not coalesce(u.is_anonymous, false));
$$;
revoke all on function public.leaderboard_ready() from public, anon;
grant execute on function public.leaderboard_ready() to authenticated;

insert into public.schema_updates (name, ran_at) values ('0040_rankings_open', now()) on conflict (name) do nothing;
