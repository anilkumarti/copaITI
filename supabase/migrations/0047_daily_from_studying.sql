-- Daily challenge from what the student is studying (owner's request, Dec 2026).
--   * With "Currently studying" subjects set: all 10 questions come from them, spread across their topics,
--     topped up from other subjects only when those subjects do not have 10 questions.
--   * With none set: the up-to-3 subjects the student practised most in the 7 days before today
--     (counted only up to yesterday, so the day's set never changes during the day).
--   * A brand-new student with no practice gets the usual mix: 7 trade and 3 general.
-- The popup and the full challenge both use daily_questions(), so they still agree.

create or replace function public.recent_subjects(p_uid uuid, p_day date)
returns uuid[]
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(array_agg(subject_id order by n desc, subject_id), '{}') from (
    select aq.subject_id, count(*) as n
    from attempt_answers aa
    join attempts a on a.id = aa.attempt_id
    join attempt_questions aq on aq.attempt_id = aa.attempt_id and aq.question_version_id = aa.question_version_id
    where aa.user_id = p_uid and a.daily_day is null and aa.selected_key is not null and aq.subject_id is not null
      and a.started_at >= (p_day - 7)::timestamp at time zone 'Asia/Kolkata'
      and a.started_at < p_day::timestamp at time zone 'Asia/Kolkata'
    group by aq.subject_id
    order by n desc, aq.subject_id
    limit 3) x;
$$;
revoke all on function public.recent_subjects(uuid, date) from public, anon, authenticated;

create or replace function public.daily_questions(p_day date, p_focus uuid[])
returns table (pos int, vid uuid, topic_id uuid, subject_id uuid)
language sql
stable
security definer
set search_path = public
as $$
  with f as (
    select case when cardinality(coalesce(p_focus, '{}')) > 0 then p_focus
                when auth.uid() is not null then public.recent_subjects(auth.uid(), p_day)
                else '{}'::uuid[] end as ids
  ), pool as (
    select q.id, q.current_version_id as vid, q.topic_id, q.subject_id, q.track,
           (q.subject_id = any (f.ids)) as is_focus
    from questions q join subjects s on s.id = q.subject_id cross join f
    where q.status = 'published' and q.current_version_id is not null
      and (s.slug <> 'ai-tools' or q.subject_id = any (f.ids))
  ), focus as (
    -- One question from each topic first, then a second round, and so on.
    select * from (
      select p.*, row_number() over (partition by p.topic_id order by md5(p_day::text || p.id::text)) as rk
      from pool p where p.is_focus) x
    order by rk, md5(p_day::text || id::text)
    limit 10
  ), n as (select count(*)::int as c from focus), trade as (
    select * from pool where not is_focus and track = 'trade'
    order by md5(p_day::text || id::text)
    limit (select case when c = 0 then 7 else 10 - c end from n)
  ), non as (
    select * from pool where not is_focus and track = 'non_trade'
    order by md5(p_day::text || id::text)
    limit (select case when c = 0 then 3 else 0 end from n)
  ), picked as (
    select vid, topic_id, subject_id from focus
    union all select vid, topic_id, subject_id from trade
    union all select vid, topic_id, subject_id from non
  )
  select (row_number() over (order by md5(p_day::text || p.vid::text)))::int, p.vid, p.topic_id, p.subject_id from picked p;
$$;
revoke all on function public.daily_questions(date, uuid[]) from public, anon, authenticated;

insert into public.schema_updates (name, ran_at) values ('0047_daily_from_studying', now()) on conflict (name) do nothing;
