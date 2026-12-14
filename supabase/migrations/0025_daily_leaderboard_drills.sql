-- Daily 10-question challenge, opt-in public leaderboard, typing / Office drills.
-- Days are counted in India time (Asia/Kolkata).

-- ---------------------------------------------------------------- daily challenge
alter table public.attempts add column if not exists daily_day date;
create unique index if not exists attempts_daily_once on public.attempts (user_id, daily_day) where daily_day is not null;

-- Everyone gets the same 10 questions for a given day (7 trade + 3 non-trade), picked by a day-seeded hash.
-- Calling it again the same day returns the same attempt.
create or replace function public.start_daily_attempt()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_day date := (now() at time zone 'Asia/Kolkata')::date;
  v_attempt uuid;
  v_found int;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  select id into v_attempt from attempts where user_id = v_uid and daily_day = v_day;
  if v_attempt is not null then return v_attempt; end if;

  insert into attempts (user_id, mode, track, negative_marks, daily_day)
  values (v_uid, 'practice', 'trade', false, v_day)
  returning id into v_attempt;

  with trade as (
    select q.current_version_id as vid, q.topic_id, q.subject_id from questions q
    where q.status = 'published' and q.current_version_id is not null and q.track = 'trade'
    order by md5(v_day::text || q.id::text) limit 7
  ), non as (
    select q.current_version_id as vid, q.topic_id, q.subject_id from questions q
    where q.status = 'published' and q.current_version_id is not null and q.track = 'non_trade'
    order by md5(v_day::text || q.id::text) limit 3
  ), picked as (
    select * from trade union all select * from non
  ), ins as (
    insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
    select v_attempt, row_number() over (order by md5(v_day::text || vid::text)), vid, topic_id, subject_id from picked
    returning 1
  )
  select count(*) into v_found from ins;
  if v_found < 5 then raise exception 'not enough questions for a daily challenge yet'; end if;
  return v_attempt;
end;
$$;

create or replace function public.daily_status()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_day date := (now() at time zone 'Asia/Kolkata')::date;
  a attempts%rowtype;
  v_streak int := 0;
  v_d date;
begin
  if v_uid is null then return null; end if;
  select * into a from attempts where user_id = v_uid and daily_day = v_day;
  -- streak: consecutive days with a submitted daily, counting back from today (or yesterday if today is not done yet)
  v_d := case when a.status = 'submitted' then v_day else v_day - 1 end;
  while exists (select 1 from attempts where user_id = v_uid and daily_day = v_d and status = 'submitted') loop
    v_streak := v_streak + 1;
    v_d := v_d - 1;
  end loop;
  return jsonb_build_object(
    'day', v_day, 'attempt_id', a.id, 'status', a.status,
    'score', a.score, 'max', a.max_score, 'correct', a.correct,
    'total', (select count(*) from attempt_questions where attempt_id = a.id),
    'streak', v_streak,
    'done_today', (select count(*) from attempts where daily_day = v_day and status = 'submitted'));
end;
$$;

-- ---------------------------------------------------------------- opt-in public leaderboard
alter table public.profiles add column if not exists lb_opt_in boolean not null default false;
alter table public.profiles add column if not exists lb_nick text;
create unique index if not exists profiles_lb_nick_uq on public.profiles (lower(lb_nick)) where lb_nick is not null;
-- profiles keeps column-level update grants, so students cannot write these two directly: only set_leaderboard() does.

