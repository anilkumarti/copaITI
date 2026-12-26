-- Quick sets, round 2. Safe to run again.
-- * A set can be on one topic (chips in the popup, a button on each topic page).
-- * Each question says why it was picked: an old mistake, new, or seen before, with the topic's accuracy.
-- * "Try the ones you missed again" makes a new set of the wrong and unanswered questions.
-- * The header button shows how many old mistakes are waiting.
-- * With the exam-pace timer, a question whose time runs out is saved as not answered.
-- * How often the set opens by itself, and an evening phone reminder (with the streak reminder run).

alter table public.profiles add column if not exists quick_set_every text not null default 'visit';
alter table public.profiles drop constraint if exists profiles_quick_set_every_chk;
alter table public.profiles add constraint profiles_quick_set_every_chk check (quick_set_every in ('visit', '3h', 'day'));
alter table public.profiles add column if not exists quick_set_remind boolean not null default false;
grant update (quick_set_every, quick_set_remind) on public.profiles to authenticated;

alter table public.push_queue drop constraint if exists push_queue_kind_check;
alter table public.push_queue add constraint push_queue_kind_check check (kind in ('challenge', 'streak', 'test', 'quickset'));

-- ---- 1. The topics a student is studying now: practised in the last 14 days, or started in a focus subject.
create or replace function public.quick_current_topics(p_uid uuid)
returns table (topic_id uuid, attempted int, correct int, mistakes int)
language sql
stable
security definer
set search_path = public
as $$
  with recent as (
    select distinct q.topic_id
    from attempt_answers aa
    join question_versions qv on qv.id = aa.question_version_id
    join questions q on q.id = qv.question_id
    where aa.user_id = p_uid and aa.selected_key is not null and aa.updated_at > now() - interval '14 days'
    union
    select ts.topic_id from topic_stats ts join topics t on t.id = ts.topic_id join profiles p on p.id = p_uid
    where ts.user_id = p_uid and ts.attempted > 0 and t.subject_id = any (coalesce(p.focus_subjects, '{}'))
  )
  select r.topic_id, coalesce(ts.attempted, 0), coalesce(ts.correct, 0),
         (select count(*)::int from review_items ri
          where ri.user_id = p_uid and ri.kind = 'question' and ri.reason = 'wrong' and ri.step < 2 and ri.due_on is not null and ri.topic_id = r.topic_id)
  from recent r left join topic_stats ts on ts.user_id = p_uid and ts.topic_id = r.topic_id;
$$;
revoke all on function public.quick_current_topics(uuid) from public, anon, authenticated;

