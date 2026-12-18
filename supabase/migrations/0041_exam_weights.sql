-- Full mock split from the weightage research (docs/weightage-research.md).
-- Official: 75 trade + 25 general. General follows the board's section labels in every 2024 COPA paper.
-- Trade follows the subject shares of the 9 official COPA papers of 2022 and 2024 (675 questions), scaled to 75.
-- Only the numbers in the plan change; the rest of start_full_mock is as in 0032.

create or replace function public.start_full_mock()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_attempt uuid;
  v_open int;
  v_trade int;
  v_general int;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  perform pg_advisory_xact_lock(hashtext('full_mock:' || v_uid::text));   -- a double tap opens one mock

  -- An unfinished mock with time left is continued, not replaced.
  select id into v_attempt from attempts
    where user_id = v_uid and track = 'full' and status = 'in_progress' and (deadline is null or deadline > now())
    order by started_at desc limit 1;
  if v_attempt is not null then return v_attempt; end if;

  select count(*) into v_open from attempts where user_id = v_uid and status = 'in_progress';
  if v_open >= 30 then
    raise exception 'You have too many unfinished tests. Open the archive and submit some first.';
  end if;

  insert into attempts (user_id, mode, track, negative_marks, duration_sec)
  values (v_uid, 'exam', 'full', false, 7200)
  returning id into v_attempt;

  with plan(ord, track, slug, topic, n) as (
    values
      (1,  'trade', 'os-hardware',       null, 9),  (2,  'trade', 'computer-hardware', null, 8),
      (3,  'trade', 'networking',        null, 13), (4,  'trade', 'word-ppt',          null, 13),
      (5,  'trade', 'spreadsheets',      null, 9),  (6,  'trade', 'cyber-security',    null, 7),
      (7,  'trade', 'html-css',          null, 3),  (8,  'trade', 'mysql',             null, 4),
      (9,  'trade', 'javascript',        null, 2),  (10, 'trade', 'python',            null, 2),
      (11, 'trade', 'java',              null, 2),  (12, 'trade', 'cloud-sdlc',        null, 2),
      (13, 'trade', 'ecommerce',         null, 1),
      (14, 'non_trade', 'general-knowledge', null, 6), (15, 'non_trade', 'basic-computer', null, 6),
      (16, 'non_trade', 'reasoning',         null, 6), (17, 'non_trade', 'maths-science', 'arithmetic', 4),
      (18, 'non_trade', 'maths-science', 'science', 3)
  ), seen as (
    select distinct qv.question_id
    from attempts a
    join attempt_questions aq on aq.attempt_id = a.id
    join question_versions qv on qv.id = aq.question_version_id
    where a.user_id = v_uid and a.track = 'full'
  ), pool as (   -- questions not met in an earlier mock come first
    select q.id, q.current_version_id as vid, q.topic_id, q.subject_id, q.track, s.slug, t.slug as topic,
           (seen.question_id is not null) as was_seen, random() as r
    from questions q
    join subjects s on s.id = q.subject_id
    join topics t on t.id = q.topic_id
    left join seen on seen.question_id = q.id
    where q.status = 'published' and q.current_version_id is not null and s.slug <> 'ai-tools'   -- not in the syllabus
  ), planned as (
    select x.* from (
      select p.*, pl.n, row_number() over (partition by pl.ord order by p.was_seen, p.r) as rn
      from plan pl join pool p on p.track = pl.track and p.slug = pl.slug and (pl.topic is null or p.topic = pl.topic)
    ) x where x.rn <= x.n
  ), spare as (  -- if a subject is short, fill from the rest of the same section
    select p.*, row_number() over (partition by p.track order by p.was_seen, p.r) as rn
    from pool p where p.id not in (select id from planned)
  ), picked as (
    select vid, topic_id, subject_id, track, r from planned
    union all
    select vid, topic_id, subject_id, track, r from spare
    where rn <= case track when 'trade' then 75 else 25 end - (select count(*) from planned pd where pd.track = spare.track)
  ), ins as (
    insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
    select v_attempt, row_number() over (order by (track = 'trade') desc, r), vid, topic_id, subject_id from picked
    returning question_version_id
  )
  select count(*) filter (where p.track = 'trade'), count(*) filter (where p.track = 'non_trade')
    into v_trade, v_general
  from ins join picked p on p.vid = ins.question_version_id;

  if v_trade <> 75 or v_general <> 25 then
    raise exception 'There are not enough published questions for a full mock yet';
  end if;
  return v_attempt;
end;
$$;
revoke execute on function public.start_full_mock() from public, anon;
grant execute on function public.start_full_mock() to authenticated;

insert into public.schema_updates (name, ran_at) values ('0041_exam_weights', now()) on conflict (name) do nothing;
