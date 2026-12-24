-- Weekly exam-day rehearsal: one full mock at a fixed time, Sunday 10:00 AM India time, like the real exam day.
-- Starts are allowed from 10:00 to 10:30. It is an ordinary full mock (75 trade + 25 general, 2 hours, server-clock timer
-- that cannot be paused), marked purpose = 'rehearsal' so each week can be compared with the week before.
-- It also counts as a full mock everywhere else (Progress, Score forecast).

alter table public.attempts drop constraint if exists attempts_purpose_chk;
alter table public.attempts add constraint attempts_purpose_chk
  check (purpose in ('review', 'mistakes', 'saved', 'quiz', 'past', 'official', 'bonus', 'scenario', 'challenge', 'rehearsal'));

-- The rehearsal week a moment belongs to (its Sunday, India time) and whether starts are open at that moment.
create or replace function public.rehearsal_window(p_at timestamptz)
returns table (week date, is_open boolean)
language sql
stable
set search_path = public
as $$
  with l as (select (p_at at time zone 'Asia/Kolkata') as t)
  select (l.t::date - extract(dow from l.t)::int) as week,
         (extract(dow from l.t) = 0 and l.t::time >= time '10:00' and l.t::time < time '10:30') as is_open
  from l;
$$;
grant execute on function public.rehearsal_window(timestamptz) to authenticated;

create or replace function public.start_rehearsal()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_attempt uuid;
  w record;
begin
  if v_uid is null then raise exception 'Sign in to take the weekly rehearsal'; end if;
  perform pg_advisory_xact_lock(hashtext('rehearsal:' || v_uid::text));

  -- An unfinished rehearsal with time left is continued.
  select id into v_attempt from attempts
    where user_id = v_uid and purpose = 'rehearsal' and status = 'in_progress' and (deadline is null or deadline > now())
    order by started_at desc limit 1;
  if v_attempt is not null then return v_attempt; end if;

  select * into w from rehearsal_window(now());
  if not w.is_open then
    raise exception 'The weekly rehearsal opens on Sunday at 10:00 AM (India time). You can start it until 10:30.';
  end if;
  if exists (select 1 from attempts where user_id = v_uid and purpose = 'rehearsal'
             and (select r.week from rehearsal_window(started_at) r) = w.week) then
    raise exception 'You have already taken this week''s rehearsal. The next one is next Sunday at 10:00 AM.';
  end if;
  if exists (select 1 from attempts where user_id = v_uid and track = 'full' and status = 'in_progress'
             and (deadline is null or deadline > now())) then
    raise exception 'Submit your open full mock first, then start the rehearsal.';
  end if;

  v_attempt := start_full_mock();
  update attempts set purpose = 'rehearsal' where id = v_attempt;
  return v_attempt;
end;
$$;
revoke all on function public.start_rehearsal() from public, anon;
grant execute on function public.start_rehearsal() to authenticated;

-- The student's rehearsals, newest first, with marks and time by section and marks by subject.
create or replace function public.my_rehearsals(p_limit int default 8)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with r as (
    select a.id, a.status, a.started_at, a.submitted_at, a.deadline, a.score, a.max_score, a.time_taken_sec, a.unattempted,
           (select x.week from rehearsal_window(a.started_at) x) as week
    from attempts a where a.user_id = auth.uid() and a.purpose = 'rehearsal'
    order by a.started_at desc limit least(greatest(coalesce(p_limit, 8), 1), 52)
  ), q as (
    select r.id, s.slug, s.name_en, s.track, aa.selected_key is not null as answered, coalesce(aa.is_correct, false) as ok,
           coalesce(aa.time_spent_ms, 0) as ms
    from r
    join attempt_questions aq on aq.attempt_id = r.id
    join subjects s on s.id = aq.subject_id
    left join attempt_answers aa on aa.attempt_id = r.id and aa.question_version_id = aq.question_version_id
  ), subj as (
    select id, slug, name_en, track, count(*)::int as total, count(*) filter (where ok)::int as correct
    from q group by id, slug, name_en, track
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', r.id, 'status', r.status, 'week', r.week, 'started', r.started_at, 'at', r.submitted_at, 'deadline', r.deadline,
    'score', r.score, 'max', r.max_score, 'sec', r.time_taken_sec, 'blank', r.unattempted,
    'answered', (select count(*) filter (where q.answered)::int from q where q.id = r.id),
    'trade', (select count(*) filter (where q.ok)::int from q where q.id = r.id and q.track = 'trade'),
    'trade_total', (select count(*)::int from q where q.id = r.id and q.track = 'trade'),
    'general', (select count(*) filter (where q.ok)::int from q where q.id = r.id and q.track = 'non_trade'),
    'general_total', (select count(*)::int from q where q.id = r.id and q.track = 'non_trade'),
    'trade_ms', (select coalesce(sum(q.ms), 0)::bigint from q where q.id = r.id and q.track = 'trade'),
    'general_ms', (select coalesce(sum(q.ms), 0)::bigint from q where q.id = r.id and q.track = 'non_trade'),
    'subjects', (select coalesce(jsonb_agg(jsonb_build_object('slug', s.slug, 'name', s.name_en, 'track', s.track, 'correct', s.correct, 'total', s.total)), '[]'::jsonb)
                 from subj s where s.id = r.id)
  ) order by r.started_at desc), '[]'::jsonb)
  from r;
$$;
revoke all on function public.my_rehearsals(int) from public, anon;
grant execute on function public.my_rehearsals(int) to authenticated;

insert into public.schema_updates (name, ran_at) values ('0062_weekly_rehearsal', now()) on conflict (name) do nothing;
