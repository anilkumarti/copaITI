-- More dashboard: daily goal, retry-my-mistakes tests, extra insights, community comparison, announcements.
-- Days are counted in India time (Asia/Kolkata).

alter table public.profiles add column if not exists daily_goal int not null default 20 check (daily_goal between 5 and 200);
grant update (daily_goal) on public.profiles to authenticated;

-- ---------------------------------------------------------------- announcements (admin writes, everyone reads active ones)
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  message text not null check (char_length(message) between 1 and 300),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.announcements enable row level security;
drop policy if exists announcements_read on public.announcements;
create policy announcements_read on public.announcements for select to authenticated using (active or public.is_admin());
drop policy if exists announcements_admin on public.announcements;
create policy announcements_admin on public.announcements for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------- questions the user last got wrong
create or replace view public.my_mistakes with (security_invoker = true) as
select distinct on (qv.question_id) qv.question_id, q.current_version_id, q.topic_id, q.subject_id, q.track
from attempt_answers aa
join question_versions qv on qv.id = aa.question_version_id
join questions q on q.id = qv.question_id
where aa.user_id = auth.uid() and aa.selected_key is not null and aa.is_correct is not null
  and q.status = 'published' and q.current_version_id is not null
order by qv.question_id, aa.updated_at desc;

-- keep only those whose latest answer was wrong
create or replace function public.mistake_questions()
returns table (question_id uuid, version_id uuid, topic_id uuid, subject_id uuid, track text)
language sql
stable
set search_path = public
as $$
  with last_answer as (
    select distinct on (qv.question_id) qv.question_id, aa.is_correct
    from attempt_answers aa
    join question_versions qv on qv.id = aa.question_version_id
    where aa.user_id = auth.uid() and aa.selected_key is not null and aa.is_correct is not null
    order by qv.question_id, aa.updated_at desc
  )
  select q.id, q.current_version_id, q.topic_id, q.subject_id, q.track
  from last_answer la
  join questions q on q.id = la.question_id
  where la.is_correct = false and q.status = 'published' and q.current_version_id is not null;
$$;
drop view if exists public.my_mistakes;

create or replace function public.start_mistakes_attempt(p_count int default 20)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_attempt uuid;
  v_track text;
  v_found int;
  v_open int;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  p_count := least(greatest(coalesce(p_count, 20), 5), 50);

  select count(*) into v_open from attempts where user_id = v_uid and status = 'in_progress';
  if v_open >= 30 then
    raise exception 'You have too many unfinished tests. Open the archive and submit some first.';
  end if;

  select m.track into v_track from mistake_questions() m limit 1;
  if v_track is null then raise exception 'You have no mistakes to retry yet'; end if;

  insert into attempts (user_id, mode, track, negative_marks, batch)
  values (v_uid, 'practice', v_track, false, null)
  returning id into v_attempt;

  with picked as (
    select m.version_id, m.topic_id, m.subject_id from mistake_questions() m order by random() limit p_count
  ), ins as (
    insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
    select v_attempt, row_number() over (order by random()), version_id, topic_id, subject_id from picked
    returning 1
  )
  select count(*) into v_found from ins;
  return v_attempt;
end;
$$;

