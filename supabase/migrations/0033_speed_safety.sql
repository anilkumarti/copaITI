-- Safety fixes, and AI explanations shared by every student instead of generated again for each one.

-- ---- 1. Rate limiter: anyone can call it signed out, so it accepts only the app's own keys and cleans up after itself.
create index if not exists rate_limits_at_idx on public.rate_limits (at);

create or replace function public.rl_hit(p_key text, p_max int, p_window_sec int)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_bucket bigint;
  v_n int;
begin
  if p_key is null or p_key !~ '^(login|signup|forgot|guest|adminlogin):[0-9a-f]{32}$'
     or p_max is null or p_max not between 1 and 100
     or p_window_sec is null or p_window_sec not between 60 and 3600 then
    return false;
  end if;
  v_bucket := floor(extract(epoch from now()) / p_window_sec);
  insert into rate_limits as r (key, bucket, n) values (p_key, v_bucket, 1)
  on conflict (key, bucket) do update set n = r.n + 1, at = now()
  returning n into v_n;
  if random() < 0.05 then delete from rate_limits where at < now() - interval '2 hours'; end if;   -- no window is longer than an hour
  return v_n <= p_max;
end;
$$;
revoke all on function public.rl_hit(text, int, int) from public;
grant execute on function public.rl_hit(text, int, int) to anon, authenticated;

delete from public.rate_limits where at < now() - interval '2 hours';

-- ---- 2. The exam has no negative marking, so a new question carries none unless it says so.
alter table public.question_versions alter column negative_marks set default 0;

-- ---- 3. A key only the website's server knows. The database keeps its SHA-256, never the key,
--         so a student calling the API directly cannot write text that other students will read.
create table if not exists public.app_config (
  key text primary key check (key ~ '^[a-z_]{2,40}$'),
  value text not null check (char_length(value) <= 2000),
  updated_at timestamptz not null default now()
);
alter table public.app_config enable row level security;   -- no policies: only the functions below use it
revoke all on public.app_config from anon, authenticated;

create or replace function public.server_key_ok(p_key text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from app_config c
    where c.key = 'server_key' and p_key is not null and c.value = encode(sha256(convert_to(p_key, 'UTF8')), 'hex')
  );
$$;
revoke all on function public.server_key_ok(text) from public, anon, authenticated;