create or replace function public.set_leaderboard(p_opt boolean, p_nick text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare v_nick text := btrim(coalesce(p_nick, ''));
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then raise exception 'Create a free account to join the leaderboard'; end if;
  if p_opt then
    if v_nick !~ '^[A-Za-z0-9][A-Za-z0-9 _.-]{2,19}$' then
      raise exception 'Nickname must be 3 to 20 letters, numbers, spaces, dots, dashes or underscores';
    end if;
    begin
      update profiles set lb_opt_in = true, lb_nick = v_nick where id = auth.uid();
    exception when unique_violation then
      raise exception 'That nickname is taken. Try another';
    end;
  else
    update profiles set lb_opt_in = false where id = auth.uid();
  end if;
  return v_nick;
end;
$$;

-- period: 'week' (last 7 days, needs 20+ answers) or 'all' (needs 50+). Top 50, plus the caller's own row if listed.
create or replace function public.leaderboard_public(p_period text default 'week')
returns table (rank int, nick text, answered int, correct int, accuracy int, is_me boolean)
language plpgsql
stable
security definer
set search_path = public
as $$
#variable_conflict use_column
declare v_since timestamptz := case when p_period = 'week' then now() - interval '7 days' else null end;
        v_min int := case when p_period = 'week' then 20 else 50 end;
begin
  if auth.uid() is null then return; end if;
  return query
  with s as (
    select aa.user_id as uid, count(*) filter (where aa.selected_key is not null)::int as answered, count(*) filter (where aa.is_correct)::int as correct
    from attempt_answers aa join attempts a on a.id = aa.attempt_id and a.status = 'submitted'
    where v_since is null or a.submitted_at >= v_since
    group by aa.user_id
  ), r as (
    select p.lb_nick, s.uid, s.answered, s.correct,
           round(100.0 * s.correct / nullif(s.answered, 0))::int as acc
    from s join profiles p on p.id = s.uid
    where p.lb_opt_in and p.lb_nick is not null and s.answered >= v_min
  ), ranked as (
    select rank() over (order by acc desc, answered desc)::int as rk, r.* from r
  )
  select ranked.rk, ranked.lb_nick, ranked.answered, ranked.correct, ranked.acc, ranked.uid = auth.uid()
  from ranked where ranked.rk <= 50 or ranked.uid = auth.uid()
  order by ranked.rk, ranked.answered desc;
end;
$$;

create or replace function public.my_leaderboard()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('opt_in', lb_opt_in, 'nick', lb_nick) from profiles where id = auth.uid();
$$;

-- ---------------------------------------------------------------- typing and Office drills
create table if not exists public.drill_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('typing', 'excel', 'dos', 'shortcuts')),
  score int not null check (score >= 0),
  total int not null check (total between 1 and 200),
  wpm numeric(5,1),
  accuracy numeric(5,1) check (accuracy between 0 and 100),
  secs int not null check (secs between 1 and 3600),
  at timestamptz not null default now(),
  check (score <= total)
);
create index if not exists drill_results_user_idx on public.drill_results (user_id, at desc);
alter table public.drill_results enable row level security;
drop policy if exists drill_results_own_select on public.drill_results;
create policy drill_results_own_select on public.drill_results for select to authenticated using (user_id = auth.uid());

create or replace function public.save_drill(p_kind text, p_score int, p_total int, p_wpm numeric, p_acc numeric, p_secs int)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_wpm is not null and (p_wpm < 0 or p_wpm > 250) then raise exception 'bad result'; end if;
  if (select count(*) from drill_results where user_id = auth.uid() and at > now() - interval '1 day') >= 200 then
    raise exception 'daily drill limit reached';
  end if;
  insert into drill_results (user_id, kind, score, total, wpm, accuracy, secs) values (auth.uid(), p_kind, p_score, p_total, p_wpm, p_acc, p_secs);
end;
$$;

create or replace function public.my_drills()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'best', coalesce((select jsonb_object_agg(kind, b) from (
        select kind, jsonb_build_object('wpm', max(wpm), 'pct', max(round(100.0 * score / total)), 'runs', count(*)) as b
        from drill_results where user_id = auth.uid() group by kind) x), '{}'::jsonb),
    'recent', coalesce((select jsonb_agg(r order by r.at desc) from (
        select kind, score, total, wpm, accuracy, secs, at from drill_results where user_id = auth.uid() order by at desc limit 12) r), '[]'::jsonb));
$$;

revoke all on function public.start_daily_attempt(), public.daily_status(), public.set_leaderboard(boolean, text),
  public.leaderboard_public(text), public.my_leaderboard(), public.save_drill(text, int, int, numeric, numeric, int), public.my_drills() from public, anon;
grant execute on function public.start_daily_attempt(), public.daily_status(), public.set_leaderboard(boolean, text),
  public.leaderboard_public(text), public.my_leaderboard(), public.save_drill(text, int, int, numeric, numeric, int), public.my_drills() to authenticated;
