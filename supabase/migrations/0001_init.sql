-- MP ITI TO (COPA) prep platform: core schema, row-level security and grading.
-- Answer keys live in question_keys, which has NO policy for users. Grading runs in
-- security-definer functions, so keys never reach the browser before submission.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- reference data
create table exams (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null
);

create table trades (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references exams(id) on delete cascade,
  slug text not null unique,
  name text not null
);

create table subjects (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references exams(id) on delete cascade,
  trade_id uuid references trades(id) on delete cascade,   -- null = shared (non-trade)
  track text not null check (track in ('trade', 'non_trade')),
  slug text not null,
  name_en text not null,
  name_hi text,
  sort_order int not null default 0,
  unique (exam_id, track, slug)
);

create table topics (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references subjects(id) on delete cascade,
  slug text not null,
  name_en text not null,
  name_hi text,
  syllabus_ref text,                                        -- CTS 3.0 outcome or notice clause
  sort_order int not null default 0,
  unique (subject_id, slug)
);

-- ---------------------------------------------------------------- users
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  language text not null default 'en' check (language in ('en', 'hi')),
  target_exam_id uuid references exams(id),
  target_date date,
  created_at timestamptz not null default now()
);

-- Users must not be able to promote themselves. Supabase grants table-level UPDATE by default,
-- so revoke the table privilege and grant back only the columns users may edit.
revoke update on profiles from authenticated, anon;
grant update (display_name, language, target_exam_id, target_date) on profiles to authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- question bank
create table questions (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references exams(id) on delete cascade,
  track text not null check (track in ('trade', 'non_trade')),
  subject_id uuid not null references subjects(id) on delete cascade,
  topic_id uuid not null references topics(id) on delete cascade,
  status text not null default 'draft' check (status in ('draft', 'published', 'retired')),
  source text,
  source_year int,
  difficulty int not null default 2 check (difficulty between 1 and 3),
  current_version_id uuid,
  created_at timestamptz not null default now()
);

create table question_versions (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references questions(id) on delete cascade,
  version int not null,
  stem_en text not null,
  stem_hi text,
  options jsonb not null,            -- [{"key":"A","en":"...","hi":"..."}, ...]
  image_url text,
  marks numeric not null default 1,
  negative_marks numeric not null default 0.25,
  created_at timestamptz not null default now(),
  unique (question_id, version)
);

alter table questions
  add constraint questions_current_version_fk
  foreign key (current_version_id) references question_versions(id);

create table question_keys (
  question_version_id uuid primary key references question_versions(id) on delete cascade,
  correct_key text not null,
  explanation_en text,
  explanation_hi text
);

create table question_reports (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references questions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'accepted', 'dismissed')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- attempts
create table attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null check (mode in ('exam', 'practice')),
  track text not null check (track in ('trade', 'non_trade')),
  subject_id uuid references subjects(id),
  topic_id uuid references topics(id),
  status text not null default 'in_progress' check (status in ('in_progress', 'submitted')),
  negative_marks boolean not null default false,
  duration_sec int,                  -- exam mode only
  started_at timestamptz not null default now(),
  deadline timestamptz,              -- exam mode only; server clock
  submitted_at timestamptz,
  time_taken_sec int,
  score numeric,
  max_score numeric,
  correct int,
  incorrect int,
  unattempted int,
  accuracy numeric
);

create index attempts_user_submitted_idx on attempts (user_id, submitted_at desc);

create table attempt_questions (
  attempt_id uuid not null references attempts(id) on delete cascade,
  position int not null,
  question_version_id uuid not null references question_versions(id),
  topic_id uuid not null references topics(id),
  subject_id uuid not null references subjects(id),
  primary key (attempt_id, position),
  unique (attempt_id, question_version_id)
);

