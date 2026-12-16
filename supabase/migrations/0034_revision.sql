-- Revision: mistakes, lucky guesses and flashcards come back after 1, 3, 7, 16 and 35 days.
-- Shared flashcards (one checked set per topic), a guess check on answers, and topic quizzes that adapt to the student.

-- ---- 1. How sure the student was. Asked after answering, before the key is shown.
alter table public.attempt_answers add column if not exists confidence text;
alter table public.attempt_answers drop constraint if exists attempt_answers_confidence_chk;
alter table public.attempt_answers add constraint attempt_answers_confidence_chk check (confidence in ('sure', 'unsure', 'guessed'));

-- What a test without a paper was for, so pages can name it.
alter table public.attempts add column if not exists purpose text;
alter table public.attempts drop constraint if exists attempts_purpose_chk;
alter table public.attempts add constraint attempts_purpose_chk check (purpose in ('review', 'mistakes', 'saved', 'quiz', 'past'));

-- ---- 2. Shared flashcards. Students see published cards; only admins write them.
create table if not exists public.flashcards (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  front_en text not null check (char_length(btrim(front_en)) between 2 and 300),
  back_en text not null check (char_length(btrim(back_en)) between 1 and 500),
  front_hi text check (char_length(front_hi) <= 400),
  back_hi text check (char_length(back_hi) <= 700),
  hi_status text not null default 'none' check (hi_status in ('none', 'draft', 'approved')),
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists flashcards_topic_front_uq on public.flashcards (topic_id, lower(btrim(front_en)));
create index if not exists flashcards_topic_idx on public.flashcards (topic_id, status, sort_order);
alter table public.flashcards enable row level security;
revoke all on public.flashcards from anon;
drop policy if exists flashcards_read on public.flashcards;
create policy flashcards_read on public.flashcards for select to authenticated using (status = 'published' or public.is_admin());
drop policy if exists flashcards_admin on public.flashcards;
create policy flashcards_admin on public.flashcards for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---- 3. The schedule. One row per student and item; due_on is null once all five reviews are passed.
create table if not exists public.review_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('question', 'card')),
  item_id uuid not null,                       -- questions.id or flashcards.id
  topic_id uuid not null references public.topics(id) on delete cascade,
  reason text not null check (reason in ('wrong', 'guessed', 'unsure', 'card')),
  step smallint not null default 0 check (step between 0 and 5),
  due_on date,
  lapses int not null default 0,
  reviewed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  primary key (user_id, kind, item_id)
);
create index if not exists review_items_due_idx on public.review_items (user_id, due_on) where due_on is not null;
alter table public.review_items enable row level security;
revoke all on public.review_items from anon;
revoke insert, update, delete on public.review_items from authenticated;   -- written only by the functions below
drop policy if exists review_items_own on public.review_items;
create policy review_items_own on public.review_items for select to authenticated using (user_id = auth.uid());

create or replace function public.review_gap(p_step int)
returns int
language sql
immutable
set search_path = public
as $$ select (array[1, 3, 7, 16, 35])[least(greatest(p_step, 0), 4) + 1]; $$;

-- Moves one item on its schedule.
--   wrong            -> starts again, due tomorrow
--   right by a guess -> starts again too: a lucky answer is not known yet
--   right but unsure -> back after the same gap
--   right            -> next gap, but only when it was due (answering twice in one day proves little)
create or replace function public.review_record(p_uid uuid, p_kind text, p_item uuid, p_topic uuid, p_ok boolean, p_confidence text, p_day date)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r review_items%rowtype;
  v_step int;
begin
  select * into r from review_items where user_id = p_uid and kind = p_kind and item_id = p_item for update;
  if not found then
    if p_kind = 'question' and p_ok and coalesce(p_confidence, 'sure') = 'sure' then return; end if;   -- known: nothing to revise
    v_step := case when p_ok and p_confidence is distinct from 'guessed' then 1 else 0 end;
    insert into review_items (user_id, kind, item_id, topic_id, reason, step, due_on, lapses)
    values (p_uid, p_kind, p_item, p_topic,
            case when p_kind = 'card' then 'card' when not p_ok then 'wrong' when p_confidence = 'guessed' then 'guessed' else 'unsure' end,
            v_step, p_day + review_gap(v_step), case when p_ok then 0 else 1 end)
    on conflict (user_id, kind, item_id) do nothing;
  elsif not p_ok or p_confidence = 'guessed' then
    update review_items set step = 0, due_on = p_day + 1, reviewed_at = now(), topic_id = p_topic,
      lapses = lapses + case when p_ok then 0 else 1 end,
      reason = case when p_kind = 'card' then 'card' when not p_ok then 'wrong' else reason end
    where user_id = p_uid and kind = p_kind and item_id = p_item;
  elsif r.due_on is not null and r.due_on <= p_day then
    v_step := case when p_confidence = 'unsure' then r.step else r.step + 1 end;
    update review_items set step = v_step, due_on = case when v_step > 4 then null else p_day + review_gap(v_step) end, reviewed_at = now(), topic_id = p_topic
    where user_id = p_uid and kind = p_kind and item_id = p_item;
  end if;
