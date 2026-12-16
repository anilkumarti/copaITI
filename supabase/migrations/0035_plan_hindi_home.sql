-- Study plan settings, Hindi with approval, previous-year papers, mock results, trainers,
-- a leaderboard that waits for enough students, and one call that fills the home page.

-- ---- 1. Study plan. The exam or goal date is profiles.target_date, which already exists.
alter table public.profiles add column if not exists plan_minutes int;
alter table public.profiles add column if not exists plan_started_on date;
alter table public.profiles drop constraint if exists profiles_plan_minutes_chk;
alter table public.profiles add constraint profiles_plan_minutes_chk check (plan_minutes between 10 and 300);
grant update (plan_minutes, plan_started_on) on public.profiles to authenticated;

-- ---- 2. Hindi. Students see a translation only after an admin has approved it; until then they see English.
alter table public.profiles drop constraint if exists profiles_language_check;
alter table public.profiles add constraint profiles_language_check check (language in ('en', 'hi', 'both'));

alter table public.question_versions add column if not exists hi_status text not null default 'none';
alter table public.question_versions drop constraint if exists question_versions_hi_status_chk;
alter table public.question_versions add constraint question_versions_hi_status_chk check (hi_status in ('none', 'draft', 'approved'));
update public.question_versions set hi_status = 'draft' where stem_hi is not null and hi_status = 'none';

alter table public.notes add column if not exists title_hi text check (char_length(title_hi) <= 200);
alter table public.notes add column if not exists body_hi text check (char_length(body_hi) <= 16000);
alter table public.notes add column if not exists hi_status text not null default 'none' check (hi_status in ('none', 'draft', 'approved'));
-- Authors can still write only topic, title, body and difficulty (column rights from 0012), so Hindi goes through the function below.

-- p_item: {"stem_hi": "", "options": {"A": "", "B": ""}, "explanation_hi": ""}
create or replace function public.admin_save_hindi(p_version uuid, p_item jsonb, p_approve boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v question_versions%rowtype;
  v_options jsonb;
  v_stem text := nullif(btrim(coalesce(p_item->>'stem_hi', '')), '');
  v_expl text := nullif(btrim(coalesce(p_item->>'explanation_hi', '')), '');
  v_missing int;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  select qv.* into v from question_versions qv join questions q on q.current_version_id = qv.id
    where qv.id = p_version and q.source is distinct from 'ai' for update of qv;
  if not found then raise exception 'This question was edited since you opened it. Reload the page.'; end if;
  if length(v_stem) > 2000 or length(v_expl) > 2000 then raise exception 'The Hindi text is too long'; end if;

  select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('key', o->>'key', 'en', o->>'en', 'hi', nullif(btrim(left(p_item->'options'->>(o->>'key'), 1000)), ''))) order by ord),
         count(*) filter (where nullif(btrim(coalesce(p_item->'options'->>(o->>'key'), '')), '') is null)
    into v_options, v_missing
  from jsonb_array_elements(v.options) with ordinality as x(o, ord);
  if p_approve and (v_stem is null or v_missing > 0) then raise exception 'Fill in the Hindi question and every option before approving'; end if;

  update question_versions set stem_hi = v_stem, options = v_options,
    hi_status = case when p_approve then 'approved' when v_stem is null and v_expl is null and v_missing = jsonb_array_length(v.options) then 'none' else 'draft' end
    where id = p_version;
  update question_keys set explanation_hi = v_expl where question_version_id = p_version;
end;
$$;
revoke all on function public.admin_save_hindi(uuid, jsonb, boolean) from public, anon;
grant execute on function public.admin_save_hindi(uuid, jsonb, boolean) to authenticated;

