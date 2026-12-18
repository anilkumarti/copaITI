-- PYQ & Question Bank: a separate module with its own tables, all named qb_*.
-- Nothing here reads or changes questions, papers, attempts or any existing statistic.
-- Question text stays in JSON files on Google Drive (made by scripts/qb-extract.mjs). These tables keep only the admin's
-- decisions and corrections, and each student's own attempts and bookmarks.
-- To remove the module: drop table public.qb_answers, public.qb_attempts, public.qb_bookmarks, public.qb_audit,
-- public.qb_items, public.qb_sources, public.qb_settings; drop function public.qb_audit_row().

create table if not exists public.qb_sources (
  id uuid primary key default gen_random_uuid(),
  paper_id text not null unique check (paper_id ~ '^[A-Za-z0-9_-]{3,60}$'),
  title text not null check (char_length(title) between 1 and 200),
  exam text not null default 'MP ITI Training Officer (MPESB)' check (char_length(exam) <= 120),
  year int check (year between 2000 and 2100),
  exam_date date,
  shift text check (char_length(shift) <= 30),
  drive_id text not null check (drive_id ~ '^[A-Za-z0-9_-]{10,120}$'),
  file_sha256 text not null check (file_sha256 ~ '^[0-9a-f]{64}$'),
  source_file text check (char_length(source_file) <= 200),
  source_pdf_sha256 text check (source_pdf_sha256 ~ '^[0-9a-f]{64}$'),
  pages text check (char_length(pages) <= 20),
  question_count int not null default 0 check (question_count between 0 and 300),
  -- A newer extraction of the same paper waits here until the admin confirms it.
  pending_drive_id text check (pending_drive_id ~ '^[A-Za-z0-9_-]{10,120}$'),
  pending_sha256 text check (pending_sha256 ~ '^[0-9a-f]{64}$'),
  pending_summary text check (char_length(pending_summary) <= 500),
  visible boolean not null default true,
  added_by uuid default auth.uid() references auth.users(id) on delete set null,
  added_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.qb_items (
  source_id uuid not null references public.qb_sources(id) on delete cascade,
  qno int not null check (qno between 1 and 300),
  official_id text check (char_length(official_id) <= 40),
  track text check (track in ('trade', 'non_trade')),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'needs_correction', 'duplicate', 'out_of_syllabus')),
  subject text check (char_length(subject) <= 60),
  topic text check (char_length(topic) <= 60),
  outcome text check (char_length(outcome) <= 300),
  importance text check (importance in ('very_high', 'high', 'medium', 'low', 'not_relevant', 'needs_review')),
  relevance int check (relevance between 0 and 100),
  difficulty int check (difficulty between 1 and 4),
  qtype text check (qtype in ('conceptual', 'factual', 'practical', 'numerical', 'application', 'command', 'code')),
  answer_status text not null default 'official' check (answer_status in ('official', 'verified', 'unverified')),
  confidence numeric(3, 2) check (confidence between 0 and 1),
  flags text[] not null default '{}',
  repeat_papers text[] not null default '{}',
  similar_keys text[] not null default '{}',
  dup_of text check (char_length(dup_of) <= 120),
  ai jsonb,                               -- the AI's suggestion and reasons, kept as given
  manual text[] not null default '{}',    -- fields the admin set by hand; a new AI run leaves them alone
  override jsonb,                         -- the admin's corrections to the extracted text
  changed_since_approval boolean not null default false,
  admin_note text check (char_length(admin_note) <= 1000),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  primary key (source_id, qno),
  -- An answer that is not confirmed never reaches students.
  constraint qb_items_publish_chk check (status <> 'approved' or answer_status in ('official', 'verified'))
);
create index if not exists qb_items_status_idx on public.qb_items (status);

create table if not exists public.qb_audit (
  id bigserial primary key,
  source_id uuid,
  qno int,
  actor uuid,
  action text not null,
  detail jsonb,
  at timestamptz not null default now()
);
create index if not exists qb_audit_item_idx on public.qb_audit (source_id, qno, at desc);

create table if not exists public.qb_settings (
  key text primary key check (key ~ '^[a-z_]{2,40}$'),
  value jsonb not null,
  updated_at timestamptz not null default now()
);
insert into public.qb_settings (key, value) values
  ('criteria', '{"syllabus": true, "exam": true, "importance": true, "difficulty": true, "qtype": true, "frequency": true}')
on conflict (key) do nothing;

create table if not exists public.qb_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) <= 200),
  mode text not null check (mode in ('practice', 'test')),
  filter jsonb,
  items text[] not null check (cardinality(items) between 1 and 200),
  negative numeric(3, 2) not null default 0 check (negative in (0, 0.25)),
  status text not null default 'started' check (status in ('started', 'submitted')),
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  seconds int check (seconds between 0 and 86400),
  correct int, wrong int, skipped int,
  score numeric(6, 2)
);
create index if not exists qb_attempts_user_idx on public.qb_attempts (user_id, started_at desc);

