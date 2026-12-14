-- What the student is studying: shown first on Practice, Dashboard and the daily challenge.
alter table public.profiles add column if not exists focus_subjects uuid[] not null default '{}';
alter table public.profiles add column if not exists focus_mode text not null default 'ask';
alter table public.profiles add column if not exists focus_asked_on date;
alter table public.profiles drop constraint if exists profiles_focus_max3;
alter table public.profiles add constraint profiles_focus_max3 check (cardinality(focus_subjects) <= 3);
alter table public.profiles drop constraint if exists profiles_focus_mode_chk;
alter table public.profiles add constraint profiles_focus_mode_chk check (focus_mode in ('ask', 'keep'));
grant update (focus_subjects, focus_mode, focus_asked_on) on public.profiles to authenticated;

-- Daily challenge: about half the questions come from the student's focus subjects.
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
  v_focus uuid[];
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  select id into v_attempt from attempts where user_id = v_uid and daily_day = v_day;
  if v_attempt is not null then return v_attempt; end if;

  select coalesce(focus_subjects, '{}') into v_focus from profiles where id = v_uid;

  insert into attempts (user_id, mode, track, negative_marks, daily_day)
  values (v_uid, 'practice', 'trade', false, v_day)
  returning id into v_attempt;

  with pool as (
    select q.id, q.current_version_id as vid, q.topic_id, q.subject_id, q.track,
           (q.subject_id = any (v_focus)) as is_focus
    from questions q
    where q.status = 'published' and q.current_version_id is not null
  ), focus as (
    select * from pool where is_focus order by md5(v_day::text || id::text) limit 5
  ), trade as (
    select * from pool where track = 'trade' and id not in (select id from focus)
    order by md5(v_day::text || id::text)
    limit greatest(7 - (select count(*) from focus where track = 'trade'), 0)
  ), non as (
    select * from pool where track = 'non_trade' and id not in (select id from focus)
    order by md5(v_day::text || id::text)
    limit greatest(3 - (select count(*) from focus where track = 'non_trade'), 0)
  ), picked as (
    select vid, topic_id, subject_id from focus
    union all select vid, topic_id, subject_id from trade
    union all select vid, topic_id, subject_id from non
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