create or replace function public.admin_save_note_hindi(p_note uuid, p_title text, p_body text, p_approve boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v_title text := nullif(btrim(coalesce(p_title, '')), ''); v_body text := nullif(btrim(coalesce(p_body, '')), '');
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if p_approve and (v_title is null or v_body is null) then raise exception 'Fill in the Hindi title and text before approving'; end if;
  update notes set title_hi = v_title, body_hi = v_body,
    hi_status = case when p_approve then 'approved' when v_title is null and v_body is null then 'none' else 'draft' end
    where id = p_note and official;
  if not found then raise exception 'note not found'; end if;
end;
$$;
revoke all on function public.admin_save_note_hindi(uuid, text, text, boolean) from public, anon;
grant execute on function public.admin_save_note_hindi(uuid, text, text, boolean) to authenticated;

-- Editing the English of a note makes its Hindi out of date, so it goes back to draft.
create or replace function public.notes_hindi_stale()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.hi_status = 'approved' and old.hi_status = 'approved' and new.body is distinct from old.body and new.body_hi is not distinct from old.body_hi then
    new.hi_status := 'draft';
  end if;
  return new;
end;
$$;
drop trigger if exists notes_hindi_stale_trg on public.notes;
create trigger notes_hindi_stale_trg before update on public.notes for each row execute function public.notes_hindi_stale();

-- The translation list: mock subjects first, oldest first inside a subject.
create or replace function public.admin_hindi_list(p_show text default 'none', p_subject uuid default null, p_limit int default 10, p_offset int default 0)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare v jsonb;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  with pool as (
    select q.id, qv.id as version_id, qv.stem_en, qv.stem_hi, qv.options, qv.hi_status, k.correct_key, k.explanation_en, k.explanation_hi,
           s.name_en as subject, s.slug as subject_slug, s.sort_order, s.track, t.name_en as topic, q.created_at
    from questions q
    join question_versions qv on qv.id = q.current_version_id
    join question_keys k on k.question_version_id = qv.id
    join subjects s on s.id = q.subject_id
    join topics t on t.id = q.topic_id
    where q.status = 'published' and q.source is distinct from 'ai' and (p_subject is null or q.subject_id = p_subject)
  ), page as (
    select * from pool where hi_status = p_show
    order by (subject_slug = 'ai-tools'), (track = 'trade') desc, sort_order, created_at, id
    limit least(greatest(coalesce(p_limit, 10), 1), 50) offset greatest(coalesce(p_offset, 0), 0)
  )
  select jsonb_build_object(
    'none', (select count(*) from pool where hi_status = 'none'),
    'draft', (select count(*) from pool where hi_status = 'draft'),
    'approved', (select count(*) from pool where hi_status = 'approved'),
    'rows', coalesce((select jsonb_agg(to_jsonb(page) order by (subject_slug = 'ai-tools'), (track = 'trade') desc, sort_order, created_at, id) from page), '[]'::jsonb)
  ) into v;
  return v;
end;
$$;
revoke all on function public.admin_hindi_list(text, uuid, int, int) from public, anon;
grant execute on function public.admin_hindi_list(text, uuid, int, int) to authenticated;

-- Same as 0032, and the Hindi status follows the text: still approved when nothing changed, otherwise back to draft.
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
  v_stem_hi text;
  v_expl_hi text;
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
    v_hi := null;
    select o->>'hi' into v_hi from jsonb_array_elements(old.options) o where o->>'key' = v_key and o->>'en' = btrim(v_opt->>'en');
    v_options := v_options || jsonb_strip_nulls(jsonb_build_object('key', v_key, 'en', btrim(v_opt->>'en'), 'hi', v_hi));
  end loop;
  if (p_item->>'correct') is null or not ((p_item->>'correct') = any (v_keys)) then raise exception 'Choose the correct option'; end if;
  if (select count(distinct lower(o->>'en')) from jsonb_array_elements(v_options) o) <> jsonb_array_length(v_options) then raise exception 'Two options have the same text'; end if;

  v_stem_hi := case when old.stem_en = v_stem then old.stem_hi end;
  v_expl_hi := case when oldk.explanation_en is not distinct from v_expl then oldk.explanation_hi end;
  insert into question_versions (question_id, version, stem_en, stem_hi, options, image_url, marks, negative_marks, hi_status)
  values (p_question, (select max(version) + 1 from question_versions where question_id = p_question), v_stem,
          v_stem_hi, v_options, old.image_url, old.marks, old.negative_marks,
          case when old.hi_status = 'none' then 'none'
               when v_stem_hi is not distinct from old.stem_hi and v_options = old.options and v_expl_hi is not distinct from oldk.explanation_hi
                    and p_item->>'correct' = oldk.correct_key then old.hi_status
               else 'draft' end)
  returning id into v_new;
  insert into question_keys (question_version_id, correct_key, explanation_en, explanation_hi) values (v_new, p_item->>'correct', v_expl, v_expl_hi);
  update questions set current_version_id = v_new, topic_id = (p_item->>'topic_id')::uuid, subject_id = v_subject, track = v_track,
    exam_id = v_exam, difficulty = v_diff, source_year = v_year where id = p_question;

  if p_resolve then
    update question_reports set status = 'accepted', resolved_at = now() where question_id = p_question and status = 'open';
  end if;
  return v_new;
end;
$$;

-- Same as 0032, with the Hindi status in each row and three more lists.
create or replace function public.admin_search_questions(p_q text default null, p_subject uuid default null, p_show text default 'all', p_limit int default 25, p_offset int default 0)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare v jsonb;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  with hits as (
    select q.id, qv.stem_en, q.status, q.withdrawn, q.difficulty, q.created_at, q.source_year, qv.hi_status, s.name_en as subject, t.name_en as topic, p.title as paper,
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
            when 'no_hindi' then qv.hi_status = 'none'
            when 'hindi_draft' then qv.hi_status = 'draft'
            when 'hindi_ok' then qv.hi_status = 'approved'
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

-- Two questions count as the same when their words match, whatever the case, spacing or punctuation.
-- Before, a missing question mark at the end was enough to hide a duplicate.
create or replace function public.stem_key(p_stem text)
returns text
language sql
immutable
set search_path = public
as $$ select btrim(lower(regexp_replace(coalesce(p_stem, ''), '[^a-zA-Z0-9]+', ' ', 'g'))); $$;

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
    join question_versions qv on stem_key(qv.stem_en) = stem_key(i.item->>'stem_en')
    join questions q on q.current_version_id = qv.id and q.status in ('draft', 'published')
    left join papers p on p.id = q.paper_id;
end;
$$;

-- For the Google Sheets import: the saved question behind each row, found by its id column or by the same wording.
create or replace function public.admin_match_questions(p_items jsonb)
returns table (item_no int, question_id uuid, version_id uuid, topic_id uuid, stem_en text, options jsonb, correct_key text, explanation_en text, difficulty int, source_year int, status text, paper text)
language plpgsql
stable
security definer
set search_path = public
as $$
#variable_conflict use_column
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) > 500 then raise exception 'send up to 500 rows'; end if;
  return query
    select distinct on (i.ord) i.ord::int, q.id, qv.id, q.topic_id, qv.stem_en, qv.options, k.correct_key, k.explanation_en, q.difficulty, q.source_year, q.status, p.title
    from jsonb_array_elements(p_items) with ordinality as i(item, ord)
    join questions q on q.source is distinct from 'ai' and q.status in ('draft', 'published')
    join question_versions qv on qv.id = q.current_version_id
      and (q.id::text = i.item->>'id'
           or (nullif(i.item->>'id', '') is null
               and stem_key(qv.stem_en) = stem_key(i.item->>'stem_en')))
    join question_keys k on k.question_version_id = qv.id
    left join papers p on p.id = q.paper_id
    order by i.ord, (q.status = 'published') desc, q.created_at;
end;
$$;
revoke all on function public.admin_match_questions(jsonb) from public, anon;
grant execute on function public.admin_match_questions(jsonb) to authenticated;

-- ---- 3. Previous years. These papers hold new questions written on the same facts as a real paper, and say so.
alter table public.papers add column if not exists kind text not null default 'practice' check (kind in ('practice', 'previous_year'));
alter table public.papers add column if not exists exam_year int check (exam_year between 1990 and 2100);
alter table public.papers add column if not exists exam_shift text check (char_length(exam_shift) <= 60);

create or replace function public.past_question_counts()
returns table (paper_id uuid, topic_id uuid, subject_id uuid, n int)
language sql
stable
security definer
set search_path = public
as $$
  select q.paper_id, q.topic_id, q.subject_id, count(*)::int
  from questions q join papers p on p.id = q.paper_id and p.kind = 'previous_year' and p.status = 'published'
  where auth.uid() is not null and q.status = 'published' and q.current_version_id is not null
  group by q.paper_id, q.topic_id, q.subject_id;
$$;
revoke all on function public.past_question_counts() from public, anon;
grant execute on function public.past_question_counts() to authenticated;

-- Practice on one topic, or one subject, using only previous-year based questions.
create or replace function public.start_past_attempt(p_topic uuid default null, p_subject uuid default null, p_count int default 20)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare v_uid uuid := auth.uid(); v_attempt uuid; v_track text; v_subject uuid;
begin
  perform check_open_attempts(v_uid);
  p_count := least(greatest(coalesce(p_count, 20), 5), 50);
  select q.track, q.subject_id into v_track, v_subject
  from questions q join papers p on p.id = q.paper_id and p.kind = 'previous_year' and p.status = 'published'
  where q.status = 'published' and q.current_version_id is not null
    and (p_topic is null or q.topic_id = p_topic) and (p_subject is null or q.subject_id = p_subject) limit 1;
  if v_track is null then raise exception 'There are no previous-year questions on this yet'; end if;
  insert into attempts (user_id, mode, track, subject_id, topic_id, negative_marks, purpose)
  values (v_uid, 'practice', v_track, case when p_topic is not null or p_subject is not null then v_subject end, p_topic, false, 'past') returning id into v_attempt;
  insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
  select v_attempt, row_number() over (order by random()), x.vid, x.topic_id, x.subject_id
  from (
    select q.current_version_id as vid, q.topic_id, q.subject_id
    from questions q join papers p on p.id = q.paper_id and p.kind = 'previous_year' and p.status = 'published'
    where q.status = 'published' and q.current_version_id is not null
      and (p_topic is null or q.topic_id = p_topic) and (p_subject is null or q.subject_id = p_subject)
    order by exists (select 1 from attempt_answers aa where aa.user_id = v_uid and aa.question_version_id = q.current_version_id and aa.selected_key is not null), random()
    limit p_count
  ) x;
  return v_attempt;
end;
$$;
revoke all on function public.start_past_attempt(uuid, uuid, int) from public, anon;
grant execute on function public.start_past_attempt(uuid, uuid, int) to authenticated;

-- ---- 4. Trainers: menus, key presses, full forms and confused pairs.
alter table public.drill_results drop constraint if exists drill_results_kind_check;
alter table public.drill_results add constraint drill_results_kind_check
  check (kind in ('typing', 'excel', 'dos', 'shortcuts', 'menus', 'keys', 'fullforms', 'pairs'));

-- ---- 5. Rankings stay hidden until 50 students have finished a test in the last seven days.
create or replace function public.leaderboard_ready()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select count(distinct a.user_id) >= 50
  from attempts a join auth.users u on u.id = a.user_id
  where a.status = 'submitted' and a.submitted_at > now() - interval '7 days' and not coalesce(u.is_anonymous, false);
$$;
revoke all on function public.leaderboard_ready() from public, anon;
grant execute on function public.leaderboard_ready() to authenticated;

-- ---- 6. Daily challenge: AI tools is not in the syllabus, so it appears only for students who chose to study it.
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

  with pool as (
    select q.id, q.current_version_id as vid, q.topic_id, q.subject_id, q.track,
           (q.subject_id = any (v_focus)) as is_focus
    from questions q join subjects s on s.id = q.subject_id
    where q.status = 'published' and q.current_version_id is not null and (s.slug <> 'ai-tools' or q.subject_id = any (v_focus))
  ), focus as (
    select * from pool where is_focus order by md5(v_day::text || id::text) limit 5
  ), trade as (
    select * from pool where track = 'trade' and id not in (select id from focus)
    order by md5(v_day::text || id::text)
    limit greatest(7 - (select count(*) from focus where track = 'trade'), 0)
  ), non as (
    select * from pool where track = 'non_trade' and id not in (select id from focus)
    order by md5(v_day::text || id::text)
    limit greatest(3 - (select count(*) from focus where track = 'non_trade'), 0)
  ), picked as (
    select vid, topic_id, subject_id from focus
    union all select vid, topic_id, subject_id from trade
    union all select vid, topic_id, subject_id from non
  ), ins as (
    insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
    select v_attempt, row_number() over (order by md5(v_day::text || vid::text)), vid, topic_id, subject_id from picked
    returning 1
  )
  select count(*) into v_found from ins;
  if v_found < 5 then raise exception 'not enough questions for a daily challenge yet'; end if;
  return v_attempt;
end;
$$;

-- ---- 7. Real mock results, newest first: total, both sections, and every subject.
create or replace function public.my_mocks(p_limit int default 12)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with mocks as (
    select a.id, a.submitted_at, a.score, a.max_score, a.time_taken_sec, a.unattempted
    from attempts a where a.user_id = auth.uid() and a.track = 'full' and a.status = 'submitted'
    order by a.submitted_at desc limit least(greatest(p_limit, 1), 50)
  ), by_subject as (
    select m.id, s.track, s.id as subject_id, s.name_en, count(*)::int as total,
           count(*) filter (where aa.is_correct)::int as correct, count(*) filter (where aa.selected_key is not null)::int as answered
    from mocks m
    join attempt_questions aq on aq.attempt_id = m.id
    join subjects s on s.id = aq.subject_id
    left join attempt_answers aa on aa.attempt_id = m.id and aa.question_version_id = aq.question_version_id
    group by m.id, s.track, s.id, s.name_en
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', m.id, 'at', m.submitted_at, 'score', m.score, 'max', m.max_score, 'sec', m.time_taken_sec, 'blank', m.unattempted,
    'answered', (select coalesce(sum(b.answered), 0)::int from by_subject b where b.id = m.id),
    'trade', (select coalesce(sum(b.correct), 0)::int from by_subject b where b.id = m.id and b.track = 'trade'),
    'trade_total', (select coalesce(sum(b.total), 0)::int from by_subject b where b.id = m.id and b.track = 'trade'),
    'general', (select coalesce(sum(b.correct), 0)::int from by_subject b where b.id = m.id and b.track = 'non_trade'),
    'general_total', (select coalesce(sum(b.total), 0)::int from by_subject b where b.id = m.id and b.track = 'non_trade'),
    'subjects', (select jsonb_agg(jsonb_build_object('id', b.subject_id, 'name', b.name_en, 'track', b.track, 'correct', b.correct, 'total', b.total)) from by_subject b where b.id = m.id)
  ) order by m.submitted_at desc), '[]'::jsonb)
  from mocks m;
