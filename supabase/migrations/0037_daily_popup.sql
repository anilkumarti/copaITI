-- Daily popup: one question each time the app is opened. First today's daily challenge, then bonus questions.
-- Nothing is saved until the student answers, so closing the popup leaves no unfinished test behind. Safe to run again.

alter table public.attempts drop constraint if exists attempts_purpose_chk;
alter table public.attempts add constraint attempts_purpose_chk check (purpose in ('review', 'mistakes', 'saved', 'quiz', 'past', 'official', 'bonus'));

-- ---- 1. The day's ten questions, in order. Shared by the popup and the full daily challenge, so both always agree.
create or replace function public.daily_questions(p_day date, p_focus uuid[])
returns table (pos int, vid uuid, topic_id uuid, subject_id uuid)
language sql
stable
security definer
set search_path = public
as $$
  with pool as (
    select q.id, q.current_version_id as vid, q.topic_id, q.subject_id, q.track,
           (q.subject_id = any (p_focus)) as is_focus
    from questions q join subjects s on s.id = q.subject_id
    where q.status = 'published' and q.current_version_id is not null and (s.slug <> 'ai-tools' or q.subject_id = any (p_focus))
  ), focus as (
    select * from pool where is_focus order by md5(p_day::text || id::text) limit 5
  ), trade as (
    select * from pool where track = 'trade' and id not in (select id from focus)
    order by md5(p_day::text || id::text)
    limit greatest(7 - (select count(*) from focus where track = 'trade'), 0)
  ), non as (
    select * from pool where track = 'non_trade' and id not in (select id from focus)
    order by md5(p_day::text || id::text)
    limit greatest(3 - (select count(*) from focus where track = 'non_trade'), 0)
  ), picked as (
    select vid, topic_id, subject_id from focus
    union all select vid, topic_id, subject_id from trade
    union all select vid, topic_id, subject_id from non
  )
  select (row_number() over (order by md5(p_day::text || p.vid::text)))::int, p.vid, p.topic_id, p.subject_id from picked p;
$$;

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
  insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
  select v_attempt, d.pos, d.vid, d.topic_id, d.subject_id from daily_questions(v_day, coalesce(v_focus, '{}')) d;
  get diagnostics v_found = row_count;
  if v_found < 5 then raise exception 'not enough questions for a daily challenge yet'; end if;
  return v_attempt;
end;
$$;

-- ---- 2. The question to show now, without its answer. Null when there is nothing to show.
create or replace function public.popup_question()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_day date := (now() at time zone 'Asia/Kolkata')::date;
  v_focus uuid[];
  v_kind text := 'daily';
  v_vid uuid;
  v_pos int;
  v_total int;
  a attempts%rowtype;
  r record;
begin
  if v_uid is null then return null; end if;
  select coalesce(focus_subjects, '{}') into v_focus from profiles where id = v_uid;
  v_focus := coalesce(v_focus, '{}');

  -- An earlier day's challenge that was started but not finished is closed on the day it was answered, so those answers count.
  for r in
    select old.id, max(aa.updated_at) as last_at
    from attempts old join attempt_answers aa on aa.attempt_id = old.id and aa.selected_key is not null
    where old.user_id = v_uid and old.status = 'in_progress' and old.daily_day < v_day
    group by old.id
  loop
    perform submit_attempt(r.id);
    update attempts set submitted_at = r.last_at, time_taken_sec = extract(epoch from (r.last_at - started_at))::int where id = r.id;
  end loop;

  select * into a from attempts where user_id = v_uid and daily_day = v_day;
  if a.id is null then
    select count(*)::int, (array_agg(d.vid order by d.pos))[1] into v_total, v_vid from daily_questions(v_day, v_focus) d;
    v_pos := 1;
    if v_total < 5 then v_vid := null; end if;
  elsif a.status = 'in_progress' then
    select count(*)::int into v_total from attempt_questions where attempt_id = a.id;
    select aq.question_version_id, aq.position into v_vid, v_pos
    from attempt_questions aq
    left join attempt_answers aa on aa.attempt_id = aq.attempt_id and aa.question_version_id = aq.question_version_id
    where aq.attempt_id = a.id and aq.revealed_at is null and aa.selected_key is null
    order by aq.position limit 1;
  end if;

  -- Today's challenge is done: a random question, new ones first, from weak topics, then focus subjects, then the rest.
  if v_vid is null then
    v_kind := 'bonus'; v_pos := null; v_total := null;
    with seen as (
      select qv.question_id, max(aa.updated_at) as at
      from attempt_answers aa join question_versions qv on qv.id = aa.question_version_id
      where aa.user_id = v_uid and aa.selected_key is not null
      group by qv.question_id
    ), weak as (
      select ts.topic_id from topic_stats ts where ts.user_id = v_uid and ts.attempted >= 10 and ts.correct * 100 < 80 * ts.attempted
      union
      select ri.topic_id from review_items ri where ri.user_id = v_uid and ri.reason = 'wrong' and ri.due_on is not null
    )
    select q.current_version_id into v_vid
    from questions q
    join subjects s on s.id = q.subject_id
    left join seen on seen.question_id = q.id
    where q.status = 'published' and q.current_version_id is not null
      and (s.slug <> 'ai-tools' or q.subject_id = any (v_focus))
      and not in_open_exam(v_uid, q.current_version_id)
    order by (seen.question_id is not null),
             case when q.topic_id in (select topic_id from weak) then 1 when q.subject_id = any (v_focus) then 2 else 3 end,
             seen.at nulls first, random()
    limit 1;
  end if;
  if v_vid is null then return null; end if;

  return (
    select jsonb_build_object('kind', v_kind, 'vid', qv.id, 'position', v_pos, 'total', v_total,
      'stem_en', qv.stem_en, 'stem_hi', qv.stem_hi, 'hi_status', qv.hi_status, 'options', qv.options,
      'topic_en', t.name_en, 'topic_hi', t.name_hi)
    from question_versions qv join questions q on q.id = qv.question_id join topics t on t.id = q.topic_id
    where qv.id = v_vid);
