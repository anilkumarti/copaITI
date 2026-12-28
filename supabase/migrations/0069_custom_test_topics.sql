-- Custom tests on several topics at once: "Your test" on Practice lets the student tick more than one topic.
-- p_topic_ids is optional, so every existing caller starts the same test as before. A test on several topics
-- keeps attempts.topic_id empty, like a whole-subject test; its questions still carry their own topics.
drop function if exists public.start_attempt(text, uuid, uuid, text, int, boolean, boolean);

create or replace function public.start_attempt(
  p_track text,
  p_subject_id uuid,
  p_topic_id uuid,
  p_mode text,
  p_count int,
  p_negative boolean default false,
  p_unattempted boolean default false,
  p_topic_ids uuid[] default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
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

  select count(*) into v_open from attempts where user_id = v_uid and status = 'in_progress';
  if v_open >= 30 then
    raise exception 'You have too many unfinished tests. Open the archive and submit some first.';
  end if;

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
$$;

revoke execute on function public.start_attempt(text, uuid, uuid, text, int, boolean, boolean, uuid[]) from public, anon;
grant execute on function public.start_attempt(text, uuid, uuid, text, int, boolean, boolean, uuid[]) to authenticated;