$$;
revoke all on function public.my_mocks(int) from public, anon;
grant execute on function public.my_mocks(int) to authenticated;

-- ---- 8. One row per topic with everything the student has done in it. Used by Home, Learn and the study plan.
create index if not exists attempt_answers_user_idx on public.attempt_answers (user_id);

create or replace function public.topic_overview()
returns table (topic_id uuid, topic_slug text, name_en text, name_hi text, subject_id uuid, subject_slug text, subject_en text, subject_hi text,
  track text, subject_order int, topic_order int, available int, attempted int, correct int, seen int, subtopics int, subtopics_done int, cards int, note_id uuid)
language sql
stable
security definer
set search_path = public
as $$
  with me as (select auth.uid() as uid),
  avail as (
    select q.topic_id as tid, count(*)::int as n from questions q where q.status = 'published' and q.current_version_id is not null group by q.topic_id
  ), seen as (
    select q.topic_id as tid, count(distinct q.id)::int as n
    from attempt_answers aa
    join me on me.uid = aa.user_id
    join attempts a on a.id = aa.attempt_id and a.status = 'submitted'
    join question_versions qv on qv.id = aa.question_version_id
    join questions q on q.id = qv.question_id and q.status = 'published'
    where aa.selected_key is not null
    group by q.topic_id
  ), subs as (
    select st.topic_id as tid, count(*)::int as n, count(p.subtopic_id) filter (where p.status = 'done')::int as done
    from syllabus_subtopics st cross join me left join syllabus_progress p on p.subtopic_id = st.id and p.user_id = me.uid
    group by st.topic_id
  ), deck as (
    select f.topic_id as tid, count(*)::int as n from flashcards f where f.status = 'published' group by f.topic_id
  ), note as (
    select distinct on (n.topic_id) n.topic_id as tid, n.id
    from notes n where n.official and n.status = 'published'
    order by n.topic_id, (n.title like '%: exam notes') desc, n.created_at
  )
  select t.id, t.slug, t.name_en, t.name_hi, s.id, s.slug, s.name_en, s.name_hi, s.track, s.sort_order, t.sort_order,
         coalesce(avail.n, 0), coalesce(ts.attempted, 0), coalesce(ts.correct, 0), coalesce(seen.n, 0),
         coalesce(subs.n, 0), coalesce(subs.done, 0), coalesce(deck.n, 0), note.id
  from topics t
  join subjects s on s.id = t.subject_id
  cross join me
  left join avail on avail.tid = t.id
  left join topic_stats ts on ts.topic_id = t.id and ts.user_id = me.uid
  left join seen on seen.tid = t.id
  left join subs on subs.tid = t.id
  left join deck on deck.tid = t.id
  left join note on note.tid = t.id
  where me.uid is not null
  order by (s.track = 'trade') desc, s.sort_order, t.sort_order;
