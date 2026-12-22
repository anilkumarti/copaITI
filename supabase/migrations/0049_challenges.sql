-- Challenge Opponents: two students take exactly the same test, each at their own time, then see a head-to-head comparison.
--  * The question list is frozen when the challenge is made (challenge_questions holds question versions, which never change).
--  * Each student gets a fresh exam-mode attempt built from that list; the normal submit_attempt marks it on the server.
--  * Nobody can read the other's answers or score until both have submitted (or the challenge ends by walkover).
--  * Every change goes through the functions below; students cannot write to these tables directly.
--  * Usernames let students find each other; an invite link works without one.

-- 1 Usernames -----------------------------------------------------------------------------------
alter table public.profiles add column if not exists username text;
do $$ begin
  alter table public.profiles add constraint profiles_username_chk check (username is null or username ~ '^[a-z0-9_]{3,20}$');
exception when duplicate_object then null; end $$;
create unique index if not exists profiles_username_key on public.profiles (username) where username is not null;

-- 2 Tables --------------------------------------------------------------------------------------
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users(id) on delete cascade,
  opponent_id uuid references auth.users(id) on delete cascade,      -- null until an invite link is accepted
  invite_code text unique,                                           -- only for invite-link challenges
  kind text not null check (kind in ('full_mock', 'paper', 'official')),
  paper_id uuid references public.papers(id) on delete set null,
  batch smallint check (batch between 0 and 4),
  official_ref text,
  title text not null,
  question_count int not null check (question_count > 0),
  duration_sec int not null check (duration_sec > 0),
  negative_marks boolean not null default false,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'declined', 'in_progress', 'completed', 'expired', 'cancelled')),
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  completed_at timestamptz,
  accept_by timestamptz not null,
  finish_by timestamptz not null,
  winner_id uuid references auth.users(id) on delete set null,
  decided_by text check (decided_by in ('score', 'correct', 'time', 'draw', 'walkover')),
  rematch_of uuid references public.challenges(id) on delete set null,
  constraint challenges_not_self check (opponent_id is null or opponent_id <> created_by)
);
create index if not exists challenges_created_by_idx on public.challenges (created_by, created_at desc);
create index if not exists challenges_opponent_idx on public.challenges (opponent_id, created_at desc);

create table if not exists public.challenge_questions (
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  position int not null,
  question_version_id uuid not null references public.question_versions(id),
  topic_id uuid not null references public.topics(id),
  subject_id uuid not null references public.subjects(id),
  primary key (challenge_id, position),
  unique (challenge_id, question_version_id)
);

alter table public.attempts drop constraint if exists attempts_purpose_chk;
alter table public.attempts add constraint attempts_purpose_chk
  check (purpose in ('review', 'mistakes', 'saved', 'quiz', 'past', 'official', 'bonus', 'scenario', 'challenge'));
alter table public.attempts add column if not exists challenge_id uuid references public.challenges(id) on delete set null;
create unique index if not exists attempts_challenge_user_key on public.attempts (challenge_id, user_id) where challenge_id is not null;

alter table public.challenges enable row level security;
alter table public.challenge_questions enable row level security;
drop policy if exists challenges_own_select on public.challenges;
create policy challenges_own_select on public.challenges for select to authenticated
  using (auth.uid() = created_by or auth.uid() = opponent_id);
-- challenge_questions has no policy: the questions are only shown through challenge_view after the challenge ends.
revoke insert, update, delete on public.challenges, public.challenge_questions from anon, authenticated;
revoke select on public.challenge_questions from anon, authenticated;

-- 3 Helpers -------------------------------------------------------------------------------------
-- How a student is shown to an opponent: the same name the leaderboard shows, plus the username.
create or replace function public.challenge_person(p_uid uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'id', p.id,
    'name', case when coalesce(btrim(p.display_name), '') <> '' then left(btrim(p.display_name), 60)
                 when p.username is not null then p.username
                 else 'Student ' || substr(md5(p.id::text), 1, 4) end,
    'username', p.username)
  from profiles p where p.id = p_uid;
$$;
revoke all on function public.challenge_person(uuid) from public, anon, authenticated;

create or replace function public.challenge_signed_in()
returns uuid
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'Create a free account to use challenges';
  end if;
  return auth.uid();
end;
$$;
revoke all on function public.challenge_signed_in() from public, anon, authenticated;

