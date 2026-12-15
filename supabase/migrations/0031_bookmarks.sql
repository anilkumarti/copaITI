-- Starred questions: a student saves a question to revise later and can practise only the starred ones.
create table if not exists public.question_bookmarks (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, question_id)
);
alter table public.question_bookmarks enable row level security;

drop policy if exists bookmarks_own_select on public.question_bookmarks;
drop policy if exists bookmarks_own_insert on public.question_bookmarks;
drop policy if exists bookmarks_own_delete on public.question_bookmarks;
create policy bookmarks_own_select on public.question_bookmarks for select to authenticated using (user_id = auth.uid());
create policy bookmarks_own_insert on public.question_bookmarks for insert to authenticated with check (user_id = auth.uid());
create policy bookmarks_own_delete on public.question_bookmarks for delete to authenticated using (user_id = auth.uid());
grant select, insert, delete on public.question_bookmarks to authenticated;

-- At most 300 stars per student, so the table cannot be abused.
create or replace function public.bookmark_limit() returns trigger
language plpgsql set search_path = public as $$
begin
  if (select count(*) from question_bookmarks where user_id = new.user_id) >= 300 then
    raise exception 'You can star up to 300 questions. Remove some first.';
  end if;
  return new;
end;
$$;
drop trigger if exists bookmark_limit_trg on public.question_bookmarks;
create trigger bookmark_limit_trg before insert on public.question_bookmarks for each row execute function public.bookmark_limit();

-- A practice test made only of the student's starred questions.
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
  v_open int;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  p_count := least(greatest(coalesce(p_count, 20), 1), 50);

  select count(*) into v_open from attempts where user_id = v_uid and status = 'in_progress';
  if v_open >= 30 then
    raise exception 'You have too many unfinished tests. Open the archive and submit some first.';
  end if;

  select q.track into v_track
  from question_bookmarks b join questions q on q.id = b.question_id
  where b.user_id = v_uid and q.status = 'published' and q.current_version_id is not null limit 1;
  if v_track is null then raise exception 'You have not starred any questions yet'; end if;

  insert into attempts (user_id, mode, track, negative_marks, batch)
  values (v_uid, 'practice', v_track, false, null)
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
revoke execute on function public.start_bookmarks_attempt(int) from public, anon;
grant execute on function public.start_bookmarks_attempt(int) to authenticated;