-- ---- 2. Picking, as in 0063, with an optional topic. With a topic, only that topic's questions are used.
drop function if exists public.quick_set_questions(uuid, int);
create or replace function public.quick_set_questions(p_uid uuid, p_count int, p_topic uuid default null)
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
    select q.id as question_id, max(aa.updated_at) as at
    from attempt_answers aa
    join question_versions qv on qv.id = aa.question_version_id
    join questions q on q.id = qv.question_id
    where aa.user_id = p_uid and aa.selected_key is not null
    group by q.id
  ), mistakes as (
    select r.item_id as question_id, r.topic_id, r.due_on
    from review_items r
    where r.user_id = p_uid and r.kind = 'question' and r.reason = 'wrong' and r.step < 2 and r.due_on is not null
  ), current_topics as (
    select c.topic_id, c.attempted, c.correct from quick_current_topics(p_uid) c where p_topic is null
    union all
    select p_topic, coalesce(ts.attempted, 0), coalesce(ts.correct, 0)
    from (select 1) one left join topic_stats ts on ts.user_id = p_uid and ts.topic_id = p_topic where p_topic is not null
  ), topic_weight as (
    -- Lower is weaker: accuracy in the topic, pulled down by each open mistake.
    select ct.topic_id,
           coalesce(ct.correct::numeric / nullif(ct.attempted, 0), 0.5)
             - 0.05 * (select count(*) from mistakes m where m.topic_id = ct.topic_id) as w
    from current_topics ct
  ), weak_anywhere as (
    select ts.topic_id from topic_stats ts where ts.user_id = p_uid and ts.attempted >= 10 and ts.correct * 100 < 80 * ts.attempted
  ), pool as (
    select q.id, q.current_version_id as vid, q.topic_id, q.subject_id,
      case
        when m.question_id is not null and tw.topic_id is not null then 1
        when a.question_id is null and tw.topic_id is not null then 2
        when tw.topic_id is not null then 3
        when p_topic is not null then null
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
      and (p_topic is null or q.topic_id = p_topic)
      and (s.slug <> 'ai-tools' or q.subject_id = any (me.focus) or q.topic_id = p_topic)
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
revoke all on function public.quick_set_questions(uuid, int, uuid) from public, anon, authenticated;

-- ---- 3. A set as the popup shows it: questions (answers hidden until picked), why each was picked, and topic chips.
create or replace function public.quick_set_json(p_uid uuid, p_attempt uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'attempt', a.id,
    'size', (select quick_set_size from profiles where id = p_uid),
    'topic', a.topic_id,
    'topic_name', (select name_en from topics where id = a.topic_id),
    'questions', (
      select jsonb_agg(jsonb_build_object(
        'pos', aq.position, 'vid', qv.id, 'stem_en', qv.stem_en, 'stem_hi', qv.stem_hi, 'hi_status', qv.hi_status,
        'options', qv.options, 'topic_id', aq.topic_id, 'topic_en', t.name_en, 'topic_hi', t.name_hi,
        'picked', aq.revealed_key,
        'correct_key', case when aq.revealed_at is not null then qk.correct_key end,
        'explanation_en', case when aq.revealed_at is not null then qk.explanation_en end,
        'explanation_hi', case when aq.revealed_at is not null then qk.explanation_hi end,
        'mistake', exists (select 1 from review_items r where r.user_id = p_uid and r.kind = 'question' and r.item_id = q.id and r.reason = 'wrong'
                           and (r.created_at < a.started_at)),
        'seen', exists (select 1 from attempt_answers x join question_versions xv on xv.id = x.question_version_id
                        where x.user_id = p_uid and xv.question_id = q.id and x.attempt_id <> a.id and x.selected_key is not null),
        'topic_pct', (select case when ts.attempted > 0 then round(100.0 * ts.correct / ts.attempted)::int end
                      from topic_stats ts where ts.user_id = p_uid and ts.topic_id = aq.topic_id)
      ) order by aq.position)
      from attempt_questions aq
      join question_versions qv on qv.id = aq.question_version_id
      join questions q on q.id = qv.question_id
      join topics t on t.id = aq.topic_id
      join question_keys qk on qk.question_version_id = qv.id
      where aq.attempt_id = a.id),
    'topics', coalesce((
      select jsonb_agg(jsonb_build_object('id', c.topic_id, 'name', t.name_en, 'name_hi', t.name_hi, 'mistakes', c.mistakes,
               'pct', case when c.attempted > 0 then round(100.0 * c.correct / c.attempted)::int end)
             order by c.mistakes desc, (c.correct::numeric / nullif(c.attempted, 0)) nulls last)
      from (select * from quick_current_topics(p_uid) order by mistakes desc, (correct::numeric / nullif(attempted, 0)) nulls last limit 8) c
      join topics t on t.id = c.topic_id), '[]'::jsonb))
  from attempts a where a.id = p_attempt and a.user_id = p_uid;
$$;
revoke all on function public.quick_set_json(uuid, uuid) from public, anon, authenticated;

-- Makes a new set and closes any half-done one first, so its answers still count.
create or replace function public.quick_set_new(p_uid uuid, p_topic uuid, p_vids uuid[])
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_size int;
  v_attempt uuid;
  v_found int;
  v_subject uuid;
begin
  perform check_open_attempts(p_uid);
  for v_attempt in select id from attempts where user_id = p_uid and purpose = 'quickset' and status = 'in_progress' loop
    perform submit_attempt(v_attempt);
  end loop;
  select least(greatest(coalesce(quick_set_size, 15), 5), 30) into v_size from profiles where id = p_uid;
  v_size := coalesce(v_size, 15);
  select subject_id into v_subject from topics where id = p_topic;

  insert into attempts (user_id, mode, track, negative_marks, purpose, topic_id, subject_id)
  values (p_uid, 'practice', 'trade', false, 'quickset', p_topic, v_subject)
  returning id into v_attempt;
  if p_vids is not null then
    insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
    select v_attempt, row_number() over (order by random()), q.current_version_id, q.topic_id, q.subject_id
    from questions q
    where q.current_version_id = any (p_vids) and q.status = 'published' and not in_open_exam(p_uid, q.current_version_id);
  else
    insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
    select v_attempt, x.pos, x.vid, x.topic_id, x.subject_id from quick_set_questions(p_uid, v_size, p_topic) x;
  end if;
  get diagnostics v_found = row_count;
  if v_found < (case when p_vids is not null then 1 else 3 end) then
    raise exception '%', case when p_topic is not null then 'Not enough questions in this topic yet.'
                              when p_vids is not null then 'Nothing to try again.'
                              else 'Not enough questions for a quick set yet. Practise a topic first.' end;
  end if;
  return v_attempt;
end;
$$;
revoke all on function public.quick_set_new(uuid, uuid, uuid[]) from public, anon, authenticated;

-- The set to show now: the unfinished one from the last two days, or a new one (on one topic when given).
drop function if exists public.quick_set(boolean);
create or replace function public.quick_set(p_new boolean default false, p_topic uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_attempt uuid;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if not p_new and p_topic is null then
    select id into v_attempt from attempts
    where user_id = v_uid and purpose = 'quickset' and status = 'in_progress' and started_at > now() - interval '2 days'
    order by started_at desc limit 1;
  end if;
  if v_attempt is null then v_attempt := quick_set_new(v_uid, p_topic, null); end if;
  return quick_set_json(v_uid, v_attempt);
end;
$$;

-- A new set of the questions missed (wrong or not answered) in a finished set.
create or replace function public.quick_retry(p_attempt uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_vids uuid[];
  v_new uuid;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if not exists (select 1 from attempts where id = p_attempt and user_id = v_uid and purpose = 'quickset' and status = 'submitted') then
    raise exception 'Finish the set first';
  end if;
  select array_agg(aq.question_version_id) into v_vids
  from attempt_questions aq join question_keys qk on qk.question_version_id = aq.question_version_id
  where aq.attempt_id = p_attempt and aq.revealed_key is distinct from qk.correct_key;
  if v_vids is null then raise exception 'Nothing to try again.'; end if;
  v_new := quick_set_new(v_uid, null, v_vids); -- its own statement, so the new set is visible below
  return quick_set_json(v_uid, v_new);
end;
$$;

-- ---- 4. Saves one answer and shows the right one. No option means the time ran out: saved as not answered.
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
  if not exists (select 1 from attempts where id = p_attempt and user_id = v_uid and purpose = 'quickset' and status = 'in_progress') then
    raise exception 'This set is already finished';
  end if;
  select * into k from reveal_answer(p_attempt, p_vid, nullif(p_key, ''));
  select count(*)::int into v_left from attempt_questions aq where aq.attempt_id = p_attempt and aq.revealed_at is null;
  if v_left = 0 then v_result := submit_attempt(p_attempt); end if;
  return jsonb_build_object('picked', k.locked_key, 'correct_key', k.correct_key,
    'explanation_en', k.explanation_en, 'explanation_hi', k.explanation_hi, 'left', v_left, 'result', v_result);
end;
$$;

-- ---- 5. The number on the header button: old mistakes not yet fixed.
create or replace function public.quick_badge()
returns int
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::int from review_items r join questions q on q.id = r.item_id
  where r.user_id = auth.uid() and r.kind = 'question' and r.reason = 'wrong' and r.step < 2 and r.due_on is not null
    and q.status = 'published' and q.current_version_id is not null;
$$;

-- ---- 6. Evening reminder, queued by the same daily run as the streak reminder. One message a day at most:
-- skipped when a streak reminder was queued, when a quick set was already started today, or with nothing to practise.
create or replace function public.push_queue_quicksets(p_key text)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_n int;
begin
  if not public.server_key_ok(p_key) then raise exception 'not allowed'; end if;
  insert into push_queue (user_id, kind, title, body, url, tag)
  select p.id, 'quickset', 'Your quick set is ready',
    p.quick_set_size || ' questions' ||
      coalesce(' from ' || (select t.name_en from quick_current_topics(p.id) c join topics t on t.id = c.topic_id
                             order by c.mistakes desc, (c.correct::numeric / nullif(c.attempted, 0)) nulls last limit 1) || ' and your other topics', '') ||
      '. About ' || greatest(p.quick_set_size / 5, 1) || ' minutes.',
    '/dashboard?quickset=1', 'quickset'
  from profiles p
  where p.quick_set_remind
    and exists (select 1 from push_subscriptions s where s.user_id = p.id)
    and exists (select 1 from quick_current_topics(p.id))
    and not exists (select 1 from attempts a where a.user_id = p.id and a.purpose = 'quickset' and (a.started_at at time zone 'Asia/Kolkata')::date = v_today)
    and not exists (select 1 from push_queue q where q.user_id = p.id and q.kind in ('quickset', 'streak') and q.created_at > now() - interval '20 hours');
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;

-- Sending: quick set reminders go to every device of the student (they asked for them in the profile).
create or replace function public.push_take(p_key text, p_user uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare v jsonb;
begin
  if not public.server_key_ok(p_key) then raise exception 'not allowed'; end if;
  delete from push_queue where (sent_at is not null and sent_at < now() - interval '14 days')
    or (sent_at is null and created_at < now() - interval '2 days');
  with taken as (
    update push_queue q set sent_at = now()
    where q.id in (select id from push_queue where sent_at is null and (p_user is null or user_id = p_user)
                   order by created_at limit 200 for update skip locked)
    returning q.*
  )
  select coalesce(jsonb_agg(jsonb_build_object(
      'title', t.title, 'body', t.body, 'url', t.url, 'tag', t.tag,
      'endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth)), '[]'::jsonb)
    into v
  from taken t join push_subscriptions s on s.user_id = t.user_id
   and (t.kind = 'test' or (t.kind = 'challenge' and s.challenges) or (t.kind = 'streak' and s.streak)
        or t.kind = 'quickset'); -- asked for in the profile, so every device of the student gets it
  return v;
end;
$$;

revoke all on function public.quick_set(boolean, uuid), public.quick_retry(uuid), public.quick_answer(uuid, uuid, text), public.quick_badge() from public, anon;
grant execute on function public.quick_set(boolean, uuid), public.quick_retry(uuid), public.quick_answer(uuid, uuid, text), public.quick_badge() to authenticated;
revoke all on function public.push_queue_quicksets(text) from public;
grant execute on function public.push_queue_quicksets(text) to anon, authenticated;

insert into public.schema_updates (name, ran_at) values ('0064_quick_sets_more', now()) on conflict (name) do nothing;
