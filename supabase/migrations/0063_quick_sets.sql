-- Quick sets: a short set of questions in a popup (15 by default), switched on in the profile.
-- Questions come from the topics the student is studying now, most of all from the ones with mistakes:
-- 1. questions they got wrong there and have not yet got right twice,
-- 2. new questions from those topics, weakest topic first,
-- 3. questions they last got right there, oldest first,
-- 4. then new questions from weak topics elsewhere and their focus subjects.
-- Each set is an ordinary untimed practice test (purpose 'quickset'), so answers count in Progress and revision.
-- Safe to run again.

alter table public.profiles add column if not exists quick_sets boolean not null default false;
alter table public.profiles add column if not exists quick_set_size smallint not null default 15;
alter table public.profiles drop constraint if exists profiles_quick_set_size_chk;
alter table public.profiles add constraint profiles_quick_set_size_chk check (quick_set_size between 5 and 30);
grant update (quick_sets, quick_set_size) on public.profiles to authenticated;

alter table public.attempts drop constraint if exists attempts_purpose_chk;
alter table public.attempts add constraint attempts_purpose_chk
  check (purpose in ('review', 'mistakes', 'saved', 'quiz', 'past', 'official', 'bonus', 'scenario', 'challenge', 'rehearsal', 'quickset'));

-- ---- 1. The questions for a new set, in the order above.
create or replace function public.quick_set_questions(p_uid uuid, p_count int)
returns table (pos int, vid uuid, topic_id uuid, subject_id uuid, tier int)
language sql
stable
security definer
set search_path = public
as $$
  with me as (
    select coalesce(p.focus_subjects, '{}') as focus, (now() at time zone 'Asia/Kolkata')::date as today
    from profiles p where p.id = p_uid
  ), answered as (
    select q.id as question_id, q.topic_id, max(aa.updated_at) as at
    from attempt_answers aa
    join question_versions qv on qv.id = aa.question_version_id
    join questions q on q.id = qv.question_id
    where aa.user_id = p_uid and aa.selected_key is not null
    group by q.id, q.topic_id
  ), mistakes as (
    select r.item_id as question_id, r.topic_id, r.due_on
    from review_items r
    where r.user_id = p_uid and r.kind = 'question' and r.reason = 'wrong' and r.step < 2 and r.due_on is not null
  ), current_topics as (
    -- Studied in the last 14 days, or a topic of a focus subject the student has started.
    select distinct a.topic_id from answered a where a.at > now() - interval '14 days'
    union
    select ts.topic_id from topic_stats ts join topics t on t.id = ts.topic_id, me
    where ts.user_id = p_uid and ts.attempted > 0 and t.subject_id = any (me.focus)
  ), topic_weight as (
    -- Lower is weaker: accuracy in the topic, pulled down by each open mistake.
    select ct.topic_id,
           coalesce(ts.correct::numeric / nullif(ts.attempted, 0), 0.5)
             - 0.05 * (select count(*) from mistakes m where m.topic_id = ct.topic_id) as w
    from current_topics ct left join topic_stats ts on ts.user_id = p_uid and ts.topic_id = ct.topic_id
  ), weak_anywhere as (
    select ts.topic_id from topic_stats ts where ts.user_id = p_uid and ts.attempted >= 10 and ts.correct * 100 < 80 * ts.attempted
  ), pool as (
    select q.id, q.current_version_id as vid, q.topic_id, q.subject_id,
      case
        when m.question_id is not null and tw.topic_id is not null then 1
        when a.question_id is null and tw.topic_id is not null then 2
        when tw.topic_id is not null then 3
        when m.question_id is not null then 4
        when a.question_id is null and (q.topic_id in (select topic_id from weak_anywhere) or q.subject_id = any (me.focus)) then 5
        else null
      end as tier,
      tw.w, m.due_on, a.at
    from questions q
    join subjects s on s.id = q.subject_id
    cross join me
    left join topic_weight tw on tw.topic_id = q.topic_id
    left join mistakes m on m.question_id = q.id
    left join answered a on a.question_id = q.id
    where q.status = 'published' and q.current_version_id is not null
      and (s.slug <> 'ai-tools' or q.subject_id = any (me.focus))
      and not in_open_exam(p_uid, q.current_version_id)
  ), ranked as (
    select p.*, row_number() over (
      order by p.tier,
               case when p.tier = 1 then (p.due_on <= (select today from me))::int end desc,
               p.w nulls last,
               case when p.tier = 3 then p.at end nulls last,
               random()) as rk,
           row_number() over (partition by p.tier = 1 order by p.due_on, random()) as mistake_rk
    from pool p where p.tier is not null
  ), picked as (
    -- Mistakes fill at most two thirds of the set, so every set also has new questions when there are any.
    select * from ranked
    where not (tier = 1 and mistake_rk > greatest(ceil(p_count * 2.0 / 3)::int, 1))
    order by rk limit p_count
  )
  select (row_number() over (order by md5(p.vid::text || clock_timestamp()::text)))::int, p.vid, p.topic_id, p.subject_id, p.tier
  from picked p;