$$;
revoke all on function public.topic_overview() from public, anon;
grant execute on function public.topic_overview() to authenticated;

-- ---- 9. Everything the home page shows, in one call instead of about fifteen.
create or replace function public.home_data()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_start timestamptz := (now() at time zone 'Asia/Kolkata')::date::timestamp at time zone 'Asia/Kolkata';
begin
  if v_uid is null then return null; end if;
  return jsonb_build_object(
    'today', v_today,
    'today_answered', (
      select count(*)::int from attempts a join attempt_answers aa on aa.attempt_id = a.id
      where a.user_id = v_uid and a.status = 'submitted' and a.submitted_at >= v_start and aa.selected_key is not null),
    'days', (
      select coalesce(jsonb_agg(x.d order by x.d), '[]'::jsonb) from (
        select distinct (a.submitted_at at time zone 'Asia/Kolkata')::date as d from attempts a
        where a.user_id = v_uid and a.status = 'submitted' and a.submitted_at >= v_start - interval '6 days') x),
    'streak', (select jsonb_build_object('current', st.current_streak, 'best', st.best_streak) from user_streaks st where st.user_id = v_uid),
    'open_attempt', (
      select jsonb_build_object('id', a.id, 'mode', a.mode, 'track', a.track, 'purpose', a.purpose, 'title', p.title, 'daily', a.daily_day is not null,
               'total', (select count(*)::int from attempt_questions aq where aq.attempt_id = a.id), 'answered', x.n)
      from attempts a
      left join papers p on p.id = a.paper_id
      cross join lateral (select count(*)::int as n from attempt_answers aa where aa.attempt_id = a.id and aa.selected_key is not null) x
      where a.user_id = v_uid and a.status = 'in_progress' and x.n > 0
        and (a.mode = 'practice' or a.deadline is null or a.deadline > now()) and a.started_at > now() - interval '14 days'
      order by a.started_at desc limit 1),
    'review', public.review_status(),
    'mocks', (
      select jsonb_build_object('n', count(*)::int, 'week', count(*) filter (where a.submitted_at > now() - interval '7 days')::int,
               'last_on', max((a.submitted_at at time zone 'Asia/Kolkata')::date), 'today', count(*) filter (where a.submitted_at >= v_start)::int)
      from attempts a where a.user_id = v_uid and a.track = 'full' and a.status = 'submitted'),
    'daily', public.daily_status(),
    'today_topics', (
      select coalesce(jsonb_agg(jsonb_build_object('topic_id', x.topic_id, 'n', x.n, 'correct', x.c)), '[]'::jsonb) from (
        select aq.topic_id, count(*)::int as n, count(*) filter (where aa.is_correct)::int as c
        from attempts a
        join attempt_questions aq on aq.attempt_id = a.id
        join attempt_answers aa on aa.attempt_id = a.id and aa.question_version_id = aq.question_version_id and aa.selected_key is not null
        where a.user_id = v_uid and a.status = 'submitted' and a.submitted_at >= v_start
        group by aq.topic_id) x),
    'topics', (select coalesce(jsonb_agg(to_jsonb(o)), '[]'::jsonb) from public.topic_overview() o),
    'announcements', (
      select coalesce(jsonb_agg(jsonb_build_object('id', n.id, 'message', n.message) order by n.created_at desc), '[]'::jsonb)
      from (select * from announcements where active order by created_at desc limit 3) n),
    'board_ready', public.leaderboard_ready()
  );
