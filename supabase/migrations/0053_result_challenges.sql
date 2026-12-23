-- "Beat my score": a challenge made from a test the sender has already finished.
--  * The friend gets exactly the same questions in the same order, with the same marking.
--  * The sender's finished test is their side of the challenge (challenges.source_attempt_id), so they do not take it again.
--  * One finished test can be sent to several friends; each friend gets a challenge of their own.
--  * challenge_banner() lists the challenges a student still has to take, for the banner at the top of every page.

alter table public.challenges add column if not exists source_attempt_id uuid references public.attempts(id) on delete set null;
create index if not exists challenges_source_idx on public.challenges (source_attempt_id) where source_attempt_id is not null;
alter table public.challenges drop constraint if exists challenges_kind_check;
alter table public.challenges add constraint challenges_kind_check check (kind in ('full_mock', 'paper', 'official', 'subject', 'result'));

-- A student's attempt in a challenge: the sender's finished test for a "beat my score" challenge, else the challenge attempt.
create or replace function public.challenge_attempt_for(p_challenge uuid, p_uid uuid)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select c.source_attempt_id from challenges c where c.id = p_challenge and c.created_by = p_uid),
    (select a.id from attempts a where a.challenge_id = p_challenge and a.user_id = p_uid));
$$;
revoke all on function public.challenge_attempt_for(uuid, uuid) from public, anon, authenticated;