-- Marks a challenge attempt whose exam time ran out but which was never submitted (the tab was closed).
-- submit_attempt marks the signed-in student's own attempt, so it is run as the attempt's owner for this one call.
create or replace function public.challenge_close_attempt(p_attempt uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  a attempts%rowtype;
  v_claims text := current_setting('request.jwt.claims', true);
  v_sub text := current_setting('request.jwt.claim.sub', true);
begin
  select * into a from attempts where id = p_attempt;
  if not found or a.challenge_id is null or a.status <> 'in_progress' or a.deadline is null or a.deadline > now() then return; end if;
  perform set_config('request.jwt.claims', jsonb_build_object('sub', a.user_id, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', a.user_id::text, true);
  perform submit_attempt(p_attempt);
  perform set_config('request.jwt.claims', coalesce(v_claims, ''), true);
  perform set_config('request.jwt.claim.sub', coalesce(v_sub, ''), true);
end;
$$;
revoke all on function public.challenge_close_attempt(uuid) from public, anon, authenticated;

-- Brings one challenge up to date: expiry, finishing, walkover and the winner. Safe to call any time.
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

  -- Attempts whose exam time is over are marked with the answers they have.
  for x in select * from attempts where challenge_id = c.id and status = 'in_progress' and deadline is not null and deadline < now() loop
    perform challenge_close_attempt(x.id);
  end loop;

  select * into x from attempts where challenge_id = c.id and user_id = c.created_by;
  select * into o from attempts where challenge_id = c.id and user_id = c.opponent_id;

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
    -- A student still inside a started exam may finish it.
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

-- When the second student submits, the challenge is finished at once.
create or replace function public.challenge_after_submit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.challenge_id is not null and new.status = 'submitted' and old.status is distinct from 'submitted' then
    perform challenge_refresh(new.challenge_id);
  end if;
  return new;
end;
$$;
drop trigger if exists attempts_challenge_submit on public.attempts;
create trigger attempts_challenge_submit after update of status on public.attempts
  for each row execute function public.challenge_after_submit();

-- Freezes the question list of a new challenge.
create or replace function public.challenge_build(p_challenge uuid)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  c challenges%rowtype;
  v_n int;
  v_trade int;
  v_general int;
begin
  select * into c from challenges where id = p_challenge;
  if c.kind = 'full_mock' then
    -- The same subject split as a full mock; questions neither student has met in a full mock come first.
    with plan(ord, track, slug, topic, n) as (
      values
        (1,  'trade', 'os-hardware',       null, 9),  (2,  'trade', 'computer-hardware', null, 8),
        (3,  'trade', 'networking',        null, 13), (4,  'trade', 'word-ppt',          null, 13),
        (5,  'trade', 'spreadsheets',      null, 9),  (6,  'trade', 'cyber-security',    null, 7),
        (7,  'trade', 'html-css',          null, 3),  (8,  'trade', 'mysql',             null, 4),
        (9,  'trade', 'javascript',        null, 2),  (10, 'trade', 'python',            null, 2),
        (11, 'trade', 'java',              null, 2),  (12, 'trade', 'cloud-sdlc',        null, 2),
        (13, 'trade', 'ecommerce',         null, 1),
        (14, 'non_trade', 'general-knowledge', null, 6), (15, 'non_trade', 'basic-computer', null, 6),
        (16, 'non_trade', 'reasoning',         null, 6), (17, 'non_trade', 'maths-science', 'arithmetic', 4),
        (18, 'non_trade', 'maths-science', 'science', 3)
    ), seen as (
      select distinct qv.question_id
      from attempts a
      join attempt_questions aq on aq.attempt_id = a.id
      join question_versions qv on qv.id = aq.question_version_id
      where a.user_id in (c.created_by, c.opponent_id) and (a.track = 'full' or a.challenge_id is not null)
    ), pool as (
      select q.id, q.current_version_id as vid, q.topic_id, q.subject_id, q.track, s.slug, t.slug as topic,
             (seen.question_id is not null) as was_seen, random() as r
      from questions q
      join subjects s on s.id = q.subject_id
      join topics t on t.id = q.topic_id
      left join seen on seen.question_id = q.id
      where q.status = 'published' and q.current_version_id is not null and not q.withdrawn and s.slug <> 'ai-tools'
    ), planned as (
      select x.* from (
        select p.*, pl.n, row_number() over (partition by pl.ord order by p.was_seen, p.r) as rn
        from plan pl join pool p on p.track = pl.track and p.slug = pl.slug and (pl.topic is null or p.topic = pl.topic)
      ) x where x.rn <= x.n
    ), spare as (
      select p.*, row_number() over (partition by p.track order by p.was_seen, p.r) as rn
      from pool p where p.id not in (select id from planned)
    ), picked as (
      select vid, topic_id, subject_id, track, r from planned
      union all
      select vid, topic_id, subject_id, track, r from spare
      where rn <= case track when 'trade' then 75 else 25 end - (select count(*) from planned pd where pd.track = spare.track)
    ), ins as (
      insert into challenge_questions (challenge_id, position, question_version_id, topic_id, subject_id)
      select c.id, row_number() over (order by (track = 'trade') desc, r), vid, topic_id, subject_id from picked
      returning question_version_id
    )
    select count(*) filter (where p.track = 'trade'), count(*) filter (where p.track = 'non_trade') into v_trade, v_general
    from ins join picked p on p.vid = ins.question_version_id;
    if v_trade <> 75 or v_general <> 25 then raise exception 'There are not enough published questions for a full mock yet'; end if;
    return 100;
  elsif c.kind = 'paper' then
    insert into challenge_questions (challenge_id, position, question_version_id, topic_id, subject_id)
    select c.id, row_number() over (order by random()), q.current_version_id, q.topic_id, q.subject_id
    from questions q
    where q.paper_id = c.paper_id and q.status = 'published' and q.current_version_id is not null and not q.withdrawn
      and (coalesce(c.batch, 0) = 0 or q.difficulty = c.batch)
    limit 200;
  else
    insert into challenge_questions (challenge_id, position, question_version_id, topic_id, subject_id)
    select c.id, row_number() over (order by q.pyq_no), q.current_version_id, q.topic_id, q.subject_id
    from questions q
    where q.paper_id = c.paper_id and q.current_version_id is not null and not q.withdrawn;
  end if;
  get diagnostics v_n = row_count;
  if v_n = 0 then raise exception 'This test has no questions yet'; end if;
  return v_n;
end;
$$;
revoke all on function public.challenge_build(uuid) from public, anon, authenticated;

-- Makes a challenge between two known students (p_opponent) or with an invite link (p_opponent null).
create or replace function public.challenge_create_core(
  p_uid uuid, p_opponent uuid, p_kind text, p_paper uuid, p_batch int, p_ref text, p_negative boolean, p_rematch uuid
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_title text;
  v_paper uuid := p_paper;
  v_n int;
  v_dur int;
  e exam_papers%rowtype;
begin
  if p_opponent = p_uid then raise exception 'You cannot challenge yourself'; end if;
  if (select count(*) from challenges where created_by = p_uid and created_at > now() - interval '1 day') >= 30 then
    raise exception 'You have sent 30 challenges today. Please try again tomorrow.';
  end if;
  if (select count(*) from challenges where created_by = p_uid and status in ('pending', 'accepted', 'in_progress')) >= 20 then
    raise exception 'You have 20 open challenges. Finish or cancel some first.';
  end if;

  if p_kind = 'full_mock' then
    v_title := 'Full mock';
    v_paper := null;
  elsif p_kind = 'paper' then
    if p_batch is null or p_batch not between 0 and 4 then raise exception 'bad batch'; end if;
    select title into v_title from papers where id = p_paper and status = 'published' and exam_ref is null;
    if v_title is null then raise exception 'paper not found'; end if;
  elsif p_kind = 'official' then
    select id, title into v_paper, v_title from papers where exam_ref = p_ref and status = 'published';
    if v_paper is null then raise exception 'This paper has not been added yet'; end if;
    select * into e from exam_papers where ref = p_ref;
  else
    raise exception 'bad test type';
  end if;

  insert into challenges (created_by, opponent_id, invite_code, kind, paper_id, batch, official_ref, title, question_count, duration_sec,
                          negative_marks, accept_by, finish_by, rematch_of)
  values (p_uid, p_opponent,
          case when p_opponent is null then substr(replace(gen_random_uuid()::text, '-', ''), 1, 12) end,
          p_kind, v_paper, case when p_kind = 'paper' then p_batch end, case when p_kind = 'official' then p_ref end,
          v_title, 1, 60, coalesce(p_negative, false), now() + interval '48 hours', now() + interval '7 days', p_rematch)
  returning id into v_id;

  v_n := challenge_build(v_id);
  v_dur := case p_kind
    when 'full_mock' then 7200
    when 'paper' then v_n * 72
    else greatest(60, round(v_n * coalesce(e.duration_min, 120) * 60.0 / greatest(coalesce(e.question_count, v_n), 1)))::int end;
  update challenges set question_count = v_n, duration_sec = v_dur where id = v_id;
  return v_id;
end;
$$;
revoke all on function public.challenge_create_core(uuid, uuid, text, uuid, int, text, boolean, uuid) from public, anon, authenticated;

-- 4 What students call --------------------------------------------------------------------------
create or replace function public.set_username(p_username text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := challenge_signed_in();
  v_name text := lower(btrim(coalesce(p_username, '')));
begin
  v_name := regexp_replace(v_name, '^@', '');
  if v_name !~ '^[a-z0-9_]{3,20}$' then
    raise exception 'Use 3 to 20 letters, numbers or _ (no spaces)';
  end if;
  if exists (select 1 from profiles where username = v_name and id <> v_uid) then
    raise exception 'That username is taken. Try another.';
  end if;
  update profiles set username = v_name where id = v_uid;
  return v_name;
end;
$$;

-- Exact username only, so students cannot browse the list of users.
create or replace function public.find_student(p_username text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := challenge_signed_in();
  v_id uuid;
begin
  select p.id into v_id from profiles p join auth.users u on u.id = p.id
  where p.username = regexp_replace(lower(btrim(coalesce(p_username, ''))), '^@', '') and p.id <> v_uid
    and not coalesce(u.is_anonymous, false);
  if v_id is null then return null; end if;
  return challenge_person(v_id);
end;
$$;

create or replace function public.create_challenge(
  p_kind text, p_username text default null, p_paper uuid default null, p_batch int default 0,
  p_ref text default null, p_negative boolean default false
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := challenge_signed_in();
  v_opp uuid;
begin
  if nullif(btrim(coalesce(p_username, '')), '') is not null then
    select id into v_opp from profiles where username = regexp_replace(lower(btrim(p_username)), '^@', '');
    if v_opp is null then raise exception 'No student has that username'; end if;
    if v_opp = v_uid then raise exception 'You cannot challenge yourself'; end if;
  end if;
  return challenge_create_core(v_uid, v_opp, p_kind, p_paper, p_batch, p_ref, p_negative, null);
end;
$$;

-- The same kind of test against the same opponent. A full mock gets new questions; a paper is the same paper.
create or replace function public.rematch_challenge(p_challenge uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := challenge_signed_in();
  c challenges%rowtype;
  v_opp uuid;
begin
  select * into c from challenges where id = p_challenge and (created_by = v_uid or opponent_id = v_uid);
  if not found or c.opponent_id is null then raise exception 'challenge not found'; end if;
  if c.status not in ('completed', 'expired', 'declined', 'cancelled') then raise exception 'This challenge is still open'; end if;
  v_opp := case when c.created_by = v_uid then c.opponent_id else c.created_by end;
  return challenge_create_core(v_uid, v_opp, c.kind, c.paper_id, c.batch, c.official_ref, c.negative_marks, c.id);
end;
$$;

create or replace function public.respond_challenge(p_challenge uuid, p_accept boolean)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := challenge_signed_in();
  c challenges%rowtype;
begin
  perform challenge_refresh(p_challenge);
  select * into c from challenges where id = p_challenge for update;
  if not found or c.opponent_id is distinct from v_uid then raise exception 'challenge not found'; end if;
  if c.status = 'expired' then raise exception 'This challenge has expired'; end if;
  if c.status <> 'pending' then raise exception 'This challenge has already been answered'; end if;
  update challenges set status = case when p_accept then 'accepted' else 'declined' end,
    accepted_at = case when p_accept then now() end
  where id = c.id;
  return case when p_accept then 'accepted' else 'declined' end;
end;
$$;

-- What the invite link page shows before the student accepts.
create or replace function public.invite_preview(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := challenge_signed_in();
  c challenges%rowtype;
begin
  select * into c from challenges where invite_code = p_code;
  if not found then return null; end if;
  perform challenge_refresh(c.id);
  select * into c from challenges where id = c.id;
  return jsonb_build_object('id', c.id, 'title', c.title, 'kind', c.kind, 'batch', c.batch, 'questions', c.question_count,
    'duration_sec', c.duration_sec, 'status', c.status, 'accept_by', c.accept_by, 'from', challenge_person(c.created_by),
    'mine', c.created_by = v_uid, 'taken', c.opponent_id is not null, 'is_opponent', c.opponent_id = v_uid);
end;
$$;

create or replace function public.accept_invite(p_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := challenge_signed_in();
  c challenges%rowtype;
begin
  select * into c from challenges where invite_code = p_code for update;
  if not found then raise exception 'This invite link is not valid'; end if;
  if c.opponent_id = v_uid then return c.id; end if;
  if c.created_by = v_uid then raise exception 'This is your own challenge. Send the link to a friend.'; end if;
  if c.opponent_id is not null then raise exception 'Someone else has already accepted this challenge'; end if;
  if c.status <> 'pending' or now() > c.accept_by then
    perform challenge_refresh(c.id);
    raise exception 'This challenge is no longer open';
  end if;
  update challenges set opponent_id = v_uid, status = 'accepted', accepted_at = now() where id = c.id;
  return c.id;
end;
$$;

create or replace function public.cancel_challenge(p_challenge uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := challenge_signed_in();
  c challenges%rowtype;
begin
  perform challenge_refresh(p_challenge);
  select * into c from challenges where id = p_challenge and created_by = v_uid for update;
  if not found then raise exception 'challenge not found'; end if;
  if c.status = 'pending' or (c.status = 'accepted' and not exists (select 1 from attempts where challenge_id = c.id)) then
    update challenges set status = 'cancelled' where id = c.id;
  else
    raise exception 'A challenge cannot be cancelled once a test has started';
  end if;
end;
$$;

-- A fresh exam-mode attempt from the frozen list. Opening it again continues the same attempt; it can be taken once.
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

  select id, status into v_attempt, v_status from attempts where challenge_id = c.id and user_id = v_uid;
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

-- One line per challenge for the lists. The opponent's score appears only once both have finished.
create or replace function public.challenge_row(p_challenge uuid, p_uid uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with c as (select * from challenges where id = p_challenge),
  ids as (select c.*, case when c.created_by = p_uid then c.opponent_id else c.created_by end as other from c),
  me as (select a.* from attempts a, c where a.challenge_id = c.id and a.user_id = p_uid),
  them as (select a.* from attempts a, ids where a.challenge_id = ids.id and a.user_id = ids.other)
  select jsonb_build_object(
    'id', i.id, 'kind', i.kind, 'title', i.title, 'batch', i.batch, 'questions', i.question_count, 'duration_sec', i.duration_sec,
    'negative_marks', i.negative_marks, 'status', i.status, 'role', case when i.created_by = p_uid then 'sent' else 'received' end,
    'opponent', case when i.other is not null then challenge_person(i.other) end,
    'invite_code', case when i.created_by = p_uid and i.opponent_id is null then i.invite_code end,
    'created_at', i.created_at, 'accept_by', i.accept_by, 'finish_by', i.finish_by, 'completed_at', i.completed_at,
    'decided_by', i.decided_by, 'won', case when i.status = 'completed' and i.decided_by <> 'draw' then i.winner_id = p_uid end,
    'rematch_of', i.rematch_of,
    'me', (select jsonb_build_object('attempt', me.id, 'state', case when me.status = 'submitted' then 'finished' when me.deadline is not null then 'started' else 'opened' end,
                                     'score', case when me.status = 'submitted' then me.score end, 'max', me.max_score) from me),
    'them', (select jsonb_build_object('state', case when t.status = 'submitted' then 'finished' when t.deadline is not null then 'started' else 'not started' end,
                                       'score', case when i.status = 'completed' and (select status from me) = 'submitted' then t.score end) from them t))
  from ids i;
$$;
revoke all on function public.challenge_row(uuid, uuid) from public, anon, authenticated;

create or replace function public.my_challenges()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := challenge_signed_in();
  r record;
begin
  for r in select id from challenges where (created_by = v_uid or opponent_id = v_uid) and status in ('pending', 'accepted', 'in_progress') loop
    perform challenge_refresh(r.id);
  end loop;
  return coalesce((
    select jsonb_agg(challenge_row(c.id, v_uid) order by c.created_at desc)
    from (select id, created_at from challenges where created_by = v_uid or opponent_id = v_uid order by created_at desc limit 200) c
  ), '[]'::jsonb);
end;
$$;

-- For the nav badge: invitations waiting for this student.
create or replace function public.challenge_invites_count()
returns int
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::int from challenges where opponent_id = auth.uid() and status = 'pending' and accept_by > now();
$$;

-- One challenge with, once it is over, every question and both students' answers.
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
  select * into me from attempts where challenge_id = c.id and user_id = v_uid;
  select * into them from attempts where challenge_id = c.id and user_id = v_other;
  v_row := challenge_row(c.id, v_uid);

  -- The comparison opens only when the challenge is over and this student finished their own test.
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

do $$
declare f text;
begin
  foreach f in array array[
    'set_username(text)', 'find_student(text)', 'create_challenge(text, text, uuid, int, text, boolean)', 'rematch_challenge(uuid)',
    'respond_challenge(uuid, boolean)', 'invite_preview(text)', 'accept_invite(text)', 'cancel_challenge(uuid)',
    'start_challenge_attempt(uuid)', 'my_challenges()', 'challenge_invites_count()', 'challenge_view(uuid)'
  ] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

insert into public.schema_updates (name, ran_at) values ('0049_challenges', now()) on conflict (name) do nothing;