end;
$$;
revoke all on function public.home_data() from public, anon;
grant execute on function public.home_data() to authenticated;

-- These already filter by the signed-in student or by published content, so checking row rules again on every row only slows them.
alter function public.my_dashboard() security definer;
alter function public.my_dashboard_more() security definer;
alter function public.my_weak_topics(int, int) security definer;
alter function public.paper_batch_counts() security definer;
alter function public.practice_counts() security definer;

-- ---- 10. Hindi names for subjects and topics.
update public.subjects s set name_hi = v.hi from (values
  ('os-hardware', 'ऑपरेटिंग सिस्टम और हार्डवेयर'), ('computer-hardware', 'कंप्यूटर हार्डवेयर'), ('networking', 'नेटवर्किंग'),
  ('word-ppt', 'वर्ड और पावरपॉइंट'), ('spreadsheets', 'स्प्रेडशीट (एक्सेल)'), ('mysql', 'डेटाबेस और MySQL'), ('html-css', 'HTML और CSS'),
  ('javascript', 'जावास्क्रिप्ट'), ('ecommerce', 'ई-कॉमर्स'), ('cloud-sdlc', 'क्लाउड और SDLC'), ('cyber-security', 'साइबर सुरक्षा और IT एक्ट'),
  ('ai-tools', 'AI टूल्स'), ('python', 'पायथन'), ('java', 'जावा'), ('general-knowledge', 'सामान्य ज्ञान'), ('reasoning', 'तर्कशक्ति'),
  ('maths-science', 'गणित और विज्ञान'), ('basic-computer', 'कंप्यूटर का सामान्य ज्ञान')
) as v(slug, hi) where s.slug = v.slug and s.name_hi is null;

