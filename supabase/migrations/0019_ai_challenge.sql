-- AI Challenge tests: tougher exam-style questions written by AI on request.
-- They have their own status ('ai'), are private to the student who asked for them, never enter
-- official papers or the shared question pools, and can be reported (which retires them).

alter table public.questions add column if not exists owner_id uuid references auth.users(id) on delete cascade;
create index if not exists questions_owner_idx on public.questions (owner_id) where owner_id is not null;
alter table public.questions drop constraint if exists questions_status_check;
alter table public.questions add constraint questions_status_check check (status in ('draft', 'published', 'retired', 'ai'));

-- A student may read their own AI questions once they are in one of their attempts.
drop policy if exists questions_read on public.questions;
create policy questions_read on public.questions for select to authenticated using (
  status = 'published'
  or (status = 'ai' and owner_id = auth.uid())
);
drop policy if exists question_versions_read on public.question_versions;
create policy question_versions_read on public.question_versions for select to authenticated using (
  exists (
    select 1 from public.questions q
    where q.id = question_versions.question_id
      and (q.status = 'published' or (q.owner_id = auth.uid() and q.source = 'ai'))
  )
);

-- Unused AI questions this student already has for a topic.
create or replace function public.ai_pool_count(p_topic uuid)
returns int
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::int
  from questions q
  where q.owner_id = auth.uid() and q.source = 'ai' and q.status = 'ai' and q.topic_id = p_topic
    and not exists (
      select 1 from attempt_questions aq join attempts a on a.id = aq.attempt_id
      where a.user_id = auth.uid() and aq.question_version_id = q.current_version_id
    );
$$;

-- Saves checked AI questions for the calling student. Items: [{stem_en, options:[{key,en}], correct, explanation_en}].
create or replace function public.ai_add_questions(p_topic uuid, p_difficulty int, p_items jsonb)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_exam uuid; v_track text; v_subject uuid;
  v_item jsonb; v_opt jsonb; v_keys text[]; v_key text;
  v_q uuid; v_v uuid; v_n int := 0; v_today int;
begin
  if v_uid is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then raise exception 'Sign up for a free account to use AI tests'; end if;
  if p_difficulty not in (3, 4) then raise exception 'difficulty must be 3 or 4'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 15 then raise exception 'items must be 1 to 15 questions'; end if;

  select count(*) into v_today from questions
   where owner_id = v_uid and source = 'ai' and created_at >= (now() at time zone 'Asia/Kolkata')::date::timestamp at time zone 'Asia/Kolkata';
  if v_today + jsonb_array_length(p_items) > 60 then raise exception 'Daily AI question limit reached'; end if;

  select s.exam_id, s.track, s.id into v_exam, v_track, v_subject
    from topics t join subjects s on s.id = t.subject_id where t.id = p_topic;
  if v_exam is null then raise exception 'unknown topic'; end if;

  for v_item in select value from jsonb_array_elements(p_items) loop
    if length(btrim(coalesce(v_item->>'stem_en', ''))) not between 10 and 700 then continue; end if;
    if jsonb_typeof(v_item->'options') <> 'array' or jsonb_array_length(v_item->'options') <> 4 then continue; end if;
    v_keys := array[]::text[];
    for v_opt in select value from jsonb_array_elements(v_item->'options') loop
      v_key := v_opt->>'key';
      if v_key is null or v_key !~ '^[A-D]$' or v_key = any (v_keys) or length(btrim(coalesce(v_opt->>'en', ''))) not between 1 and 300 then v_keys := null; exit; end if;
      v_keys := v_keys || v_key;
    end loop;
    if v_keys is null or not ((v_item->>'correct') = any (v_keys)) then continue; end if;

    insert into questions (exam_id, track, subject_id, topic_id, status, source, difficulty, owner_id)
    values (v_exam, v_track, v_subject, p_topic, 'ai', 'ai', p_difficulty, v_uid) returning id into v_q;
    insert into question_versions (question_id, version, stem_en, options, marks, negative_marks)
    values (v_q, 1, btrim(v_item->>'stem_en'), v_item->'options', 1, 0.25) returning id into v_v;
    insert into question_keys (question_version_id, correct_key, explanation_en)
    values (v_v, v_item->>'correct', left(nullif(btrim(coalesce(v_item->>'explanation_en', '')), ''), 500));
    update questions set current_version_id = v_v where id = v_q;
    v_n := v_n + 1;
  end loop;
  return v_n;