end;
$$;

-- True while the question is part of a timed test the student still has open: its answer must stay hidden.
create or replace function public.in_open_exam(p_uid uuid, p_vid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from attempts a join attempt_questions aq on aq.attempt_id = a.id
    where a.user_id = p_uid and a.mode = 'exam' and a.status = 'in_progress' and (a.deadline is null or a.deadline > now())
      and aq.question_version_id = p_vid);
$$;

-- ---- 3. Saves the answer, then shows the right one. A bonus question is a finished one-question test of its own.
create or replace function public.popup_answer(p_kind text, p_vid uuid, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_attempt uuid;
  v_status text;
  v_left int := 0;
  q record;
  k record;
  v_result jsonb;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if coalesce(p_key, '') = '' then raise exception 'pick an option'; end if;
  if in_open_exam(v_uid, p_vid) then raise exception 'This question is in a timed test you have open'; end if;

  if p_kind = 'daily' then
    v_attempt := start_daily_attempt();
    if not exists (select 1 from attempt_questions where attempt_id = v_attempt and question_version_id = p_vid) then
      raise exception 'A new daily challenge is ready';
    end if;
  elsif p_kind = 'bonus' then
    select qs.topic_id, qs.subject_id, qs.track into q from questions qs where qs.current_version_id = p_vid and qs.status = 'published';
    if not found then raise exception 'This question is no longer available'; end if;
    insert into attempts (user_id, mode, track, subject_id, topic_id, negative_marks, purpose)
    values (v_uid, 'practice', q.track, q.subject_id, q.topic_id, false, 'bonus') returning id into v_attempt;
    insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
    values (v_attempt, 1, p_vid, q.topic_id, q.subject_id);
  else
    raise exception 'unknown question';
  end if;

  select * into k from reveal_answer(v_attempt, p_vid, p_key);
  select count(*)::int into v_left
  from attempt_questions aq
  left join attempt_answers aa on aa.attempt_id = aq.attempt_id and aa.question_version_id = aq.question_version_id
  where aq.attempt_id = v_attempt and aq.revealed_at is null and aa.selected_key is null;
  if v_left = 0 then v_result := submit_attempt(v_attempt); end if;

  return jsonb_build_object('attempt', v_attempt, 'picked', k.locked_key, 'correct_key', k.correct_key,
    'explanation_en', k.explanation_en, 'explanation_hi', k.explanation_hi, 'left', v_left, 'result', v_result);
end;
$$;

revoke all on function public.daily_questions(date, uuid[]), public.in_open_exam(uuid, uuid) from public, anon, authenticated;
revoke all on function public.start_daily_attempt(), public.popup_question(), public.popup_answer(text, uuid, text) from public, anon;
grant execute on function public.start_daily_attempt(), public.popup_question(), public.popup_answer(text, uuid, text) to authenticated;

insert into public.schema_updates (name, ran_at) values ('0037_daily_popup', now()) on conflict (name) do nothing;