end;
$$;
revoke all on function public.review_record(uuid, text, uuid, uuid, boolean, text, date) from public, anon, authenticated;

-- Start the schedule from what students have already answered.
insert into public.review_items (user_id, kind, item_id, topic_id, reason, step, due_on, lapses, reviewed_at)
select x.user_id, 'question', x.question_id, q.topic_id, 'wrong',
       case when x.last_ok then 1 else 0 end,
       case when x.last_ok then (x.last_at at time zone 'Asia/Kolkata')::date + 3 else (now() at time zone 'Asia/Kolkata')::date end,
       x.wrongs, x.last_at
from (
  select aa.user_id, qv.question_id, (array_agg(aa.is_correct order by aa.updated_at desc))[1] as last_ok,
         count(*) filter (where not aa.is_correct)::int as wrongs, max(aa.updated_at) as last_at
  from public.attempt_answers aa join public.question_versions qv on qv.id = aa.question_version_id
  where aa.selected_key is not null and aa.is_correct is not null
  group by aa.user_id, qv.question_id
  having bool_or(not aa.is_correct)
) x join public.questions q on q.id = x.question_id and q.status = 'published'
on conflict (user_id, kind, item_id) do nothing;

-- "Mistakes" now means: not yet right on two separate days. Before, one right answer removed a question for good.
create or replace function public.mistake_questions()
returns table (question_id uuid, version_id uuid, topic_id uuid, subject_id uuid, track text)
language sql
stable
set search_path = public
as $$
  select q.id, q.current_version_id, q.topic_id, q.subject_id, q.track
  from review_items r
  join questions q on q.id = r.item_id
  where r.user_id = auth.uid() and r.kind = 'question' and r.reason = 'wrong' and r.step < 2 and r.due_on is not null
    and q.status = 'published' and q.current_version_id is not null;
$$;

