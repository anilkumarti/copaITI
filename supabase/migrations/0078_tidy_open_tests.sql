-- Empty tests that were left behind no longer block new ones.
-- Opening "Fix mistakes", a quiz or a quick set and leaving starts a new test each time; after a few
-- weeks a user reached the limit of 30 open tests with almost none of them touched. Before the limit
-- is checked, tidy_open_attempts now drops the user's tests that hold nothing (no answer saved, no key
-- shown, no challenge) once they are 30 minutes old, and submits timed tests whose time ran out.
-- Every way of starting a test now checks the limit through check_open_attempts.

create or replace function tidy_open_attempts(p_uid uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  if p_uid is null then return; end if;
  delete from attempts a
  where a.user_id = p_uid and a.status = 'in_progress'
    and a.started_at < now() - interval '30 minutes'
    and a.challenge_id is null
    and not exists (select 1 from attempt_answers x where x.attempt_id = a.id)
    and not exists (select 1 from attempt_questions q where q.attempt_id = a.id and q.revealed_key is not null)
    and not exists (select 1 from challenges c where c.source_attempt_id = a.id);
  -- submit_attempt works for the signed-in user only, so this runs when they start a new test.
  if p_uid is distinct from auth.uid() then return; end if;
  for r in
    select id from attempts
    where user_id = p_uid and status = 'in_progress' and deadline is not null and deadline < now() - interval '5 minutes'
  loop
    begin
      perform submit_attempt(r.id);
    exception when others then
      null; -- a test that cannot be graded stays open rather than blocking the new one
    end;
  end loop;
end;
$$;

revoke all on function tidy_open_attempts(uuid) from public, anon, authenticated;

create or replace function check_open_attempts(p_uid uuid)
returns void
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
  if p_uid is null then raise exception 'not signed in'; end if;
  perform tidy_open_attempts(p_uid);
  if (select count(*) from attempts where user_id = p_uid and status = 'in_progress') >= 30 then
    raise exception 'You have 30 unfinished tests. Open Progress, then Your tests, and finish or submit some first.';
  end if;
end;
$$;

CREATE OR REPLACE FUNCTION public.start_attempt(p_track text, p_subject_id uuid, p_topic_id uuid, p_mode text, p_count integer, p_negative boolean DEFAULT false, p_unattempted boolean DEFAULT false, p_topic_ids uuid[] DEFAULT NULL::uuid[])
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_attempt uuid;
  v_found int;
  v_open int;
  v_topics uuid[] := case when cardinality(p_topic_ids) > 0 then p_topic_ids end;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if p_mode not in ('exam', 'practice') then raise exception 'bad mode'; end if;
  if p_track not in ('trade', 'non_trade') then raise exception 'bad track'; end if;
  if p_count is null or p_count < 1 or p_count > 100 then raise exception 'count must be 1-100'; end if;
  if cardinality(v_topics) > 50 then raise exception 'too many topics'; end if;
  -- One topic in the list is the same test as that topic alone.
  if cardinality(v_topics) = 1 then p_topic_id := v_topics[1]; v_topics := null; end if;

  perform check_open_attempts(v_uid);

  -- The exam clock is set later by begin_exam, from the number of questions actually picked.
  insert into attempts (user_id, mode, track, subject_id, topic_id, negative_marks)
  values (v_uid, p_mode, p_track, p_subject_id, p_topic_id, p_negative)
  returning id into v_attempt;

  with done as (
    select distinct qv.question_id
    from attempt_answers aa
    join question_versions qv on qv.id = aa.question_version_id
    where p_unattempted and aa.user_id = v_uid and aa.selected_key is not null
  ), picked as (
    select q.id as question_id, q.current_version_id as vid, q.topic_id, q.subject_id
    from questions q
    where q.status = 'published'
      and q.current_version_id is not null
      and q.track = p_track
      and (p_subject_id is null or q.subject_id = p_subject_id)
      and (p_topic_id is null or q.topic_id = p_topic_id)
      and (v_topics is null or q.topic_id = any(v_topics))
      and not (p_unattempted and q.id in (select question_id from done))
    order by random()
    limit p_count
  ), ins as (
    insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
    select v_attempt, row_number() over (order by random()), vid, topic_id, subject_id from picked
    returning 1
  )
  select count(*) into v_found from ins;

  if v_found = 0 then
    if p_unattempted then
      raise exception 'You have already attempted every question here. Untick "Only questions I have not attempted" to practise them again.';
    end if;
    raise exception 'no published questions match this selection';
  end if;

  if p_mode = 'exam' then
    update attempts set duration_sec = v_found * 72 where id = v_attempt;   -- 72 s per question
  end if;

  return v_attempt;
end;
$function$;

CREATE OR REPLACE FUNCTION public.start_batch_attempt(p_paper uuid, p_batch integer, p_mode text, p_negative boolean DEFAULT false)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_paper papers%rowtype;
  v_track text;
  v_attempt uuid;
  v_found int;
  v_open int;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if p_mode not in ('exam', 'practice') then raise exception 'bad mode'; end if;
  if p_batch is null or p_batch not between 0 and 4 then raise exception 'bad batch'; end if;

  select * into v_paper from papers where id = p_paper and status = 'published';
  if not found then raise exception 'paper not found'; end if;

  perform check_open_attempts(v_uid);

  select q.track into v_track
  from questions q
  where q.paper_id = p_paper and q.status = 'published' and (p_batch = 0 or q.difficulty = p_batch)
  limit 1;
  if v_track is null then raise exception 'no published questions in this batch'; end if;

  insert into attempts (user_id, mode, track, subject_id, topic_id, negative_marks, paper_id, batch)
  values (v_uid, p_mode, v_track, v_paper.subject_id, v_paper.topic_id, p_negative, p_paper, p_batch)
  returning id into v_attempt;

  with picked as (
    select q.current_version_id as vid, q.topic_id, q.subject_id
    from questions q
    where q.paper_id = p_paper and q.status = 'published' and q.current_version_id is not null
      and (p_batch = 0 or q.difficulty = p_batch)
    order by random()
    limit 200
  ), ins as (
    insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
    select v_attempt, row_number() over (order by random()), vid, topic_id, subject_id from picked
    returning 1
  )
  select count(*) into v_found from ins;

  if p_mode = 'exam' then
    update attempts set duration_sec = v_found * 72 where id = v_attempt;
  end if;
  return v_attempt;
end;
$function$;

CREATE OR REPLACE FUNCTION public.start_full_mock()
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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

  perform check_open_attempts(v_uid);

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
$function$;

CREATE OR REPLACE FUNCTION public.start_scenario_attempt(p_subject uuid DEFAULT NULL::uuid, p_count integer DEFAULT 20)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_attempt uuid;
  v_open int;
  v_have int;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  p_count := least(greatest(coalesce(p_count, 20), 5), 50);

  perform check_open_attempts(v_uid);

  insert into attempts (user_id, mode, track, subject_id, negative_marks, purpose)
  values (v_uid, 'practice', 'trade', p_subject, false, 'scenario')
  returning id into v_attempt;

  insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
  select v_attempt, row_number() over (order by random()), p.vid, p.topic_id, p.subject_id
  from (
    select q.current_version_id as vid, q.topic_id, q.subject_id
    from questions q join question_versions qv on qv.id = q.current_version_id
    where q.status = 'published' and q.track = 'trade'
      and (p_subject is null or q.subject_id = p_subject)
      and (q.source like 'Scenario Practice%' or public.is_scenario(qv.stem_en))
    order by random() limit p_count
  ) p;
  get diagnostics v_have = row_count;
  -- Raising undoes the attempt inserted above.
  if v_have = 0 then raise exception 'No scenario questions in this subject yet. Try all subjects.'; end if;
  return v_attempt;
end;
$function$;