end;
$$;

-- Starts a test from the student's unused AI questions for a topic.
create or replace function public.start_ai_attempt(p_topic uuid, p_count int, p_mode text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_track text; v_subject uuid; v_attempt uuid; v_duration int; v_found int;
begin
  if v_uid is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then raise exception 'Sign up for a free account to use AI tests'; end if;
  if p_mode not in ('exam', 'practice') then raise exception 'bad mode'; end if;
  if p_count is null or p_count < 5 or p_count > 20 then raise exception 'count must be 5-20'; end if;
  select s.track, s.id into v_track, v_subject from topics t join subjects s on s.id = t.subject_id where t.id = p_topic;
  if v_track is null then raise exception 'unknown topic'; end if;

  v_duration := case when p_mode = 'exam' then p_count * 72 else null end;
  insert into attempts (user_id, mode, track, subject_id, topic_id, negative_marks, duration_sec, deadline)
  values (v_uid, p_mode, v_track, v_subject, p_topic, false, v_duration,
          case when v_duration is null then null else now() + make_interval(secs => v_duration) end)
  returning id into v_attempt;

  with picked as (
    select q.current_version_id as vid
    from questions q
    where q.owner_id = v_uid and q.source = 'ai' and q.status = 'ai' and q.topic_id = p_topic and q.current_version_id is not null
      and not exists (
        select 1 from attempt_questions aq join attempts a on a.id = aq.attempt_id
        where a.user_id = v_uid and aq.question_version_id = q.current_version_id and a.id <> v_attempt
      )
    order by random() limit p_count
  ), ins as (
    insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
    select v_attempt, row_number() over (order by random()), vid, p_topic, v_subject from picked
    returning 1
  )
  select count(*) into v_found from ins;
  if v_found < 5 then raise exception 'not enough AI questions yet'; end if;
  return v_attempt;
end;
$$;

-- Which question numbers in a finished attempt are AI-written.
create or replace function public.ai_attempt_positions(p_attempt uuid)
returns int[]
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(array_agg(aq.position order by aq.position), array[]::int[])
  from attempts a
  join attempt_questions aq on aq.attempt_id = a.id
  join question_versions qv on qv.id = aq.question_version_id
  join questions q on q.id = qv.question_id
  where a.id = p_attempt and a.user_id = auth.uid() and q.source = 'ai';
$$;

-- Reporting an AI question as wrong retires it so it is never served again.
create or replace function public.ai_report_question(p_attempt uuid, p_position int, p_reason text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v_q uuid;
begin
  select q.id into v_q
  from attempts a
  join attempt_questions aq on aq.attempt_id = a.id and aq.position = p_position
  join question_versions qv on qv.id = aq.question_version_id
  join questions q on q.id = qv.question_id
  where a.id = p_attempt and a.user_id = auth.uid() and q.source = 'ai' and q.owner_id = auth.uid();
  if v_q is null then raise exception 'question not found'; end if;
  insert into question_reports (question_id, user_id, reason) values (v_q, auth.uid(), left(coalesce(nullif(btrim(p_reason), ''), 'Wrong or unclear'), 300));
  update questions set status = 'retired' where id = v_q;
end;
$$;

revoke execute on function public.ai_pool_count(uuid) from public, anon;
revoke execute on function public.ai_add_questions(uuid, int, jsonb) from public, anon;
revoke execute on function public.start_ai_attempt(uuid, int, text) from public, anon;
revoke execute on function public.ai_attempt_positions(uuid) from public, anon;
revoke execute on function public.ai_report_question(uuid, int, text) from public, anon;
grant execute on function public.ai_pool_count(uuid) to authenticated;
grant execute on function public.ai_add_questions(uuid, int, jsonb) to authenticated;
grant execute on function public.start_ai_attempt(uuid, int, text) to authenticated;
grant execute on function public.ai_attempt_positions(uuid) to authenticated;
grant execute on function public.ai_report_question(uuid, int, text) to authenticated;
