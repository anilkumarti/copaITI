-- Podcasts: audio episodes of the notes. The admin drops audio files in a Google Drive folder; "Sync" copies each
-- file into the app's own storage (bucket "podcasts"), where students stream it. Students never see Drive.
-- An episode stays a draft until the admin publishes it. Safe to run again.

create table if not exists public.podcasts (
  id uuid primary key default gen_random_uuid(),
  drive_id text not null unique,           -- the file in Drive it came from
  title text not null check (length(title) between 1 and 200),
  topic_id uuid references public.topics(id) on delete set null,
  storage_path text,                       -- set once the file is copied into the bucket
  mime text,
  bytes int,
  seconds int check (seconds is null or seconds between 1 and 36000),
  status text not null default 'draft' check (status in ('draft', 'published')),
  error text,                              -- why the last copy failed, shown to the admin
  added_at timestamptz not null default now(),
  published_at timestamptz
);
create index if not exists podcasts_topic_idx on public.podcasts (topic_id) where status = 'published';

-- Where each student is in each episode.
create table if not exists public.podcast_progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  podcast_id uuid not null references public.podcasts(id) on delete cascade,
  position_s int not null default 0 check (position_s between 0 and 36000),
  done boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, podcast_id)
);

alter table public.podcasts enable row level security;
alter table public.podcast_progress enable row level security;

-- Students see published episodes that have audio; admins see and change everything.
drop policy if exists podcasts_read on public.podcasts;
create policy podcasts_read on public.podcasts for select to authenticated
  using ((status = 'published' and storage_path is not null) or public.is_admin());
drop policy if exists podcasts_admin on public.podcasts;
create policy podcasts_admin on public.podcasts for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists podcast_progress_own on public.podcast_progress;
create policy podcast_progress_own on public.podcast_progress for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and exists (
    select 1 from public.podcasts p where p.id = podcast_id and p.status = 'published' and p.storage_path is not null));

grant select, insert, update, delete on public.podcasts to authenticated;
grant select, insert, update, delete on public.podcast_progress to authenticated;

-- For the admin list: how many students started and finished each episode (counts only, no names).
create or replace function public.podcast_listeners()
returns table (podcast_id uuid, listeners int, finished int)
language sql
stable
security definer
set search_path = public
as $$
  select p.podcast_id, count(*)::int, count(*) filter (where p.done)::int
  from podcast_progress p
  where public.is_admin()
  group by p.podcast_id;
$$;
revoke all on function public.podcast_listeners() from public, anon;
grant execute on function public.podcast_listeners() to authenticated;

-- The audio bucket. Public to read (files have random names; it is study material, not private data).
-- Only admins can add, replace or remove files. Skipped where Supabase Storage is absent (local tests).
do $$
begin
  if exists (select 1 from information_schema.schemata where schema_name = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('podcasts', 'podcasts', true, 52428800, array['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/ogg', 'audio/wav', 'audio/webm'])
    on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

    -- Removing a file through the API also needs the right to see it.
    execute 'drop policy if exists podcasts_admin_select on storage.objects';
    execute 'create policy podcasts_admin_select on storage.objects for select to authenticated using (bucket_id = ''podcasts'' and public.is_admin())';
    execute 'drop policy if exists podcasts_admin_insert on storage.objects';
    execute 'create policy podcasts_admin_insert on storage.objects for insert to authenticated with check (bucket_id = ''podcasts'' and public.is_admin())';
    execute 'drop policy if exists podcasts_admin_update on storage.objects';
    execute 'create policy podcasts_admin_update on storage.objects for update to authenticated using (bucket_id = ''podcasts'' and public.is_admin()) with check (bucket_id = ''podcasts'' and public.is_admin())';
    execute 'drop policy if exists podcasts_admin_delete on storage.objects';
    execute 'create policy podcasts_admin_delete on storage.objects for delete to authenticated using (bucket_id = ''podcasts'' and public.is_admin())';
  end if;
end $$;

insert into public.schema_updates (name, ran_at) values ('0066_podcasts', now()) on conflict (name) do nothing;