-- ---- 4. Marking feeds the schedule. Same as 0032 apart from the two marked parts.
create or replace function public.submit_attempt(p_attempt uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  a attempts%rowtype;
  v_score numeric := 0;
  v_max numeric := 0;
  v_correct int := 0;
  v_incorrect int := 0;
  v_unattempted int := 0;
  v_day date := (now() at time zone 'Asia/Kolkata')::date;
  r record;
begin
  select * into a from attempts where id = p_attempt and user_id = v_uid for update;
  if not found then raise exception 'attempt not found'; end if;

  if a.status = 'submitted' then
    return jsonb_build_object(
      'score', a.score, 'max_score', a.max_score, 'correct', a.correct,
      'incorrect', a.incorrect, 'unattempted', a.unattempted, 'accuracy', a.accuracy
    );
  end if;

  -- The answer given before the key was shown is the one that counts.
  update attempt_answers aa set selected_key = aq.revealed_key
    from attempt_questions aq
    where aa.attempt_id = p_attempt and aq.attempt_id = p_attempt
      and aq.question_version_id = aa.question_version_id and aq.revealed_at is not null
      and aa.selected_key is distinct from aq.revealed_key;
  insert into attempt_answers (attempt_id, question_version_id, user_id, selected_key)
    select p_attempt, aq.question_version_id, v_uid, aq.revealed_key
    from attempt_questions aq
    where aq.attempt_id = p_attempt and aq.revealed_key is not null
    on conflict (attempt_id, question_version_id) do nothing;

  with graded as (
    select
      aq.question_version_id as vid,
      qv.marks,
      -- The real exam takes nothing off. A student who switches negative marks on for practice loses a quarter,
      -- unless the question says something else.
      case when qv.negative_marks > 0 then qv.negative_marks else 0.25 end as negative_marks,
      aa.selected_key,
      (aa.selected_key is not null and aa.selected_key = qk.correct_key) as is_correct
    from attempt_questions aq
    join question_versions qv on qv.id = aq.question_version_id
    join question_keys qk on qk.question_version_id = aq.question_version_id
    left join attempt_answers aa
      on aa.attempt_id = aq.attempt_id and aa.question_version_id = aq.question_version_id
    where aq.attempt_id = p_attempt
  ), upd as (
    update attempt_answers ans
    set is_correct = case when g.selected_key is null then null else g.is_correct end, updated_at = now()
    from graded g
    where ans.attempt_id = p_attempt and ans.question_version_id = g.vid
    returning 1
  )
  select
    coalesce(sum(marks), 0),
    coalesce(sum(case when is_correct then marks
                      when selected_key is not null and a.negative_marks then -negative_marks
                      else 0 end), 0),
    coalesce(sum(case when is_correct then 1 else 0 end), 0),
    coalesce(sum(case when selected_key is not null and not is_correct then 1 else 0 end), 0),
    coalesce(sum(case when selected_key is null then 1 else 0 end), 0)
  into v_max, v_score, v_correct, v_incorrect, v_unattempted
  from graded;

  update attempts set
    status = 'submitted',
    submitted_at = now(),
    time_taken_sec = extract(epoch from (now() - started_at))::int,
    score = v_score,
    max_score = v_max,
    correct = v_correct,
    incorrect = v_incorrect,
    unattempted = v_unattempted,
    accuracy = case when v_correct + v_incorrect = 0 then null
                    else round(100.0 * v_correct / (v_correct + v_incorrect), 2) end
  where id = p_attempt;

  -- Per-topic totals, used by dashboards and weak-topic detection.
  insert into topic_stats (user_id, topic_id, attempted, correct, updated_at)
  select v_uid, aq.topic_id, count(*), count(*) filter (where aa.is_correct), now()
  from attempt_questions aq
  left join attempt_answers aa
    on aa.attempt_id = aq.attempt_id and aa.question_version_id = aq.question_version_id
  where aq.attempt_id = p_attempt and aa.selected_key is not null
  group by aq.topic_id
  on conflict (user_id, topic_id) do update set
    attempted = topic_stats.attempted + excluded.attempted,
    correct = topic_stats.correct + excluded.correct,
    updated_at = now();

  -- Every answered question moves on the revision schedule.
  for r in
    select q.id, q.topic_id, aa.is_correct, aa.confidence
    from attempt_answers aa
    join question_versions qv on qv.id = aa.question_version_id
    join questions q on q.id = qv.question_id and q.status = 'published'
    where aa.attempt_id = p_attempt and aa.selected_key is not null and aa.is_correct is not null
  loop
    perform review_record(v_uid, 'question', r.id, r.topic_id, r.is_correct, r.confidence, v_day);
  end loop;

  return jsonb_build_object(
    'score', v_score, 'max_score', v_max, 'correct', v_correct,
    'incorrect', v_incorrect, 'unattempted', v_unattempted,
    'accuracy', case when v_correct + v_incorrect = 0 then null
                     else round(100.0 * v_correct / (v_correct + v_incorrect), 2) end
  );
end;
$$;

-- ---- 5. Flashcard reviews.
-- p_results: [{"id": card id, "ok": true | false}], in the order they were answered.
create or replace function public.review_cards(p_results jsonb)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_day date := (now() at time zone 'Asia/Kolkata')::date;
  v_n int := 0;
  r record;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if jsonb_typeof(p_results) is distinct from 'array' or jsonb_array_length(p_results) not between 1 and 100 then
    raise exception 'send 1 to 100 cards';
  end if;
  for r in
    select f.id, f.topic_id, (x.item->>'ok')::boolean as ok
    from jsonb_array_elements(p_results) with ordinality as x(item, ord)
    join flashcards f on f.id = (x.item->>'id')::uuid and f.status = 'published'
    order by x.ord
  loop
    perform review_record(v_uid, 'card', r.id, r.topic_id, coalesce(r.ok, false), null, v_day);
    v_n := v_n + 1;
  end loop;
  return v_n;
end;
$$;
revoke all on function public.review_cards(jsonb) from public, anon;
grant execute on function public.review_cards(jsonb) to authenticated;

-- Today's cards: those due, oldest first, then a few new ones from topics the student has started or is focusing on.
create or replace function public.cards_due(p_limit int default 15, p_new int default 5)
returns table (id uuid, topic_id uuid, topic_name text, front_en text, back_en text, front_hi text, back_hi text, is_new boolean)
language sql
stable
security definer
set search_path = public
as $$
  with me as (select auth.uid() as uid, (now() at time zone 'Asia/Kolkata')::date as today),
  due as (
    select f.id, row_number() over (order by r.due_on, r.lapses desc, f.sort_order, f.id) as rn
    from review_items r join me on me.uid = r.user_id
    join flashcards f on f.id = r.item_id and f.status = 'published'
    where r.kind = 'card' and r.due_on <= me.today
  ),
  started as (
    select s.topic_id from topic_stats s join me on me.uid = s.user_id
    union
    select st.topic_id from syllabus_progress p join me on me.uid = p.user_id join syllabus_subtopics st on st.id = p.subtopic_id
    union
    select t.id from profiles p join me on me.uid = p.id join topics t on t.subject_id = any (p.focus_subjects)
  ),
  today_new as (
    select count(*)::int as n from review_items r join me on me.uid = r.user_id
    where r.kind = 'card' and (r.created_at at time zone 'Asia/Kolkata')::date = me.today
  ),
  fresh as (
    select f.id, row_number() over (order by md5(me.uid::text || me.today::text || f.topic_id::text), f.sort_order, f.id) as rn
    from flashcards f cross join me
    where f.status = 'published' and f.topic_id in (select topic_id from started)
      and not exists (select 1 from review_items r where r.user_id = me.uid and r.kind = 'card' and r.item_id = f.id)
  ),
  picked as (
    select d.id, d.rn, false as is_new from due d where d.rn <= least(greatest(p_limit, 1), 50)
    union all
    select n.id, 1000 + n.rn, true from fresh n
    where n.rn <= least(greatest(least(p_new, 20) - (select n from today_new), 0),
                        greatest(least(p_limit, 50) - (select count(*)::int from due), 0))
  )
  select f.id, f.topic_id, t.name_en, f.front_en, f.back_en,
         case when f.hi_status = 'approved' then f.front_hi end, case when f.hi_status = 'approved' then f.back_hi end, k.is_new
  from picked k join flashcards f on f.id = k.id join topics t on t.id = f.topic_id
  where (select uid from me) is not null
  order by k.rn;
$$;
revoke all on function public.cards_due(int, int) from public, anon;
grant execute on function public.cards_due(int, int) to authenticated;

-- Numbers for the Revise page.
create or replace function public.review_status()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with me as (select auth.uid() as uid, (now() at time zone 'Asia/Kolkata')::date as today),
  items as (
    select r.kind, r.reason, r.step, r.due_on, r.reviewed_at
    from review_items r join me on me.uid = r.user_id
    where (r.kind = 'question' and exists (select 1 from questions q where q.id = r.item_id and q.status = 'published' and q.current_version_id is not null))
       or (r.kind = 'card' and exists (select 1 from flashcards f where f.id = r.item_id and f.status = 'published'))
  )
  select jsonb_build_object(
    'due_questions', count(*) filter (where i.kind = 'question' and i.due_on <= me.today),
    'due_cards', count(*) filter (where i.kind = 'card' and i.due_on <= me.today),
    'mistakes', count(*) filter (where i.kind = 'question' and i.reason = 'wrong' and i.step < 2 and i.due_on is not null),
    'guesses', count(*) filter (where i.kind = 'question' and i.reason in ('guessed', 'unsure') and i.due_on is not null),
    'scheduled', count(*) filter (where i.due_on is not null),
    'learned', count(*) filter (where i.due_on is null),
    'tomorrow', count(*) filter (where i.due_on = me.today + 1),
    'next_due', min(i.due_on) filter (where i.due_on > me.today),
    'done_today', count(*) filter (where (i.reviewed_at at time zone 'Asia/Kolkata')::date = me.today)
  )
  from me left join items i on true
  group by me.uid, me.today;
$$;
revoke all on function public.review_status() from public, anon;
grant execute on function public.review_status() to authenticated;

-- ---- 6. Tests built for the student.
create or replace function public.check_open_attempts(p_uid uuid)
returns void
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if p_uid is null then raise exception 'not signed in'; end if;
  if (select count(*) from attempts where user_id = p_uid and status = 'in_progress') >= 30 then
    raise exception 'You have too many unfinished tests. Open Progress and finish some first.';
  end if;
end;
$$;
revoke all on function public.check_open_attempts(uuid) from public, anon, authenticated;

-- Due questions, then new ones from the student's three weakest topics up to the count asked for.
create or replace function public.start_review_attempt(p_count int default 10)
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
begin
  perform check_open_attempts(v_uid);
  p_count := least(greatest(coalesce(p_count, 10), 5), 30);

  -- A revision test left open is continued, not replaced.
  select id into v_attempt from attempts
    where user_id = v_uid and purpose = 'review' and status = 'in_progress' and started_at > now() - interval '2 days'
    order by started_at desc limit 1;
  if v_attempt is not null then return v_attempt; end if;

  insert into attempts (user_id, mode, track, negative_marks, purpose) values (v_uid, 'practice', 'trade', false, 'review') returning id into v_attempt;

  with due as (
    select q.id, q.current_version_id as vid, q.topic_id, q.subject_id, row_number() over (order by r.due_on, r.lapses desc, random()) as rn
    from review_items r join questions q on q.id = r.item_id
    where r.user_id = v_uid and r.kind = 'question' and r.due_on <= v_day and q.status = 'published' and q.current_version_id is not null
  ), weak as (
    select s.topic_id from topic_stats s join topics t on t.id = s.topic_id
    where s.user_id = v_uid and s.attempted >= 10 and s.correct * 100 < 80 * s.attempted
    order by s.correct::numeric / s.attempted limit 3
  ), seen as (
    select distinct qv.question_id from attempt_answers aa join question_versions qv on qv.id = aa.question_version_id
    where aa.user_id = v_uid and aa.selected_key is not null
  ), extra as (
    select q.id, q.current_version_id as vid, q.topic_id, q.subject_id,
           row_number() over (order by (s.question_id is not null), random()) as rn
    from questions q join weak w on w.topic_id = q.topic_id left join seen s on s.question_id = q.id
    where q.status = 'published' and q.current_version_id is not null and q.id not in (select d.id from due d)
  ), picked as (
    select vid, topic_id, subject_id from due where rn <= p_count
    union all
    select vid, topic_id, subject_id from extra where rn <= p_count - least(p_count, (select count(*) from due))
  ), ins as (
    insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
    select v_attempt, row_number() over (order by random()), vid, topic_id, subject_id from picked
    returning 1
  )
  select count(*) into v_found from ins;
  if v_found = 0 then raise exception 'No questions are due for revision yet'; end if;
  update attempts a set track = (select s.track from attempt_questions aq join subjects s on s.id = aq.subject_id where aq.attempt_id = a.id group by s.track order by count(*) desc limit 1)
    where a.id = v_attempt;
  return v_attempt;
end;
$$;
revoke all on function public.start_review_attempt(int) from public, anon;
grant execute on function public.start_review_attempt(int) to authenticated;

-- The level (1 easy to 4 hardest) that suits the student now, from their last 10 answers in the topic:
-- 80% or more moves up one, under 50% moves down one. New topics start at easy.
create or replace function public.topic_level(p_uid uuid, p_topic uuid)
returns int
language sql
stable
security definer
set search_path = public
as $$
  with last as (
    select q.difficulty, aa.is_correct
    from attempt_answers aa
    join attempts a on a.id = aa.attempt_id and a.status = 'submitted'
    join question_versions qv on qv.id = aa.question_version_id
    join questions q on q.id = qv.question_id
    where aa.user_id = p_uid and aa.selected_key is not null and q.topic_id = p_topic
    order by a.submitted_at desc, aa.updated_at desc limit 10
  )
  select case when count(*) < 5 then 1
              else least(greatest(round(avg(difficulty))::int
                + case when avg(is_correct::int) >= 0.8 then 1 when avg(is_correct::int) < 0.5 then -1 else 0 end, 1), 4) end
  from last;
$$;
revoke all on function public.topic_level(uuid, uuid) from public, anon, authenticated;

-- A short quiz on one topic at that level. Questions not answered before come first, then the nearest levels.
-- attempts.batch holds the level, as it does for a paper's difficulty batch.
create or replace function public.start_topic_quiz(p_topic uuid, p_count int default 10)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_track text; v_subject uuid; v_attempt uuid; v_found int; v_level int;
begin
  perform check_open_attempts(v_uid);
  p_count := least(greatest(coalesce(p_count, 10), 5), 30);
  select s.track, s.id into v_track, v_subject from topics t join subjects s on s.id = t.subject_id where t.id = p_topic;
  if v_track is null then raise exception 'unknown topic'; end if;

  -- A quiz opened but not answered is reused, so going back and forth does not pile up unfinished tests.
  select a.id into v_attempt from attempts a
    where a.user_id = v_uid and a.purpose = 'quiz' and a.topic_id = p_topic and a.status = 'in_progress'
      and not exists (select 1 from attempt_answers aa where aa.attempt_id = a.id and aa.selected_key is not null)
    order by a.started_at desc limit 1;
  if v_attempt is not null then return v_attempt; end if;

  v_level := topic_level(v_uid, p_topic);
  insert into attempts (user_id, mode, track, subject_id, topic_id, negative_marks, purpose, batch)
  values (v_uid, 'practice', v_track, v_subject, p_topic, false, 'quiz', v_level) returning id into v_attempt;

  with seen as (
    select qv.question_id, max(aa.updated_at) as at
    from attempt_answers aa join question_versions qv on qv.id = aa.question_version_id join questions q on q.id = qv.question_id
    where aa.user_id = v_uid and aa.selected_key is not null and q.topic_id = p_topic
    group by qv.question_id
  ), picked as (
    select q.current_version_id as vid, q.difficulty
    from questions q left join seen s on s.question_id = q.id
    where q.topic_id = p_topic and q.status = 'published' and q.current_version_id is not null
    order by (s.question_id is not null), abs(q.difficulty - v_level), s.at nulls first, random()
    limit p_count
  ), ins as (
    insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
    select v_attempt, row_number() over (order by difficulty, random()), vid, p_topic, v_subject from picked   -- easier ones first
    returning 1
  )
  select count(*) into v_found from ins;
  if v_found = 0 then raise exception 'There are no questions on this topic yet'; end if;
  return v_attempt;
end;
$$;
revoke all on function public.start_topic_quiz(uuid, int) from public, anon;
grant execute on function public.start_topic_quiz(uuid, int) to authenticated;

-- Mistakes due today come first.
create or replace function public.start_mistakes_attempt(p_count int default 20, p_topic uuid default null)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_day date := (now() at time zone 'Asia/Kolkata')::date;
  v_attempt uuid;
  v_track text;
begin
  perform check_open_attempts(v_uid);
  p_count := least(greatest(coalesce(p_count, 20), 5), 50);
  select m.track into v_track from mistake_questions() m where p_topic is null or m.topic_id = p_topic limit 1;
  if v_track is null then raise exception 'You have no mistakes to retry yet'; end if;

  insert into attempts (user_id, mode, track, topic_id, negative_marks, batch, purpose)
  values (v_uid, 'practice', v_track, p_topic, false, null, 'mistakes')
  returning id into v_attempt;

  insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
  select v_attempt, row_number() over (order by random()), x.version_id, x.topic_id, x.subject_id
  from (
    select m.version_id, m.topic_id, m.subject_id
    from mistake_questions() m
    join review_items r on r.user_id = v_uid and r.kind = 'question' and r.item_id = m.question_id
    where p_topic is null or m.topic_id = p_topic
    order by (r.due_on <= v_day) desc, r.due_on, random() limit p_count
  ) x;
  return v_attempt;
end;
$$;

-- Same as before, with a name for the results list.
create or replace function public.start_bookmarks_attempt(p_count int default 20)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_attempt uuid;
  v_track text;
begin
  perform check_open_attempts(v_uid);
  p_count := least(greatest(coalesce(p_count, 20), 1), 50);

  select q.track into v_track
  from question_bookmarks b join questions q on q.id = b.question_id
  where b.user_id = v_uid and q.status = 'published' and q.current_version_id is not null limit 1;
  if v_track is null then raise exception 'You have not starred any questions yet'; end if;

  insert into attempts (user_id, mode, track, negative_marks, batch, purpose)
  values (v_uid, 'practice', v_track, false, null, 'saved')
  returning id into v_attempt;

  insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
  select v_attempt, row_number() over (order by random()), p.vid, p.topic_id, p.subject_id
  from (
    select q.current_version_id as vid, q.topic_id, q.subject_id
    from question_bookmarks b join questions q on q.id = b.question_id
    where b.user_id = v_uid and q.status = 'published' and q.current_version_id is not null
    order by random() limit p_count
  ) p;
  return v_attempt;
end;
$$;

-- Functions replaced above keep the rights they had; this repeats them for a database built from scratch.
revoke all on function public.submit_attempt(uuid), public.start_mistakes_attempt(int, uuid), public.start_bookmarks_attempt(int), public.mistake_questions() from public, anon;
grant execute on function public.submit_attempt(uuid), public.start_mistakes_attempt(int, uuid), public.start_bookmarks_attempt(int), public.mistake_questions() to authenticated;

insert into public.schema_updates (name, ran_at) values ('0034_revision', now()) on conflict (name) do nothing;
