-- Fixes from the code review.
--  1. Students keep read access to the questions in their own attempts, even after a paper is unpublished.
--  2. Exam duration comes from the questions actually picked, and the clock starts when the student
--     presses "I am ready" (begin_exam), not when the attempt row is created.
--  3. Answers for an exam can only be written once it has begun and before its deadline.
--  4. Attempts and profiles can no longer be inserted directly by users; start_attempt does it.
--  5. A student can have at most 30 unfinished attempts.
--  6. Admin helpers: find duplicate questions before import, delete an unattempted paper.
--  7. The three [DEV SAMPLE] questions are retired.

-- 1 ---------------------------------------------------------------------------------------------
drop policy if exists question_versions_read on question_versions;
create policy question_versions_read on question_versions for select to authenticated using (
  exists (select 1 from questions q where q.id = question_versions.question_id and q.status = 'published')
  or exists (
    select 1 from attempt_questions aq
    join attempts a on a.id = aq.attempt_id
    where aq.question_version_id = question_versions.id and a.user_id = auth.uid()
  )
);

-- 4 ---------------------------------------------------------------------------------------------
drop policy if exists attempts_own_insert on attempts;
revoke insert on attempts from authenticated;
drop policy if exists profiles_own_insert on profiles;
revoke insert on profiles from authenticated;

-- 3 ---------------------------------------------------------------------------------------------
drop policy if exists attempt_answers_own_write on attempt_answers;
create policy attempt_answers_own_write on attempt_answers for all to authenticated
  using (
    user_id = auth.uid() and exists (
      select 1 from attempts a
      where a.id = attempt_answers.attempt_id and a.user_id = auth.uid() and a.status = 'in_progress'
        and ((a.deadline is null and a.mode = 'practice') or (a.deadline is not null and now() <= a.deadline + interval '5 seconds'))
    )
  )
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from attempts a
      where a.id = attempt_answers.attempt_id and a.user_id = auth.uid() and a.status = 'in_progress'
        and ((a.deadline is null and a.mode = 'practice') or (a.deadline is not null and now() <= a.deadline + interval '5 seconds'))
    )
    and exists (
      select 1 from attempt_questions aq
      where aq.attempt_id = attempt_answers.attempt_id and aq.question_version_id = attempt_answers.question_version_id
    )
  );

-- 2 and 5 ---------------------------------------------------------------------------------------
create or replace function public.start_attempt(
  p_track text,
  p_subject_id uuid,
  p_topic_id uuid,
  p_mode text,
  p_count int,
  p_negative boolean default false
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
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if p_mode not in ('exam', 'practice') then raise exception 'bad mode'; end if;
  if p_track not in ('trade', 'non_trade') then raise exception 'bad track'; end if;
  if p_count is null or p_count < 1 or p_count > 100 then raise exception 'count must be 1-100'; end if;

  select count(*) into v_open from attempts where user_id = v_uid and status = 'in_progress';
  if v_open >= 30 then
    raise exception 'You have too many unfinished tests. Open the archive and submit some first.';
  end if;

  -- The exam clock is set later by begin_exam, from the number of questions actually picked.
  insert into attempts (user_id, mode, track, subject_id, topic_id, negative_marks)
  values (v_uid, p_mode, p_track, p_subject_id, p_topic_id, p_negative)
  returning id into v_attempt;

  with picked as (
    select q.id as question_id, q.current_version_id as vid, q.topic_id, q.subject_id
    from questions q
    where q.status = 'published'
      and q.current_version_id is not null
      and q.track = p_track
      and (p_subject_id is null or q.subject_id = p_subject_id)
      and (p_topic_id is null or q.topic_id = p_topic_id)
    order by random()
    limit p_count
  ), ins as (
    insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
    select v_attempt, row_number() over (order by random()), vid, topic_id, subject_id from picked
    returning 1
  )
  select count(*) into v_found from ins;

  if v_found = 0 then
    raise exception 'no published questions match this selection';
  end if;

  if p_mode = 'exam' then
    update attempts set duration_sec = v_found * 72 where id = v_attempt;   -- 72 s per question
  end if;

  return v_attempt;
end;
$$;

-- Starts the exam clock. Safe to call again: a begun exam keeps its original deadline.
create or replace function public.begin_exam(p_attempt uuid)
returns table (out_deadline timestamptz, out_now timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  a attempts%rowtype;
begin
  select * into a from attempts where id = p_attempt and user_id = auth.uid() for update;
  if not found then raise exception 'attempt not found'; end if;
  if a.mode <> 'exam' or a.status <> 'in_progress' then raise exception 'not an open exam'; end if;

  if a.deadline is null then
    update attempts
      set started_at = now(), deadline = now() + make_interval(secs => a.duration_sec)
      where id = p_attempt;
  end if;
  return query select t.deadline, now() from attempts t where t.id = p_attempt;
end;
$$;

revoke execute on function public.begin_exam(uuid) from public, anon;
grant execute on function public.begin_exam(uuid) to authenticated;

-- 6 ---------------------------------------------------------------------------------------------
-- Items are the import payload with a topic_id each. Returns the 1-based position of every item whose
-- question text already exists in the same topic (draft or published papers; unpublished ones are ignored).
create or replace function public.admin_find_duplicates(p_items jsonb)
returns table (item_no int, paper_title text)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  return query
    select (i.ord)::int, coalesce(p.title, q.source, 'an earlier paper')
    from jsonb_array_elements(p_items) with ordinality as i(item, ord)
    join questions q on q.topic_id = (i.item->>'topic_id')::uuid and q.status in ('draft', 'published')
    join question_versions qv on qv.id = q.current_version_id
    left join papers p on p.id = q.paper_id
    where lower(btrim(qv.stem_en)) = lower(btrim(i.item->>'stem_en'));
end;
$$;

-- Deletes a paper and its questions, only if no student has been given any of them.
create or replace function public.admin_delete_paper(p_paper uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  perform 1 from papers where id = p_paper;
  if not found then raise exception 'paper not found'; end if;
  if exists (
    select 1 from attempt_questions aq
    join question_versions qv on qv.id = aq.question_version_id
    join questions q on q.id = qv.question_id
    where q.paper_id = p_paper
  ) then
    raise exception 'students have already attempted this paper. Unpublish it instead of deleting.';
  end if;
  delete from questions where paper_id = p_paper;
  delete from papers where id = p_paper;
end;
$$;

revoke all on function public.admin_find_duplicates(jsonb) from public, anon;
revoke all on function public.admin_delete_paper(uuid) from public, anon;
grant execute on function public.admin_find_duplicates(jsonb) to authenticated;
grant execute on function public.admin_delete_paper(uuid) to authenticated;

-- 7 ---------------------------------------------------------------------------------------------
update questions set status = 'retired' where source = 'dev-sample';