create table if not exists public.qb_answers (
  attempt_id uuid not null references public.qb_attempts(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  source_id uuid not null references public.qb_sources(id) on delete cascade,
  qno int not null,
  choice text check (choice in ('A', 'B', 'C', 'D')),
  is_correct boolean,
  marked boolean not null default false,
  primary key (attempt_id, source_id, qno)
);
create index if not exists qb_answers_user_idx on public.qb_answers (user_id);

create table if not exists public.qb_bookmarks (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  source_id uuid not null references public.qb_sources(id) on delete cascade,
  qno int not null,
  created_at timestamptz not null default now(),
  primary key (user_id, source_id, qno)
);

alter table public.qb_sources enable row level security;
alter table public.qb_items enable row level security;
alter table public.qb_audit enable row level security;
alter table public.qb_settings enable row level security;
alter table public.qb_attempts enable row level security;
alter table public.qb_answers enable row level security;
alter table public.qb_bookmarks enable row level security;

drop policy if exists qb_sources_admin on public.qb_sources;
create policy qb_sources_admin on public.qb_sources for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists qb_sources_read on public.qb_sources;
create policy qb_sources_read on public.qb_sources for select to authenticated using (visible);

drop policy if exists qb_items_admin on public.qb_items;
create policy qb_items_admin on public.qb_items for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists qb_items_read on public.qb_items;
create policy qb_items_read on public.qb_items for select to authenticated
  using (status = 'approved' and exists (select 1 from public.qb_sources s where s.id = source_id and s.visible));

drop policy if exists qb_audit_admin on public.qb_audit;
create policy qb_audit_admin on public.qb_audit for select to authenticated using (public.is_admin());

drop policy if exists qb_settings_admin on public.qb_settings;
create policy qb_settings_admin on public.qb_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists qb_settings_read on public.qb_settings;
create policy qb_settings_read on public.qb_settings for select to authenticated using (true);

drop policy if exists qb_attempts_own on public.qb_attempts;
create policy qb_attempts_own on public.qb_attempts for select to authenticated using (user_id = auth.uid());
drop policy if exists qb_attempts_start on public.qb_attempts;
create policy qb_attempts_start on public.qb_attempts for insert to authenticated with check (user_id = auth.uid() and status = 'started');
drop policy if exists qb_attempts_submit on public.qb_attempts;
create policy qb_attempts_submit on public.qb_attempts for update to authenticated
  using (user_id = auth.uid() and status = 'started') with check (user_id = auth.uid());

drop policy if exists qb_answers_own on public.qb_answers;
create policy qb_answers_own on public.qb_answers for select to authenticated using (user_id = auth.uid());
drop policy if exists qb_answers_add on public.qb_answers;
create policy qb_answers_add on public.qb_answers for insert to authenticated with check (
  user_id = auth.uid()
  and exists (select 1 from public.qb_attempts a where a.id = attempt_id and a.user_id = auth.uid() and a.status = 'started')
);

drop policy if exists qb_bookmarks_own on public.qb_bookmarks;
create policy qb_bookmarks_own on public.qb_bookmarks for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Every change to a source or an item is written to the audit log, with the old and new values of what changed.
create or replace function public.qb_audit_row()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  o jsonb := case when tg_op = 'INSERT' then '{}'::jsonb else to_jsonb(old) end;
  n jsonb := case when tg_op = 'DELETE' then '{}'::jsonb else to_jsonb(new) end;
  d jsonb := '{}';
  k text;
begin
  for k in select jsonb_object_keys(o || n) loop
    if k not in ('updated_at', 'reviewed_at', 'reviewed_by') and (o -> k) is distinct from (n -> k) and tg_op = 'UPDATE' then
      d := d || jsonb_build_object(k, jsonb_build_array(o -> k, n -> k));
    end if;
  end loop;
  if tg_op = 'UPDATE' and d = '{}'::jsonb then
    return new;
  end if;
  insert into public.qb_audit (source_id, qno, actor, action, detail)
  values (
    (case when tg_table_name = 'qb_sources' then coalesce(n ->> 'id', o ->> 'id') else coalesce(n ->> 'source_id', o ->> 'source_id') end)::uuid,
    case when tg_table_name = 'qb_items' then coalesce((n ->> 'qno'), (o ->> 'qno'))::int end,
    auth.uid(),
    lower(tg_op) || ' ' || tg_table_name,
    case when tg_op = 'UPDATE' then d when tg_op = 'DELETE' then o else null end
  );
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;
revoke all on function public.qb_audit_row() from public, anon, authenticated;

drop trigger if exists qb_sources_audit on public.qb_sources;
create trigger qb_sources_audit after insert or update or delete on public.qb_sources for each row execute function public.qb_audit_row();
drop trigger if exists qb_items_audit on public.qb_items;
create trigger qb_items_audit after update or delete on public.qb_items for each row execute function public.qb_audit_row();

insert into public.schema_updates (name, ran_at) values ('0043_question_bank', now()) on conflict (name) do nothing;
