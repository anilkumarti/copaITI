-- Subject challenges (owner's request, Dec 2026): a "Challenge a friend" button on every result page.
-- Re-using the questions a student has just seen answered would be unfair, so a subject challenge always
-- builds a new set from one subject, preferring questions neither student has met. 10, 25 or 50 questions,
-- 72 seconds each. Previous-year paper questions are left out, since students practise those papers directly.

alter table public.challenges add column if not exists subject_id uuid references public.subjects(id) on delete set null;
alter table public.challenges drop constraint if exists challenges_kind_check;
alter table public.challenges add constraint challenges_kind_check check (kind in ('full_mock', 'paper', 'official', 'subject'));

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
  elsif c.kind = 'subject' then
    -- Fresh questions from one subject: ones neither student has met in any test come first.
    insert into challenge_questions (challenge_id, position, question_version_id, topic_id, subject_id)
    select c.id, row_number() over (order by x.was_seen, x.r), x.vid, x.topic_id, x.subject_id
    from (
      select q.current_version_id as vid, q.topic_id, q.subject_id, random() as r,
             exists (select 1 from attempts a join attempt_questions aq on aq.attempt_id = a.id
                     join question_versions qv on qv.id = aq.question_version_id
                     where a.user_id in (c.created_by, c.opponent_id) and qv.question_id = q.id) as was_seen
      from questions q
      where q.subject_id = c.subject_id and q.status = 'published' and q.current_version_id is not null and not q.withdrawn
        and not exists (select 1 from papers p where p.id = q.paper_id and p.exam_ref is not null)
      order by was_seen, r
      limit c.question_count
    ) x;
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
  v_subject uuid;
  v_size int;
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
  elsif p_kind = 'subject' then
    -- p_ref carries the subject id and p_batch the number of questions (10, 25 or 50).
    begin v_subject := p_ref::uuid; exception when others then raise exception 'Choose a subject'; end;
    select name_en into v_title from subjects where id = v_subject;
    if v_title is null then raise exception 'Choose a subject'; end if;
    v_size := case when p_batch in (10, 25, 50) then p_batch else 25 end;
    v_paper := null;
  elsif p_kind = 'official' then
    select id, title into v_paper, v_title from papers where exam_ref = p_ref and status = 'published';
    if v_paper is null then raise exception 'This paper has not been added yet'; end if;
    select * into e from exam_papers where ref = p_ref;
  else
    raise exception 'bad test type';
  end if;

  insert into challenges (created_by, opponent_id, invite_code, kind, paper_id, batch, official_ref, title, question_count, duration_sec,
                          negative_marks, accept_by, finish_by, rematch_of, subject_id)
  values (p_uid, p_opponent,
          case when p_opponent is null then substr(replace(gen_random_uuid()::text, '-', ''), 1, 12) end,
          p_kind, v_paper, case when p_kind = 'paper' then p_batch end, case when p_kind = 'official' then p_ref end,
          v_title, coalesce(v_size, 1), 60, coalesce(p_negative, false), now() + interval '48 hours', now() + interval '7 days', p_rematch, v_subject)
  returning id into v_id;

  v_n := challenge_build(v_id);
  v_dur := case p_kind
    when 'full_mock' then 7200
    when 'paper' then v_n * 72
    when 'subject' then v_n * 72
    else greatest(60, round(v_n * coalesce(e.duration_min, 120) * 60.0 / greatest(coalesce(e.question_count, v_n), 1)))::int end;
  update challenges set question_count = v_n, duration_sec = v_dur where id = v_id;
  return v_id;
end;
$$;
revoke all on function public.challenge_create_core(uuid, uuid, text, uuid, int, text, boolean, uuid) from public, anon, authenticated;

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
  return challenge_create_core(v_uid, v_opp, c.kind, c.paper_id,
    case when c.kind = 'subject' then c.question_count else c.batch end,
    case when c.kind = 'subject' then c.subject_id::text else c.official_ref end, c.negative_marks, c.id);
end;
$$;
revoke all on function public.rematch_challenge(uuid) from public, anon;
grant execute on function public.rematch_challenge(uuid) to authenticated;

insert into public.schema_updates (name, ran_at) values ('0052_subject_challenges', now()) on conflict (name) do nothing;
