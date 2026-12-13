-- Exam Notes: admin and community revision notes by topic, with helpful votes, reports and a daily limit.
--  * Everyone signed in can read published notes. Only real members (not guests) can write, like or report.
--  * Authors edit or delete their own notes; admins can edit, hide and delete any note.
--  * A note reported by 3 different members is hidden until an admin restores it. Admin notes are never auto-hidden.

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  author_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author_name text not null default 'Member',
  official boolean not null default false,
  title text not null check (char_length(title) between 3 and 120),
  body text not null check (char_length(body) between 20 and 8000),
  difficulty smallint not null default 2 check (difficulty between 1 and 4),
  status text not null default 'published' check (status in ('published', 'hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists notes_topic_idx on public.notes (topic_id, status);
create index if not exists notes_author_idx on public.notes (author_id, created_at desc);

create table if not exists public.note_likes (
  note_id uuid not null references public.notes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (note_id, user_id)
);
create table if not exists public.note_reports (
  note_id uuid not null references public.notes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reason text,
  created_at timestamptz not null default now(),
  primary key (note_id, user_id)
);

alter table public.notes enable row level security;
alter table public.note_likes enable row level security;
alter table public.note_reports enable row level security;

drop policy if exists notes_read on public.notes;
create policy notes_read on public.notes for select to authenticated
  using (status = 'published' or author_id = auth.uid() or public.is_admin());
drop policy if exists notes_insert on public.notes;
create policy notes_insert on public.notes for insert to authenticated with check (author_id = auth.uid());
drop policy if exists notes_update on public.notes;
create policy notes_update on public.notes for update to authenticated
  using (author_id = auth.uid() or public.is_admin()) with check (author_id = auth.uid() or public.is_admin());
drop policy if exists notes_delete on public.notes;
create policy notes_delete on public.notes for delete to authenticated using (author_id = auth.uid() or public.is_admin());

drop policy if exists note_likes_own on public.note_likes;
create policy note_likes_own on public.note_likes for select to authenticated using (user_id = auth.uid());
drop policy if exists note_reports_admin on public.note_reports;
create policy note_reports_admin on public.note_reports for select to authenticated using (public.is_admin());

-- Column-level rights: authors cannot touch author, official or status.
revoke insert, update on public.notes from authenticated, anon;
grant insert (topic_id, title, body, difficulty) on public.notes to authenticated;
grant update (topic_id, title, body, difficulty) on public.notes to authenticated;
grant select, delete on public.notes to authenticated;
revoke all on public.note_likes, public.note_reports from authenticated, anon;
grant select on public.note_likes to authenticated;
grant select on public.note_reports to authenticated;

create or replace function public.notes_before_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare v_admin boolean := public.is_admin();
begin
  if auth.uid() is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'Sign up for a free account to write notes';
  end if;
  if not v_admin and (select count(*) from notes where author_id = auth.uid() and created_at > now() - interval '24 hours') >= 5 then
    raise exception 'You can post 5 notes a day. Try again tomorrow.';
  end if;
  new.author_id := auth.uid();
  new.official := v_admin;
  new.status := 'published';
  new.author_name := coalesce((select nullif(display_name, '') from profiles where id = auth.uid()), 'Member');
  return new;
end;
$$;
drop trigger if exists notes_before_insert on public.notes;
create trigger notes_before_insert before insert on public.notes for each row execute function public.notes_before_insert();

create or replace function public.notes_before_update()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists notes_before_update on public.notes;
create trigger notes_before_update before update on public.notes for each row execute function public.notes_before_update();

-- Keep the author name on notes in step with the profile name.
create or replace function public.sync_note_author_name()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.display_name is distinct from old.display_name then
    update notes set author_name = coalesce(nullif(new.display_name, ''), 'Member') where author_id = new.id;
  end if;
  return new;
end;
$$;
drop trigger if exists sync_note_author_name on public.profiles;
create trigger sync_note_author_name after update of display_name on public.profiles for each row execute function public.sync_note_author_name();

-- Notes for the library, with subject, topic, helpful count and whether the caller liked each one.
create or replace function public.list_notes(
  p_subject uuid default null,
  p_topic uuid default null,
  p_difficulty int default null,
  p_q text default null,
  p_kind text default null,
  p_limit int default 200
)
returns table (
  id uuid, topic_id uuid, topic_name text, subject_id uuid, subject_name text,
  title text, snippet text, difficulty int, official boolean, author_id uuid, author_name text,
  status text, created_at timestamptz, updated_at timestamptz, likes int, liked boolean, reports int
)
language sql
stable
security definer
set search_path = public
as $$
  select n.id, n.topic_id, t.name_en, s.id, s.name_en, n.title, left(n.body, 220), n.difficulty::int, n.official,
         n.author_id, n.author_name, n.status, n.created_at, n.updated_at,
         (select count(*)::int from note_likes l where l.note_id = n.id),
         exists (select 1 from note_likes l where l.note_id = n.id and l.user_id = auth.uid()),
         case when public.is_admin() then (select count(*)::int from note_reports r where r.note_id = n.id) else 0 end
  from notes n
  join topics t on t.id = n.topic_id
  join subjects s on s.id = t.subject_id
  where auth.uid() is not null
    and (n.status = 'published' or n.author_id = auth.uid() or public.is_admin())
    and (p_subject is null or s.id = p_subject)
    and (p_topic is null or n.topic_id = p_topic)
    and (p_difficulty is null or n.difficulty = p_difficulty)
    and (p_kind is null or (p_kind = 'admin' and n.official) or (p_kind = 'community' and not n.official))
    and (p_q is null or p_q = '' or n.title ilike '%' || p_q || '%' or n.body ilike '%' || p_q || '%')
  order by n.official desc, (select count(*) from note_likes l where l.note_id = n.id) desc, n.created_at desc
  limit least(greatest(coalesce(p_limit, 200), 1), 500);
$$;

create or replace function public.toggle_note_like(p_note uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'Sign up for a free account to mark notes helpful';
  end if;
  if not exists (select 1 from notes where id = p_note and status = 'published') then raise exception 'note not found'; end if;
  if exists (select 1 from note_likes where note_id = p_note and user_id = auth.uid()) then
    delete from note_likes where note_id = p_note and user_id = auth.uid();
    return false;
  end if;
  insert into note_likes (note_id, user_id) values (p_note, auth.uid());
  return true;
end;
$$;

create or replace function public.report_note(p_note uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v_note notes%rowtype;
begin
  if auth.uid() is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'Sign up for a free account to report notes';
  end if;
  select * into v_note from notes where id = p_note and status = 'published';
  if not found then raise exception 'note not found'; end if;
  if v_note.author_id = auth.uid() then raise exception 'You cannot report your own note'; end if;
  insert into note_reports (note_id, user_id, reason) values (p_note, auth.uid(), left(p_reason, 300)) on conflict do nothing;
  if not v_note.official and (select count(*) from note_reports where note_id = p_note) >= 3 then
    update notes set status = 'hidden' where id = p_note;
  end if;
end;
$$;

create or replace function public.admin_set_note_status(p_note uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  if p_status not in ('published', 'hidden') then raise exception 'bad status'; end if;
  update notes set status = p_status where id = p_note;
  if p_status = 'published' then delete from note_reports where note_id = p_note; end if;
end;
$$;

-- The student's own recent wrong questions in one topic, so an AI prompt can target them.
create or replace function public.topic_weak_questions(p_topic uuid)
returns table (stem text)
language sql
stable
set search_path = public
as $$
  select qv.stem_en
  from mistake_questions() m
  join question_versions qv on qv.id = m.version_id
  where m.topic_id = p_topic
  limit 8;
$$;

do $$ declare f text; begin
  foreach f in array array['list_notes(uuid,uuid,int,text,text,int)', 'toggle_note_like(uuid)', 'report_note(uuid,text)', 'admin_set_note_status(uuid,text)', 'topic_weak_questions(uuid)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