-- As in 0049, with each student's attempt found through challenge_attempt_for.
create or replace function public.challenge_refresh(p_challenge uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  c challenges%rowtype;
  x attempts%rowtype;
  o attempts%rowtype;
  v_running boolean;
  v_winner uuid;
  v_by text;
begin
  select * into c from challenges where id = p_challenge for update;
  if not found or c.status in ('declined', 'cancelled', 'expired', 'completed') then return; end if;

  if c.status = 'pending' then
    if now() > c.accept_by then update challenges set status = 'expired' where id = c.id; end if;
    return;
  end if;

  for x in select * from attempts where challenge_id = c.id and status = 'in_progress' and deadline is not null and deadline < now() loop
    perform challenge_close_attempt(x.id);
  end loop;

  select * into x from attempts where id = challenge_attempt_for(c.id, c.created_by);
  select * into o from attempts where id = challenge_attempt_for(c.id, c.opponent_id);

  if x.status = 'submitted' and o.status = 'submitted' then
    if x.score <> o.score then v_by := 'score'; v_winner := case when x.score > o.score then x.user_id else o.user_id end;
    elsif x.correct <> o.correct then v_by := 'correct'; v_winner := case when x.correct > o.correct then x.user_id else o.user_id end;
    elsif x.time_taken_sec <> o.time_taken_sec then v_by := 'time'; v_winner := case when x.time_taken_sec < o.time_taken_sec then x.user_id else o.user_id end;
    else v_by := 'draw'; v_winner := null;
    end if;
    update challenges set status = 'completed', completed_at = now(), winner_id = v_winner, decided_by = v_by where id = c.id;
    return;
  end if;

  if now() > c.finish_by then
    select exists (select 1 from attempts where challenge_id = c.id and status = 'in_progress' and deadline is not null and deadline > now())
      into v_running;
    if v_running then return; end if;
    if x.status = 'submitted' or o.status = 'submitted' then
      update challenges set status = 'completed', completed_at = now(), decided_by = 'walkover',
        winner_id = case when x.status = 'submitted' then c.created_by else c.opponent_id end
      where id = c.id;
    else
      update challenges set status = 'expired' where id = c.id;
    end if;
  end if;
end;
$$;
revoke all on function public.challenge_refresh(uuid) from public, anon, authenticated;

create or replace function public.start_challenge_attempt(p_challenge uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := challenge_signed_in();
  c challenges%rowtype;
  v_attempt uuid;
  v_status text;
begin
  perform challenge_refresh(p_challenge);
  perform pg_advisory_xact_lock(hashtext('challenge:' || p_challenge::text || v_uid::text));
  select * into c from challenges where id = p_challenge and (created_by = v_uid or opponent_id = v_uid);
  if not found then raise exception 'challenge not found'; end if;

  select id, status into v_attempt, v_status from attempts where id = challenge_attempt_for(c.id, v_uid);
  if v_attempt is not null then
    if v_status = 'submitted' then raise exception 'You have already submitted this challenge'; end if;
    return v_attempt;
  end if;

  if c.status = 'pending' then raise exception 'Your opponent has not accepted yet'; end if;
  if c.status not in ('accepted', 'in_progress') or now() > c.finish_by then raise exception 'This challenge is closed'; end if;
  perform check_open_attempts(v_uid);

  insert into attempts (user_id, mode, track, negative_marks, duration_sec, paper_id, batch, purpose, challenge_id)
  values (v_uid, 'exam', 'trade', c.negative_marks, c.duration_sec, c.paper_id, c.batch, 'challenge', c.id)
  returning id into v_attempt;
  insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
  select v_attempt, cq.position, cq.question_version_id, cq.topic_id, cq.subject_id
  from challenge_questions cq where cq.challenge_id = c.id;
  update challenges set status = 'in_progress' where id = c.id and status = 'accepted';
  return v_attempt;
end;
$$;

-- As in 0049, plus 'target': the score to beat, which the friend sees from the start in a "beat my score" challenge.
create or replace function public.challenge_row(p_challenge uuid, p_uid uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with c as (select * from challenges where id = p_challenge),
  ids as (select c.*, case when c.created_by = p_uid then c.opponent_id else c.created_by end as other from c),
  me as (select a.* from attempts a where a.id = challenge_attempt_for(p_challenge, p_uid)),
  them as (select a.* from attempts a, ids where a.id = challenge_attempt_for(p_challenge, ids.other))
  select jsonb_build_object(
    'id', i.id, 'kind', i.kind, 'title', i.title, 'batch', i.batch, 'questions', i.question_count, 'duration_sec', i.duration_sec,
    'negative_marks', i.negative_marks, 'status', i.status, 'role', case when i.created_by = p_uid then 'sent' else 'received' end,
    'opponent', case when i.other is not null then challenge_person(i.other) end,
    'invite_code', case when i.created_by = p_uid and i.opponent_id is null then i.invite_code end,
    'created_at', i.created_at, 'accept_by', i.accept_by, 'finish_by', i.finish_by, 'completed_at', i.completed_at,
    'decided_by', i.decided_by, 'won', case when i.status = 'completed' and i.decided_by <> 'draw' then i.winner_id = p_uid end,
    'rematch_of', i.rematch_of,
    'target', case when i.kind = 'result' then (select jsonb_build_object('score', s.score, 'max', s.max_score) from attempts s where s.id = i.source_attempt_id) end,
    'me', (select jsonb_build_object('attempt', me.id, 'state', case when me.status = 'submitted' then 'finished' when me.deadline is not null then 'started' else 'opened' end,
                                     'score', case when me.status = 'submitted' then me.score end, 'max', me.max_score) from me),
    'them', (select jsonb_build_object('state', case when t.status = 'submitted' then 'finished' when t.deadline is not null then 'started' else 'not started' end,
                                       'score', case when i.status = 'completed' and (select status from me) = 'submitted' then t.score end) from them t))
  from ids i;
$$;
revoke all on function public.challenge_row(uuid, uuid) from public, anon, authenticated;

create or replace function public.challenge_view(p_challenge uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := challenge_signed_in();
  c challenges%rowtype;
  v_other uuid;
  me attempts%rowtype;
  them attempts%rowtype;
  v_row jsonb;
  v_open boolean;
begin
  perform challenge_refresh(p_challenge);
  select * into c from challenges where id = p_challenge and (created_by = v_uid or opponent_id = v_uid);
  if not found then return null; end if;
  v_other := case when c.created_by = v_uid then c.opponent_id else c.created_by end;
  select * into me from attempts where id = challenge_attempt_for(c.id, v_uid);
  select * into them from attempts where id = challenge_attempt_for(c.id, v_other);
  v_row := challenge_row(c.id, v_uid);

  v_open := coalesce(c.status = 'completed' and me.status = 'submitted', false);
  if not v_open then return v_row || jsonb_build_object('result', null); end if;

  return v_row || jsonb_build_object('result', jsonb_build_object(
    'me', jsonb_build_object('score', me.score, 'max', me.max_score, 'correct', me.correct, 'incorrect', me.incorrect,
                             'skipped', me.unattempted, 'accuracy', me.accuracy, 'time', me.time_taken_sec),
    'them', case when them.status = 'submitted' then jsonb_build_object('score', them.score, 'max', them.max_score, 'correct', them.correct,
                             'incorrect', them.incorrect, 'skipped', them.unattempted, 'accuracy', them.accuracy, 'time', them.time_taken_sec) end,
    'questions', (
      select jsonb_agg(jsonb_build_object(
        'n', cq.position, 'stem_en', qv.stem_en, 'stem_hi', qv.stem_hi, 'options', qv.options, 'image', qv.image_url, 'marks', qv.marks,
        'correct', qk.correct_key, 'why_en', qk.explanation_en, 'why_hi', qk.explanation_hi,
        'topic', t.name_en, 'subject', s.name_en, 'subject_id', s.id, 'track', s.track,
        'mine', ma.selected_key,
        'theirs', case when them.status = 'submitted' then ta.selected_key end
      ) order by cq.position)
      from challenge_questions cq
      join question_versions qv on qv.id = cq.question_version_id
      join question_keys qk on qk.question_version_id = cq.question_version_id
      join topics t on t.id = cq.topic_id
      join subjects s on s.id = cq.subject_id
      left join attempt_answers ma on ma.attempt_id = me.id and ma.question_version_id = cq.question_version_id
      left join attempt_answers ta on ta.attempt_id = them.id and ta.question_version_id = cq.question_version_id
      where cq.challenge_id = c.id
    )));
end;
$$;

-- Sends one finished test to up to 10 students. Returns how many challenges were sent
-- (a student who already has this test from you is skipped).
create or replace function public.create_result_challenge(p_attempt uuid, p_opponents uuid[])
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := challenge_signed_in();
  a attempts%rowtype;
  v_opps uuid[];
  v_opp uuid;
  v_n int;
  v_title text;
  v_dur int;
  v_id uuid;
  v_sent int := 0;
begin
  select * into a from attempts where id = p_attempt and user_id = v_uid and status = 'submitted';
  if not found then raise exception 'Test not found'; end if;
  select count(*) into v_n from attempt_questions where attempt_id = a.id;
  if v_n = 0 then raise exception 'This test has no questions to share'; end if;

  select array_agg(distinct x) into v_opps from unnest(p_opponents) x where x is not null and x <> v_uid;
  if coalesce(array_length(v_opps, 1), 0) = 0 then raise exception 'Choose a student from the list'; end if;
  if array_length(v_opps, 1) > 10 then raise exception 'Choose up to 10 students at a time'; end if;
  if (select count(*) from challenges where created_by = v_uid and created_at > now() - interval '1 day') + array_length(v_opps, 1) > 30 then
    raise exception 'You can send 30 challenges a day. Please try again tomorrow.';
  end if;
  if (select count(*) from challenges where created_by = v_uid and status in ('pending', 'accepted', 'in_progress')) + array_length(v_opps, 1) > 20 then
    raise exception 'You can have 20 open challenges. Finish or cancel some first.';
  end if;

  v_title := coalesce(
    (select p.title from papers p where p.id = a.paper_id),
    (select t.name_en from topics t where t.id = a.topic_id),
    (select s.name_en from subjects s where s.id = a.subject_id),
    (select s.name_en from attempt_questions q join subjects s on s.id = q.subject_id where q.attempt_id = a.id
      group by s.name_en order by count(*) desc limit 1),
    'Practice test');
  -- A timed test keeps its time limit; an untimed practice set gets 72 seconds a question, like the exam.
  v_dur := case when a.mode = 'exam' and coalesce(a.duration_sec, 0) > 0 then a.duration_sec else v_n * 72 end;

  foreach v_opp in array v_opps loop
    if not exists (select 1 from profiles p join auth.users u on u.id = p.id where p.id = v_opp and not coalesce(u.is_anonymous, false)) then
      raise exception 'Choose a student from the list';
    end if;
    continue when exists (select 1 from challenges where source_attempt_id = a.id and opponent_id = v_opp);
    insert into challenges (created_by, opponent_id, kind, title, question_count, duration_sec, negative_marks, accept_by, finish_by, source_attempt_id)
    values (v_uid, v_opp, 'result', left(v_title, 120), v_n, v_dur, a.negative_marks, now() + interval '48 hours', now() + interval '7 days', a.id)
    returning id into v_id;
    insert into challenge_questions (challenge_id, position, question_version_id, topic_id, subject_id)
    select v_id, row_number() over (order by q.position), q.question_version_id, q.topic_id, q.subject_id
    from attempt_questions q where q.attempt_id = a.id;
    v_sent := v_sent + 1;
  end loop;
  return v_sent;
end;
$$;

-- The challenges this student still has to answer or finish, newest first, for the banner on every page.
create or replace function public.challenge_banner()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(x.j order by x.created_at desc), '[]'::jsonb)
  from (
    select c.created_at, jsonb_build_object(
      'id', c.id, 'kind', c.kind, 'title', c.title, 'questions', c.question_count, 'duration_sec', c.duration_sec,
      'status', c.status, 'from', challenge_person(c.created_by),
      'target', case when c.kind = 'result' then (select jsonb_build_object('score', s.score, 'max', s.max_score) from attempts s where s.id = c.source_attempt_id) end,
      'started', exists (select 1 from attempts a where a.challenge_id = c.id and a.user_id = auth.uid())) as j
    from challenges c
    where c.opponent_id = auth.uid()
      and ((c.status = 'pending' and c.accept_by > now())
        or (c.status in ('accepted', 'in_progress') and c.finish_by > now()
            and not exists (select 1 from attempts a where a.challenge_id = c.id and a.user_id = auth.uid() and a.status = 'submitted')))
    order by c.created_at desc
    limit 3
  ) x;
$$;

revoke all on function public.create_result_challenge(uuid, uuid[]) from public, anon;
revoke all on function public.challenge_banner() from public, anon;
grant execute on function public.create_result_challenge(uuid, uuid[]) to authenticated;
grant execute on function public.challenge_banner() to authenticated;

insert into public.schema_updates (name, ran_at) values ('0053_result_challenges', now()) on conflict (name) do nothing;