-- ---------------------------------------------------------------- extra insights for the dashboard
create or replace function public.my_dashboard_more()
returns jsonb
language sql
stable
set search_path = public
as $$
  with me as (select auth.uid() as uid, (now() at time zone 'Asia/Kolkata')::date as today),
  done as (
    select a.id, a.score, a.max_score, a.time_taken_sec, (a.submitted_at at time zone 'Asia/Kolkata')::date as day
    from attempts a, me where a.user_id = me.uid and a.status = 'submitted'
  ),
  today_q as (
    select count(*)::int as n
    from attempt_answers aa join done d on d.id = aa.attempt_id, me
    where aa.user_id = me.uid and aa.selected_key is not null and d.day = me.today
  ),
  days as (
    select coalesce(jsonb_agg(distinct d.day order by d.day), '[]'::jsonb) as j
    from done d, me where d.day > me.today - 120
  ),
  week as (
    select coalesce(jsonb_agg(jsonb_build_object('day', g.day, 'sec', coalesce(s.sec, 0)) order by g.day), '[]'::jsonb) as j
    from (select generate_series((select today from me) - 6, (select today from me), interval '1 day')::date as day) g
    left join (select day, sum(time_taken_sec)::int as sec from done group by day) s on s.day = g.day
  ),
  levels as (
    select coalesce(jsonb_agg(jsonb_build_object('level', x.difficulty, 'answered', x.n, 'correct', x.c) order by x.difficulty), '[]'::jsonb) as j
    from (
      select q.difficulty, count(*)::int as n, count(*) filter (where aa.is_correct)::int as c
      from attempt_answers aa
      join done d on d.id = aa.attempt_id
      join question_versions qv on qv.id = aa.question_version_id
      join questions q on q.id = qv.question_id, me
      where aa.user_id = me.uid and aa.selected_key is not null
      group by q.difficulty
    ) x
  ),
  speed as (
    select round(avg(aa.time_spent_ms) / 1000.0)::int as sec
    from attempt_answers aa join done d on d.id = aa.attempt_id, me
    where aa.user_id = me.uid and aa.selected_key is not null and aa.time_spent_ms > 0
  ),
  best as (
    select max(round(100 * d.score / nullif(d.max_score, 0)))::int as pct
    from done d where d.max_score >= 10
  ),
  open_attempt as (
    select jsonb_build_object(
             'id', a.id, 'mode', a.mode, 'title', coalesce(p.title, 'Custom test'), 'batch', a.batch,
             'total', (select count(*) from attempt_questions aq where aq.attempt_id = a.id),
             'answered', (select count(*) from attempt_answers aa where aa.attempt_id = a.id and aa.selected_key is not null)
           ) as j
    from attempts a left join papers p on p.id = a.paper_id, me
    where a.user_id = me.uid and a.status = 'in_progress'
      and (a.mode = 'practice' or a.deadline is null or a.deadline > now())
    order by a.started_at desc limit 1
  ),
  weak_topic as (
    select s.topic_id from topic_stats s, me
    where s.user_id = me.uid and s.attempted >= 10 and s.correct::numeric / s.attempted < 0.6
    order by s.correct::numeric / s.attempted limit 1
  ),
  next_paper as (
    select jsonb_build_object('id', p.id, 'title', p.title, 'reason', r.reason) as j
    from (
      select p.id, 1 as rank, 'Your weakest topic' as reason from papers p where p.status = 'published' and p.topic_id = (select topic_id from weak_topic)
      union all
      select p.id, 2, 'Not tried yet' from papers p, me
      where p.status = 'published' and not exists (select 1 from attempts a where a.user_id = me.uid and a.paper_id = p.id and a.status = 'submitted')
    ) r join papers p on p.id = r.id
    order by r.rank, p.title limit 1
  )
  select jsonb_build_object(
    'today_answered', (select n from today_q),
    'practice_days', (select j from days),
    'week', (select j from week),
    'levels', (select j from levels),
    'avg_sec', (select sec from speed),
    'best_pct', (select pct from best),
    'open_attempt', (select j from open_attempt),
    'next_paper', (select j from next_paper),
    'mistakes', (select count(*)::int from mistake_questions()),
    'daily_goal', (select daily_goal from profiles where id = (select uid from me)),
    'target_date', (select target_date from profiles where id = (select uid from me)),
    'streak', (select jsonb_build_object('current', current_streak, 'best', best_streak) from user_streaks where user_id = (select uid from me))
  );
$$;

-- Community accuracy per subject, shown only once enough answers back it.
create or replace function public.subject_community()
returns table (subject_id uuid, accuracy int)
language sql
stable
security definer
set search_path = public
as $$
  select t.subject_id, round(100.0 * sum(s.correct) / sum(s.attempted))::int
  from topic_stats s join topics t on t.id = s.topic_id
  group by t.subject_id
  having sum(s.attempted) >= 50;
$$;

create or replace function public.set_daily_goal(p_goal int)
returns void
language sql
security invoker
set search_path = public
as $$
  update profiles set daily_goal = least(greatest(p_goal, 5), 200) where id = auth.uid();
$$;

revoke execute on function public.mistake_questions() from public, anon;
revoke execute on function public.start_mistakes_attempt(int) from public, anon;
revoke execute on function public.my_dashboard_more() from public, anon;
revoke execute on function public.subject_community() from public, anon;
revoke execute on function public.set_daily_goal(int) from public, anon;
grant execute on function public.mistake_questions() to authenticated;
grant execute on function public.start_mistakes_attempt(int) to authenticated;
grant execute on function public.my_dashboard_more() to authenticated;
grant execute on function public.subject_community() to authenticated;
grant execute on function public.set_daily_goal(int) to authenticated;