create table attempt_answers (
  attempt_id uuid not null references attempts(id) on delete cascade,
  question_version_id uuid not null references question_versions(id),
  user_id uuid not null references auth.users(id) on delete cascade,
  selected_key text,
  marked_for_review boolean not null default false,
  time_spent_ms int not null default 0,
  is_correct boolean,
  updated_at timestamptz not null default now(),
  primary key (attempt_id, question_version_id)
);

create table topic_stats (
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id uuid not null references topics(id) on delete cascade,
  attempted int not null default 0,
  correct int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, topic_id)
);

create table bookmarks (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references questions(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

-- ---------------------------------------------------------------- row-level security
alter table exams enable row level security;
alter table trades enable row level security;
alter table subjects enable row level security;
alter table topics enable row level security;
alter table profiles enable row level security;
alter table questions enable row level security;
alter table question_versions enable row level security;
alter table question_keys enable row level security;
alter table question_reports enable row level security;
alter table attempts enable row level security;
alter table attempt_questions enable row level security;
alter table attempt_answers enable row level security;
alter table topic_stats enable row level security;
alter table bookmarks enable row level security;

-- Reference data: any signed-in user can read.
create policy exams_read on exams for select to authenticated using (true);
create policy trades_read on trades for select to authenticated using (true);
create policy subjects_read on subjects for select to authenticated using (true);
create policy topics_read on topics for select to authenticated using (true);
create policy subjects_admin on subjects for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy topics_admin on topics for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Profiles: own row only.
create policy profiles_own_select on profiles for select to authenticated using (id = auth.uid());
create policy profiles_own_insert on profiles for insert to authenticated with check (id = auth.uid());
create policy profiles_own_update on profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Questions: users see published only; admins manage all.
create policy questions_read on questions for select to authenticated using (status = 'published');
create policy questions_admin on questions for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy question_versions_read on question_versions for select to authenticated using (
  exists (select 1 from questions q where q.id = question_versions.question_id and q.status = 'published')
);
create policy question_versions_admin on question_versions for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- question_keys: deliberately no user policy. Admins may manage keys.
create policy question_keys_admin on question_keys for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy question_reports_own_insert on question_reports for insert to authenticated with check (user_id = auth.uid());
create policy question_reports_own_select on question_reports for select to authenticated using (user_id = auth.uid());
create policy question_reports_admin on question_reports for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Attempts: own rows; users cannot update or delete them (submit_attempt does that).
create policy attempts_own_select on attempts for select to authenticated using (user_id = auth.uid());
create policy attempts_own_insert on attempts for insert to authenticated with check (user_id = auth.uid() and status = 'in_progress');

create policy attempt_questions_own_select on attempt_questions for select to authenticated using (
  exists (select 1 from attempts a where a.id = attempt_questions.attempt_id and a.user_id = auth.uid())
);

-- Answers: writable only while the attempt is open and before its deadline (plus a 5 s grace),
-- and only for questions that belong to that attempt.
create policy attempt_answers_own_select on attempt_answers for select to authenticated using (user_id = auth.uid());
create policy attempt_answers_own_write on attempt_answers for all to authenticated
  using (
    user_id = auth.uid() and exists (
      select 1 from attempts a
      where a.id = attempt_answers.attempt_id and a.user_id = auth.uid() and a.status = 'in_progress'
        and (a.deadline is null or now() <= a.deadline + interval '5 seconds')
    )
  )
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from attempts a
      where a.id = attempt_answers.attempt_id and a.user_id = auth.uid() and a.status = 'in_progress'
        and (a.deadline is null or now() <= a.deadline + interval '5 seconds')
    )
    and exists (
      select 1 from attempt_questions aq
      where aq.attempt_id = attempt_answers.attempt_id and aq.question_version_id = attempt_answers.question_version_id
    )
  );

create policy topic_stats_own_select on topic_stats for select to authenticated using (user_id = auth.uid());

