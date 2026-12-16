-- Scoring fixes, full exam mock, question reports and question editing.
--  1. Practice: an answer is locked the moment its key is shown.
--  2. Grading ignores changes made after the key was shown, and never trusts is_correct from the browser.
--  3. Students keep access to the questions in their own tests after a question or paper is withdrawn.
--     (0005 did this; 0019 replaced the policy and dropped it.)
--  4. Full mock: 75 trade + 25 general questions in 2 hours, no negative marking (MPESB rulebook 2026, pp. 50, 63, 64).
--  5. Students report a question; admins search, edit, withdraw and restore questions.
-- Safe to run again.

-- 1 ---------------------------------------------------------------------------------------------
alter table public.attempt_questions add column if not exists revealed_at timestamptz;
alter table public.attempt_questions add column if not exists revealed_key text;

alter table public.attempt_answers drop constraint if exists attempt_answers_time_chk;
alter table public.attempt_answers add constraint attempt_answers_time_chk check (time_spent_ms between 0 and 3600000);

-- p_key is the option selected on screen. Without it, the last saved answer is locked.
-- Asking to see the answer with nothing selected counts the question as not attempted.
drop function if exists public.reveal_answer(uuid, uuid);
create or replace function public.reveal_answer(p_attempt uuid, p_question_version uuid, p_key text default null)
returns table (correct_key text, explanation_en text, explanation_hi text, locked_key text)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_uid uuid := auth.uid();
  v_status text;
  v_locked text;
  v_revealed timestamptz;
begin
  select a.status into v_status from attempts a
    where a.id = p_attempt and a.user_id = v_uid and a.mode = 'practice' for update;
  if not found then raise exception 'feedback is only available in practice attempts you own'; end if;

  select aq.revealed_at, aq.revealed_key into v_revealed, v_locked from attempt_questions aq
    where aq.attempt_id = p_attempt and aq.question_version_id = p_question_version;
  if not found then raise exception 'question is not part of this attempt'; end if;

  if v_revealed is null and v_status = 'in_progress' then
    select coalesce(nullif(p_key, ''), (
      select aa.selected_key from attempt_answers aa
      where aa.attempt_id = p_attempt and aa.question_version_id = p_question_version
    )) into v_locked;
    if v_locked is not null and not exists (
      select 1 from question_versions qv, jsonb_array_elements(qv.options) o
      where qv.id = p_question_version and o->>'key' = v_locked
    ) then
      raise exception 'unknown option';
    end if;
    update attempt_questions aq set revealed_at = now(), revealed_key = v_locked
      where aq.attempt_id = p_attempt and aq.question_version_id = p_question_version;
    if v_locked is not null then
      insert into attempt_answers (attempt_id, question_version_id, user_id, selected_key)
      values (p_attempt, p_question_version, v_uid, v_locked)
      on conflict (attempt_id, question_version_id) do update set selected_key = excluded.selected_key, updated_at = now();
    end if;
  end if;

  return query
    select qk.correct_key, qk.explanation_en, qk.explanation_hi, v_locked
    from question_keys qk where qk.question_version_id = p_question_version;
end;
$$;
revoke execute on function public.reveal_answer(uuid, uuid, text) from public, anon;
grant execute on function public.reveal_answer(uuid, uuid, text) to authenticated;

-- 2 ---------------------------------------------------------------------------------------------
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
      qv.negative_marks,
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

  return jsonb_build_object(
    'score', v_score, 'max_score', v_max, 'correct', v_correct,
    'incorrect', v_incorrect, 'unattempted', v_unattempted,
    'accuracy', case when v_correct + v_incorrect = 0 then null
                     else round(100.0 * v_correct / (v_correct + v_incorrect), 2) end
  );
end;
$$;

