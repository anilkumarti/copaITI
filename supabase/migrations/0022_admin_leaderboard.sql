-- Admin-only student performance: leaderboard and per-student detail.
-- Both functions check public.is_admin() themselves; students cannot call them successfully.

create or replace function public.admin_leaderboard(p_days int default null, p_track text default null, p_include_guests boolean default false)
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
  where coalesce(p.role, 'user') <> 'admin'
    and (p_include_guests or not coalesce(u.is_anonymous, false))
  order by coalesce(ans.answered, 0) desc;
end $$;

create or replace function public.admin_student_detail(p_user uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  select jsonb_build_object(
    'profile', (select jsonb_build_object('name', coalesce(p.display_name, split_part(u.email, '@', 1)), 'email', u.email,
                  'guest', coalesce(u.is_anonymous, false), 'joined', u.created_at, 'last_sign_in', u.last_sign_in_at,
                  'target_date', p.target_date, 'daily_goal', p.daily_goal)
                from auth.users u left join profiles p on p.id = u.id where u.id = p_user),
    'streak', (select jsonb_build_object('current', current_streak, 'best', best_streak) from user_streaks where user_id = p_user),
    'totals', (select jsonb_build_object(
                 'answered', coalesce(sum(attempted), 0), 'correct', coalesce(sum(correct), 0)) from topic_stats where user_id = p_user),
    'tests', (select count(*) from attempts where user_id = p_user and status = 'submitted'),
    'time_sec', (select coalesce(sum(time_taken_sec), 0) from attempts where user_id = p_user and status = 'submitted'),
    'topics', coalesce((
      select jsonb_agg(jsonb_build_object('subject', sj.name_en, 'track', sj.track, 'topic', t.name_en,
               'attempted', s.attempted, 'correct', s.correct,
               'seen', (select count(distinct aa.question_version_id) from attempt_answers aa
                          join attempt_questions aq on aq.attempt_id = aa.attempt_id and aq.question_version_id = aa.question_version_id
                          where aa.user_id = p_user and aa.selected_key is not null and aq.topic_id = t.id),
               'available', (select count(*) from questions q where q.topic_id = t.id and q.status = 'published'))
             order by sj.track, sj.sort_order, t.sort_order)
      from topic_stats s join topics t on t.id = s.topic_id join subjects sj on sj.id = t.subject_id
      where s.user_id = p_user and s.attempted > 0), '[]'::jsonb),
    'recent', coalesce((
      select jsonb_agg(x.j order by x.at desc) from (
        select a.submitted_at as at, jsonb_build_object('mode', a.mode, 'track', a.track, 'score', a.score, 'max', a.max_score,
               'accuracy', a.accuracy, 'at', a.submitted_at, 'title', coalesce(pp.title, 'Custom test'),
               'correct', a.correct, 'incorrect', a.incorrect, 'skipped', a.unattempted, 'secs', a.time_taken_sec) as j
        from attempts a left join papers pp on pp.id = a.paper_id
        where a.user_id = p_user and a.status = 'submitted' order by a.submitted_at desc limit 20) x), '[]'::jsonb),
    'days', coalesce((
      select jsonb_agg(d order by d) from (
        select distinct (a.submitted_at at time zone 'Asia/Kolkata')::date as d from attempts a
        where a.user_id = p_user and a.status = 'submitted' and a.submitted_at > now() - interval '60 days') z), '[]'::jsonb),
    'syllabus', jsonb_build_object(
      'done', (select count(*) from syllabus_progress where user_id = p_user and status = 'done'),
      'total', (select count(*) from syllabus_subtopics),
      'minutes', (select coalesce(sum(minutes_logged), 0) from syllabus_topic_state where user_id = p_user))
  ) into r;
  return r;
end $$;

revoke all on function public.admin_leaderboard(int, text, boolean), public.admin_student_detail(uuid) from public, anon;
grant execute on function public.admin_leaderboard(int, text, boolean), public.admin_student_detail(uuid) to authenticated;