create policy bookmarks_own on bookmarks for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------- functions
-- Start an attempt: picks published questions server-side and freezes their versions.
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
  v_duration int;
  v_found int;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if p_mode not in ('exam', 'practice') then raise exception 'bad mode'; end if;
  if p_track not in ('trade', 'non_trade') then raise exception 'bad track'; end if;
  if p_count is null or p_count < 1 or p_count > 100 then raise exception 'count must be 1-100'; end if;

  v_duration := case when p_mode = 'exam' then p_count * 72 else null end;   -- 72 s per question

  insert into attempts (user_id, mode, track, subject_id, topic_id, negative_marks, duration_sec, deadline)
  values (
    v_uid, p_mode, p_track, p_subject_id, p_topic_id, p_negative, v_duration,
    case when v_duration is null then null else now() + make_interval(secs => v_duration) end
  )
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

  return v_attempt;
end;
$$;

-- Reveal the key and explanation for one question in a practice attempt (untimed, optional feedback).
create or replace function public.reveal_answer(p_attempt uuid, p_question_version uuid)
returns table (correct_key text, explanation_en text, explanation_hi text)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from attempts a
    where a.id = p_attempt and a.user_id = auth.uid() and a.mode = 'practice'
  ) then
    raise exception 'feedback is only available in practice attempts you own';
  end if;
  if not exists (
    select 1 from attempt_questions aq
    where aq.attempt_id = p_attempt and aq.question_version_id = p_question_version
  ) then
    raise exception 'question is not part of this attempt';
  end if;
  return query
    select qk.correct_key, qk.explanation_en, qk.explanation_hi
    from question_keys qk where qk.question_version_id = p_question_version;
end;
$$;

-- Grade an attempt. Idempotent: a submitted attempt returns its stored totals.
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

  with graded as (
    select
      aq.question_version_id as vid,
      aq.topic_id,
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
    set is_correct = g.is_correct, updated_at = now()
    from graded g
    where ans.attempt_id = p_attempt and ans.question_version_id = g.vid and g.selected_key is not null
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

-- Results: keys and explanations are returned only after the attempt is submitted.
create or replace function public.get_result(p_attempt uuid)
returns table (
  question_no int,
  question_version_id uuid,
  stem_en text,
  stem_hi text,
  options jsonb,
  selected_key text,
  correct_key text,
  explanation_en text,
  explanation_hi text,
  is_correct boolean,
  topic_name_en text
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from attempts a
    where a.id = p_attempt and a.user_id = auth.uid() and a.status = 'submitted'
  ) then
    raise exception 'result not available until the attempt is submitted';
  end if;
  return query
    select aq.position, aq.question_version_id, qv.stem_en, qv.stem_hi, qv.options,
           aa.selected_key, qk.correct_key, qk.explanation_en, qk.explanation_hi,
           (aa.selected_key is not null and aa.selected_key = qk.correct_key),
           t.name_en
    from attempt_questions aq
    join question_versions qv on qv.id = aq.question_version_id
    join question_keys qk on qk.question_version_id = aq.question_version_id
    join topics t on t.id = aq.topic_id
    left join attempt_answers aa
      on aa.attempt_id = aq.attempt_id and aa.question_version_id = aq.question_version_id
    where aq.attempt_id = p_attempt
    order by aq.position;
end;
$$;

-- Lock down function execution to signed-in users only.
revoke execute on function public.start_attempt(text, uuid, uuid, text, int, boolean) from public, anon;
revoke execute on function public.reveal_answer(uuid, uuid) from public, anon;
revoke execute on function public.submit_attempt(uuid) from public, anon;
revoke execute on function public.get_result(uuid) from public, anon;
grant execute on function public.start_attempt(text, uuid, uuid, text, int, boolean) to authenticated;
grant execute on function public.reveal_answer(uuid, uuid) to authenticated;
grant execute on function public.submit_attempt(uuid) to authenticated;
grant execute on function public.get_result(uuid) to authenticated;
