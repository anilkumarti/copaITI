-- Papers with difficulty batches.
--  * Difficulty is now 1 More easy, 2 Easy, 3 Tough, 4 More tough. A "Mixed" batch is every question in the paper.
--  * Students can read published papers (title, dates) and count a paper's batches.
--  * An attempt can belong to a paper and a batch (0 = Mixed, 1-4 = that level), so progress can be shown.

alter table questions drop constraint if exists questions_difficulty_check;
alter table questions add constraint questions_difficulty_check check (difficulty between 1 and 4);

-- The 35 practice papers were written as plain "easy"; under the new scale that is level 2.
update questions set difficulty = 2
where difficulty = 1 and paper_id in (select id from papers where title like '% - Practice Paper 1');

drop policy if exists papers_read on papers;
create policy papers_read on papers for select to authenticated using (status = 'published');

alter table attempts add column if not exists paper_id uuid references papers(id) on delete set null;
alter table attempts add column if not exists batch smallint check (batch between 0 and 4);
create index if not exists attempts_user_paper_idx on attempts (user_id, paper_id);

-- Published questions per paper, subject and difficulty level. Runs with the caller's rights.
create or replace function public.paper_batch_counts()
returns table (paper_id uuid, subject_id uuid, level int, n int)
language sql
stable
set search_path = public
as $$
  select q.paper_id, q.subject_id, q.difficulty, count(*)::int
  from questions q
  where q.status = 'published' and q.current_version_id is not null and q.paper_id is not null
  group by q.paper_id, q.subject_id, q.difficulty;
$$;

-- Starts an attempt on one batch of a paper. p_batch 0 means Mixed (the whole paper).
create or replace function public.start_batch_attempt(
  p_paper uuid,
  p_batch int,
  p_mode text,
  p_negative boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_paper papers%rowtype;
  v_track text;
  v_attempt uuid;
  v_found int;
  v_open int;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if p_mode not in ('exam', 'practice') then raise exception 'bad mode'; end if;
  if p_batch is null or p_batch not between 0 and 4 then raise exception 'bad batch'; end if;

  select * into v_paper from papers where id = p_paper and status = 'published';
  if not found then raise exception 'paper not found'; end if;

  select count(*) into v_open from attempts where user_id = v_uid and status = 'in_progress';
  if v_open >= 30 then
    raise exception 'You have too many unfinished tests. Open the archive and submit some first.';
  end if;

  select q.track into v_track
  from questions q
  where q.paper_id = p_paper and q.status = 'published' and (p_batch = 0 or q.difficulty = p_batch)
  limit 1;
  if v_track is null then raise exception 'no published questions in this batch'; end if;

  insert into attempts (user_id, mode, track, subject_id, topic_id, negative_marks, paper_id, batch)
  values (v_uid, p_mode, v_track, v_paper.subject_id, v_paper.topic_id, p_negative, p_paper, p_batch)
  returning id into v_attempt;

  with picked as (
    select q.current_version_id as vid, q.topic_id, q.subject_id
    from questions q
    where q.paper_id = p_paper and q.status = 'published' and q.current_version_id is not null
      and (p_batch = 0 or q.difficulty = p_batch)
    order by random()
    limit 200
  ), ins as (
    insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
    select v_attempt, row_number() over (order by random()), vid, topic_id, subject_id from picked
    returning 1
  )
  select count(*) into v_found from ins;

  if p_mode = 'exam' then
    update attempts set duration_sec = v_found * 72 where id = v_attempt;
  end if;
  return v_attempt;
end;
$$;

revoke execute on function public.paper_batch_counts() from public, anon;
revoke execute on function public.start_batch_attempt(uuid, int, text, boolean) from public, anon;
grant execute on function public.paper_batch_counts() to authenticated;
grant execute on function public.start_batch_attempt(uuid, int, text, boolean) to authenticated;