update public.topics t set name_hi = v.hi from (values
  ('os-hardware', 'windows', 'विंडोज़'), ('os-hardware', 'dos', 'DOS कमांड'), ('os-hardware', 'powershell', 'पावरशेल'), ('os-hardware', 'linux', 'लिनक्स'), ('os-hardware', 'hardware', 'कंप्यूटर हार्डवेयर'),
  ('word-ppt', 'word', 'MS वर्ड'), ('word-ppt', 'presentations', 'प्रेज़ेंटेशन (पावरपॉइंट)'),
  ('spreadsheets', 'basic-formulas', 'मूल बातें और फ़ॉर्मूले'), ('spreadsheets', 'advanced', 'उन्नत स्प्रेडशीट'), ('spreadsheets', 'power-query', 'पावर क्वेरी और पावर BI'),
  ('mysql', 'queries', 'SELECT और जॉइन'), ('mysql', 'ddl-dml', 'DDL, DML और डेटाबेस की अवधारणाएँ'),
  ('networking', 'osi-tcpip', 'OSI और TCP/IP'), ('networking', 'devices', 'नेटवर्क उपकरण और केबल'), ('networking', 'internet', 'इंटरनेट सेवाएँ'),
  ('html-css', 'html', 'HTML'), ('html-css', 'css', 'CSS'), ('javascript', 'basics', 'जावास्क्रिप्ट की मूल बातें'), ('javascript', 'dom', 'DOM और इवेंट'),
  ('ecommerce', 'basics', 'ई-कॉमर्स की मूल बातें'), ('cloud-sdlc', 'cloud', 'क्लाउड कंप्यूटिंग'), ('cloud-sdlc', 'sdlc', 'सॉफ़्टवेयर विकास जीवन चक्र (SDLC)'),
  ('cyber-security', 'security', 'साइबर सुरक्षा'), ('cyber-security', 'it-act', 'IT एक्ट 2000'), ('ai-tools', 'basics', 'AI टूल्स की मूल बातें'),
  ('python', 'basics', 'पायथन की मूल बातें'), ('python', 'control-flow', 'कंट्रोल फ़्लो और फ़ंक्शन'), ('java', 'basics', 'जावा की मूल बातें'), ('java', 'oop', 'जावा में OOP'),
  ('general-knowledge', 'mp-history', 'मध्य प्रदेश सामान्य ज्ञान'), ('general-knowledge', 'india', 'भारत: राजव्यवस्था, अर्थव्यवस्था और विज्ञान'),
  ('reasoning', 'series', 'श्रृंखला और कोडिंग-डिकोडिंग'), ('reasoning', 'logic', 'संबंध, दिशा और कथन'),
  ('maths-science', 'arithmetic', 'अंकगणित'), ('maths-science', 'science', 'सामान्य विज्ञान'),
  ('basic-computer', 'fundamentals', 'कंप्यूटर की मूल बातें'), ('basic-computer', 'networks-web', 'नेटवर्क और वेब'),
  ('computer-hardware', 'fundamentals', 'कंप्यूटर की बुनियादी बातें'), ('computer-hardware', 'data-representation-logic-gates', 'संख्या पद्धति और लॉजिक गेट'),
  ('computer-hardware', 'cpu', 'CPU'), ('computer-hardware', 'memory', 'मेमोरी'), ('computer-hardware', 'storage-devices', 'स्टोरेज डिवाइस'),
  ('computer-hardware', 'motherboard', 'मदरबोर्ड'), ('computer-hardware', 'bios-uefi-cmos-post', 'BIOS, UEFI, CMOS और POST'),
  ('computer-hardware', 'power-smps-ups', 'पावर सप्लाई, SMPS और UPS'), ('computer-hardware', 'ports-connectors', 'पोर्ट और कनेक्टर'),
  ('computer-hardware', 'input-devices', 'इनपुट डिवाइस'), ('computer-hardware', 'output-devices', 'आउटपुट डिवाइस'), ('computer-hardware', 'network-hardware', 'नेटवर्क हार्डवेयर'),
  ('computer-hardware', 'laptops-mobile', 'लैपटॉप और मोबाइल'), ('computer-hardware', 'pc-assembly', 'PC असेंबली'), ('computer-hardware', 'preventive-maintenance', 'नियमित रखरखाव'),
  ('computer-hardware', 'troubleshooting', 'खराबी खोजना और सुधारना'), ('computer-hardware', 'safety-first-aid-ewaste', 'सुरक्षा, प्राथमिक उपचार और ई-कचरा'),
  ('computer-hardware', 'tools-lab-equipment', 'औज़ार और लैब उपकरण')
) as v(subject_slug, slug, hi), public.subjects s
where s.id = t.subject_id and s.slug = v.subject_slug and t.slug = v.slug and t.name_hi is null;

-- ---- 11. The first bookmarks table was replaced by question_bookmarks in 0031 and the app has never used it since.
--          It goes only if it is empty, so nothing can be lost.
do $$
begin
  if to_regclass('public.bookmarks') is not null then
    if not exists (select 1 from public.bookmarks) then drop table public.bookmarks; end if;
  end if;
end $$;

-- Functions replaced above keep the rights they had; this repeats them for a database built from scratch.
revoke all on function public.admin_save_question(uuid, uuid, jsonb, boolean), public.admin_search_questions(text, uuid, text, int, int), public.admin_find_duplicates(jsonb), public.start_daily_attempt() from public, anon;
grant execute on function public.admin_save_question(uuid, uuid, jsonb, boolean), public.admin_search_questions(text, uuid, text, int, int), public.admin_find_duplicates(jsonb), public.start_daily_attempt() to authenticated;

insert into public.schema_updates (name, ran_at) values ('0035_plan_hindi_home', now()) on conflict (name) do nothing;