$$;
revoke all on function public.quick_set_questions(uuid, int) from public, anon, authenticated;

-- ---- 2. The set to show now: an unfinished one from the last two days, or a new one. Answers stay hidden until picked.
create or replace function public.quick_set(p_new boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_size int;
  v_attempt uuid;
  v_found int;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  select quick_set_size into v_size from profiles where id = v_uid;
  v_size := least(greatest(coalesce(v_size, 15), 5), 30);

  if not p_new then
    select id into v_attempt from attempts
    where user_id = v_uid and purpose = 'quickset' and status = 'in_progress' and started_at > now() - interval '2 days'
    order by started_at desc limit 1;
  end if;

  if v_attempt is null then
    perform check_open_attempts(v_uid);
    -- A set left half done is closed first, so its answers still count.
    for v_attempt in
      select id from attempts where user_id = v_uid and purpose = 'quickset' and status = 'in_progress'
    loop
      perform submit_attempt(v_attempt);
    end loop;
    v_attempt := null;

    insert into attempts (user_id, mode, track, negative_marks, purpose)
    values (v_uid, 'practice', 'trade', false, 'quickset')
    returning id into v_attempt;
    insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
    select v_attempt, x.pos, x.vid, x.topic_id, x.subject_id from quick_set_questions(v_uid, v_size) x;
    get diagnostics v_found = row_count;
    if v_found < 3 then raise exception 'Not enough questions for a quick set yet. Practise a topic first.'; end if;
  end if;

  return (
    select jsonb_build_object('attempt', v_attempt, 'size', v_size, 'questions', jsonb_agg(jsonb_build_object(
      'pos', aq.position, 'vid', qv.id, 'stem_en', qv.stem_en, 'stem_hi', qv.stem_hi, 'hi_status', qv.hi_status,
      'options', qv.options, 'topic_en', t.name_en, 'topic_hi', t.name_hi,
      'picked', aq.revealed_key,
      'correct_key', case when aq.revealed_at is not null then qk.correct_key end,
      'explanation_en', case when aq.revealed_at is not null then qk.explanation_en end,
      'explanation_hi', case when aq.revealed_at is not null then qk.explanation_hi end,
      'mistake', exists (select 1 from review_items r where r.user_id = v_uid and r.kind = 'question' and r.item_id = q.id and r.reason = 'wrong')
    ) order by aq.position))
    from attempt_questions aq
    join question_versions qv on qv.id = aq.question_version_id
    join questions q on q.id = qv.question_id
    join topics t on t.id = aq.topic_id
    join question_keys qk on qk.question_version_id = qv.id
    where aq.attempt_id = v_attempt);
end;
$$;

-- ---- 3. Saves one answer and shows the right one. The last answer marks the set.
create or replace function public.quick_answer(p_attempt uuid, p_vid uuid, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_left int;
  v_result jsonb;
  k record;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if coalesce(p_key, '') = '' then raise exception 'pick an option'; end if;
  if not exists (select 1 from attempts where id = p_attempt and user_id = v_uid and purpose = 'quickset' and status = 'in_progress') then
    raise exception 'This set is already finished';
  end if;
  select * into k from reveal_answer(p_attempt, p_vid, p_key);
  select count(*)::int into v_left
  from attempt_questions aq where aq.attempt_id = p_attempt and aq.revealed_at is null;
  if v_left = 0 then v_result := submit_attempt(p_attempt); end if;
  return jsonb_build_object('picked', k.locked_key, 'correct_key', k.correct_key,
    'explanation_en', k.explanation_en, 'explanation_hi', k.explanation_hi, 'left', v_left, 'result', v_result);
end;
$$;

revoke all on function public.quick_set(boolean), public.quick_answer(uuid, uuid, text) from public, anon;
grant execute on function public.quick_set(boolean), public.quick_answer(uuid, uuid, text) to authenticated;

insert into public.schema_updates (name, ran_at) values ('0063_quick_sets', now()) on conflict (name) do nothing;