-- 3 ---------------------------------------------------------------------------------------------
drop policy if exists question_versions_read on public.question_versions;
create policy question_versions_read on public.question_versions for select to authenticated using (
  exists (
    select 1 from public.questions q
    where q.id = question_versions.question_id
      and (q.status = 'published' or (q.owner_id = auth.uid() and q.source = 'ai'))
  )
  or exists (
    select 1 from public.attempt_questions aq
    join public.attempts a on a.id = aq.attempt_id
    where aq.question_version_id = question_versions.id and a.user_id = auth.uid()
  )
);
create index if not exists attempt_questions_version_idx on public.attempt_questions (question_version_id);

-- 4 ---------------------------------------------------------------------------------------------
alter table public.attempts drop constraint if exists attempts_track_check;
alter table public.attempts add constraint attempts_track_check check (track in ('trade', 'non_trade', 'full'));

-- The split is ours: the rulebook fixes only 75 + 25. General follows three 2024 COPA papers exactly;
-- trade follows their subject shares, with a few questions kept for every other 2026 syllabus item.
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
      (1,  'trade', 'os-hardware',       null, 11), (2,  'trade', 'computer-hardware', null, 7),
      (3,  'trade', 'networking',        null, 12), (4,  'trade', 'word-ppt',          null, 11),
      (5,  'trade', 'spreadsheets',      null, 8),  (6,  'trade', 'cyber-security',    null, 8),
      (7,  'trade', 'html-css',          null, 4),  (8,  'trade', 'mysql',             null, 4),
      (9,  'trade', 'javascript',        null, 3),  (10, 'trade', 'python',            null, 2),
      (11, 'trade', 'java',              null, 1),  (12, 'trade', 'cloud-sdlc',        null, 2),
      (13, 'trade', 'ecommerce',         null, 2),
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

-- 5 ---------------------------------------------------------------------------------------------
alter table public.question_reports add column if not exists question_version_id uuid references public.question_versions(id) on delete set null;
alter table public.question_reports add column if not exists note text;
alter table public.question_reports add column if not exists resolved_at timestamptz;
create index if not exists question_reports_question_idx on public.question_reports (question_id, status);
alter table public.questions add column if not exists withdrawn boolean not null default false;

-- Reports go through report_question, which checks the student was given the question.
drop policy if exists question_reports_own_insert on public.question_reports;

