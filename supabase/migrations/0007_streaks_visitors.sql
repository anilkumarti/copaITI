-- Daily visit streaks and a unique-visitor count.
-- Days are counted in India time (Asia/Kolkata). Users can read their own streak; only the functions write.

create table if not exists public.user_streaks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  current_streak int not null default 0,
  best_streak int not null default 0,
  last_day date,
  updated_at timestamptz not null default now()
);
alter table public.user_streaks enable row level security;
create policy user_streaks_own_select on public.user_streaks for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.user_streaks from authenticated;

-- One row per person per day. No policies: nobody reads this directly, site_stats() counts it.
create table if not exists public.daily_visitors (
  day date not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (day, user_id)
);
alter table public.daily_visitors enable row level security;
revoke all on public.daily_visitors from authenticated, anon;

-- Records today's visit and returns the streak. Calling it again on the same day changes nothing.
create or replace function public.touch_streak()
returns table (current_streak int, best_streak int, is_new_day boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  s user_streaks%rowtype;
  v_new boolean := false;
begin
  if v_uid is null then raise exception 'not signed in'; end if;

  insert into daily_visitors (day, user_id) values (v_today, v_uid) on conflict do nothing;

  select * into s from user_streaks where user_id = v_uid for update;
  if not found then
    insert into user_streaks (user_id, current_streak, best_streak, last_day)
    values (v_uid, 1, 1, v_today)
    returning * into s;
    v_new := true;
  elsif s.last_day is distinct from v_today then
    s.current_streak := case when s.last_day = v_today - 1 then s.current_streak + 1 else 1 end;
    s.best_streak := greatest(s.best_streak, s.current_streak);
    update user_streaks
      set current_streak = s.current_streak, best_streak = s.best_streak, last_day = v_today, updated_at = now()
      where user_id = v_uid;
    v_new := true;
  end if;

  return query select s.current_streak, s.best_streak, v_new;
end;
$$;

-- Unique people who have visited, for the footer.
create or replace function public.site_stats()
returns table (total_visitors int)
language sql
stable
security definer
set search_path = public
as $$
  select count(distinct user_id)::int from daily_visitors;
$$;

revoke execute on function public.touch_streak() from public, anon;
revoke execute on function public.site_stats() from public, anon;
grant execute on function public.touch_streak() to authenticated;
grant execute on function public.site_stats() to authenticated;