-- The website sends the fingerprint of its key whenever an admin opens the admin area.
create or replace function public.admin_sync_server_key(p_hash text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then raise exception 'bad key fingerprint'; end if;
  insert into app_config as c (key, value) values ('server_key', p_hash)
  on conflict (key) do update set value = excluded.value, updated_at = now() where c.value <> excluded.value;
end;
$$;
revoke all on function public.admin_sync_server_key(text) from public, anon;
grant execute on function public.admin_sync_server_key(text) to authenticated;

-- ---- 4. One AI explanation per question and wrong option, read by every student who makes that mistake.
--         An edited question gets a new version, so it never shows the explanation of its old text.
create table if not exists public.question_explanations (
  question_version_id uuid not null references public.question_versions(id) on delete cascade,
  wrong_key text not null check (wrong_key ~ '^[A-F]$'),
  body text not null check (char_length(body) between 1 and 1200),
  created_at timestamptz not null default now(),
  primary key (question_version_id, wrong_key)
);
alter table public.question_explanations enable row level security;
revoke all on public.question_explanations from anon, authenticated;

-- Only for the student's own wrong answer in a test they have finished: the text gives the answer away.
create or replace function public.shared_explanation(p_attempt uuid, p_position int)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select e.body
  from attempts a
  join attempt_questions aq on aq.attempt_id = a.id and aq.position = p_position
  join attempt_answers aa on aa.attempt_id = a.id and aa.question_version_id = aq.question_version_id and aa.is_correct = false
  join question_explanations e on e.question_version_id = aq.question_version_id and e.wrong_key = aa.selected_key
  where a.id = p_attempt and a.user_id = auth.uid() and a.status = 'submitted';
$$;
revoke all on function public.shared_explanation(uuid, int) from public, anon;
grant execute on function public.shared_explanation(uuid, int) to authenticated;

-- Saves only when the caller holds the server key. AI questions belong to one student and are never shared.
create or replace function public.save_shared_explanation(p_key text, p_attempt uuid, p_position int, p_body text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare v_version uuid; v_wrong text;
begin
  if auth.uid() is null or not public.server_key_ok(p_key) then return false; end if;
  select aq.question_version_id, aa.selected_key into v_version, v_wrong
  from attempts a
  join attempt_questions aq on aq.attempt_id = a.id and aq.position = p_position
  join attempt_answers aa on aa.attempt_id = a.id and aa.question_version_id = aq.question_version_id and aa.is_correct = false
  join question_versions qv on qv.id = aq.question_version_id
  join questions q on q.id = qv.question_id and q.source is distinct from 'ai'
  where a.id = p_attempt and a.user_id = auth.uid() and a.status = 'submitted';
  if v_version is null or char_length(btrim(coalesce(p_body, ''))) not between 1 and 1200 then return false; end if;
  insert into question_explanations (question_version_id, wrong_key, body) values (v_version, v_wrong, btrim(p_body))
  on conflict (question_version_id, wrong_key) do nothing;
  return true;
end;
$$;
revoke all on function public.save_shared_explanation(text, uuid, int, text) from public, anon;
grant execute on function public.save_shared_explanation(text, uuid, int, text) to authenticated;

-- A wrong explanation would now reach everyone, so an admin can read and remove them.
create or replace function public.admin_question_explanations(p_question uuid)
returns table (version_id uuid, wrong_key text, body text)
language plpgsql
stable
security definer
set search_path = public
as $$
#variable_conflict use_column
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  return query
    select e.question_version_id, e.wrong_key, e.body
    from questions q join question_explanations e on e.question_version_id = q.current_version_id
    where q.id = p_question order by e.wrong_key;
end;
$$;
revoke all on function public.admin_question_explanations(uuid) from public, anon;
grant execute on function public.admin_question_explanations(uuid) to authenticated;

create or replace function public.admin_clear_explanations(p_question uuid)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare v_n int;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  delete from question_explanations e using question_versions qv where qv.id = e.question_version_id and qv.question_id = p_question;
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;
revoke all on function public.admin_clear_explanations(uuid) from public, anon;
grant execute on function public.admin_clear_explanations(uuid) to authenticated;

-- ---- 5. Which updates this database has had. Each file from here on adds its own line, and the admin area warns
--         when the app needs one that has not run. The earlier ones have no date because nothing recorded them.
create table if not exists public.schema_updates (
  name text primary key,
  ran_at timestamptz
);
alter table public.schema_updates enable row level security;
revoke all on public.schema_updates from anon, authenticated;
grant select on public.schema_updates to authenticated;
drop policy if exists schema_updates_admin on public.schema_updates;
create policy schema_updates_admin on public.schema_updates for select to authenticated using (public.is_admin());

insert into public.schema_updates (name) values
  ('0001_init'), ('0002_grants'), ('0003_papers_admin'), ('0004_mixed_papers'),
  ('0005_review_fixes'), ('0006_practice_counts'), ('0007_streaks_visitors'), ('0008_batches'),
  ('0009_dashboard_insights'), ('0010_profile'), ('0011_dashboard_more'), ('0012_notes'),
  ('0013_weak_topics'), ('0014_ai_coach'), ('0015_coach_richer'), ('0016_ai_refund'),
  ('0017_admin_set_password'), ('0018_admin_roles'), ('0019_ai_challenge'), ('0020_syllabus'),
  ('0021_exam_notices'), ('0022_admin_leaderboard'), ('0023_leaderboard_admins'), ('0024_rate_limits'),
  ('0025_daily_leaderboard_drills'), ('0026_import_dupes_hardware'), ('0027_leaderboard_real_data'), ('0028_leaderboard_names'),
  ('0029_leaderboard_insights'), ('0030_focus_subjects'), ('0031_bookmarks'), ('0032_scoring_mock_reports')
on conflict (name) do nothing;
insert into public.schema_updates (name, ran_at) values ('0033_speed_safety', now()) on conflict (name) do nothing;