create or replace function public.report_question(p_attempt uuid, p_position int, p_reason text, p_note text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_q uuid;
  v_v uuid;
  v_note text := left(nullif(btrim(coalesce(p_note, '')), ''), 300);
begin
  if v_uid is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then raise exception 'Sign up for a free account to report a question'; end if;
  if p_reason is null or p_reason not in ('wrong_answer', 'unclear', 'typo', 'outdated', 'other') then raise exception 'Choose what is wrong'; end if;

  select q.id, qv.id into v_q, v_v
  from attempts a
  join attempt_questions aq on aq.attempt_id = a.id and aq.position = p_position
  join question_versions qv on qv.id = aq.question_version_id
  join questions q on q.id = qv.question_id
  where a.id = p_attempt and a.user_id = v_uid and a.status = 'submitted' and q.source is distinct from 'ai';
  if v_q is null then raise exception 'question not found'; end if;

  update question_reports set reason = p_reason, note = v_note, question_version_id = v_v, created_at = now()
    where question_id = v_q and user_id = v_uid and status = 'open';
  if found then return; end if;
  if (select count(*) from question_reports where user_id = v_uid and created_at > now() - interval '1 day') >= 20 then
    raise exception 'You have reported 20 questions today. Please try again tomorrow.';
  end if;
  insert into question_reports (question_id, question_version_id, user_id, reason, note) values (v_q, v_v, v_uid, p_reason, v_note);
end;
$$;

-- p_show: all, reported, withdrawn, draft.
create or replace function public.admin_search_questions(
  p_q text default null, p_subject uuid default null, p_show text default 'all', p_limit int default 25, p_offset int default 0
) returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare v jsonb;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  with hits as (
    select q.id, qv.stem_en, q.status, q.withdrawn, q.difficulty, q.created_at, s.name_en as subject, t.name_en as topic, p.title as paper,
           (select count(*)::int from question_reports r where r.question_id = q.id and r.status = 'open') as reports
    from questions q
    join question_versions qv on qv.id = q.current_version_id
    join subjects s on s.id = q.subject_id
    join topics t on t.id = q.topic_id
    left join papers p on p.id = q.paper_id
    where q.source is distinct from 'ai'
      and (p_subject is null or q.subject_id = p_subject)
      and (coalesce(btrim(p_q), '') = '' or position(lower(btrim(p_q)) in lower(qv.stem_en || ' ' || qv.options::text)) > 0)
      and case p_show
            when 'reported' then exists (select 1 from question_reports r where r.question_id = q.id and r.status = 'open')
            when 'withdrawn' then q.withdrawn
            when 'draft' then q.status = 'draft'
            else true end
  ), page as (
    select * from hits order by reports desc, created_at desc, id
    limit least(greatest(coalesce(p_limit, 25), 1), 100) offset greatest(coalesce(p_offset, 0), 0)
  )
  select jsonb_build_object(
    'total', (select count(*) from hits),
    'rows', coalesce((select jsonb_agg(to_jsonb(page) order by reports desc, created_at desc, id) from page), '[]'::jsonb)
  ) into v;
  return v;
end;
$$;

-- Saves an edit as a new version, so finished tests keep the question exactly as it was answered.
-- p_version is the version the admin opened: an edit made meanwhile by someone else is not overwritten.
create or replace function public.admin_save_question(p_question uuid, p_version uuid, p_item jsonb, p_resolve boolean default false)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  q questions%rowtype;
  old question_versions%rowtype;
  oldk question_keys%rowtype;
  v_subject uuid; v_track text; v_exam uuid;
  v_opt jsonb; v_key text; v_keys text[] := array[]::text[]; v_options jsonb := '[]'::jsonb;
  v_stem text := btrim(coalesce(p_item->>'stem_en', ''));
  v_expl text := nullif(btrim(coalesce(p_item->>'explanation_en', '')), '');
  v_diff int := (p_item->>'difficulty')::int;
  v_year int := nullif(p_item->>'source_year', '')::int;
  v_hi text;
  v_new uuid;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  select * into q from questions where id = p_question and source is distinct from 'ai' for update;
  if not found then raise exception 'question not found'; end if;
  if q.current_version_id is distinct from p_version then raise exception 'Someone else changed this question. Reload the page and try again.'; end if;
  select * into old from question_versions where id = q.current_version_id;
  select * into oldk from question_keys where question_version_id = q.current_version_id;

  select t.subject_id, s.track, s.exam_id into v_subject, v_track, v_exam
    from topics t join subjects s on s.id = t.subject_id where t.id = (p_item->>'topic_id')::uuid;
  if v_subject is null then raise exception 'Choose a topic'; end if;
  if length(v_stem) not between 5 and 2000 then raise exception 'The question needs 5 to 2000 characters'; end if;
  if v_diff is null or v_diff not between 1 and 4 then raise exception 'Difficulty must be 1 to 4'; end if;
  if v_year is not null and v_year not between 1990 and 2100 then raise exception 'Enter a valid year'; end if;
  if jsonb_typeof(p_item->'options') is distinct from 'array' or jsonb_array_length(p_item->'options') not between 2 and 6 then raise exception 'A question needs 2 to 6 options'; end if;

  for v_opt in select value from jsonb_array_elements(p_item->'options') loop
    v_key := v_opt->>'key';
    if v_key is null or v_key !~ '^[A-F]$' or v_key = any (v_keys) then raise exception 'Option letters must be A to F, each used once'; end if;
    if btrim(coalesce(v_opt->>'en', '')) = '' then raise exception 'Option % has no text', v_key; end if;
    v_keys := v_keys || v_key;
    -- A Hindi option stays only while its English text is unchanged.
    select o->>'hi' into v_hi from jsonb_array_elements(old.options) o where o->>'key' = v_key and o->>'en' = btrim(v_opt->>'en');
    v_options := v_options || jsonb_strip_nulls(jsonb_build_object('key', v_key, 'en', btrim(v_opt->>'en'), 'hi', v_hi));
  end loop;
  if (p_item->>'correct') is null or not ((p_item->>'correct') = any (v_keys)) then raise exception 'Choose the correct option'; end if;
  if (select count(distinct lower(o->>'en')) from jsonb_array_elements(v_options) o) <> jsonb_array_length(v_options) then raise exception 'Two options have the same text'; end if;

  insert into question_versions (question_id, version, stem_en, stem_hi, options, image_url, marks, negative_marks)
  values (p_question, (select max(version) + 1 from question_versions where question_id = p_question), v_stem,
          case when old.stem_en = v_stem then old.stem_hi end, v_options, old.image_url, old.marks, old.negative_marks)
  returning id into v_new;
  insert into question_keys (question_version_id, correct_key, explanation_en, explanation_hi)
  values (v_new, p_item->>'correct', v_expl, case when oldk.explanation_en is not distinct from v_expl then oldk.explanation_hi end);
  update questions set current_version_id = v_new, topic_id = (p_item->>'topic_id')::uuid, subject_id = v_subject, track = v_track,
    exam_id = v_exam, difficulty = v_diff, source_year = v_year where id = p_question;

  if p_resolve then
    update question_reports set status = 'accepted', resolved_at = now() where question_id = p_question and status = 'open';
  end if;
  return v_new;
end;
$$;

-- A withdrawn question is never given to students again, even if its paper is republished, until it is restored.
create or replace function public.admin_withdraw_question(p_question uuid, p_withdrawn boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v_paper uuid;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  update questions q set withdrawn = p_withdrawn,
      status = case when p_withdrawn then 'retired' else coalesce((select p.status from papers p where p.id = q.paper_id), 'published') end
    where q.id = p_question and q.source is distinct from 'ai' returning q.paper_id into v_paper;
  if not found then raise exception 'question not found'; end if;
  update papers set question_count = (select count(*) from questions where paper_id = v_paper and not withdrawn) where id = v_paper;
end;
$$;

create or replace function public.admin_close_reports(p_question uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if p_status not in ('accepted', 'dismissed') then raise exception 'bad status'; end if;
  update question_reports set status = p_status, resolved_at = now() where question_id = p_question and status = 'open';
end;
$$;

-- As in 0003, but withdrawn questions stay withdrawn.
create or replace function public.admin_set_paper_status(p_paper uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if p_status not in ('draft', 'published', 'retired') then raise exception 'bad status'; end if;
  update papers
    set status = p_status,
        published_at = case when p_status = 'published' then coalesce(published_at, now()) else published_at end
    where id = p_paper;
  if not found then raise exception 'paper not found'; end if;
  update questions set status = p_status where paper_id = p_paper and not withdrawn;
end;
$$;

revoke execute on function public.report_question(uuid, int, text, text) from public, anon;
revoke execute on function public.admin_search_questions(text, uuid, text, int, int) from public, anon;
revoke execute on function public.admin_save_question(uuid, uuid, jsonb, boolean) from public, anon;
revoke execute on function public.admin_withdraw_question(uuid, boolean) from public, anon;
revoke execute on function public.admin_close_reports(uuid, text) from public, anon;
grant execute on function public.report_question(uuid, int, text, text) to authenticated;
grant execute on function public.admin_search_questions(text, uuid, text, int, int) to authenticated;
grant execute on function public.admin_save_question(uuid, uuid, jsonb, boolean) to authenticated;
grant execute on function public.admin_withdraw_question(uuid, boolean) to authenticated;
grant execute on function public.admin_close_reports(uuid, text) to authenticated;
