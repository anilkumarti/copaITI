-- Scenario practice: questions that describe a real situation ("A technician finds…, what first?"),
-- the style the 2026 COPA papers moved to. Picked from the published bank by their wording, plus the
-- "Scenario Practice" question set (supabase/question-banks/scenarios-1.sql).

alter table public.attempts drop constraint if exists attempts_purpose_chk;
alter table public.attempts add constraint attempts_purpose_chk
  check (purpose in ('review', 'mistakes', 'saved', 'quiz', 'past', 'official', 'bonus', 'scenario'));

-- True when a question's wording sets up a situation rather than asking for a definition.
create or replace function public.is_scenario(p_stem text)
returns boolean
language sql
immutable
set search_path = public
as $$
  select coalesce(p_stem, '') ~* '^(a|an|the|your|while|during|after|before|when|if)\s+(technician|user|student|trainee|teacher|instructor|clerk|company|developer|administrator|admin|office|bank|school|institute|organi[sz]ation|presenter|speaker|operator|principal|shop|website|network|customer|manager|lab|staff|computer|pc|laptop|desktop|system|program|script|printer|report|form|sheet|workbook|document|presentation|slide|table|list|page|formula|file|someone)\y'
      or coalesce(p_stem, '') ~* '\y(wants to|needs to|must be|reports that|notices that|finds that|is unable to|cannot|fails to|stops working|keeps|suddenly)\y';
$$;

-- A practice test of scenario questions, from one trade subject or from all of them.
create or replace function public.start_scenario_attempt(p_subject uuid default null, p_count int default 20)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_attempt uuid;
  v_open int;
  v_have int;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  p_count := least(greatest(coalesce(p_count, 20), 5), 50);

  select count(*) into v_open from attempts where user_id = v_uid and status = 'in_progress';
  if v_open >= 30 then
    raise exception 'You have too many unfinished tests. Open the archive and submit some first.';
  end if;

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
$$;
revoke execute on function public.start_scenario_attempt(uuid, int) from public, anon;
grant execute on function public.start_scenario_attempt(uuid, int) to authenticated;

-- How many scenario questions each trade subject has, for the practice page.
create or replace function public.scenario_counts()
returns table (subject_id uuid, n int)
language sql
stable
security definer
set search_path = public
as $$
  select q.subject_id, count(*)::int
  from questions q join question_versions qv on qv.id = q.current_version_id
  where q.status = 'published' and q.track = 'trade'
    and (q.source like 'Scenario Practice%' or public.is_scenario(qv.stem_en))
  group by q.subject_id;
$$;
revoke execute on function public.scenario_counts() from public, anon;
grant execute on function public.scenario_counts() to authenticated;

insert into public.schema_updates (name, ran_at) values ('0048_scenario_practice', now()) on conflict (name) do nothing;
